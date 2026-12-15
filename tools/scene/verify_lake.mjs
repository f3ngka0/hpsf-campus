// tools/scene/verify_lake.mjs — 8-angle real-photo-matched visual QA for Grove & Dongpo Lake
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "lake-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 1) 鸟瞰总览（复刻用户发来截图角度：从东北俯看小树林+东坡湖+荷花池+湖心亭+东坡亭+南湖）
  { id: "01_overview_lake_grove",   x: -92.0,  z: -48.0, yaw: 218.0, h: 36.0, pitchDeg: -26.0, fov: 56, w: 1280, hgt: 720 },
  // 2) 小树林内部望田汉亭+石碑+远处音乐亭（对应实拍机位 -112.5, -3.2 朝北）
  { id: "02_grove_tianhan_music",   x: -112.6, z: 2.5,   yaw: 354.0, h: 2.6,  pitchDeg: 5.0,   fov: 62, w: 1280, hgt: 720 },
  // 3) 音乐亭近景+拱门+棕竹+鹅卵石环路
  { id: "03_music_pavilion_ring",   x: -115.2, z: -18.8, yaw: 342.0, h: 2.5,  pitchDeg: 4.0,   fov: 62, w: 1280, hgt: 720 },
  // 4) 沿湖路望荷风拂柳亭+两座小拱桥+毛石挡土墙+陶红宝瓶柱（对应实拍 -122, 16 朝西南）
  { id: "04_lake_east_hefeng",      x: -120.0, z: 22.0,  yaw: 242.0, h: 2.5,  pitchDeg: 2.0,   fov: 64, w: 1280, hgt: 720 },
  // 5) 荷花池+柳堤斜卧垂柳+荷风亭/文化墙（对应航拍 DJI_0314 视角）
  { id: "05_lotus_willow_causeway", x: -124.0, z: 42.0,  yaw: 198.0, h: 8.5,  pitchDeg: -12.0, fov: 62, w: 1280, hgt: 720 },
  // 6) 东坡亭+扁舟亭正面+南洋杉+苏轼坐像（对应航拍 DJI_0298 视角）
  { id: "06_dongpo_bianzhou_front", x: -158.0, z: 118.0, yaw: 356.0, h: 12.0, pitchDeg: -20.0, fov: 62, w: 1280, hgt: 720 },
  // 7) 东坡石拱桥+南岸红雕塑+桥南相连南湖
  { id: "07_dongpo_bridge_south",   x: -136.0, z: 100.0, yaw: 205.0, h: 4.5,  pitchDeg: -6.0,  fov: 64, w: 1280, hgt: 720 },
  // 8) 东北角沙坑双杠/单杠/攀爬云梯健身区
  { id: "08_fitness_sandpit",       x: -68.5,  z: -45.5, yaw: 306.0, h: 2.4,  pitchDeg: -4.0,  fov: 62, w: 1280, hgt: 720 },
  // 9) 东坡桥俯瞰+桥南相连南湖全景
  { id: "09_bridge_south_overview", x: -158.0, z: 132.0, yaw: 315.0, h: 16.0, pitchDeg: -22.0, fov: 64, w: 1280, hgt: 720 },
  // 10) 复刻用户 QA 截图视角：俯瞰荷风岛 + 四座小拱桥 + 宽绿荫长堤 + 柳堤 + 图书馆白栏杆南花园
  { id: "10_user_qa_causeway_view", x: -155.0, z: -24.0, yaw: 184.0, h: 26.0, pitchDeg: -30.0, fov: 58, w: 1280, hgt: 720 },
  // 11) 复刻用户红圈楼梯实拍正面 (TWpCV050)：站在环湖路低位 (-0.95m) 人眼视角 (+1.6m → h=0.65) 正对 5 级双坡道石阶，左灰顶毛石墙+绿篱，右红顶毛石墙！
  { id: "11_user_grove_stairs",     x: -120.4, z: 24.2,  yaw: 70.0,  h: 0.65, pitchDeg: 1.0,   fov: 62, w: 1280, hgt: 720 },
  // 12) 复刻用户发来图2机位：沿下沉环湖路 (-0.95m) 人眼高度 (h=0.65) 向南看左侧高大毛石挡土墙+绿篱、右侧湖面与湖心亭
  { id: "12_user_lake_east_check",  x: -126.2, z: -5.4,  yaw: 193.0, h: 0.65, pitchDeg: -2.0,  fov: 62, w: 1280, hgt: 720 },
  // 13) 复刻用户发来图1机位：站在二教西步行道朝北看，验证小树林与二教完全齐平无突起！
  { id: "13_user_t2_west_flush",    x: -93.8,  z: 36.0,  yaw: 4.0,   h: 1.7,  pitchDeg: 0.0,   fov: 60, w: 1280, hgt: 720 },
  // 14) 复刻 DJI_0428_f3 视角：从二教西侧高地顺笔直步道往西西南直望湖心亭（验证左右双框同高+楼梯直对水面路）
  { id: "14_walkway_to_hefeng",     x: -96.5,  z: 17.5,  yaw: 255.0, h: 1.8,  pitchDeg: -4.0,  fov: 60, w: 1280, hgt: 720 },
  // 15) 复刻实拍 TWpCVE50 视角：站在下沉环湖路 (-0.95m) 楼梯南侧人眼视角 (h=0.65) 向南望，验证左侧红砖压顶毛石墙与右侧荷花池/栏杆
  { id: "15_south_rubble_lotus",    x: -117.6, z: 26.5,  yaw: 198.0, h: 0.65, pitchDeg: -2.0,  fov: 62, w: 1280, hgt: 720 },
  // 16) 俯瞰整个小树林 + 环湖路下沉高差 + 红圈楼梯 + 下框林地 + 东南主路衔接
  { id: "16_elevation_aerial",      x: -136.0, z: 8.0,   yaw: 132.0, h: 14.0, pitchDeg: -24.0, fov: 62, w: 1280, hgt: 720 },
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
    fs.writeFileSync(path.join(OUT, `${s.id}.png`), Buffer.from(url.replace(/^data:image\/png;base64,/, ""), "base64"));
    console.log(`[shot] ${s.id}`);
  }
  console.log(`[done] console errors: ${errors.length}`, errors);
  await browser.close();
} finally {
  if (serverChild) serverChild.kill();
}
