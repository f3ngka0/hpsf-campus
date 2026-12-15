import fs from "node:fs";
import vm from "node:vm";
const code = fs.readFileSync("D:/code/sfhp/data/prop-assets.js", "utf8");
const ctx = { console, DecompressionStream, TextDecoder, Blob, performance, fetch: globalThis.fetch, atob, btoa, setTimeout, clearTimeout };
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(code, ctx);
const p = ctx.__HEPU_PROP_ASSETS__ || ctx.window.__HEPU_PROP_ASSETS__;
const r = await p.__ready;
const kinds = r.kinds;
for (const name of Object.keys(kinds).filter((n) => /avenue-palm|gate-reference-palm/.test(n))) {
  const k = kinds[name];
  const parts = k.parts || [];
  let verts = 0;
  for (const pt of parts) verts += pt.pos ? Object.keys(pt.pos).length / 3 : 0;
  console.log(name, "parts", parts.length, "verts", verts, "bbox?", k.bbox || k.bounds || "-");
}
console.log("sample", JSON.stringify(kinds["palm-1013-avenue-palm-00-1"], null, 1).slice(0, 1200));
