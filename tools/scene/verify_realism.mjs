// tools/scene/verify_realism.mjs
// 9 组全景/校门/东坡湖/拱桥水面/办公楼庭院/操场体育馆/南院综合楼/林荫步道/黄昏 写实对比截图
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const tag = process.argv[2] || "before";
const OUT = path.resolve("out/realism-qa", tag);
fs.mkdirSync(OUT, { recursive: true });

const VIEWS = [
  { name: "01_aerial_overview", pos: [215, 135, 220], target: [-45, 4, 20], fov: 46, dusk: false },
  { name: "02_east_gate_training", pos: [176, 15, -30], target: [118, 10, -82], fov: 50, dusk: false },
  { name: "03_dongpo_lake_pavilions", pos: [-112, 13, 18], target: [-182, 3, 74], fov: 52, dusk: false },
  { name: "04_dongpo_bridge_water", pos: [-148, 9, 136], target: [-194, 3, 108], fov: 52, dusk: false },
  { name: "05_office_courtyard_trees", pos: [34, 12, 62], target: [-8, 7, 30], fov: 52, dusk: false },
  { name: "06_sports_track_gym", pos: [-55, 22, -24], target: [-14, 6, -98], fov: 52, dusk: false },
  { name: "07_south_comp_fuzhong", pos: [-20, 16, 124], target: [-68, 8, 86], fov: 52, dusk: false },
  { name: "08_grove_walk_eyelevel", pos: [-122, 3.0, 44], target: [-146, 2.8, 92], fov: 56, dusk: false },
  { name: "09_dusk_dongpo_lake", pos: [-112, 14, 18], target: [-182, 4, 74], fov: 52, dusk: true },
  { name: "10_training_glass_gate", pos: [122, 11, -66], target: [122, 14, -112], fov: 50, dusk: false },
  { name: "11_user_exact_dusk_lotus", pos: [-106, 11.5, 24], target: [-152, 1.5, 42], fov: 54, dusk: true },
  { name: "12_lotus_closeup_day", pos: [-114, 1.8, 52], target: [-126, -1.6, 56], fov: 48, dusk: false },
  { name: "13_user_exact_gate_palms", pos: [145, 16.5, -72], target: [85, 8, -76], fov: 52, dusk: false },
];

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
});

const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

await page.goto("http://127.0.0.1:8123/index.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__CAMPUS__ && window.__CAMPUS__.ready === true, null, { timeout: 180000 });
await new Promise((r) => setTimeout(r, 400));

const stats = await page.evaluate(() => window.__HEPU_SCENE__.world.getState());
console.log(`[${tag}] state:`, JSON.stringify(stats));

for (const v of VIEWS) {
  const url = await page.evaluate((s) => {
    const world = window.__HEPU_SCENE__.world;
    if (world.setTime) world.setTime(s.dusk ? "dusk" : "day");
    const cam = world.camera;
    cam.fov = s.fov || 50;
    cam.aspect = 1280 / 720;
    cam.updateProjectionMatrix();
    cam.position.set(s.pos[0], s.pos[1], s.pos[2]);
    cam.lookAt(s.target[0], s.target[1], s.target[2]);
    world.renderer.shadowMap.needsUpdate = true;
    world.renderer.render(world.scene, cam);
    return world.renderer.domElement.toDataURL("image/png");
  }, v);
  fs.writeFileSync(path.join(OUT, `${v.name}.png`), Buffer.from(url.replace(/^data:image\/png;base64,/, ""), "base64"));
  console.log(`[${tag}] saved ${v.name}.png`);
}

console.log(`[${tag}] console errors:`, errors.length, errors);
await browser.close();
