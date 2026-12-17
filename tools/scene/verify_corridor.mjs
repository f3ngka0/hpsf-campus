// tools/scene/verify_corridor.mjs
// 专门用于验收本轮重构（东校门—入口大道—实训大楼—珠乡园丁的摇篮）的 12 个同机位与全景渲染脚本。
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const gate = process.argv.includes("--gate");
const training = process.argv.includes("--training");
const OUT = path.join(HERE, "out", training ? "training-qa" : gate ? "gate-qa" : "corridor-qa");

// P1 和 P2 是重复画面。标注相机及按照片可见地物修正的近景分开保存。
const GATE_SHOTS = [
  ["P0",186.19,-76.38,270.8,1.6,6,90,360,800],
  ["P1",169.73,-79.11,255.3,1.6,13,56,540,720],
  ["P2",170.32,-75.1,288.1,1.6,13,56,540,720],
  ["P3",98.03,-67.61,145.9,1.6,6,56],
  ["P4",98.73,-60.32,59.9,1.6,6,54],
  ["P5",102.59,-64.62,66.4,1.6,2,54],
  ["P6",108.04,-69.44,295.9,1.6,4,48],
  ["P7",98.91,-91.01,118.1,1.6,6,52],
  ["P8",149.28,-70.63,337.3,1.6,10,54],
  ["P9",158.23,-72.11,0,1.6,4,52],
  ["P10",100.23,-147.23,83.7,1.6,3,54],
  ["front",169,-74.5,279,1.65,13,56,600,800],
  ["arch",166.97,-77.09,268,9,-4,21,960,540],
  ["street",175,-77.5,270,1.35,7,34,960,540],
  ["roof",168,-77.5,270,34,-53,35,960,540],
  ["yard",151,-77.5,270,27,-61,43,960,540],
  ["booth",144,-74.8,328,1.6,12,57],
  ["jamb",149.4,-74.28,353,1.6,4,56],
  ["walk",101.4,-74.1,86,1.6,4,52],
  ["paving",100.8,-74.65,121,1.55,5,54],
  ["plaza",99.6,-90.1,104,1.65,6,49],
  ["monument",105,-74.2,287,1.65,3,49],
  ["track",82,-78,90,1.65,3,52],
  ["corner",100.8,-75.8,112,1.65,6,50],
  ["gateWest",101,-77.5,90,1.65,4,48],
  ["gateEast",179,-77.5,270,14,-16,32,960,540],
].map(([id,x,z,yaw,h,pitchDeg,fov,w=800,hgt=600]) => ({id,x,z,yaw,h,pitchDeg,fov,w,hgt}));

// 实训楼 CSV 原始机位。俯仰、照片高度和视角按画面估计。
const TRAINING_SHOTS = [
  ["P00",100.94,-82.11,58,1.66,18,66],
  ["P01",107.26,-76.38,33,1.66,18,61],
  ["P02",40.47,-107.8,85,1.66,7,36],
  ["P03",92.24,-86.06,19.3,1.66,23,59],
  ["P04",-6.96,-100.09,75.3,1.66,5,24],
  ["P05",106.42,-90.61,34,1.66,33,76,540,810],
  ["P06",114.88,-158.97,178.8,36,-28,56],
  ["P07",100.87,-93.77,88.6,1.66,7,57],
  ["P08",98.37,-140.99,177.8,35,-24,60],
  ["P09",103.74,-144.15,180,37,-21,59],
  ["P10",96.04,-125.38,82.1,1.66,7,51],
  ["P11",63.8,-105.43,90.5,1.66,10,42],
  ["P12",102.13,-119.65,83.7,1.66,14,58],
  ["P13",112.6,-89.22,355.5,1.66,4,62],
  ["P14",137.04,-160.16,230.2,1.66,28,77,540,810],
  ["P15",122.81,-87.25,358.3,1.66,38,79],
  ["P16",118.86,-86.46,317,1.66,22,62],
  ["P17",116.29,-83.89,60.9,1.66,21,62],
  ["P18",36.17,-116.29,89.5,1.66,6,29],
  ["P19",134.6,-88.04,291.1,1.66,12,62],
  ["P20",93.7,-100.68,85.6,1.66,10,59],
  ["Gate10",100.23,-147.23,83.7,1.6,3,54],
  ["west",59,-122.6,90,1.67,10,35],
  ["library",99,-118.5,69,1.64,12,52],
  ["garage",99.8,-147.6,89,1.6,4,56],
  ["roof",122.8,-167.3,180,40,-36,55],
  ["plaza",108,-76,32,1.63,24,67],
  ["canopy",131.58,-85.42,316,1.64,12,61],
  ["ramp",104,-91.8,78,1.58,5,55],
  ["south",122.8,-72,0,1.6,20,58],
  ["front",122.8,-85,0,1.6,11,66],
  ["roofSW",95,-75,35,36,-30,53],
  ["lot",138.5,-159,232,1.65,8,55],
  ["north",140.3,-161.4,213,1.68,28,75,600,900],
  ["backs",144,-157,203,10,-9,60],
  ["alley",139.7,-151.9,181,1.68,6,56],
  ["booth",135.3,-84.2,318,1.64,9,67],
  ["sill",101.2,-115,76,1.58,13,52],
  ["access",109,-158,145,4,-4,57],
  ["top",121,-127,0,73,-82,66],
].map(([id,x,z,yaw,h,pitchDeg,fov,w=960,hgt=640])=>({id,x,z,yaw,h,pitchDeg,fov,w,hgt}));

const SHOTS = [
  // 1) 复现用户原图鸟瞰角度（东偏南俯看校门、大道、实训大楼与摇篮牌匾）
  { id: "01_overview_user", x: 186.0, z: -48.0, yaw: 304.0, h: 32.0, pitchDeg: -32.0, fov: 46, w: 1280, hgt: 800 },
  // 2) 无人机正面低飞望进校门直看「珠乡园丁的摇篮」（对应 DJI_0459_f2 / DJI_0278_f1）
  { id: "02_gate_front_drone", x: 175.0, z: -77.5, yaw: 270.0, h: 9.5, pitchDeg: -10.0, fov: 50, w: 1280, hgt: 720 },
  // 3) 门外人眼近景仰拍（对应 校门[1]）
  { id: "03_gate_closeup_east", x: 168.5, z: -77.8, yaw: 266.0, h: 1.7, pitchDeg: 9.0, fov: 62, w: 960, hgt: 1200 },
  // 4) 门内广场东望校门背面+红砖道+红瓦长廊+老灰楼+九球灯（对应 校门[4][7]）
  { id: "04_plaza_looking_east", x: 103.5, z: -83.5, yaw: 82.0, h: 1.75, pitchDeg: 3.5, fov: 56, w: 1280, hgt: 860 },
  // 5) 门卫岗亭旁西北望向道闸、椰树与实训大楼（对应 校门[8]）
  { id: "05_gate_inside_nw", x: 143.5, z: -75.0, yaw: 322.0, h: 1.65, pitchDeg: 8.5, fov: 58, w: 1280, hgt: 860 },
  // 6) 门洞内朝北看北墩 5 铜牌与绿框窗+行人栏门（对应 校门[9]）
  { id: "06_gate_inner_plaques", x: 148.8, z: -76.5, yaw: 350.0, h: 1.65, pitchDeg: 4.0, fov: 56, w: 1280, hgt: 860 },
  // 7) 实训大楼正南立面视角（对应 实训大楼[17] (122.81,-87.25)，避开椰树干）
  { id: "07_training_south_front", x: 122.8, z: -84.2, yaw: 0.0, h: 1.7, pitchDeg: 22.0, fov: 62, w: 1280, hgt: 860 },
  // 8) 操场向东看实训大楼西立面与「图书馆」入口（对应 实训大楼[2]）
  { id: "08_training_west_track", x: 64.0, z: -120.0, yaw: 90.0, h: 1.8, pitchDeg: 7.0, fov: 50, w: 1280, hgt: 800 },
  // 9) 正面看「珠乡园丁的摇篮」与两侧大树、三层花带（对应 校门[6] / 操场正面）
  { id: "09_monument_east_zhu", x: 103.5, z: -78.2, yaw: 270.0, h: 1.65, pitchDeg: 3.0, fov: 56, w: 1280, hgt: 800 },
  // 10) 操场看背面「发展体育运动 增强人民体质」与椭圆护栏（对应 操场背面）
  { id: "10_monument_west_mao", x: 82.5, z: -78.2, yaw: 90.0, h: 1.65, pitchDeg: 3.0, fov: 56, w: 1280, hgt: 800 },
  // 11) 无人机西南偏高俯看实训大楼屋顶水塔、前广场与车位（对应 DJI_0443_f2）
  { id: "11_training_aerial", x: 96.0, z: -72.0, yaw: 30.0, h: 34.0, pitchDeg: -26.0, fov: 48, w: 1280, hgt: 720 },
  // 12) 无人机从操场上空向东全景俯瞰整条走廊（对应 DJI_0451.JPG）
  { id: "12_corridor_aerial_west", x: 52.0, z: -90.0, yaw: 90.0, h: 32.0, pitchDeg: -22.0, fov: 54, w: 1280, hgt: 720 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const noIntercept = training || gate || process.argv.includes("--no-intercept");
  const modelPath = path.join(HERE, "out", "campus.glb.gz.js");
  const dataPath = path.join(HERE, "out", "campus.corridor.js");
  fs.mkdirSync(OUT, { recursive: true });

  const port = 8123;
  let base = `http://127.0.0.1:${port}`;
  let serverChild = null;
  const up = async (u) => {
    try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 2000); const r = await fetch(u, { signal: c.signal }); clearTimeout(t); return r.ok; } catch { return false; }
  };
  if (!(await up(`${base}/index.html`))) {
    serverChild = spawn(process.execPath, ["tools/scene/qa/serve.mjs", String(port)], { cwd: path.resolve(HERE, "../.."), stdio: "ignore", windowsHide: true });
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline && !(await up(`${base}/index.html`))) await sleep(350);
    if (!(await up(`${base}/index.html`))) throw new Error(`cannot start local server on ${port}`);
    console.log(`[site] started serve.mjs on ${port}`);
  }

  let browser;
  try {
    browser = await chromium.launch({
      channel: "msedge",
      headless: true,
      args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

    if ((gate || training) && process.argv.includes("--preview")) {
      await page.route("**/models/campus.glb.gz.js*", route => route.fulfill({
        path: path.join(HERE,"out",training ? "training.js" : "entrance.js"), contentType:"application/javascript",
      }));
    }
    if (!noIntercept) {
      const modelBody = fs.readFileSync(modelPath, "utf8");
      const dataBody = fs.readFileSync(dataPath, "utf8");
      await page.route("**/models/campus.glb.gz.js*", (r) => r.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", body: modelBody }));
      await page.route("**/data/campus.js*", (r) => r.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", body: dataBody }));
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
    for (const s of training ? TRAINING_SHOTS : gate ? GATE_SHOTS : SHOTS) {
      if (only && !only.includes(s.id)) continue;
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
      fs.writeFileSync(outFile, Buffer.from(url.split(",")[1], "base64"));
      console.log(`[qa] rendered ${s.id}.png`);
    }

    console.log(`[qa] done. consoleErrors=${errors.length}`, errors.length ? errors : "");
    if (errors.length) process.exitCode = 1;
  } finally {
    await browser?.close();
    serverChild?.kill();
  }
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
