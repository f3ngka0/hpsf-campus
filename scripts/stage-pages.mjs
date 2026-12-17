// Publish the read-only tour. The editor, source surveys and local backups
// do not belong to the site. Use a clean checkout in GitHub Actions.
import {execFileSync} from "node:child_process";
import {copyFile, mkdir, readFile, rm, stat, writeFile} from "node:fs/promises";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const root=fileURLToPath(new URL("../",import.meta.url));
const target=join(root,".pages-site");
const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"});
const gitCommit=git("rev-parse","HEAD").trim();
const tracked=new Set(git("ls-files","-z").split("\0"));
const required=[
  "index.html","favicon.svg","assets/showcase.css","assets/showcase-ui.js",
  "assets/campus-canopy.js","assets/campus-understory.js","assets/campus-engine.js",
  "assets/noto-serif-sc-400.woff2","data/campus.js","data/plan-overlay.svg",
  "data/planting-edits.json","data/planting-edits.js","data/prop-assets.js",
  "models/campus.glb.gz.js","models/student.glb","models/student.glb.js","models/student.LICENSE.md"
];
const files=new Set([...required,...[...tracked].filter(f=>/^(photos|textures)\/.+\.(avif|webp|jpe?g|png|svg)$/i.test(f))]);
const html=await readFile(join(root,"index.html"),"utf8");
for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(!url.startsWith("./")||!files.has(url.slice(2)))throw Error("Unexpected page dependency "+url);
}
for(const f of required)if(!tracked.has(f))throw Error("Missing tracked asset "+f);
const edits=JSON.parse(await readFile(join(root,"data/planting-edits.json"),"utf8"));
if(!edits.items)throw Error("Missing static planting data");
const model="models/campus.glb.gz.js";
const modelBytes=(await stat(join(root,model))).size;
if(modelBytes<1024)throw Error("Missing campus model payload");

await rm(target,{recursive:true,force:true});
for(const f of files){
  const to=join(target,f);
  await mkdir(dirname(to),{recursive:true});
  if(f==="index.html"){
    const stamped=html.replace(/((?:src|href)="\.\/assets\/[^"?]+\.(?:js|css))"/g,'$1?v='+gitCommit.slice(0,12)+'"');
    await writeFile(to,stamped);
  }else await copyFile(join(root,f),to);
}
await writeFile(join(target,"scene-manifest.json"),JSON.stringify({gitCommit,modelBytes},null,2)+"\n");
await writeFile(join(target,".nojekyll"),"");
console.log("Staged",files.size,"public files from",gitCommit);
