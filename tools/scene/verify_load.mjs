// tools/scene/verify_load.mjs
// 用 Playwright(Edge) 打开本地站点，拦截 /models/campus.glb.gz.js 返回 out 里的新包
// （不覆盖站点文件），等 __CAMPUS__.ready 后统计场景网格并截图。
//
// 用法（在 tools/scene 下）：
//   node verify_load.mjs                          # out/campus.glb.gz.js -> out/verify_*.png
//   node verify_load.mjs --js out/campus.glb.gz.js --port 8123 --tag placeholder
//   node verify_load.mjs --no-intercept           # 对照：线上原包

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out");

function parseArgs(argv) {
  const a = { js: path.join(OUT, "campus.glb.gz.js"), port: 8123, tag: "", intercept: true, shots: true };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--js") a.js = path.resolve(argv[++i]);
    else if (k === "--port") a.port = Number(argv[++i]);
    else if (k === "--tag") a.tag = argv[++i];
    else if (k === "--no-intercept") a.intercept = false;
    else if (k === "--no-shots") a.shots = false;
    else if (k === "--only") a.only = argv[++i];
    else throw new Error(`unknown arg ${k}`);
  }
  return a;
}

const SHOTS = [
  // spec.cameras v3（12:04 定稿）：[1] 门外近景正视（主基准）
  { id: "spec_p1", x: 169.73, z: -79.11, yaw: 264.2, h: 1.65, pitchDeg: 5.5, fov: 80, w: 1080, hgt: 1440 },
  // spec.aerialCameras.A6：DJI_0459_f2 低空正视（几何量测基准）
  { id: "spec_a6", x: 175.38, z: -75.68, yaw: 267.2, h: 3.2, pitchDeg: 0, fov: 43, w: 1920, hgt: 1080 },
  // spec.cameras v3：[7] 门内广场看向门楼
  { id: "spec_p7", x: 98.91, z: -91.01, yaw: 103.8, h: 1.65, pitchDeg: 0.5, fov: 55, w: 1600, hgt: 1200 },
  // spec.cameras v3：[0] 街景全景远景（竖幅）
  { id: "spec_p0", x: 186.19, z: -76.38, yaw: 267.5, h: 1.6, pitchDeg: 6, fov: 90, w: 900, hgt: 2000 },
  // spec.cameras v3：[3][4][5][6] 校门区环境复拍机位（报栏楼/题字墙）
  { id: "spec_p3", x: 98.03, z: -67.61, yaw: 145.9, h: 1.65, pitchDeg: 2, fov: 55, w: 1600, hgt: 1200 },
  { id: "spec_p4", x: 98.73, z: -60.32, yaw: 59.9, h: 1.65, pitchDeg: 0, fov: 55, w: 1600, hgt: 1200 },
  { id: "spec_p5", x: 102.59, z: -64.62, yaw: 66.4, h: 1.65, pitchDeg: 1, fov: 55, w: 1600, hgt: 1200 },
  { id: "spec_p6", x: 108.04, z: -69.44, yaw: 296, h: 1.65, pitchDeg: 3, fov: 55, w: 1600, hgt: 1200 },
  { id: "spec_p8", x: 143.2, z: -78.6, yaw: 337, h: 1.6, pitchDeg: 3, fov: 55, w: 1600, hgt: 1200 },
  { id: "spec_p9", x: 158.23, z: -72.11, yaw: 0, h: 1.6, pitchDeg: 2, fov: 55, w: 1600, hgt: 1200 },
  // spec.aerialCameras.A1：门外斜俯视（看顶部/平面轮廓）
  { id: "spec_a1", x: 175.19, z: -77.55, yaw: 264.7, h: 11, pitchDeg: -46, fov: 43, w: 1600, hgt: 900 },
  // 拱上题字特写（检查贴图与分缝）
  { id: "lake_porch", x: -155, z: 101, yaw: 0, h: 1.68, pitchDeg: 12, fov: 62, w: 1280, hgt: 800 },
  { id: "library_north", x: -184.25, z: -41.27, yaw: 175.8, h: 1.72, pitchDeg: 16, fov: 62, w: 1280, hgt: 800 },
  { id: "library_south", x: -180.85, z: -10.7, yaw: 356, h: 1.75, pitchDeg: 14, fov: 62, w: 1280, hgt: 800 },
  { id: "library_hall", x: -181.59, z: -23.62, yaw: 346, h: 1.9, pitchDeg: 4, fov: 62, w: 1280, hgt: 800 },
  { id: "lake_island", x: -131, z: 29.5, yaw: 263, h: 0.74, pitchDeg: 5, fov: 62, w: 1280, hgt: 800 },
  { id: "lake_willow", x: -137.15, z: 50.2, yaw: 201, h: 0.78, pitchDeg: 2, fov: 62, w: 1280, hgt: 800 },
  { id: "training_front", x: 130.8, z: -82, yaw: 335, h: 1.67, pitchDeg: 15, fov: 61, w: 1280, hgt: 800 },
  { id: "training_garage", x: 101, z: -147.6, yaw: 84, h: 1.67, pitchDeg: 3, fov: 54, w: 1280, hgt: 800 },
  { id: "gym_south", x: 4.7, z: 25, yaw: 0, h: 1.7, pitchDeg: 9, fov: 56, w: 1280, hgt: 720 },
  { id: "gym_hall", x: -12, z: -10.7, yaw: 90, h: 1.76, pitchDeg: 11, fov: 62, w: 1280, hgt: 720 },
  { id: "gate_text", x: 169.73, z: -75.0, yaw: 270.0, h: 9.0, pitchDeg: 4, fov: 40, w: 1600, hgt: 1200 },
  // task-10 环境验收辅助机位：报栏楼西立面+红瓦顶、题字墙东面
  { id: "env_front", x: 90.0, z: -70.0, yaw: 90, h: 1.65, pitchDeg: 8, fov: 55, w: 1600, hgt: 1200 },
  { id: "env_wall", x: 96.0, z: -78.0, yaw: 270, h: 1.65, pitchDeg: 2, fov: 50, w: 1600, hgt: 1200 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const args = parseArgs(process.argv);
  const SHOT_LIST = args.only ? SHOTS.filter((s) => args.only.split(",").includes(s.id)) : SHOTS;
  if (!fs.existsSync(args.js)) throw new Error(`missing ${args.js}; run: node assemble.mjs`);
  const wrapper = fs.readFileSync(args.js, "utf8");
  fs.mkdirSync(OUT, { recursive: true });

  // 站点没起就自己起一个静态服务（与 qa/* 相同），保证验证链不依赖外部进程。
  let base = `http://127.0.0.1:${args.port}`;
  let serverChild = null;
  const up = async (u) => {
    try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 2500); const r = await fetch(u, { signal: c.signal }); clearTimeout(t); return r.ok; } catch { return false; }
  };
  if (!(await up(`${base}/index.html`))) {
    for (const port of [args.port, 8124]) {
      if (await up(`http://127.0.0.1:${port}/index.html`)) { base = `http://127.0.0.1:${port}`; break; }
    }
  }
  if (!(await up(`${base}/index.html`))) {
    serverChild = spawn(process.execPath, ["tools/scene/qa/serve.mjs", String(args.port)], { cwd: path.resolve(HERE, "../.."), stdio: "ignore", windowsHide: true });
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline && !(await up(`${base}/index.html`))) await sleep(400);
    if (!(await up(`${base}/index.html`))) throw new Error(`无法启动本地站点 ${base}`);
    console.log(`[site] 自启 serve.mjs ${args.port}`);
  }

  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

  if (args.intercept) {
    await page.route("**/models/campus.glb.gz.js*", (route) =>
      route.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", body: wrapper })
    );
    await page.route("**/models/campus.glb.js*", (route) => route.fulfill({ status: 404, body: "" }));
  }

  console.log(`[verify] site ${base} intercept=${args.intercept} model=${path.basename(args.js)} ${(wrapper.length / 1048576).toFixed(2)} MB`);
  await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__CAMPUS__ && window.__CAMPUS__.ready === true, null, { timeout: 180000 });
  console.log("[verify] __CAMPUS__.ready");
  await sleep(400);

  const stats = await page.evaluate(() => {
    const world = window.__HEPU_SCENE__ && window.__HEPU_SCENE__.world;
    if (!world) return { error: "no world" };
    const scene = world.scene;
    let meshes = 0, triangles = 0, instanced = 0;
    const materials = new Set();
    const roots = [];
    scene.children.forEach((c) => roots.push(c.name || c.type));
    scene.traverse((o) => {
      if (!o.isMesh) return;
      meshes++;
      if (o.isInstancedMesh) instanced++;
      const g = o.geometry;
      triangles += (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3;
      if (Array.isArray(o.material)) o.material.forEach((m) => m && materials.add(m.name)); else if (o.material) materials.add(o.material.name);
    });
    const cam = world.camera;
    return {
      roots,
      meshes,
      triangles: Math.round(triangles),
      materialCount: materials.size,
      gateMaterials: [...materials].filter((n) => /gate/i.test(n)),
      camera: [cam.position.x, cam.position.y, cam.position.z],
    };
  });
  console.log(
    "[verify] meshes:", stats.meshes,
    "triangles:", stats.triangles,
    "materials:", stats.materialCount,
    "roots:", stats.roots && stats.roots.join("|")
  );
  console.log("[verify] gate materials:", (stats.gateMaterials || []).join(", ") || "(none)");

  // hide UI chrome (same approach as qa/baseline.mjs)
  await page.evaluate(() => {
    document.querySelectorAll("#loader, .pop-panel, .radar, .key-hint, .labels, #ui, .world-pins").forEach((el) => (el.style.display = "none"));
  });

  const shots = [];
  let flicker = null;
  if (args.shots) {
    for (const s of SHOT_LIST) {
      const data = await page.evaluate(async (s) => {
        const world = window.__HEPU_SCENE__.world;
        const cam = world.camera;
        const yaw = (s.yaw * Math.PI) / 180;
        const pitch = ((s.pitchDeg ?? 0) * Math.PI) / 180;
        cam.fov = s.fov;
        cam.aspect = s.w / s.hgt;
        cam.updateProjectionMatrix();
        cam.position.set(s.x, s.h, s.z);
        cam.rotation.order = "YXZ";
        cam.rotation.set(pitch, -yaw, 0);
        cam.updateMatrixWorld(true);
        const r = world.renderer, sc = world.scene;
        r.setSize(s.w, s.hgt, false);
        r.render(sc, cam);
        return r.domElement.toDataURL("image/png");
      }, s);
      const name = args.tag ? `verify_${args.tag}_${s.id}.png` : `verify_${s.id}.png`;
      const buf = Buffer.from(data.split(",")[1], "base64");
      fs.writeFileSync(path.join(OUT, name), buf);
      shots.push({ name, path: path.join(OUT, name), bytes: buf.length });
      console.log("[verify] shot", name, buf.length);
    }

    // 闪烁/z-fighting 自检：同一机位 + 0.0004 rad 微抖动，统计强差异像素并保存差异图
    flicker = await page.evaluate(async (s) => {
      const world = window.__HEPU_SCENE__.world;
      const cam = world.camera, r = world.renderer, sc = world.scene;
      const yaw = (s.yaw * Math.PI) / 180;
      const pitch = ((s.pitchDeg ?? 0) * Math.PI) / 180;
      cam.fov = s.fov; cam.aspect = s.w / s.hgt; cam.updateProjectionMatrix();
      cam.position.set(s.x, s.h, s.z); cam.rotation.order = "YXZ"; cam.rotation.set(pitch, -yaw, 0);
      cam.updateMatrixWorld(true); r.setSize(s.w, s.hgt, false);
      r.render(sc, cam);
      const urlA = r.domElement.toDataURL("image/png");
      cam.rotation.y += 0.0004; cam.updateMatrixWorld(true);
      r.render(sc, cam);
      const urlB = r.domElement.toDataURL("image/png");
      const load = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
      const ia = await load(urlA), ib = await load(urlB);
      const w = ia.width, h = ia.height;
      const c1 = document.createElement("canvas"), c2 = document.createElement("canvas"), cd = document.createElement("canvas");
      c1.width = c2.width = cd.width = w; c1.height = c2.height = cd.height = h;
      const x1 = c1.getContext("2d"), x2 = c2.getContext("2d"), xd = cd.getContext("2d");
      x1.drawImage(ia, 0, 0); x2.drawImage(ib, 0, 0);
      const d1 = x1.getImageData(0, 0, w, h).data, d2 = x2.getImageData(0, 0, w, h).data;
      const out = xd.createImageData(w, h);
      let changed = 0, strong = 0;
      for (let i = 0; i < d1.length; i += 4) {
        const dr = Math.abs(d1[i] - d2[i]), dg = Math.abs(d1[i + 1] - d2[i + 1]), db = Math.abs(d1[i + 2] - d2[i + 2]);
        const m = Math.max(dr, dg, db);
        if (m > 4) changed++;
        if (m > 60) strong++;
        out.data[i] = Math.min(255, dr * 6); out.data[i + 1] = Math.min(255, dg * 6); out.data[i + 2] = Math.min(255, db * 6); out.data[i + 3] = 255;
      }
      xd.putImageData(out, 0, 0);
      return { changed, strong, total: w * h, changedPct: (changed / (w * h)).toFixed(3), diffUrl: cd.toDataURL("image/png") };
    }, SHOT_LIST[0]);
    if (flicker) {
      const fb = Buffer.from(flicker.diffUrl.split(",")[1], "base64");
      const fname = args.tag ? `verify_${args.tag}_flicker.png` : "verify_flicker.png";
      fs.writeFileSync(path.join(OUT, fname), fb);
      delete flicker.diffUrl;
      flicker.file = path.join(OUT, fname);
      console.log("[verify] flicker diff:", JSON.stringify({ changedPct: flicker.changedPct, strong: flicker.strong }), "->", fname);
    }
  }

  const report = {
    model: args.js,
    modelBytes: fs.statSync(args.js).size,
    site: `${base}/index.html`,
    intercept: args.intercept,
    ready: true,
    stats,
    shots,
    flicker,
    consoleErrors: errors.slice(0, 12),
  };
  const reportPath = path.join(OUT, args.tag ? `verify_${args.tag}.json` : "verify.json");
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log("[verify] report", reportPath, "console errors:", errors.length);
  await browser.close();
  if (serverChild) { try { serverChild.kill(); } catch {} }
  if (stats.error) process.exitCode = 1;
}

main().catch((e) => { console.error("[verify] failed:", e); process.exitCode = 1; });
