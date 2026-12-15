// tools/scene/verify_dorms.mjs — 4-angle live-site sunlit sanity check for Round 2
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "dorms-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 1) East Palm Avenue looking south from Dorm 3 NE corner (matches DJI_0442_f2!)
  { id: "01_ave_south", x: 97.3, z: -18.0, yaw: 180.0, h: 2.3, pitchDeg: 3.0, fov: 56, w: 1280, hgt: 720 },
  // 2) Dorm 3 north facade + concrete road + basketball fence + stone path overview (matches DJI_0444_f2!)
  { id: "02_dorm3_overview", x: 18.0, z: -28.0, yaw: 132.0, h: 16.5, pitchDeg: -22.0, fov: 50, w: 1280, hgt: 720 },
  // 3) Dorm 2 corrected position opposite Office Building + bulletin wall + Dorm 1 gate
  { id: "03_dorm2_office_lane", x: 26.8, z: 16.0, yaw: 166.0, h: 3.0, pitchDeg: -2.0, fov: 58, w: 1280, hgt: 720 },
  // 4) South corner: Equipment Room + Garbage Shelter + Campus Shop + south shaded avenue
  { id: "04_south_corner", x: 95.5, z: 62.0, yaw: 200.0, h: 9.5, pitchDeg: -16.0, fov: 54, w: 1280, hgt: 720 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 8123;
const base = `http://127.0.0.1:${port}`;
let serverChild = null;

try {
  const up = async (u) => {
    try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 2000); const r = await fetch(u, { signal: c.signal }); clearTimeout(t); return r.ok; } catch { return false; }
  };
  if (!(await up(`${base}/index.html`))) {
    serverChild = spawn(process.execPath, ["tools/scene/qa/serve.mjs", String(port)], { cwd: path.resolve(HERE, "../.."), stdio: "ignore", windowsHide: true });
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline && !(await up(`${base}/index.html`))) await sleep(350);
  }

  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

  await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__CAMPUS__ && window.__CAMPUS__.ready === true, null, { timeout: 180000 });
  await sleep(400);

  await page.evaluate(() => {
    document.querySelectorAll("#loader, .pop-panel, .radar, .key-hint, .labels, #ui, .world-pins").forEach((el) => (el.style.display = "none"));
    const w = window.__HEPU_SCENE__?.world;
    if (w && w.setTime) w.setTime("day");
  });

  for (const s of SHOTS) {
    const url = await page.evaluate((s) => {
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
      world.renderer.setSize(s.w, s.hgt, false);
      world.renderer.render(world.scene, cam);
      return world.renderer.domElement.toDataURL("image/png");
    }, s);
    const outFile = path.join(OUT, `${s.id}.png`);
    fs.writeFileSync(outFile, Buffer.from(url.replace(/^data:image\/png;base64,/, ""), "base64"));
    console.log(`[shot] ${s.id}`);
  }
  console.log(`[done] console errors: ${errors.length}`, errors);
  await browser.close();
} finally {
  if (serverChild) serverChild.kill();
}
