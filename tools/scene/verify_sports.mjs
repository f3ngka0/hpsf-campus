// 运动区复核。--preview 使用未集成包，--survey 附加 64 个地图点（含两张字形参考）。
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
  { id: "11_west_fitness", x:-70.2,z:-44.95,yaw:322.2,h:1.7,pitchDeg:-6,fov:54,w:1280,hgt:720 },
  // 12) 看操场东半圆望向「发展体育运动 增强人民体质」双面碑、东弧护栏与实训大楼的无缝衔接
  { id: "12_track_east_cradle",       x: 56.0,  z: -80.0, yaw: 88.0,  h: 2.4,  pitchDeg: 4.0,   fov: 62, w: 1280, hgt: 720 },
  // 13) 复刻用户红圈图 1 视角：西北俯看舞台西壁门洞与由南向北楼梯、西内壁透光窗、升旗台与南洋杉、以及宽阔通畅的中轴主校道！
  { id: "13_user_check_west_mainroad", x: -24.0, z: -56.0, yaw: 146.0, h: 12.5, pitchDeg: -16.0, fov: 58, w: 1280, hgt: 720 },
  // 14) 复刻用户红圈图 2 视角：东北俯看舞台东翼纯白小屋、唯一一条由东向西斜升楼梯与白斜栏板、东敞开门洞与东平顶小房！
  { id: "14_user_check_east_stairs",   x: 34.0,  z: -56.0, yaw: 222.0, h: 12.5, pitchDeg: -16.0, fov: 56, w: 1280, hgt: 720 },
  // 15) 舞台台面视角望向西内壁：验证真挖空门洞直通西楼梯、两扇透光大窗看外面篮球场、无后门干净白后墙！
  { id: "15_stage_interior_openings",  x: 10.5,  z: -33.5, yaw: 256.0, h: 2.7,  pitchDeg: -2.0,  fov: 66, w: 1280, hgt: 720 },
];
const detail = [
  ["16_hall_long",-14,-10.7,90,1.76,11,62],
  ["17_hall_wall",4.3,-12.8,0,1.76,12,58],
  ["18_roof",0.75,-14,0,1.8,69,74],
  ["19_hall_door",4.7,-9,180,1.76,11,54],
  ["20_office",-11.52,-29.52,180,1.75,-8,70],
  ["21_lighting",1.95,-30.31,72,2.65,66,78],
  ["22_pit",-48.5,-50.7,37,1.74,-12,62],
  ["23_circle",-51.2,-84,90,1.76,-9,56],
  ["24_sectors",-78.4,-84,90,1.76,-3,49],
  ["25_south",4.7,31,0,1.7,9,46],
  ["26_facade",4.7,11.5,0,1.76,15,55],
  ["27_stage",4.7,-73,180,1.72,6,39],
  ["28_east",31.8,-31.8,260,1.8,9,57],
  ["29_walk",25.25,0.26,270,1.6,0,56],
  ["30_stage_e",-2.3,-32.5,92,2.6,7,54],
  ["31_east_table",10,-13.5,90,1.76,12,61],
  ["32_track",3.5,-50,0,126,-80,62],
  ["33_backboard",-32.4,-18.5,180,1.62,8,48],
  ["34_bend",-59.9,-42.3,289,1.68,-2,53],
  ["35_annex_w",-11.4,-42,180,1.7,6,57],
  ["36_court_edge",-59.2,-40.9,270,1.7,-6,57],
  ["37_apron",24.6,-39.6,180,1.72,6,58],
  ["38_windows",-3.0,-31.3,270,2.74,6,69],
];
for (const [id,x,z,yaw,h,pitchDeg,fov] of detail) SHOTS.push({id,x,z,yaw,h,pitchDeg,fov,w:1280,hgt:720});
if (process.argv.includes("--survey")) {
  // 标注对照表中体育馆、操场、舞台依次排列，地图仅有平面位置和方位角。
  const poses = [
    [19.7,-42.88,178.1],
    [32.03,-32.18,270],
    [-24.73,-38.4,88.8],
    [0.75,-14.14,0],
    [-8.53,-33.91,0],
    [-13.86,-12.61,89.2],
    [19.5,-14.04,358.3],
    [4.69,-13.12,0],
    [9.34,-12.3,270],
    [4.96,-5.27,181.5],
    [14.15,-12.1,239.9],
    [16.8,-11.79,182.7],
    [-25.78,-47.98,129.5],
    [-14.78,-37.27,182.2],
    [-21.97,15.73,14],
    [-14.66,2.09,43],
    [-9.32,2.29,316.5],
    [3.52,28.37,357.7],
    [18.93,1.3,40],
    [-3.92,-36.44,79.6],
    [32.34,-43.55,251.5],
    [14.16,-44.34,176.8],
    [-25.36,-42.96,162.8],
    [-34.25,-9.96,88.8],
    [3.69,5.06,0],
    [-3.62,-32.68,86.9],
    [43.05,-24.78,273.4],
    [-28.55,-13.12,180],
    [28.89,-43.75,240.7],
    [32.44,-38.81,272],
    [-27.89,-36.24,89.2],
    [1.95,-30.31,72.3],
    [25.27,-1.26,265.2],
    [1.36,24.03,5.4],
    [-59.9,-16.48,93.4],
    [89.26,-83.6,0],
    [98.03,-79.88,268.3],
    [33.39,-12.65,45.8],
    [-67.03,-47.97,51.5],
    [-70.2,-44.95,322.2],
    [-57.36,-62.68,346.5],
    [-54.34,-50.68,274],
    [-58.52,-43.62,271.1],
    [-87.79,-84,90],
    [-67.46,-86.17,0],
    [-62.41,-87.47,71.6],
    [-86.63,-42.85,4.3],
    [94.89,-81.42,0],
    [-12.52,-54.69,173.5],
    [110.19,-173.75,216.2],
    [89.97,-73.8,26.3],
    [87.53,-81.86,88],
    [44.82,-38.98,40.8],
    [-20.82,-25.66,36.6],
    [88.9,-77.2,52.7],
    [66.99,-80.1,90],
    [56.32,-5.48,261.4],
    [92.65,-77.3,0],
    [-41.15,-45.35,88.5],
    [-12.3,-41.6,183],
    [-14.11,-54.14,175.1],
    [6.88,-55.68,182.6],
    [6.66,-49.43,183.5],
    [-11.19,-44.83,148.2],
  ];
  for (const [i,[x,z,yaw]] of poses.entries()) {
    SHOTS.push({id:"P"+String(i).padStart(2,"0"),x,z,yaw,h:i===49?45:i===19||i===25||i===31?2.65:1.7,
      pitchDeg:({3:70,25:47,31:70,49:-21})[i]??0,fov:54,w:960,hgt:540});
  }
}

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

  if (process.argv.includes("--preview")) {
    await page.route("**/models/campus.glb.gz.js*", route => route.fulfill({
      path:path.join(HERE,"out","sports.js"),contentType:"application/javascript",
    }));
  }
  await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__CAMPUS__ && window.__CAMPUS__.ready === true, null, { timeout: 180000 });
  await sleep(400);

  await page.evaluate(() => {
    document.querySelectorAll("#loader, .pop-panel, .radar, .key-hint, .labels, #ui, .world-pins").forEach((el) => (el.style.display = "none"));
    const w = window.__HEPU_SCENE__?.world;
    if (w && w.setTime) w.setTime("day");
  });

  const only = process.argv.find(a=>a.startsWith("--only="))?.slice(7).split(",");
  for (const s of SHOTS) {
    if (only && !only.includes(s.id.split("_")[0])) continue;
    const url = await page.evaluate((s) => {
      const world = window.__HEPU_SCENE__.world;
      const cam = world.camera;
      const yaw = (s.yaw * Math.PI) / 180;
      const pitch = ((s.pitchDeg ?? 0) * Math.PI) / 180;
      if (world.renderer.domElement.width !== s.w) world.renderer.setSize(s.w,s.hgt,false);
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
  if (errors.length) process.exitCode=1;
} finally {
  if (serverChild) serverChild.kill();
}
