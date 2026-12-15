import fs from "node:fs";
import { Document, NodeIO } from "@gltf-transform/core";

const doc = new Document();
const buffer = doc.createBuffer();
const scene = doc.createScene("Scene");
const mat = doc.createMaterial("test-red").setBaseColorFactor([0.9, 0.15, 0.12, 1]).setRoughnessFactor(0.6).setMetallicFactor(0.0);
const pos = doc.createAccessor("pos").setType("VEC3").setArray(new Float32Array([
  -1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1,
  -1, 2, -1, 1, 2, -1, 1, 2, 1, -1, 2, 1,
])).setBuffer(buffer);
const idx = doc.createAccessor("idx").setType("SCALAR").setArray(new Uint16Array([
  0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6,
  0, 4, 5, 0, 5, 1, 1, 5, 6, 1, 6, 2,
  2, 6, 7, 2, 7, 3, 3, 7, 4, 3, 4, 0,
])).setBuffer(buffer);
const prim = doc.createPrimitive().setAttribute("POSITION", pos).setIndices(idx).setMaterial(mat);
const mesh = doc.createMesh("red-box").addPrimitive(prim);
const node = doc.createNode("red-box-node").setMesh(mesh).setTranslation([154.75, 7.5, -62.5]).setScale([4, 4, 4]);
scene.addChild(node);

const io = new NodeIO();
const glb = await io.writeBinary(doc);
fs.writeFileSync("D:/code/sfhp/tools/scene/test_tiny.glb", glb);
const b64 = Buffer.from(glb).toString("base64");
const wrapper = `window.__HEPU_GLB__campus=${JSON.stringify(b64)};window.__HEPU_GLB_META__={encoding:"base64",bytes:${glb.length},parts:[]};`;
fs.writeFileSync("D:/code/sfhp/tools/scene/test_tiny.glb.js", wrapper);
console.log("glb", glb.length, "b64", b64.length);
