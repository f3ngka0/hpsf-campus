// tools/scene/verify_data.mjs
// 用 Playwright 拦截 data/campus.js（可选同时拦截 model），渲染门区机位检查棕榈/门位数据。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out");
const DATA = path.join(OUT, "campus.gate.js");
const MODEL = path.join(OUT, "campus.glb.gz.js");

const SHOTS = [
  { id: "avenue_east", x: 100, z: -77.5, yaw: 90, h: 1.65, fov: 55, w: 1600, h: 1000 },
  { id: "avenue_west", x: 150, z: -77.5, yaw: 270, h: 1.65, fov: 55, w: 1600, h: 1000 },
  { id: "street_view", x: 186.19, z: -76.38, yaw: 270.8, h: 1.65, fov: 55, w: 1600, h: 1200 },
  { id: "plaza_7", x: 98.91, z: -91.01, yaw: 118.1, h: 1.65, fov: 55, w: 1600, h: 1200 },
];

const browser = await chromium.launch({ channel: "msedge", headless: true, args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));

await page.route("**/data/campus.js*", (route) => route.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", body: fs.readFileSync(DATA, "utf8") }));
if (fs.existsSync(MODEL)) {
  await page.route("**/models/campus.glb.gz.js*", (route) => route.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", body: fs.readFileSync(MODEL, "utf8") }));
}
await page.goto("http://127.0.0.1:8123/index.html", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForFunction(() => window.__CAMPUS__ && window.__CAMPUS__.ready === true, null, { timeout: 180000 });
await page.waitForTimeout(1200);
await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
await page.evaluate(() => document.querySelectorAll("#loader, .pop-panel, .radar, .key-hint, .labels, #ui").forEach((el) => (el.style.display = "none")));

const stats = await page.evaluate(() => {
  const w = window.__HEPU_SCENE__.world;
  const data = window.__HEPU_CAMPUS_DATA__;
  const gate = data.spots.find((s) => s.id === "gate");
  let meshes = 0, visibleMeshes = 0, tris = 0;
  w.scene.traverse((o) => {
    if (!o.isMesh) return;
    meshes++;
    let vis = true, p = o;
    while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
    if (vis) visibleMeshes++;
    tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position ? o.geometry.attributes.position.count : 0) / 3;
  });
  return { gateSpot: gate && gate.position, plants: data.plants.length, gatePalms: data.plants.filter((p) => (p.palmProfile || {}).group === "gate-training-forecourt").length, roots: w.scene.children.length, meshes, visibleMeshes, tris: Math.round(tris), camera: w.camera.position.toArray(), bg: w.scene.background && w.scene.background.getHexString?.() };
});
console.log("stats", JSON.stringify(stats));

fs.mkdirSync(OUT, { recursive: true });
for (const s of SHOTS) {
  const dataUrl = await page.evaluate((s) => {
    const w = window.__HEPU_SCENE__.world;
    const cam = w.camera;
    cam.fov = s.fov; cam.aspect = s.w / s.h; cam.updateProjectionMatrix();
    cam.position.set(s.x, s.h, s.z);
    cam.rotation.order = "YXZ";
    cam.rotation.set(0, -(s.yaw * Math.PI) / 180, 0);
    cam.updateMatrixWorld(true);
    w.renderer.setSize(s.w, s.h, false);
    w.renderer.render(w.scene, cam);
    return w.renderer.domElement.toDataURL("image/png");
  }, s);
  const buf = Buffer.from(dataUrl.split(",")[1], "base64");
  fs.writeFileSync(path.join(OUT, `dataverify_${s.id}.png`), buf);
  console.log("shot", s.id, buf.length);
}
console.log("errors", errors.length, errors.slice(0, 5));
await browser.close();
