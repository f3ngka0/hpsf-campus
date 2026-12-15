import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  "meshopt.decoder": MeshoptDecoder,
});
const doc = await io.read(process.argv[2] ?? "D:/code/sfhp/tools/_campus.glb");
const root = doc.getRoot();
console.log("scenes", root.listScenes().length, "nodes", root.listNodes().length, "meshes", root.listMeshes().length, "materials", root.listMaterials().length, "textures", root.listTextures().length);
console.log("extensions", root.listExtensionsUsed().map((e) => e.extensionName));
const scene = root.listScenes()[0];
for (const child of scene.listChildren()) {
  const tris = child.getMesh() ? child.getMesh().listPrimitives().reduce((n, p) => n + (p.getIndices()?.getCount() ?? 0) / 3, 0) : 0;
  const bbox = child.getMesh() ? bboxOf(child.getMesh()) : null;
  console.log(
    child.getName(),
    "tris=" + tris,
    "t=" + fmt(child.getTranslation()),
    "r=" + fmt(child.getRotation()),
    "s=" + fmt(child.getScale()),
    "bbox=" + (bbox ? fmt(bbox) : "-"),
    "mat=" + (child.getMesh()?.listPrimitives().map((p) => p.getMaterial()?.getName()).join("|") ?? "-")
  );
}
function fmt(a) { return a ? a.map((v) => Math.round(v * 100) / 100).join(",") : "-"; }
function bboxOf(mesh) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const p of mesh.listPrimitives()) {
    const acc = p.getAttribute("POSITION");
    const arr = acc.getArray();
    const n = acc.getCount();
    const norm = acc.getNormalized();
    const scale = norm ? componentScale(acc.getComponentType()) : 1;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) { const v = arr[i * 3 + k] * scale; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
    }
  }
  return [min[0], min[1], min[2], max[0], max[1], max[2]];
}
function componentScale(t) { return t === "BYTE" ? 1 / 127 : t === "SHORT" ? 1 / 32767 : t === "UNSIGNED_BYTE" ? 1 / 255 : t === "UNSIGNED_SHORT" ? 1 / 65535 : 1; }
