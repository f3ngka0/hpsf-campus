import fs from "node:fs";
import vm from "node:vm";

const code = fs.readFileSync("D:/code/sfhp/data/prop-assets.js", "utf8");
const ctx = {
  window: {},
  self: {},
  globalThis: {},
  console,
  DecompressionStream,
  TextDecoder,
  Blob,
  performance,
  fetch: globalThis.fetch,
  atob,
  btoa,
  setTimeout,
  clearTimeout,
};
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(code, ctx);
const packs = [ctx.window.__HEPU_PROP_ASSETS__, ctx.__HEPU_PROP_ASSETS__].filter(Boolean);
console.log("packs", packs.length, packs.map((p) => Object.keys(p)));
const p = packs[0];
if (p.__ready) {
  const r = await p.__ready;
  console.log("ready", Object.keys(r || {}));
  console.log("keys", Object.keys(r || {}).slice(0, 30));
}
