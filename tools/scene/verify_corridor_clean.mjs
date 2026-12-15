// tools/scene/verify_corridor_clean.mjs
// 体育馆-办公楼-一二三号宿舍楼夹道 6 机位高清视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "corridor-clean-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 精准对照用户高空俯视角（西朝东俯视体育馆、办公楼、一二三号楼夹道全貌！）
  { id: "01_user_topdown", pos: [-8, 72, 22], target: [34, 2, 22], fov: 56 },
  // 02: 对照 DJI_0445_f2 — 办公楼北上空朝南俯瞰草坪、归位后的教职工车棚与笔直夹道
  { id: "02_aerial_lawn_carport", pos: [14, 28, -2], target: [26, 2, 30], fov: 56 },
  // 03: 对照 #33 — 站在南北夹道上朝北望：左教职工车棚抬高台、中笔直通道、右三号楼充电棚与草坪大树
  { id: "03_lane_look_north", pos: [27.4, 2.2, 37.5], target: [25.8, 2.2, 12.0], fov: 58 },
  // 04: 对照 #32 — 站在二号楼门口朝西南望：办公楼连续东墙底座/高窗/蓝牌、教职工车棚蓝牌与二号楼西墙
  { id: "04_office_east_carport", pos: [28.6, 2.3, 32.5], target: [22.8, 2.4, 24.5], fov: 58 },
  // 05: 对照 #17/#08 — 体育馆东南敞开路口看充电棚、西北镂空铁门与水塔小院全景
  { id: "05_gym_se_shed_yard", pos: [27.6, 3.2, -9.2], target: [29.6, 2.0, 6.0], fov: 58 },
  // 06: 对照 #40/#38 — 办公楼东南角朝东北看清爽的一号楼西停车场、宣传栏围墙与 4 棵整齐大树
  { id: "06_dorm1_park_trees", pos: [19.5, 2.8, 59.5], target: [30.5, 2.8, 48.0], fov: 58 },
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
