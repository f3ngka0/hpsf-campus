import fs from "node:fs";
import vm from "node:vm";

const code = fs.readFileSync("D:/code/sfhp/data/prop-assets.js", "utf8");
const ctx = { console, DecompressionStream, TextDecoder, Blob, performance, fetch: globalThis.fetch, atob, btoa, setTimeout, clearTimeout };
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(code, ctx);
const p = ctx.__HEPU_PROP_ASSETS__ || ctx.window.__HEPU_PROP_ASSETS__;
const r = await p.__ready;
console.log("generator", r.generator, "license", r.license);
console.log("supplements", (r.supplements || []).length, JSON.stringify(r.supplements?.[0] || {}).slice(0, 300));
const kinds = r.kinds;
console.log("kinds type", typeof kinds, Array.isArray(kinds), Object.keys(kinds || {}).length);
const first = Array.isArray(kinds) ? kinds[0] : Object.entries(kinds)[0];
console.log("first", JSON.stringify(first, (k, v) => (typeof v === "string" && v.length > 300 ? v.slice(0, 120) + "..." : v), 1).slice(0, 3000));
