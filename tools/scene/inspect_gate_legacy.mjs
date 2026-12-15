import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const doc = await io.read("D:/code/sfhp/tools/_campus.glb");
const root = doc.getRoot();
for (const node of root.listNodes()) {
  if (!["gate", "gate-approach", "entrance-inscription", "guard-booth", "bulletin-gallery"].includes(node.getName())) continue;
  console.log("NODE", node.getName(), "t", node.getTranslation(), "s", node.getScale(), "r", node.getRotation());
  const mesh = node.getMesh();
  if (!mesh) continue;
  for (const prim of mesh.listPrimitives()) {
    const mat = prim.getMaterial();
    console.log("  prim", mat?.getName(), "verts", prim.getAttribute("POSITION")?.getCount(), "idx", prim.getIndices()?.getCount());
    if (mat?.getBaseColorTexture()) console.log("    tex", mat.getBaseColorTexture().getName(), mat.getBaseColorTexture().getMimeType());
  }
}
