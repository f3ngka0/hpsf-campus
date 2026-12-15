// tools/scene/verify_west_canteen.mjs
// 饭堂区域 12 机位高清视觉 QA（逐张对照航拍与地面实拍）
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "west-canteen-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 对照 DJI_0302_f3 — 东坡湖上空斜俯瞰整个饭堂区（食堂+院子+长廊+老礼堂+蓝砖花坛+西门牌坊+桥头）
  { id: "01_aerial_overview", pos: [-175, 22, 118], target: [-226, 2.0, 86], fov: 54 },
  // 02: 对照 DJI_0983_f2 — 西南上空俯瞰三层学生食堂、东西外挂楼梯、洗手池与屋顶水箱
  { id: "02_canteen_main_aerial", pos: [-252, 20, 86], target: [-230, 4.0, 50], fov: 52 },
  // 03: 对照 #20（权重高）— 院内东侧人眼朝西看食堂、洗手池、橘黄青瓦配房与水泥院子
  { id: "03_canteen_court_ground", pos: [-206, 2.3, 74], target: [-235, 3.2, 68], fov: 58 },
  // 04: 对照 #17/#09 — 食堂东门正面（红棕花岗岩门套+示范食堂牌匾+白砖步台+砖红老球场）
  { id: "04_canteen_east_door", pos: [-204, 2.6, 52], target: [-215, 2.8, 49], fov: 56 },
  // 05: 对照 DJI_0429_f5 — 东北俯瞰橘黄青瓦配房、白色北厅、南大礼堂与院子
  { id: "05_wing_and_hall_aerial", pos: [-194, 20, 66], target: [-230, 2.5, 92], fov: 54 },
  // 06: 对照 DJI_0297_f3 & #29 — 桥西端朝西看老礼堂正面、蓝砖苏铁花坛、西门直道与配电房
  { id: "06_hall_east_planter", pos: [-184, 7.5, 118], target: [-222, 3.0, 118], fov: 56 },
  // 07: 对照 #28/#30 — 临湖蓝白瓷砖绿藤长廊内透视、彩花地面、白条凳与西侧红砖小径
  { id: "07_pergola_inside", pos: [-199.4, 2.1, 108.5], target: [-200.2, 1.8, 72.0], fov: 56 },
  // 08: 对照 #21/#14 — 沿湖红柱栏杆步道南望长廊、路灯与东坡石拱桥
  { id: "08_lakeside_walk_south", pos: [-195.6, 2.2, 59.0], target: [-194.8, 1.6, 102.0], fov: 54 },
  // 09: 对照 #02/#59 — 西门道路朝西近看「合浦县东坡亭景区」牌坊东面、铁门与南侧绿树
  { id: "09_west_gate_east", pos: [-232, 3.0, 126.5], target: [-247.3, 3.4, 126.8], fov: 52 },
  // 10: 对照 #69 — 校外朝东看牌坊西面金字红木匾「合浦县东坡亭景区」与琉璃瓦飞檐
  { id: "10_west_gate_west", pos: [-261, 3.2, 126.8], target: [-247.3, 4.0, 126.8], fov: 52 },
  // 11: 对照 #25/#27/#32 — 桥西端近看白瓷砖配电房、镀锌铁栅栏变压器院与东坡石拱桥衔接
  { id: "11_substation_and_bridge", pos: [-210, 4.5, 117.5], target: [-194, 2.0, 123.5], fov: 56 },
  // 12: 对照 DJI_0304_f1 — 食堂东北角大榕树、湖岸线与北侧未重建湖岸衔接核查
  { id: "12_north_shore_join", pos: [-228, 22, 74], target: [-204, 3.0, 44], fov: 54 },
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
