// tools/scene/verify_corridor.mjs
// 专门用于验收本轮重构（东校门—入口大道—实训大楼—珠乡园丁的摇篮）的 12 个同机位与全景渲染脚本。
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "corridor-qa");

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
  const noIntercept = process.argv.includes("--no-intercept");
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

  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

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
    const outFile = path.join(OUT, `${s.id}.png`);
    fs.writeFileSync(outFile, Buffer.from(url.split(",")[1], "base64"));
    console.log(`[qa] rendered ${s.id}.png`);
  }

  console.log(`[qa] done. consoleErrors=${errors.length}`, errors.length ? errors : "");
  await browser.close();
  if (serverChild) { try { serverChild.kill(); } catch {} }
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
