// tools/scene/verify_sports.mjs — 12-angle real-photo-matched visual QA for Round 6 (Gymnasium, Open Stage, Track & 7 Courts)
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "sports-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 1) 复刻 DJI_0975_f5：东北高空俯瞰体育馆双坡顶 + 露天舞台 + 两翼小房 + 升旗台与南洋杉 + 东西篮球场 + 跑道
  { id: "01_aerial_gym_stage_courts", x: 46.0,  z: -68.0, yaw: 222.0, h: 28.0, pitchDeg: -26.0, fov: 56, w: 1280, hgt: 720 },
  // 2) 复刻 EaUw4：从办公楼北侧对称绿地向正北望体育馆南立面（「体育馆」红字、紧闭白大门、鹅卵石石径）
  { id: "02_gym_south_front",         x: 4.5,   z: 22.0,  yaw: 0.0,   h: 2.2,  pitchDeg: 6.0,   fov: 62, w: 1280, hgt: 720 },
  // 3) 复刻 DJI_0426_f2 / DWkw4：从操场中央向正南望露天舞台正面、两翼小房、升旗台与南洋杉
  { id: "03_stage_front_north",       x: 4.7,   z: -66.0, yaw: 180.0, h: 6.5,  pitchDeg: -5.0,  fov: 58, w: 1280, hgt: 720 },
  // 4) 复刻 Ea0w4（高权重）：从西侧近看三层暗红花岗岩升旗台、国旗、大南洋杉、体育协会西小房与红棕低护栏
  { id: "04_flag_annex_west",         x: -28.0, z: -36.5, yaw: 90.0,  h: 2.0,  pitchDeg: 8.0,   fov: 62, w: 1280, hgt: 720 },
  // 5) 复刻 EV0w4 / Eakw4：从西北望体育馆西山墙 7 组水泥垂直遮阳格栅、6 块彩色黑板报与西侧小房
  { id: "05_gym_west_boards_fins",    x: -31.0, z: -26.0, yaw: 118.0, h: 2.4,  pitchDeg: 6.0,   fov: 62, w: 1280, hgt: 720 },
  // 6) 复刻 EZUw4 / BSVB1：从东北望东侧纯白凸出小屋、外楼梯、东平顶小房与体育馆东山墙
  { id: "06_stage_east_whitehouse",   x: 34.0,  z: -42.0, yaw: 235.0, h: 2.6,  pitchDeg: 6.0,   fov: 60, w: 1280, hgt: 720 },
  // 7) 复刻 DJI_0967_f4：俯瞰西半圆跳远沙坑、铅球圈、西南器械场小凳子、西侧 4 篮球场及北缘 5 棵实拍树
  { id: "07_track_west_sandpit_bars", x: -42.0, z: -84.0, yaw: 215.0, h: 24.0, pitchDeg: -26.0, fov: 60, w: 1280, hgt: 720 },
  // 8) 高空全景俯瞰整个 177×87m 标准操场（矩形绿草+两头红塑胶+双球门+西红棕围栏+北银灰围栏+体育馆全貌）
  { id: "08_track_overview_full",     x: 4.0,   z: -165.0, yaw: 180.0, h: 52.0, pitchDeg: -30.0, fov: 62, w: 1280, hgt: 720 },
  // 9) 复刻 CTk1N：地面视角看西侧 4 座青绿+粉红篮球场、蓝色单臂透明玻璃篮球架与二教北侧衔接
  { id: "09_west_courts_close",       x: -22.0, z: -22.0, yaw: 268.0, h: 2.2,  pitchDeg: 0.0,   fov: 64, w: 1280, hgt: 720 },
  // 10) 复刻 EYkw4 / EZ0w4：看东侧 3 座篮球场、体育馆东山墙遮阳格栅与蓝牌、以及三号楼北银灰铁艺围栏衔接
  { id: "10_east_courts_fence",       x: 54.0,  z: -14.0, yaw: 268.0, h: 2.4,  pitchDeg: 4.0,   fov: 64, w: 1280, hgt: 720 },
  // 11) 复刻 Bck1N：正对正西弯道外树荫下的第二处单杠/爬杆沙坑与红棕弯道围栏
  { id: "11_west_hidden_pit",         x: -88.0, z: -70.0, yaw: 344.0, h: 2.4,  pitchDeg: -5.0,  fov: 64, w: 1280, hgt: 720 },
  // 12) 看操场东半圆望向「发展体育运动 增强人民体质」双面碑、东弧护栏与实训大楼的无缝衔接
  { id: "12_track_east_cradle",       x: 56.0,  z: -80.0, yaw: 88.0,  h: 2.4,  pitchDeg: 4.0,   fov: 62, w: 1280, hgt: 720 },
  // 13) 复刻用户红圈图 1 视角：西北俯看舞台西壁门洞与由南向北楼梯、西内壁透光窗、升旗台与南洋杉、以及宽阔通畅的中轴主校道！
  { id: "13_user_check_west_mainroad", x: -24.0, z: -56.0, yaw: 146.0, h: 12.5, pitchDeg: -16.0, fov: 58, w: 1280, hgt: 720 },
  // 14) 复刻用户红圈图 2 视角：东北俯看舞台东翼纯白小屋、唯一一条由东向西斜升楼梯与白斜栏板、东敞开门洞与东平顶小房！
  { id: "14_user_check_east_stairs",   x: 34.0,  z: -56.0, yaw: 222.0, h: 12.5, pitchDeg: -16.0, fov: 56, w: 1280, hgt: 720 },
  // 15) 舞台台面视角望向西内壁：验证真挖空门洞直通西楼梯、两扇透光大窗看外面篮球场、无后门干净白后墙！
  { id: "15_stage_interior_openings",  x: 10.5,  z: -33.5, yaw: 256.0, h: 2.7,  pitchDeg: -2.0,  fov: 66, w: 1280, hgt: 720 },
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
      const tx = s.x + Math.sin(yaw) * Math.cos(pitch) * 60;
      const ty = s.h + Math.sin(pitch) * 60;
      const tz = s.z - Math.cos(yaw) * Math.cos(pitch) * 60;
      cam.lookAt(tx, ty, tz);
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
