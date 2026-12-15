// tools/scene/extract_textures.mjs — 把 legacy GLB 内嵌贴图导出到 tools/scene/out/textures/
// 用法：node extract_textures.mjs [--filter marble]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "out", "textures");
fs.mkdirSync(OUT, { recursive: true });

const filter = process.argv.includes("--filter") ? process.argv[process.argv.indexOf("--filter") + 1] : null;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
await MeshoptDecoder.ready;
const doc = await io.read(path.resolve(HERE, "../_campus.glb"));
for (const tex of doc.getRoot().listTextures()) {
  const name = tex.getName();
  if (filter && !name.includes(filter)) continue;
  const img = tex.getImage();
  if (!img) continue;
  const mime = tex.getMimeType() ?? "image/webp";
  const ext = mime.includes("png") ? "png" : mime.includes("jpeg") ? "jpg" : "webp";
  const file = path.join(OUT, `${name}.${ext}`);
  fs.writeFileSync(file, Buffer.from(img));
  console.log(name, mime, (img.length / 1024).toFixed(1) + " KB", "->", file);
}
