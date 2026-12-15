// tools/scene/assemble.mjs
// legacy campus.glb (meshopt) -> 移除指定节点 -> 追加 regions/* 几何 -> prune -> meshopt ->
// out/campus.glb + out/campus.glb.gz.js（gzip-b91 包装，与 models/campus.glb.gz.js 同格式）
//
// 用法（在 tools/scene 下）：
//   node assemble.mjs                         # 默认移除 gate，重建 gate 占位
//   node assemble.mjs --regions gate --remove gate,gate-approach
//   node assemble.mjs --no-compress           # 输出未压缩 GLB（体积大，仅调试）
//   node assemble.mjs --encoding base64       # 兼容编码（默认 gzip-b91）

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { meshopt, prune } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import { createContext, group } from "./lib/glb.mjs";
import { findCoincidentFaces } from "./lib/diagnose.mjs";
import { b91encode } from "./data/campus-codec.mjs";
import { optimizeCampusDoc } from "./optimize_glb.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const LEGACY_RAW = path.resolve(HERE, "../_campus.glb");
const LEGACY_WRAPPER = path.resolve(HERE, "campus.legacy.gz.js");
const OUT_DIR = path.resolve(HERE, "out");

function parseArgs(argv) {
  const out = { regions: ["gate"], remove: [], compress: true, optimize: true, encoding: "gzip-b91", glb: "campus.glb", js: "campus.glb.gz.js", shiftZ: 0, shiftX: 0 };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--regions") out.regions = argv[++i].split(",").filter(Boolean);
    else if (a === "--remove") out.remove = argv[++i].split(",").filter(Boolean);
    else if (a === "--no-compress") out.compress = false;
    else if (a === "--no-optimize") out.optimize = false;
    else if (a === "--encoding") out.encoding = argv[++i];
    else if (a === "--glb") out.glb = argv[++i];
    else if (a === "--js") out.js = argv[++i];
    else if (a === "--shift-z") out.shiftZ = Number(argv[++i]);
    else if (a === "--shift-x") out.shiftX = Number(argv[++i]);
    else throw new Error(`unknown arg ${a}`);
  }
  return out;
}

function loadLegacyRaw() {
  if (fs.existsSync(LEGACY_RAW)) return fs.readFileSync(LEGACY_RAW);
  const wrapper = fs.readFileSync(LEGACY_WRAPPER, "utf8");
  const meta = JSON.parse(wrapper.match(/window\.__HEPU_GLB_META__=(\{.*?\});/)[1]);
  if (meta.encoding !== "gzip-b91") throw new Error(`unsupported legacy encoding ${meta.encoding}`);
  const payload = wrapper.match(/window\.__HEPU_GLB__campus="([^"]*)"/)[1];
  return zlib.gunzipSync(Buffer.from(decodeB91(payload)));
}

// local copy of the basE91 decoder (avoid importing through codec for a single helper)
function decodeB91(s) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+,./:;<=>?@[]^_`{|}~'";
  const L = new Int16Array(128).fill(-1);
  for (let k = 0; k < 91; k++) L[A.charCodeAt(k)] = k;
  const o = new Uint8Array(Math.ceil(s.length * 0.82) + 4);
  let p = 0, v = -1, b = 0, n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = L[s.charCodeAt(i)];
    if (c < 0) continue;
    if (v < 0) v = c;
    else { v += c * 91; b |= v << n; n += (v & 8191) > 88 ? 13 : 14; do { o[p++] = b & 255; b >>>= 8; n -= 8; } while (n > 7); v = -1; }
  }
  if (v >= 0) o[p++] = (b | (v << n)) & 255;
  return o.subarray(0, p);
}

function countMeshStats(root) {
  let nodes = 0, prims = 0, tris = 0;
  for (const node of root.listNodes()) {
    nodes++;
    const mesh = node.getMesh();
    if (!mesh) continue;
    for (const p of mesh.listPrimitives()) {
      prims++;
      const idx = p.getIndices();
      tris += (idx ? idx.getCount() : p.getAttribute("POSITION")?.getCount() ?? 0) / 3;
    }
  }
  return { nodes, prims, tris: Math.round(tris) };
}

const mb = (n) => (n / 1048576).toFixed(2);

async function main() {
  const args = parseArgs(process.argv);
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });
  // meshoptimizer's wasm instances must be initialised before decode/encode calls.
  await MeshoptDecoder.ready;
  await MeshoptEncoder.ready;

  const raw = loadLegacyRaw();
  console.log(`[legacy] ${LEGACY_RAW} ${mb(raw.length)} MB`);
  let doc = await io.readBinary(new Uint8Array(raw));
  const root = doc.getRoot();
  const before = countMeshStats(root);

  // --- load region modules (their REGION.removeNodes feed the removal list) --
  const loadedRegions = [];
  for (const regionId of args.regions) {
    loadedRegions.push({ regionId, mod: await import(`./regions/${regionId}.mjs`) });
  }

  // --- remove legacy nodes -------------------------------------------------
  const removeNames = [
    ...new Set([...args.remove, ...loadedRegions.flatMap(({ mod }) => mod.REGION?.removeNodes ?? [])]),
  ];
  const removed = [];
  for (const node of root.listNodes()) {
    const name = node.getName();
    if (!removeNames.includes(name)) continue;
    removed.push(name);
    node.dispose();
  }
  if (removed.length === 0 && removeNames.length) console.warn(`[warn] no nodes matched ${removeNames.join(",")}`);
  console.log(`[remove] ${removed.length ? removed.join(", ") : "(none)"}`);

  // --- 从合并节点里剥掉指定材质图元（例如 planting 里的烘焙 palm13-*） -----
  const legacyStrip = loadedRegions.flatMap(({ mod }) => mod.REGION?.legacyStripPrimitives ?? []);
  for (const strip of legacyStrip) stripLegacyPrimitives(root, strip);

  // --- legacy node edits（region 声明的局部裁剪：不删整节点） -------------
  // 例: REGION.legacyEdits = [{ node: "north-boundary-wall", worldZMax: -82 }]
  // 仅支持无旋转节点，沿世界 z 按比例缩短：保留世界 z <= worldZMax 的一段。
  const legacyEdits = loadedRegions.flatMap(({ mod }) => mod.REGION?.legacyEdits ?? []);
  for (const edit of legacyEdits) trimLegacyZ(root, edit);

  // --- legacy 局部裁剪（按世界空间盒删三角形，不删整节点） -----------------
  // 例: REGION.legacyClips = [{ node: "sports-surfaces", materials: ["sport-rail"],
  //      box: [x0,x1,z0,z1,y0,y1] }]
  const legacyClips = loadedRegions.flatMap(({ mod }) => mod.REGION?.legacyClips ?? []);
  for (const clip of legacyClips) clipLegacyPrimitives(doc, root, clip);

  // --- append regions -----------------------------------------------------
  const ctx = createContext(doc);
  for (const { regionId, mod } of loadedRegions) {
    const nodesBefore = ctx.stats.nodes;
    const regionNode = group(ctx, regionId);
    const anchor = (mod.REGION?.anchor ?? [0, 0, 0]).map(Number);
    regionNode.setTranslation([anchor[0] + args.shiftX, anchor[1], anchor[2] + args.shiftZ]);
    const deg = mod.REGION?.rotationDeg ?? 0;
    if (deg) {
      const a = (deg * Math.PI) / 180;
      regionNode.setRotation([0, Math.sin(a / 2), 0, Math.cos(a / 2)]);
    }
    console.log(`[region] ${regionId}: anchor=(${anchor[0] + args.shiftX}, ${anchor[1]}, ${anchor[2] + args.shiftZ}) rot=${deg}deg`);
    const info = mod.build(doc, ctx, regionNode) ?? {};
    console.log(`[region] ${regionId}: +${ctx.stats.nodes - nodesBefore} nodes / ${ctx.stats.triangles} tris total`);
  }
  const diagAll = {};
  for (const { regionId } of loadedRegions) {
    const diag = findCoincidentFaces(root, regionId);
    diagAll[regionId] = diag;
    console.log(`[diagnose] ${regionId}: ${diag.triangles} tris, coincident=${diag.coincidentTriangles}`,
      diag.coincidentTriangles ? JSON.stringify(diag.byMaterial) : "(none)");
  }
  fs.writeFileSync(path.join(OUT_DIR, "diagnose_corridor.json"), JSON.stringify(diagAll, null, 2) + "\n");

  // --- cleanup unused legacy meshes/materials/textures --------------------
  await doc.transform(prune());

  // --- mega-optimizer: simplify edge, atlas signs, merge mats, WebP -------
  if (args.optimize) {
    await optimizeCampusDoc(doc);
  }

  // --- compression --------------------------------------------------------
  if (args.compress) {
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: "high" }));
  } else {
    // drop the legacy compression extension so the plain GLB is valid
    const ext = doc.getRoot().listExtensionsUsed().find((e) => e.extensionName === "EXT_meshopt_compression");
    if (ext) ext.dispose();
  }

  const glb = await io.writeBinary(doc);
  const glbBytes = Buffer.from(glb);
  const glbPath = path.join(OUT_DIR, args.glb);
  fs.writeFileSync(glbPath, glbBytes);

  // --- wrapper (same shape as models/campus.glb.gz.js) --------------------
  const gz = zlib.gzipSync(glbBytes, { level: 9 });
  const sha = crypto.createHash("sha256").update(glbBytes).digest("hex");
  let meta, payload;
  if (args.encoding === "gzip-b91") {
    payload = b91encode(new Uint8Array(gz));
    meta = { binary: "campus.glb", encoding: "gzip-b91", bytes: glbBytes.length, packed: gz.length, sha256: sha };
  } else {
    payload = glbBytes.toString("base64");
    meta = { binary: "campus.glb", encoding: "base64", bytes: glbBytes.length, parts: [], sha256: sha };
  }
  const header = `/* Rebuilt campus.glb (Meshopt + gzip-b91, ${mb(gz.length)} MB from ${mb(glbBytes.length)} MB) — tools/scene/assemble.mjs */`;
  const wrapper = `${header}\nwindow.__HEPU_GLB_META__=${JSON.stringify(meta)};\nwindow.__HEPU_GLB__campus=${JSON.stringify(payload)};\n`;
  const jsPath = path.join(OUT_DIR, args.js);
  fs.writeFileSync(jsPath, wrapper);

  const stats = countMeshStats(root);
  console.log(`[out] ${glbPath} ${mb(glbBytes.length)} MB`);
  console.log(`[out] ${jsPath} ${mb(wrapper.length)} MB chars (gzip ${mb(gz.length)} MB, payload ${mb(payload.length)} MB)`);
  console.log(`[stats] before: ${before.nodes} nodes / ${before.prims} prims / ~${before.tris} tris`);
  console.log(`[stats] after:  ${stats.nodes} nodes / ${stats.prims} prims / ~${stats.tris} tris (removed ${removed.length}, added ${ctx.stats.nodes})`);
  console.log(`[stats] extensions: ${root.listExtensionsUsed().map((e) => e.extensionName).join(", ") || "(none)"}`);
}

function stripLegacyPrimitives(root, { node: name, materials = [] }) {
  const node = root.listNodes().find((n) => n.getName() === name);
  if (!node || !node.getMesh()) {
    console.warn(`[legacy-strip] node not found: ${name}`);
    return;
  }
  const mesh = node.getMesh();
  let prims = 0, tris = 0;
  for (const prim of mesh.listPrimitives()) {
    const mn = prim.getMaterial()?.getName?.() || "";
    if (!materials.includes(mn)) continue;
    const idx = prim.getIndices();
    tris += (idx ? idx.getCount() : 0) / 3;
    prims++;
    mesh.removePrimitive(prim);
    prim.dispose();
  }
  console.log(`[legacy-strip] ${name}: removed ${prims} prims / ${Math.round(tris)} tris`);
}

function clipLegacyPrimitives(doc, root, { node: name, materials = null, box }) {
  const node = root.listNodes().find((n) => n.getName() === name);
  if (!node || !node.getMesh()) {
    console.warn(`[legacy-clip] node not found: ${name}`);
    return;
  }
  const rot = node.getRotation();
  if (Math.abs(rot[0]) + Math.abs(rot[1]) + Math.abs(rot[2]) > 1e-6) {
    console.warn(`[legacy-clip] ${name} has rotation, skip`);
    return;
  }
  const t = node.getTranslation();
  const s = node.getScale();
  const el = new Float32Array(3);
  let total = 0;
  for (const prim of node.getMesh().listPrimitives()) {
    const mat = prim.getMaterial()?.getName?.() || "";
    if (materials && !materials.includes(mat)) continue;
    const pos = prim.getAttribute("POSITION");
    const idx = prim.getIndices();
    if (!pos || !idx) continue;
    const a = idx.getArray();
    const keep = [];
    let removed = 0;
    for (let i = 0; i < a.length; i += 3) {
      let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < 3; k++) {
        pos.getElement(a[i + k], el);
        cx += t[0] + el[0] * s[0];
        cy += t[1] + el[1] * s[1];
        cz += t[2] + el[2] * s[2];
      }
      cx /= 3; cy /= 3; cz /= 3;
      const drop = cx >= box[0] && cx <= box[1] && cy >= box[4] && cy <= box[5] && cz >= box[2] && cz <= box[3];
      if (drop) { removed++; continue; }
      keep.push(a[i], a[i + 1], a[i + 2]);
    }
    if (removed) {
      if (keep.length === 0) {
        node.getMesh().removePrimitive(prim);
        prim.dispose();
      } else {
        prim.setIndices(doc.createAccessor("clip-indices").setType("SCALAR").setArray(new Uint32Array(keep)));
      }
      total += removed;
    }
  }
  console.log(`[legacy-clip] ${name}: removed ${total} tris`);
}

function trimLegacyZ(root, { node: name, worldZMax }) {
  const node = root.listNodes().find((n) => n.getName() === name);
  if (!node) {
    console.warn(`[legacy-edit] node not found: ${name}`);
    return;
  }
  const rot = node.getRotation();
  if (Math.abs(rot[0]) + Math.abs(rot[1]) + Math.abs(rot[2]) > 1e-6) {
    console.warn(`[legacy-edit] ${name} has rotation, skip`);
    return;
  }
  let pmin = Infinity, pmax = -Infinity;
  const mesh = node.getMesh();
  if (mesh) {
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute("POSITION");
      if (!pos) continue;
      const el = new Float32Array(3);
      for (let i = 0; i < pos.getCount(); i++) {
        pos.getElement(i, el);
        pmin = Math.min(pmin, el[2]);
        pmax = Math.max(pmax, el[2]);
      }
    }
  }
  if (!Number.isFinite(pmin) || pmax <= pmin) {
    console.warn(`[legacy-edit] ${name} no usable POSITION`);
    return;
  }
  const t = node.getTranslation();
  const s = node.getScale();
  const wMin = t[2] + s[2] * pmin;
  const wMax = t[2] + s[2] * pmax;
  if (worldZMax >= wMax) {
    console.log(`[legacy-edit] ${name} z=${wMin.toFixed(1)}..${wMax.toFixed(1)} already <= ${worldZMax}`);
    return;
  }
  const newSz = (s[2] * (worldZMax - wMin)) / (wMax - wMin);
  node.setTranslation([t[0], t[1], wMin - newSz * pmin]);
  node.setScale([s[0], s[1], newSz]);
  console.log(`[legacy-edit] ${name} z ${wMin.toFixed(1)}..${wMax.toFixed(1)} -> ${wMin.toFixed(1)}..${worldZMax} (scale.z ${s[2].toFixed(2)} -> ${newSz.toFixed(2)})`);
}

main().catch((e) => {
  console.error("[assemble] failed:", e);
  process.exitCode = 1;
});
