// tools/scene/verify_carport_gates.mjs
// 办公楼车棚 + 东墙 + 二号楼铁门 + 拱窗宣传栏 + 一号楼大门 7 机位高清视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "carport-gates-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 用户发来的同款视角（站在南侧一号楼/南球场围栏旁朝北沿夹道望！）
  { id: "01_user_exact_angle", pos: [30.2, 4.2, 65.0], target: [28.0, 2.2, 26.0], fov: 56 },
  // 02: 对照 #33 — 站在办公楼东北角旁朝北望：蓝白双段 9.6m 教职工车棚 + 二号楼西墙 + 三号楼充电棚
  { id: "02_photo33_carport_north", pos: [26.8, 1.9, 27.0], target: [23.8, 2.2, 13.0], fov: 60 },
  // 03: 对照 #32 — 站在二号楼西墙旁朝西南望：办公楼无缝东墙、双高窗、蓝牌、半圆阳台与教职工车棚蓝牌
  { id: "03_photo32_office_south", pos: [29.5, 2.1, 20.8], target: [24.2, 2.3, 31.5], fov: 60 },
  // 04: 对照 #28/#29 — 二号楼西南铁门近景（含「七步洗手法」翼墙、尖头双开铁门、宣传栏起头）
  { id: "04_photo29_dorm2_gate", pos: [26.6, 2.0, 35.8], target: [32.5, 2.0, 33.8], fov: 58 },
  // 05: 对照 #34 — 沿宣传栏围墙朝东南望：4跨橱窗 + 中段真实镂空拱形花窗 + 尽头一号楼大门
  { id: "05_photo34_bulletin_wall", pos: [26.5, 2.2, 38.0], target: [32.0, 1.8, 53.0], fov: 58 },
  // 06: 对照 #38/#40 — 一号楼西停车场朝东偏北望：宣传栏南半、一号楼铁门直通一号楼南走廊、南门柱严丝合缝接球场栏杆
  { id: "06_photo40_dorm1_gate", pos: [21.5, 2.2, 58.2], target: [32.5, 2.1, 56.2], fov: 58 },
  // 07: 对照 DJI_0963_f2 — 办公楼北上空朝东南航拍：9.6m蓝白车棚、草坪粉红环道、二号楼与一号楼完整齐平围墙线
  { id: "07_aerial_dji0963", pos: [2.0, 24.0, 4.0], target: [28.0, 2.5, 34.0], fov: 56 },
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
    const outFile = path.join(OUT, `${s.id}.png`);
    fs.writeFileSync(outFile, Buffer.from(url.replace(/^data:image\/png;base64,/, ""), "base64"));
    console.log(`[qa] saved ${s.id}.png`);
  }

  console.log(`[qa] console errors: ${errors.length}`, errors);
  await browser.close();
} finally {
  if (serverChild) { try { serverChild.kill(); } catch {} }
}
