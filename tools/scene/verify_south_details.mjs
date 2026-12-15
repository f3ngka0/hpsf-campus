// tools/scene/verify_south_details.mjs
// 附中教学楼穿堂通道 + 综合楼圆厅/东西楼梯口/骑楼门窗/内院标语 + 学生宿舍四号楼大门 8 机位高清视觉 QA
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "south-details-qa");
fs.mkdirSync(OUT, { recursive: true });

const SHOTS = [
  // 01: 对照用户截图 — 俯视附中教学楼(无穿模树)、综合楼圆厅与四号宿舍楼全景
  { id: "01_user_overview", pos: [-6, 15.5, 86], target: [-14, 4.5, 134], fov: 56 },
  // 02: 对照 #59 — 附中教学楼北侧校道正对穿堂大通道、4级宽台阶、浅蓝门廊与白色竖格栅
  { id: "02_fuzhong_north_passage", pos: [-15.5, 2.5, 90.5], target: [-15.5, 2.8, 114.0], fov: 56 },
  // 03: 对照 #37 — 中庭朝北穿望附中教学楼穿堂通道直达校道 + 左侧银色伸缩铁门
  { id: "03_fuzhong_south_thru", pos: [-15.5, 2.2, 123.5], target: [-15.5, 2.1, 98.0], fov: 56 },
  // 04: 对照 #53 — 综合楼圆厅完全敞开柱廊大厅 + 壁画展墙 + 左侧东楼梯口 + 右侧直通内院标语
  { id: "04_comp_rotunda_lobby", pos: [6.5, 2.6, 134.5], target: [-11.5, 2.5, 133.5], fov: 58 },
  // 05: 对照 #50/#48 — 综合楼东翼骑楼敞开楼梯口 #1 + 1F 灰蓝漆门/防盗网大窗/落水管/花池
  { id: "05_comp_east_arcade_stair", pos: [5.5, 2.6, 146.5], target: [-6.5, 2.5, 148.5], fov: 58 },
  // 06: 对照 #13/#36 — 综合楼中庭朝西看西翼 2F~5F 四排红字校训标语 + 1F 骑楼门窗 + 2F/3F 天桥
  { id: "06_comp_courtyard_slogans", pos: [-14.0, 4.2, 124.2], target: [-35.5, 6.2, 123.8], fov: 58 },
  // 07: 对照 #32/#65 — 综合楼西翼北端敞开式楼梯口 #2 近景（踏步/扶手/斜底板/双红灭火器）
  { id: "07_comp_west_stair2", pos: [-26.5, 2.2, 121.0], target: [-38.5, 2.0, 120.5], fov: 52 },
  // 08: 对照 #47/#52 — 南校道朝南直视学生宿舍四号楼 4 扇铁艺+银灰钢板大门、双蓝框楼梯间、公告栏与空调外机
  { id: "08_dorm4_main_gate", pos: [3.2, 2.8, 152.0], target: [4.0, 4.5, 175.4], fov: 56 },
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
