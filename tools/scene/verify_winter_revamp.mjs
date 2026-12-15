// Winter revamp visual and road-clearance audit.
// Usage: node tools/scene/verify_winter_revamp.mjs
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const OUT = path.join(HERE, "out", "winter-revamp");
fs.mkdirSync(OUT, { recursive: true });

const PORT = 8127;
const BASE = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SHOTS = [
  {
    id: "aerial-sports-field",
    x: 0, y: 78, z: -12, target: [2.5, 0, -84], fov: 68,
    note: "open pitch, footprint drawing, club table, main tree",
  },
  {
    id: "main-tree-club-corner",
    x: 7.0, y: 4.2, z: -62.0, target: [9.0, 1.4, -84.0], fov: 60,
    note: "main tree, table, chairs, guitar and photo frame",
  },
  {
    id: "club-table-close",
    x: 7.0, y: 2.9, z: -100.0, target: [15.5, 1.2, -90.8], fov: 56,
    note: "folding table, thermos, cups, apples, chairs, guitar and mic",
  },
  {
    id: "teaching-road",
    x: -57, y: 2.1, z: 70, target: [-57, 1.5, 43], fov: 63,
    note: "main road centre line and lamps in the verge",
  },
  {
    id: "dongpo-lake",
    x: -188, y: 5.2, z: 92, target: [-190, 0.15, 40], fov: 62,
    note: "water lanterns, ancient pavilion and pergola",
  },
  {
    id: "lake-aerial",
    x: -156, y: 52, z: 103, target: [-190, 0.0, 57], fov: 62,
    note: "open lake water-lantern field and pavilion shoreline",
  },
  {
    id: "east-gate",
    x: 95, y: 4.5, z: -83, target: [148, 2.0, -77.5], fov: 62,
    note: "preserved gate lamp corridor and welcome trees",
  },
  {
    id: "lake-low-angle",
    x: -180, y: 2.2, z: 88, target: [-190, 0.18, 55], fov: 62,
    note: "water-level collapse and lantern placement",
  },
  {
    id: "user-lake-angle",
    x: -166, y: 3.2, z: 112, yaw: 166, pitch: -7, fov: 64,
    note: "same angle as user's window screenshot for before/after check",
    probePixels: [[1200, 344], [514, 376], [1132, 378], [918, 234], [916, 348], [1068, 254], [1320, 378]],
  },
];

function pointSegmentDistance(px, pz, a, b) {
  const vx = b[0] - a[0], vz = b[1] - a[1];
  const l2 = vx * vx + vz * vz;
  const t = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * vx + (pz - a[1]) * vz) / l2)) : 0;
  return Math.hypot(px - a[0] - t * vx, pz - a[1] - t * vz);
}

async function up(url) {
  try {
    const c = new AbortController();
    const timer = setTimeout(() => c.abort(), 2000);
    const r = await fetch(url, { signal: c.signal });
    clearTimeout(timer);
    return r.ok;
  } catch {
    return false;
  }
}

const decoded = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/_campus_decoded.json"), "utf8"));
const layout = (await import(`file://${path.join(ROOT, "data/winter-layout.js")}`)).default;
let clearanceFailures = 0;
for (const [x, z] of layout.roadsideLamps) {
  let min = Infinity, roadName = "";
  for (const road of decoded.roads) {
    if (road.kind === "street") continue;
    for (let i = 0; i < road.points.length - 1; i++) {
      const clearance = pointSegmentDistance(x, z, road.points[i], road.points[i + 1]) - road.width / 2;
      if (clearance < min) {
        min = clearance;
        roadName = road.name;
      }
    }
  }
  if (min < 0.9) {
    clearanceFailures++;
    console.log(`[road FAIL] lamp ${x},${z} ${roadName} clearance=${min.toFixed(2)}m`);
  }
}
console.log(`[road] ${layout.roadsideLamps.length} lamps; minimum clearance >= 0.9m; failures=${clearanceFailures}`);
let treeFailures = 0;
for (const [x, , z, , radius] of layout.campusTrees || []) {
  let min = Infinity, roadName = "";
  for (const road of decoded.roads) {
    if (road.kind === "street") continue;
    for (let i = 0; i < road.points.length - 1; i++) {
      const clearance = pointSegmentDistance(x, z, road.points[i], road.points[i + 1]) - road.width / 2 - radius;
      if (clearance < min) {
        min = clearance;
        roadName = road.name;
      }
    }
  }
  if (min < 0.9) {
    treeFailures++;
    console.log(`[road FAIL] tree ${x},${z} ${roadName} clearance=${min.toFixed(2)}m`);
  }
}
console.log(`[road] ${layout.campusTrees?.length || 0} anchor trees; minimum canopy clearance >= 0.9m; failures=${treeFailures}`);

let server = null;
let browser = null;
try {
  if (!(await up(`${BASE}/index.html`))) {
    server = spawn(process.execPath, ["tools/scene/qa/serve.mjs", String(PORT)], {
      cwd: ROOT, stdio: "ignore", windowsHide: true,
    });
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline && !(await up(`${BASE}/index.html`))) await sleep(300);
  }
  browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const requestedTime = process.argv.find((a) => a.startsWith("--time="))?.split("=")[1] || "christmas";
  await page.addInitScript((t) => { window.__VERIFY_TIME__ = t; }, requestedTime === "day" ? "day" : "christmas");
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 500)); });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 500)));
  await page.goto(`${BASE}/index.html`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__CAMPUS__?.ready === true, null, { timeout: 180000 });
  await sleep(500);
  const sceneSummary = await page.evaluate(() => {
    document.querySelectorAll("#loader, .pop-panel, .radar, .key-hint, .labels, #ui, .world-pins").forEach((el) => { el.style.display = "none"; });
    const world = window.__HEPU_SCENE__.world;
    world.setTime(window.__VERIFY_TIME__ || "christmas");
    const root = world.scene.getObjectByName("hepu-winter-christmas-world");
    let chalet = 0, banners = 0, wreaths = 0, lanterns = 0;
    const lanternPositions = [];
    root.traverse((o) => {
      if (/chalet/i.test(o.name || "")) chalet++;
      if (/banner/i.test(o.name || "")) banners++;
      if (/wreath/i.test(o.name || "")) wreaths++;
      if (o.name === "lake-water-lantern") {
        lanterns++;
        lanternPositions.push(o.position.toArray().map((v) => Math.round(v * 100) / 100));
      }
    });
    const waterY = [];
    world.scene.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const isLake = /(?:lake|water|ice)/i.test(o.name || "") || mats.some((m) => /(?:lake|water|ice)/i.test(m?.name || ""));
      if (!isLake) return;
      const pos = o.geometry.getAttribute("position");
      if (!pos) return;
      let minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 400))) {
        minY = Math.min(minY, pos.getY(i));
        maxY = Math.max(maxY, pos.getY(i));
      }
      waterY.push({ minY: Math.round(minY * 100) / 100, maxY: Math.round(maxY * 100) / 100, name: o.name || mats[0]?.name });
    });
    const groundSamples = [[-190, 60], [-165, 55], [-180, 80], [-120, 60]].map(([x, z]) => ({
      x, z, groundY: world.groundAt ? world.groundAt(x, z) : null,
    }));
    const glassMaterials = new Map();
    world.scene.traverse((o) => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        const nm = m?.name || "";
        if (!/glass|win|curtain/i.test(nm) || /frame|mullion|wood|wing|wall|trim|sill|sign|board|poster|plaque|bar/i.test(nm)) continue;
        const hit = glassMaterials.get(nm) || {
          name: nm, meshes: 0, mapped: !!m.map, color: m.color ? `#${m.color.getHexString()}` : null,
          shader: !!m.fragmentShader, mode: m.userData?.__hepuShader || null, examples: [],
        };
        hit.meshes++;
        if (hit.examples.length < 4) hit.examples.push(o.name || o.parent?.name || "(unnamed)");
        glassMaterials.set(nm, hit);
      }
    });
    return {
      chalet, banners, wreaths, lanterns,
      lanternPositions, waterY, groundSamples,
      dataPlantCount: window.__HEPU_SCENE__?.data?.plants?.length ?? null,
      plantCount: world.scene.getObjectByName("campus-props")?.children?.length ?? null,
      glassMaterials: [...glassMaterials.values()],
      winterVisible: !!root?.visible,
      drawCalls: world.renderer.info.render.calls,
    };
  });
  console.log("[scene]", JSON.stringify(sceneSummary));
  if (process.argv.includes("--summary-only")) {
    console.log(`[console errors] ${errors.length}`);
    errors.forEach((e) => console.log("  " + e));
    await browser.close();
    browser = null;
    if (server) server.kill();
    server = null;
    process.exit();
  }

  const onlyShots = process.argv.find((a) => a.startsWith("--shot="))?.split("=")[1]?.split(",");
  for (const s of SHOTS.filter((shot) => !onlyShots || onlyShots.includes(shot.id))) {
    const shotResult = await page.evaluate((s) => {
      const world = window.__HEPU_SCENE__.world;
      const cam = world.camera;
      let yaw, pitch;
      if (s.target) {
        const dx = s.target[0] - s.x, dy = s.target[1] - s.y, dz = s.target[2] - s.z;
        yaw = Math.atan2(dx, -dz);
        pitch = Math.atan2(dy, Math.hypot(dx, dz));
      } else {
        yaw = s.yaw * Math.PI / 180;
        pitch = s.pitch * Math.PI / 180;
      }
      cam.fov = s.fov;
      cam.aspect = 1440 / 900;
      cam.updateProjectionMatrix();
      cam.position.set(s.x, s.y, s.z);
      cam.rotation.order = "YXZ";
      cam.rotation.set(pitch, -yaw, 0);
      cam.updateMatrixWorld(true);
      world.renderer.setSize(1440, 900, false);
      world.renderer.render(world.scene, cam);
      const hits = [];
      if (s.probePixels) {
        const THREE = window.__HEPU_THREE__;
        world.scene.updateMatrixWorld(true);
        for (const [px, py] of s.probePixels) {
          const origin = cam.position.clone();
          const dir = new THREE.Vector3(px / 1440 * 2 - 1, -(py / 900 * 2 - 1), 0.5).unproject(cam).sub(origin).normalize();
          let best = null;
          world.scene.traverse((o) => {
            if (!o.isMesh || !o.visible) return;
            const pos = o.geometry?.getAttribute?.("position");
            if (!pos) return;
            const inv = o.matrixWorld.clone().invert();
            const ro = origin.clone().applyMatrix4(inv);
            const rd = dir.clone().transformDirection(inv);
            const idx = o.geometry.index;
            const total = idx ? idx.count : pos.count;
            for (let i = 0; i < total; i += 3) {
              const ia = idx ? idx.getX(i) : i;
              const ib = idx ? idx.getX(i + 1) : i + 1;
              const ic = idx ? idx.getX(i + 2) : i + 2;
              const ax = pos.getX(ia), ay = pos.getY(ia), az = pos.getZ(ia);
              const bx = pos.getX(ib), by = pos.getY(ib), bz = pos.getZ(ib);
              const cx = pos.getX(ic), cy = pos.getY(ic), cz = pos.getZ(ic);
              const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
              const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
              const px0 = rd.y * e2z - rd.z * e2y;
              const py0 = rd.z * e2x - rd.x * e2z;
              const pz0 = rd.x * e2y - rd.y * e2x;
              const det = e1x * px0 + e1y * py0 + e1z * pz0;
              if (Math.abs(det) < 1e-8) continue;
              const f = 1 / det;
              const tx = ro.x - ax, ty = ro.y - ay, tz = ro.z - az;
              const u = f * (tx * px0 + ty * py0 + tz * pz0);
              if (u < 0 || u > 1) continue;
              const qx = ty * e1z - tz * e1y;
              const qy = tz * e1x - tx * e1z;
              const qz = tx * e1y - ty * e1x;
              const v = f * (rd.x * qx + rd.y * qy + rd.z * qz);
              if (v < 0 || u + v > 1) continue;
              const t = f * (e2x * qx + e2y * qy + e2z * qz);
              if (t <= 0.02) continue;
              const worldHit = ro.clone().add(rd.clone().multiplyScalar(t)).applyMatrix4(o.matrixWorld);
              const dist = worldHit.distanceTo(origin);
              if (dist <= 0.02 || (best && dist >= best.dist)) continue;
              const mats = Array.isArray(o.material) ? o.material : [o.material];
              best = {
                t,
                dist,
                world: worldHit.toArray().map((v) => Math.round(v * 10) / 10),
                object: o.name || "(unnamed)",
                materials: mats.map((m) => m?.name || "(unnamed)"),
                colors: mats.map((m) => m?.color ? `#${m.color.getHexString()}` : null),
                maps: mats.map((m) => !!m?.map),
                modes: mats.map((m) => m?.userData?.__hepuShader || null),
              };
            }
          });
          if (best) {
            best.pixel = [px, py];
          }
          hits.push(best);
        }
      }
      return { url: world.renderer.domElement.toDataURL("image/png"), hits };
    }, s);
    fs.writeFileSync(path.join(OUT, `${s.id}.png`), Buffer.from(shotResult.url.split(",")[1], "base64"));
    console.log(`[shot] ${s.id} — ${s.note}`);
    if (shotResult.hits.length) console.log(`[probe] ${s.id} ${JSON.stringify(shotResult.hits)}`);
  }
  console.log(`[console errors] ${errors.length}`);
  errors.forEach((e) => console.log("  " + e));
  fs.writeFileSync(path.join(OUT, "audit.json"), JSON.stringify({ clearanceFailures, treeFailures, sceneSummary, errors }, null, 2));
  if (clearanceFailures || treeFailures || errors.length) process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (server) server.kill();
}
