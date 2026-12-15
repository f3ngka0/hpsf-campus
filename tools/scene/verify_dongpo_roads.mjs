// tools/scene/verify_dongpo_roads.mjs
// 东坡亭+扁舟亭+柳堤+拱桥重整 + 全校道路质感升级 12 机位高清视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "dongpo-roads-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 对照 DJI_0300_f1 — 低空斜俯瞰广场、扁舟亭、东坡亭、东坡石拱桥、白植草砖南岸
  { id: "01_aerial_dongpo_plaza", pos: [-138, 19, 122], target: [-168, 1.0, 99], fov: 50 },
  // 02: 对照 DJI_0432_f3 — 东坡亭屋顶/抱厦零穿模、右六角花坛正中南洋杉、鹅卵石甬道、前坪小块绿地
  { id: "02_dongpo_front_overhead", pos: [-160, 14, 108], target: [-153, 2.5, 89], fov: 50 },
  // 03: 对照 DJI_0435_f1 — 东坡亭东侧笔直水泥大步道、苏轼像与唯一后碑、路牌小草角、荷花池转角墩
  { id: "03_dongpo_east_walk_sushi", pos: [-141, 12, 110], target: [-149, 1.5, 91], fov: 50 },
  // 04: 对照 #01/#03 — 东坡亭北面浅灰方砖大庭院、0.9m水泥散水、石凳、北岸古榕（确认绝非绿草地！）
  { id: "04_dongpo_north_courtyard", pos: [-144.2, 2.5, 76.2], target: [-158, 1.6, 75.5], fov: 54 },
  // 05: 对照 #04/#14 — 东坡亭西面与扁舟亭之间方砖庭院（确认 3m+ 净距、石砖铺地、零穿模！）
  { id: "05_dongpo_west_bianzhou_court", pos: [-166.5, 3.0, 77.5], target: [-166.0, 1.6, 94.0], fov: 54 },
  // 06: 对照 #02/#48 — 东侧水泥步道北望柳堤菱形路 + 植草石砖带 + 2 棵细树（确认无杂树挡路、非绿草地！）
  { id: "06_willow_to_east_walk", pos: [-145.2, 2.2, 92.5], target: [-144.8, 1.2, 66.0], fov: 54 },
  // 07: 对照 DJI_0300_f1 & #125 — 石拱桥+桥东北水边红顶栏杆+4盏五球玉兰灯+扁舟亭正门直通广场
  { id: "07_bridge_and_ne_rail", pos: [-188, 16, 96], target: [-168, 1.0, 108], fov: 52 },
  // 08: 对照用户 5 红圈全景 — 核对红雕塑、蓝导览牌离墙零穿模、全广场整块平顺水泥硬地、南湖无缝
  { id: "08_south_wall_sculp_map", pos: [-168, 22, 134], target: [-138, 0.5, 96], fov: 50 },
  // 09: 对照 DJI_0436_f2 — 南侧东西主校道人眼视角（水泥板缝质感、立体路缘石、压花灰方砖人行道、游乐场、文化墙）
  { id: "09_road_south_boulevard", pos: [-96, 2.2, 95.2], target: [-42, 1.8, 95.2], fov: 52 },
  // 10: 东侧大王椰子校道人眼视角（升级后真实水泥路面 + 红砖人行道 + 植草砖人行道 + 路缘石）
  { id: "10_road_east_avenue", pos: [97.3, 2.4, 72], target: [97.3, 2.0, 10], fov: 52 },
  // 11: 东校门与题字碑广场人眼视角（升级后真实水泥前坪与校道质感）
  { id: "11_road_east_gate", pos: [135, 3.2, -55.0], target: [98, 2.4, -55.0], fov: 52 },
  // 12: 中区东坡井与办公楼前广场道路人眼视角（方砖林荫道与水泥车行道接驳）
  { id: "12_road_central_junction", pos: [-4, 2.8, 95.2], target: [-56, 2.2, 91.0], fov: 52 },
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
