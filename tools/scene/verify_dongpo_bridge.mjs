// tools/scene/verify_dongpo_bridge.mjs
// 东坡亭 + 扁舟亭 + 东坡石拱桥 + 两岸护岸 10 机位高清视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "dongpo-bridge-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 对照 DJI_0301_f3 / DJI_0298_f2 — 东坡亭、扁舟亭、广场、白植草砖南岸与拱桥全景
  { id: "01_aerial_pavilions_bridge", pos: [-166, 22, 134], target: [-158, 2.0, 94], fov: 50 },
  // 02: 对照 DJI_0433_f3 / DJI_0432_f2 — 东坡亭重檐歇山飞檐、双龙正脊、前坪双六角花坛、南洋杉、苏轼像
  { id: "02_dongpo_front_aerial", pos: [-162, 13.5, 110], target: [-153.5, 3.2, 87], fov: 50 },
  // 03: 对照 EbjQ4ZGprVlh6 — 前厅抱厦近景（避开灌木，直看「東坡亭」古匾、双月洞门、两级石柱础、木椽条顶、正殿大拱门）
  { id: "03_dongpo_porch_moongate", pos: [-154.2, 2.2, 99.2], target: [-155.2, 2.4, 88.0], fov: 56 },
  // 04: 对照 EcjQ4ZGp0eExn — 望进东坡亭正殿内壁（苏东坡石刻立像、镜框、双横诗碑、砖红花窗、红方砖地）
  { id: "04_dongpo_hall_shrine", pos: [-155.0, 2.1, 90.2], target: [-155.0, 2.1, 80.0], fov: 54 },
  // 05: 对照 DTFRObGpNa2Rk — 东坡亭东南侧（廉政教育基地黑石碑、苏轼坐像、南洋杉、东廊）
  { id: "05_dongpo_east_edu_stele", pos: [-140.5, 3.2, 100.2], target: [-153.0, 2.2, 88.5], fov: 54 },
  // 06: 对照 DTU50cGp4OFlj — 扁舟亭南正门近景（三连拱券套框、翠绿双开门、「扁舟亭」匾额、「游客中心」竖牌、木花箱）
  { id: "06_bianzhou_front_closeup", pos: [-166.0, 2.2, 106.8], target: [-167.2, 2.4, 98.5], fov: 54 },
  // 07: 对照 sheet_01 [11] — 扁舟亭东三连拱外廊、镂空葫芦栏杆、立体拱环与绿窗
  { id: "07_bianzhou_east_arcade", pos: [-158.8, 2.4, 100.8], target: [-166.5, 2.4, 93.8], fov: 54 },
  // 08: 对照 DJI_0430_f2 — 东坡石拱桥北侧贴水仰视（透空单孔青石券拱、毛石桥身、花岗岩雕花石栏、莲花望柱、抱鼓石、五球玉兰灯）
  { id: "08_bridge_side_arch", pos: [-179.5, 1.8, 101.2], target: [-175.0, 0.2, 113.5], fov: 54 },
  // 09: 对照 DJI_0297_f1 — 跨桥西望（微拱桥面中黄线、雕花石栏杆、四盏五球玉兰灯、桥西白色配电房）
  { id: "09_bridge_deck_west", pos: [-161.5, 4.6, 110.0], target: [-180.5, 1.2, 116.5], fov: 54 },
  // 10: 对照 DJI_0301_f1 — 桥东北俯瞰（扁舟亭北顶、桥北红顶石栏、浅湾浮萍、桥东南白漆植草砖与盆栽带）
  { id: "10_bridge_shores_aerial", pos: [-185, 18, 95], target: [-162, 1.0, 106], fov: 52 },
  // 11: 复刻用户 5 红圈报错截图同款视角（一次性核对 5 处修复全部 100% 干净！）
  { id: "11_user_5circles_check", pos: [-168, 22, 132], target: [-138, 0.5, 96], fov: 50 },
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
