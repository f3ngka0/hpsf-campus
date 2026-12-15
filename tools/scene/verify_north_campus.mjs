// tools/scene/verify_north_campus.mjs
// 中山图书馆 + 北侧教工宿舍 1~7 + 湖西 + 艺术楼 + 东教工宿舍 + 12层教师公寓 + 全校大鸟瞰 14 机位视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "north-campus-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 对照 DJI_0311_f1 — 东南上空俯瞰中山图书馆主体、屋顶天窗阁楼、宝瓶栏杆、南花园与北岸浓荫
  { id: "01_library_aerial_se", pos: [-156, 18, -8], target: [-182, 4.0, -28], fov: 50 },
  // 02: 对照 #07/#14 — 中山图书馆北立面半圆弧拱门厅与半圆宝瓶小阳台正面
  { id: "02_library_north_arch", pos: [-183, 4.2, -46], target: [-182, 4.5, -28], fov: 50 },
  // 03: 对照 #10/#12 — 中山图书馆南立面双层方柱门廊、镂空花窗与文保青石牌
  { id: "03_library_south_porch", pos: [-180.5, 3.6, -12.5], target: [-182, 4.2, -26], fov: 54 },
  // 04: 湖西绿坡、羽毛球健身场、小白房与沿湖水泥步道北段衔接饭堂北岸
  { id: "04_west_shore_fitness", pos: [-228, 22, 18], target: [-244, 1.5, -18], fov: 56 },
  // 05: 对照 #11/#12/#13 — 北侧教工宿舍 1~4 号楼与斜向北校道人眼视角
  { id: "05_north_dorms_west", pos: [-252, 4.5, -34], target: [-202, 8.0, -60], fov: 56 },
  // 06: 北侧教工宿舍 4~7 号楼、北岸林荫道与操场西北角衔接俯瞰
  { id: "06_north_dorms_east", pos: [-170, 26, -38], target: [-126, 5.0, -86], fov: 54 },
  // 07: 对照 #01/#03 — 操场仰望艺术楼淡青绿主立面、屋顶「做21世纪新一代教师」大字与通信铁塔
  { id: "07_art_front_slogan", pos: [54, 6.0, -118], target: [54, 12.0, -150], fov: 54 },
  // 08: 对照 #04/#06/#07 — 艺术楼东南侧看竖排金字「艺术楼」、主门厅雨篷与蓝白小房
  { id: "08_art_east_title", pos: [92, 6.5, -120], target: [78, 8.0, -145], fov: 54 },
  // 09: 对照 #08/#09 — 东北高空俯瞰艺术楼北侧砖红坡屋顶附厅、主翼与操场
  { id: "09_art_aerial_redroof", pos: [74, 42, -196], target: [62, 6.0, -148], fov: 54 },
  // 10: 对照 #15/#16 — 操场望向北侧 9 层米白珊瑚红框架空教工宿舍
  { id: "10_teacher_east_9f", pos: [20, 6.5, -104], target: [14, 13.0, -138], fov: 52 },
  // 11: 对照 #17 — 南面仰望 12 层教师公寓高层暖杏橙白外框与屋顶现代空中廊架
  { id: "11_apartments_12f_front", pos: [74, 14.0, -112], target: [108, 18.0, -182], fov: 56 },
  // 12: 对照 #26/#30 — 实训大楼北侧停车场（黄线）、东北通道与教师公寓南院衔接
  { id: "12_training_north_parking", pos: [148, 22, -148], target: [114, 5.0, -166], fov: 56 },
  // 13: 全校东南高空大鸟瞰（检验全校 13 区域完整度与协调感）
  { id: "13_full_campus_aerial_se", pos: [195, 135, 190], target: [-45, 0, -25], fov: 48 },
  // 14: 全校西南高空大鸟瞰（检验东坡湖+饭堂+图书馆+北教工宿舍+操场+艺术楼+教师公寓）
  { id: "14_full_campus_aerial_sw", pos: [-265, 120, 175], target: [-60, 0, -45], fov: 48 },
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
