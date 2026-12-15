// tools/scene/verify_playground.mjs
// 红圈区域（东西主干道+文化板报长廊+儿童游乐场+羽球/排球场+东坡井+荷花池南角）8 机位视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "playground-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 用户截图同款高空东望全景
  { id: "01_user_overview_east", pos: [-142, 62, 86], target: [-42, 0, 88], fov: 46 },
  // 02: 东西主干道地面东望（对照实拍 DJI_0436_f2）
  { id: "02_boulevard_east_f2", pos: [-104, 3.0, 95.2], target: [-50, 2.5, 95.2], fov: 56 },
  // 03: 北人行道西望（对照实拍 BMU1NaGo：右侧红砖银栏游乐场，左侧红瓦板报墙）
  { id: "03_sidewalk_west_wall", pos: [-49, 2.4, 90.2], target: [-86, 2.0, 93.2], fov: 56 },
  // 04: 儿童游乐场内部斜俯视（全景核查所有游乐设施+地垫+大门）
  { id: "04_playground_aerial", pos: [-54, 19, 98], target: [-73, 1.5, 75], fov: 52 },
  // 05: 儿童游乐场人眼近景（对照实拍 Bek1NaGo / BME1NaGo）
  { id: "05_playground_eyelevel", pos: [-55.5, 2.2, 86.2], target: [-74, 2.0, 74.5], fov: 58 },
  // 06: 羽毛球场+4.84m水泥道+游乐场东大门（对照实拍 CRE1NaGo & ESEpzaGo）
  { id: "06_badminton_and_gate", pos: [-34, 4.2, 84.5], target: [-52, 2.0, 71.0], fov: 56 },
  // 07: 东坡井与排球场、金黄看台俯视（避开附中楼顶）
  { id: "07_well_and_volleyball", pos: [-38, 12.5, 98.5], target: [-16, 1.0, 76], fov: 54 },
  // 08: 荷花池南角与文化墙南侧绿地接缝检查
  { id: "08_lotus_corner_and_southwall", pos: [-122, 28, 60], target: [-92, 0, 100], fov: 52 },
  // 09: 东坡井正面与清爽步廊近景
  { id: "09_dongpo_well_closeup", pos: [-29, 3.0, 96.5], target: [-25, 1.2, 87.5], fov: 56 },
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
      cam.fov = s.fov || 52;
      cam.aspect = 1280 / 720;
      cam.updateProjectionMatrix();
      cam.position.set(s.pos[0], s.pos[1], s.pos[2]);
      cam.lookAt(s.target[0], s.target[1], s.target[2]);
      world.renderer.render(world.scene, cam);
      return world.renderer.domElement.toDataURL("image/png");
    }, s);
    const b64 = url.replace(/^data:image\/png;base64,/, "");
    fs.writeFileSync(path.join(OUT, `${s.id}.png`), Buffer.from(b64, "base64"));
    console.log("shot", s.id);
  }
  await browser.close();
  console.log("console errors:", errors.length, errors);
} finally {
  if (serverChild) serverChild.kill();
}
