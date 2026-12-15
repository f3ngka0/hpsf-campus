// tools/scene/regions/northeast-art-apartments.mjs
// 东北片区 1:1 实拍重构：艺术楼（淡青绿外墙、金字「艺术楼」、屋顶「做21世纪新一代教师」标语、
// 屋顶通信铁塔、北侧砖红坡顶附厅与东角蓝白小房）、操场北侧 9 层米白红框架空教工宿舍 (teacher-east)、
// 东北角 12 层暖橙白现代高层教师公寓 (apartments-tower)、东北通道与实训大楼北侧停车场及林荫绿地
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { material, addPart, group, flipUV } from "../lib/glb.mjs";
import { mergeGeos, buildBroadleafBatch } from "../lib/flora.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NC = (n) => path.resolve(HERE, "../assets/north_campus", n);
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);
const LAK = (n) => path.resolve(HERE, "../assets/lake", n);

export const REGION = {
  id: "northeast-art-apartments",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  removeNodes: ["art", "apartments-tower", "teacher-east", "north-access"],
  legacyEdits: [],
  legacyClips: [
    // 精准裁剪操场北路、艺术楼、东教工宿舍、教师公寓与实训大楼北侧旧地面、旧假树与杂物（不碰实训大楼与操场本体）
    { node: "terrain", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 1.5] },
    { node: "planting", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 32.0] },
    { node: "landscape-details", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 8.0] },
    { node: "ground-audit-details", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 6.0] },
    { node: "tree-pits", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 6.0] },
    { node: "natural-root-beds", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 6.0] },
    { node: "raised-curbs", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 6.0] },
    { node: "raised-walkways", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 6.0] },
    { node: "graded-planting-ground", box: [60.0, 146.0, -206.0, -146.0, -1.5, 6.0] },
    { node: "campus-edge-transition", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 2.0] },
    { node: "campus-edge-greenery", box: [-82.0, 146.0, -206.0, -126.5, -1.5, 28.0] },
  ],
};

function worldBox(w, h, d, tileU = 1, tileV = 1) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.getAttribute("uv");
  const norm = geo.getAttribute("normal");
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const u = uv.getX(i), v = uv.getY(i);
    if (nx > 0.5) uv.setXY(i, (u * d) / tileU, (v * h) / tileV);
    else if (ny > 0.5) uv.setXY(i, (u * w) / tileU, (v * d) / tileV);
    else uv.setXY(i, (u * w) / tileU, (v * h) / tileV);
  }
  return flipUV(geo);
}

function makeSignBox(w, h, d) {
  return flipUV(new THREE.BoxGeometry(w, h, d), { v: true });
}

function tx(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")),
    new THREE.Vector3(1, 1, 1)
  );
  geo.applyMatrix4(m);
  return geo;
}

function flatPoly(pts, yBot, yTop, uvScale = 6) {
  const shape = new THREE.Shape();
  pts.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: yTop - yBot, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, yBot, 0);
  const pos = geo.getAttribute("position");
  const norm = geo.getAttribute("normal");
  const uv = geo.getAttribute("uv");
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (Math.abs(norm.getY(i)) > 0.5) uv.setXY(i, px / uvScale, pz / uvScale);
    else uv.setXY(i, (px + pz) / uvScale, py / 2.0);
  }
  return flipUV(geo);
}

function stripAlong(pts, width, yBot, yTop, uvScale = 6) {
  const geos = [];
  const h = yTop - yBot, cy = (yBot + yTop) * 0.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.1) continue;
    const ang = Math.atan2(-(z2 - z1), x2 - x1);
    geos.push(tx(worldBox(len + width * 0.45, h, width, uvScale, uvScale), (x1 + x2) * 0.5, cy, (z1 + z2) * 0.5, 0, ang, 0));
  }
  return geos;
}

function gablePrism(spanW, riseH, lengthL, alongX = false) {
  const shape = new THREE.Shape();
  shape.moveTo(-spanW * 0.5, 0);
  shape.lineTo(spanW * 0.5, 0);
  shape.lineTo(0, riseH);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: lengthL, bevelEnabled: false });
  geo.translate(0, 0, -lengthL * 0.5);
  if (alongX) geo.rotateY(Math.PI / 2);
  return flipUV(geo);
}

export function build(doc, ctx, root) {
  const GY = 0.08;

  const M = {
    concrete: material(ctx, "ne-concrete", {
      map: COR("concrete_slab.jpg"),
      normalMap: COR("concrete_slab_normal.jpg"),
      normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"),
      color: "#e6e4de",
      roughness: 1.0,
    }),
    curbStone: material(ctx, "ne-curb", {
      map: COR("road_curb_stone.jpg"),
      normalMap: COR("road_curb_stone_normal.jpg"),
      normalScale: 0.68,
      color: "#dcdad2",
      roughness: 0.88,
    }),
    grass: material(ctx, "ne-grass", { map: LAK("woodland_grass.png"), color: "#c2d8a6", roughness: 0.94 }),
    roadYellow: material(ctx, "ne-yellow-line", { color: "#dfb84c", roughness: 0.75 }),
    // 艺术楼专属材质
    artMint: material(ctx, "ne-art-mint", { map: NC("art_mint_wall.jpg"), color: "#ffffff", roughness: 0.78 }),
    artTitleWall: material(ctx, "ne-art-title", { map: NC("art_title_wall.jpg"), color: "#ffffff", roughness: 0.75 }),
    artSlogan: material(ctx, "ne-art-slogan", { map: NC("art_rooftop_slogan.jpg"), color: "#ffffff", roughness: 0.65 }),
    artRedRoof: material(ctx, "ne-art-red-roof", { map: NC("art_red_roof.jpg"), color: "#ffffff", roughness: 0.68 }),
    artShedBlue: material(ctx, "ne-art-shed-blue", { color: "#4e7ea6", roughness: 0.62 }),
    // 东教工宿舍 (9F) & 教师公寓 (12F)
    teCream: material(ctx, "ne-te-cream", { map: NC("te_cream_tile.jpg"), color: "#ffffff", roughness: 0.80 }),
    teCoral: material(ctx, "ne-te-coral", { map: NC("te_coral_tile.jpg"), color: "#ffffff", roughness: 0.78 }),
    aptApricot: material(ctx, "ne-apt-apricot", { map: NC("apt_apricot_tile.jpg"), color: "#ffffff", roughness: 0.78 }),
    aptWhite: material(ctx, "ne-apt-white", { map: NC("apt_white_tile.jpg"), color: "#ffffff", roughness: 0.76 }),
    // 通用细部材质
    whiteTrim: material(ctx, "ne-white-trim", { color: "#ecece6", roughness: 0.76 }),
    greyRoof: material(ctx, "ne-grey-roof", { color: "#a6a8a2", roughness: 0.92 }),
    win: material(ctx, "ne-win", { map: NC("res_window_grille.jpg"), color: "#ffffff", roughness: 0.28, metalness: 0.16 }),
    darkRecess: material(ctx, "ne-recess", { color: "#a2a6a8", roughness: 0.88 }),
    galvIron: material(ctx, "ne-galv", { color: "#b4bcc2", roughness: 0.42, metalness: 0.62 }),
    towerRed: material(ctx, "ne-tower-red", { color: "#c85248", roughness: 0.56 }),
    bark: material(ctx, "ne-bark", { color: "#766452", roughness: 0.92 }),
    leafBright: material(ctx, "ne-leaf-l", { color: "#78b656", roughness: 0.78 }),
    leafLush: material(ctx, "ne-leaf-m", { color: "#5c9c48", roughness: 0.82 }),
    leafDeep: material(ctx, "ne-leaf-d", { color: "#467a3c", roughness: 0.86 }),
  };

  // =========================================================================
  // 1. 东北片区整体绿地、操场北校道、艺术楼前广场、实训大楼北侧停车场
  // =========================================================================
  const gGrp = group(ctx, "northeast-ground", root);

  // 东北大片整洁草坪绿地底板（包住艺术楼后、教师公寓四周与实训大楼以北）
  const neGrassPoly = [
    [-82.0, -135.0], [-82.0, -118.0], [-6.0, -149.0], [72.0, -182.0],
    [78.0, -203.0], [142.0, -203.0], [142.0, -147.0], [108.5, -147.0],
    [108.5, -126.5], [-82.0, -126.5],
  ];
  addPart(ctx, gGrp, "ne-lawn-base", flatPoly(neGrassPoly, -0.22, GY - 0.01, 8.0), M.grass);

  // 操场北路 + 艺术楼前宽敞水泥广场 + 实训大楼西/北侧连接道与教师公寓南广场
  const northAccessPts = [
    [-82.0, -129.6], [-4.8, -129.4], [91.8, -130.8], [104.2, -148.0], [106.2, -176.5],
  ];
  addPart(ctx, gGrp, "ne-north-access-road", mergeGeos(stripAlong(northAccessPts, 6.2, GY - 0.02, GY + 0.025, 6.0)), M.concrete);

  // 艺术楼南前坪 + 东教工宿舍前坪（无缝铺开至操场北缘）
  const artPlazaPoly = [
    [-6.0, -130.5], [96.0, -130.5], [106.5, -148.5], [106.5, -165.0], [72.0, -165.0], [28.0, -152.0], [-6.0, -139.0],
  ];
  addPart(ctx, gGrp, "ne-art-plaza", flatPoly(artPlazaPoly, GY - 0.04, GY + 0.02, 6.0), M.concrete);

  // 实训大楼北侧停车场与教师公寓南院水泥坪（实拍 #30「实训大楼后面的停车场」！）
  const trainNorthParkPoly = [
    [102.0, -174.0], [139.0, -174.0], [139.0, -147.0], [102.0, -147.0],
  ];
  addPart(ctx, gGrp, "ne-training-north-parking", flatPoly(trainNorthParkPoly, GY - 0.04, GY + 0.022, 6.0), M.concrete);
  // 实训大楼北侧黄色停车位标线（实拍 #30）
  const parkLines = [
    tx(worldBox(24.0, 0.012, 0.12, 1, 1), 122.5, GY + 0.032, -152.5),
    ...Array.from({ length: 9 }, (_, i) => tx(worldBox(0.12, 0.012, 5.0, 1, 1), 110.5 + i * 3.0, GY + 0.032, -150.0)),
  ];
  addPart(ctx, gGrp, "ne-parking-lines", mergeGeos(parkLines), M.roadYellow);

  // =========================================================================
  // 2. 操场北侧 9 层米白珊瑚红框架空教工宿舍 (teacher-east，实拍 #14, #15, #16!)
  //    中心 (13.6, -138.2), 长 32.8m × 深 11.4m, rotY = +0.305 rad
  // =========================================================================
  const teGrp = group(ctx, "teacher-east-9f", root);
  const teX = 13.6, teZ = -138.2, teRot = 0.305;
  const teL = 32.8, teD = 11.4, teGroundH = 3.45, teFlH = 2.95, teUpperF = 8;
  const teTotalH = teGroundH + teUpperF * teFlH; // 27.05m

  const teCreamG = [], teCoralG = [], teWinG = [], teDarkG = [], teWhiteG = [];
  // 一楼通透架空柱廊层（白方柱 + 内收阴影楼梯核心，见 #15/#16！）
  teDarkG.push(tx(worldBox(teL - 4.0, teGroundH, teD - 4.0, 3, 2), 0, teGroundH * 0.5, 0));
  for (let i = 0; i <= 7; i++) {
    const px = -teL * 0.5 + 0.6 + i * ((teL - 1.2) / 7);
    teWhiteG.push(tx(worldBox(0.62, teGroundH, 0.62, 1, 2), px, teGroundH * 0.5, teD * 0.5 - 0.55));
    teWhiteG.push(tx(worldBox(0.62, teGroundH, 0.62, 1, 2), px, teGroundH * 0.5, -teD * 0.5 + 0.55));
  }
  // 2~9 层主楼米白体量 + 屋顶灰平板
  teCreamG.push(tx(worldBox(teL, teTotalH - teGroundH, teD, 5, 5), 0, teGroundH + (teTotalH - teGroundH) * 0.5, 0));
  addPart(ctx, teGrp, "te-roof",
    tx(worldBox(teL + 0.3, 0.25, teD + 0.3, 5, 5), teX, GY + teTotalH + 0.12, teZ, 0, teRot, 0), M.greyRoof);

  // 标志性暖珊瑚粉红立体边框带（左右转角竖带 + 中间两道竖带 + 顶檐横框 + 二楼腰带，见 #15/#16！）
  teCoralG.push(tx(worldBox(teL + 0.25, 0.55, teD + 0.25, 4, 0.5), 0, teGroundH + 0.15, 0));
  teCoralG.push(tx(worldBox(teL + 0.35, 1.15, teD + 0.35, 4, 1), 0, teTotalH + 0.45, 0));
  for (const sx of [-teL * 0.5 + 0.55, -5.2, 5.2, teL * 0.5 - 0.55]) {
    teCoralG.push(tx(worldBox(1.15, teTotalH - teGroundH + 0.8, 0.32, 1, 5), sx, teGroundH + (teTotalH - teGroundH) * 0.5, teD * 0.5 + 0.08));
    teCoralG.push(tx(worldBox(1.15, teTotalH - teGroundH + 0.8, 0.32, 1, 5), sx, teGroundH + (teTotalH - teGroundH) * 0.5, -teD * 0.5 - 0.08));
  }
  // 2~9 层整齐窗户与凹阳台（8跨）
  for (let fl = 0; fl < teUpperF; fl++) {
    const fy = teGroundH + fl * teFlH;
    for (let b = 0; b < 8; b++) {
      const bx = -teL * 0.5 + 1.8 + (b + 0.5) * ((teL - 3.6) / 8);
      if (b === 1 || b === 3 || b === 4 || b === 6) {
        teDarkG.push(tx(worldBox(2.45, 2.25, 0.10, 1, 1), bx, fy + 1.45, teD * 0.5 + 0.03));
        teWhiteG.push(tx(worldBox(2.55, 1.05, 0.36, 1, 1), bx, fy + 0.58, teD * 0.5 + 0.18));
      } else {
        teWinG.push(tx(makeSignBox(2.15, 1.55, 0.08), bx, fy + 1.52, teD * 0.5 + 0.05));
      }
      teWinG.push(tx(makeSignBox(2.05, 1.50, 0.08), bx, fy + 1.52, -teD * 0.5 - 0.05));
    }
  }
  // 屋顶出屋面电梯/楼梯机房
  teCreamG.push(tx(worldBox(4.8, 2.8, 4.4, 2, 2), -5.2, teTotalH + 1.4, -1.5));
  teCreamG.push(tx(worldBox(4.8, 2.8, 4.4, 2, 2), 5.2, teTotalH + 1.4, -1.5));

  addPart(ctx, teGrp, "te-walls-cream", tx(mergeGeos(teCreamG), teX, GY, teZ, 0, teRot, 0), M.teCream);
  addPart(ctx, teGrp, "te-coral-bands", tx(mergeGeos(teCoralG), teX, GY, teZ, 0, teRot, 0), M.teCoral);
  addPart(ctx, teGrp, "te-white-cols", tx(mergeGeos(teWhiteG), teX, GY, teZ, 0, teRot, 0), M.whiteTrim);
  addPart(ctx, teGrp, "te-windows", tx(mergeGeos(teWinG), teX, GY, teZ, 0, teRot, 0), M.win);
  addPart(ctx, teGrp, "te-recess", tx(mergeGeos(teDarkG), teX, GY, teZ, 0, teRot, 0), M.darkRecess);

  // =========================================================================
  // 3. 艺术楼 1:1 实拍精细重建（淡青绿瓷砖墙、金字「艺术楼」竖匾、
  //    屋顶红字「做21世纪新一代教师」、屋顶高大通信铁塔、北侧砖红坡顶附厅！实拍 #01~#10）
  // =========================================================================
  const artGrp = group(ctx, "art-building-complex", root);
  const artRot = 0.268; // 对齐 [29.35,-149.23] → [70.30,-160.50]

  // (3A) 西主教学翼（5层长条，cx=51.0, cz=-150.6, len=41.8, dep=9.0, h=18.2）
  const amX = 51.0, amZ = -150.6, amL = 41.8, amD = 9.0, amH = 18.2;
  const artMintG = [], artTrimG = [], artWinG = [], artRoofG = [];

  artMintG.push(tx(worldBox(amL, amH, amD, 5, 5), amX, GY + amH * 0.5, amZ, 0, artRot, 0));
  artRoofG.push(tx(worldBox(amL + 0.4, 0.25, amD + 0.4, 5, 5), amX, GY + amH + 0.12, amZ, 0, artRot, 0));
  // 女儿墙与各层浅灰水平挑檐线条
  const amLocalTrim = [
    tx(worldBox(amL + 0.5, 0.85, 0.30, 4, 1), 0, amH + 0.45, amD * 0.5 + 0.05),
    tx(worldBox(amL + 0.5, 0.85, 0.30, 4, 1), 0, amH + 0.45, -amD * 0.5 - 0.05),
    tx(worldBox(amL + 0.35, 0.22, amD + 0.35, 4, 0.5), 0, 3.8, 0),
    tx(worldBox(amL + 0.35, 0.24, amD + 0.35, 4, 0.5), 0, amH, 0),
  ];
  const amLocalWin = [];
  for (let fl = 0; fl < 5; fl++) {
    const fy = fl === 0 ? 1.85 : 3.8 + (fl - 1) * 3.5 + 1.75;
    for (let b = 0; b < 10; b++) {
      const bx = -amL * 0.5 + 1.6 + (b + 0.5) * ((amL - 3.2) / 10);
      amLocalWin.push(tx(makeSignBox(2.55, fl === 0 ? 2.15 : 1.75, 0.08), bx, fy, amD * 0.5 + 0.05));
      amLocalWin.push(tx(makeSignBox(2.35, 1.65, 0.08), bx, fy, -amD * 0.5 - 0.05));
    }
  }
  artTrimG.push(tx(mergeGeos(amLocalTrim), amX, GY, amZ, 0, artRot, 0));
  artWinG.push(tx(mergeGeos(amLocalWin), amX, GY, amZ, 0, artRot, 0));

  // 艺术楼屋顶醒目红色标语板「做21世纪新一代教师」（实拍 #01, #08, #09, #10！）
  const slogCos = Math.cos(artRot), slogSin = Math.sin(artRot);
  addPart(ctx, artGrp, "art-rooftop-slogan",
    tx(makeSignBox(26.5, 2.05, 0.16), amX + (amD * 0.5 - 0.2) * slogSin, GY + amH + 1.85, amZ + (amD * 0.5 - 0.2) * slogCos, 0, artRot, 0),
    M.artSlogan);

  // 艺术楼屋顶高耸通信信号铁塔（实拍 #01, #03, #10 极具辨识度！）
  const twX = amX - 11.0 * slogCos, twZ = amZ + 11.0 * slogSin, twY = GY + amH + 0.25;
  const towerGrey = [], towerRed = [];
  for (let s = 0; s < 5; s++) {
    const y0 = twY + s * 2.5, y1 = y0 + 2.5;
    const r0 = 1.45 - s * 0.22, r1 = 1.45 - (s + 1) * 0.22;
    const bucket = s % 2 === 0 ? towerGrey : towerRed;
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2 + Math.PI / 4;
      const a2 = (k + 1) * Math.PI / 2 + Math.PI / 4;
      const mx = twX + Math.cos(a) * (r0 + r1) * 0.5, mz = twZ + Math.sin(a) * (r0 + r1) * 0.5;
      bucket.push(tx(new THREE.CylinderGeometry(0.055, 0.065, 2.55, 6), mx, (y0 + y1) * 0.5, mz));
      // 水平横撑
      const bx = twX + (Math.cos(a) + Math.cos(a2)) * 0.5 * r1;
      const bz = twZ + (Math.sin(a) + Math.sin(a2)) * 0.5 * r1;
      bucket.push(tx(worldBox(r1 * 1.42, 0.06, 0.06, 1, 1), bx, y1, bz, 0, -(k * Math.PI / 2), 0));
    }
  }
  // 顶部天线避雷针与发射平台
  towerGrey.push(
    tx(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 12), twX, twY + 12.6, twZ),
    tx(new THREE.CylinderGeometry(0.04, 0.07, 4.2, 8), twX, twY + 14.7, twZ),
    tx(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6), twX + 0.85, twY + 13.4, twZ),
    tx(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6), twX - 0.85, twY + 13.4, twZ),
  );
  addPart(ctx, artGrp, "art-signal-tower-grey", mergeGeos(towerGrey), M.galvIron);
  addPart(ctx, artGrp, "art-signal-tower-red", mergeGeos(towerRed), M.towerRed);

  // (3B) 中段核心与主门厅（X[68.5, 81.2], Z[-158.0, -139.0], 5层，含挑高玻璃楼梯井与白色门厅雨篷，实拍 #02~#05！）
  const acX = 75.0, acZ = -148.0, acW = 12.8, acD = 18.2, acH = 18.6;
  artMintG.push(tx(worldBox(acW, acH, acD, 4, 5), acX, GY + acH * 0.5, acZ));
  artRoofG.push(tx(worldBox(acW + 0.4, 0.25, acD + 0.4, 4, 4), acX, GY + acH + 0.12, acZ));
  // 主门厅平挑白色雨篷 + 底层宽门 + 贯通楼梯大窗（#02, #05）
  artTrimG.push(tx(worldBox(7.2, 0.42, 3.2, 2, 1), acX + 1.0, GY + 4.15, acZ + acD * 0.5 + 1.4));
  artWinG.push(tx(makeSignBox(5.6, 3.2, 0.12), acX + 1.0, GY + 1.85, acZ + acD * 0.5 + 0.06));
  for (let fl = 1; fl < 5; fl++) {
    const fy = GY + 4.2 + (fl - 1) * 3.5 + 1.75;
    artWinG.push(tx(makeSignBox(3.4, 2.25, 0.08), acX - 3.6, fy, acZ + acD * 0.5 + 0.05));
    artWinG.push(tx(makeSignBox(2.2, 1.85, 0.08), acX + 0.8, fy, acZ + acD * 0.5 + 0.05));
    artWinG.push(tx(makeSignBox(2.2, 1.85, 0.08), acX + 3.8, fy, acZ + acD * 0.5 + 0.05));
  }

  // (3C) 东翼大排练厅/礼堂（实拍 #04, #06, #07：淡青绿高挑双坡顶 + 正南面竖排金字「艺术楼」！）
  const aeX = 86.0, aeZ = -143.6, aeW = 8.8, aeD = 14.5, aeH = 13.8, aeRise = 2.0;
  artMintG.push(tx(mergeGeos([
    tx(worldBox(aeW, aeH, aeD, 3, 4), 0, aeH * 0.5, 0),
    tx(gablePrism(aeW, aeRise, aeD, false), 0, aeH, 0),
  ]), aeX, GY, aeZ, 0, artRot, 0));
  // 东翼人字坡顶檐板 + 东墙大窗
  const aeHalfW = aeW * 0.5 + 0.4, aeSlope = Math.hypot(aeHalfW, aeRise), aeAng = Math.atan2(aeRise, aeHalfW);
  const aeRoofG = [];
  for (const s of [-1, 1]) {
    aeRoofG.push(tx(worldBox(aeSlope, 0.18, aeD + 0.8, 2, 3), s * aeHalfW * 0.5, aeH + aeRise * 0.5, 0, 0, 0, -s * aeAng));
  }
  artRoofG.push(tx(mergeGeos(aeRoofG), aeX, GY, aeZ, 0, artRot, 0));
  // 东翼正南面竖排金字「艺 术 楼」大立面牌（实拍 #02, #04, #06, #07！）
  addPart(ctx, artGrp, "art-east-title-sign",
    tx(makeSignBox(4.8, 9.6, 0.12), aeX + (aeD * 0.5 + 0.06) * slogSin, GY + 7.2, aeZ + (aeD * 0.5 + 0.06) * slogCos, 0, artRot, 0),
    M.artTitleWall);
  // 东翼东面多层高挑窗
  const aeEastWin = [];
  for (const fy of [2.4, 6.4, 10.4]) {
    for (const wz of [-4.2, 0, 4.2]) {
      aeEastWin.push(tx(makeSignBox(2.6, 2.3, 0.08), aeW * 0.5 + 0.05, fy, wz, 0, Math.PI / 2, 0));
    }
  }
  artWinG.push(tx(mergeGeos(aeEastWin), aeX, GY, aeZ, 0, artRot, 0));

  // 艺术楼东角标志性蓝白色铁皮小房（实拍 #06, #07！）
  addPart(ctx, artGrp, "art-east-blue-shed",
    tx(worldBox(4.8, 2.85, 3.2, 2, 1), 93.4, GY + 1.43, -138.2, 0, artRot, 0), M.artShedBlue);

  // (3D) 艺术楼北侧后附厅（2 层鲜明砖红色坡屋顶，实拍 #08, #09 俯视标志！）
  const abX = 68.0, abZ = -162.5, abL = 24.5, abD = 12.5, abH = 7.4, abRise = 2.4;
  artMintG.push(tx(worldBox(abL, abH, abD, 4, 3), abX, GY + abH * 0.5, abZ, 0, artRot, 0));
  const abHalfD = abD * 0.5 + 0.5, abSlope = Math.hypot(abHalfD, abRise), abAng = Math.atan2(abRise, abHalfD);
  const abRedRoof = [];
  for (const s of [-1, 1]) {
    abRedRoof.push(tx(worldBox(abL + 0.9, 0.16, abSlope, 3, 2), 0, abH + abRise * 0.5, s * abHalfD * 0.5, s * abAng, 0, 0));
  }
  addPart(ctx, artGrp, "art-back-red-roof", tx(mergeGeos(abRedRoof), abX, GY, abZ, 0, artRot, 0), M.artRedRoof);

  addPart(ctx, artGrp, "art-mint-walls", mergeGeos(artMintG), M.artMint);
  addPart(ctx, artGrp, "art-trims", mergeGeos(artTrimG), M.whiteTrim);
  addPart(ctx, artGrp, "art-windows", mergeGeos(artWinG), M.win);
  addPart(ctx, artGrp, "art-roofs", mergeGeos(artRoofG), M.greyRoof);

  // =========================================================================
  // 4. 东北角 12 层教师公寓现代高层 (apartments-tower，实拍 #17 & #26！)
  //    精准还原 L/T 形双塔体量 + 暖杏橙色外墙 + 洁白外框线条 + 屋顶白色现代造型廊架！
  // =========================================================================
  const aptGrp = group(ctx, "teacher-apartments-12f", root);
  const aptRot = -0.04;
  const aptH = 36.2, aptFl = 12, aptFlH = 2.92;
  const aApricotG = [], aWhiteG = [], aWinG = [], aDarkG = [], aRoofG = [];

  // 拆分为北主横翼 (111.5, -190.5, 39.2m × 14.2m) + 南伸核心塔翼 (108.5, -176.2, 21.8m × 14.5m)
  const blocks = [
    { x: 111.5, z: -190.5, w: 39.2, d: 14.2, h: aptH },
    { x: 108.5, z: -176.2, w: 21.8, d: 14.5, h: aptH - 2.8 },
  ];
  for (const blk of blocks) {
    // 底层 2 层浅白石基座 + 上部 10 层暖杏橙瓷砖塔身
    aWhiteG.push(tx(worldBox(blk.w + 0.2, 5.8, blk.d + 0.2, 5, 3), blk.x, GY + 2.9, blk.z, 0, aptRot, 0));
    aApricotG.push(tx(worldBox(blk.w, blk.h - 5.8, blk.d, 5, 6), blk.x, GY + 5.8 + (blk.h - 5.8) * 0.5, blk.z, 0, aptRot, 0));
    aRoofG.push(tx(worldBox(blk.w + 0.3, 0.28, blk.d + 0.3, 5, 5), blk.x, GY + blk.h + 0.14, blk.z, 0, aptRot, 0));

    // 洁白现代高层外框（四转角宽白竖柱 + 每隔 3 层水平白挑板 + 顶部空中白构架！实拍 #17 标志！）
    const locW = [], locWin = [], locDark = [];
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        locW.push(tx(worldBox(1.25, blk.h + 2.4, 1.25, 1, 8), sx * (blk.w * 0.5 - 0.35), (blk.h + 2.4) * 0.5, sz * (blk.d * 0.5 - 0.35)));
      }
    }
    // 顶部白色空中框梁装饰架（#17 天际线！）
    locW.push(tx(worldBox(blk.w + 0.6, 0.65, 0.65, 4, 1), 0, blk.h + 2.3, blk.d * 0.5 - 0.35));
    locW.push(tx(worldBox(blk.w + 0.6, 0.65, 0.65, 4, 1), 0, blk.h + 2.3, -blk.d * 0.5 + 0.35));
    locW.push(tx(worldBox(0.65, 0.65, blk.d + 0.4, 4, 1), -blk.w * 0.5 + 0.35, blk.h + 2.3, 0));
    locW.push(tx(worldBox(0.65, 0.65, blk.d + 0.4, 4, 1), blk.w * 0.5 - 0.35, blk.h + 2.3, 0));
    for (let fl = 2; fl <= Math.floor(blk.h / aptFlH); fl += 3) {
      locW.push(tx(worldBox(blk.w + 0.55, 0.28, blk.d + 0.55, 5, 0.5), 0, fl * aptFlH, 0));
    }

    // 各层规整落地窗与凸白阳台（南北立面 + 东西山墙）
    const nBays = Math.max(4, Math.round(blk.w / 4.2));
    const bw = (blk.w - 3.0) / nBays;
    const nFl = Math.floor(blk.h / aptFlH);
    for (let fl = 0; fl < nFl; fl++) {
      const fy = fl * aptFlH;
      for (let b = 0; b < nBays; b++) {
        const bx = -blk.w * 0.5 + 1.5 + (b + 0.5) * bw;
        if (b % 2 === 0 && fl >= 2) {
          locDark.push(tx(worldBox(bw - 0.8, 2.2, 0.12, 1, 1), bx, fy + 1.45, blk.d * 0.5 + 0.04));
          locW.push(tx(worldBox(bw - 0.6, 1.05, 0.48, 1, 1), bx, fy + 0.58, blk.d * 0.5 + 0.24));
        } else {
          locWin.push(tx(makeSignBox(bw - 1.0, 1.65, 0.08), bx, fy + 1.55, blk.d * 0.5 + 0.06));
        }
        locWin.push(tx(makeSignBox(bw - 1.1, 1.60, 0.08), bx, fy + 1.55, -blk.d * 0.5 - 0.06));
      }
      for (const sx of [-1, 1]) {
        for (const wz of [-3.6, 0, 3.6]) {
          locWin.push(tx(makeSignBox(2.0, 1.55, 0.08), sx * (blk.w * 0.5 + 0.06), fy + 1.55, wz, 0, Math.PI / 2, 0));
        }
      }
    }
    aWhiteG.push(tx(mergeGeos(locW), blk.x, GY, blk.z, 0, aptRot, 0));
    aWinG.push(tx(mergeGeos(locWin), blk.x, GY, blk.z, 0, aptRot, 0));
    aDarkG.push(tx(mergeGeos(locDark), blk.x, GY, blk.z, 0, aptRot, 0));
  }

  addPart(ctx, aptGrp, "apt-apricot-walls", mergeGeos(aApricotG), M.aptApricot);
  addPart(ctx, aptGrp, "apt-white-frames", mergeGeos(aWhiteG), M.aptWhite);
  addPart(ctx, aptGrp, "apt-windows", mergeGeos(aWinG), M.win);
  addPart(ctx, aptGrp, "apt-recess", mergeGeos(aDarkG), M.darkRecess);
  addPart(ctx, aptGrp, "apt-roofs", mergeGeos(aRoofG), M.greyRoof);

  // =========================================================================
  // 5. 东北片区行道大树与林荫绿化（实拍 #15, #16, #24, #28, #29！）
  // =========================================================================
  const vegGrp = group(ctx, "northeast-vegetation", root);
  const floraM = {
    treeBarkDark: M.bark,
    canopyLight: M.leafBright,
    canopyMid: M.leafLush,
    canopyDark: M.leafDeep,
  };
  const trees = [
    // 操场北侧教工宿舍南前几棵高大乔木（实拍 #15, #16！）
    { x: 10.5, z: -130.0, baseY: GY, h: 10.2, crownR: 3.6 },
    { x: 25.5, z: -133.5, baseY: GY, h: 9.8, crownR: 3.5 },
    // 艺术楼东侧与实训大楼西通道林荫树列（实拍 #06, #24, #29！）
    { x: 96.5, z: -134.5, baseY: GY, h: 10.4, crownR: 3.8 },
    { x: 98.5, z: -146.5, baseY: GY, h: 10.0, crownR: 3.6 },
    { x: 98.0, z: -158.0, baseY: GY, h: 9.6, crownR: 3.5 },
    // 教师公寓西/北/东侧环绕绿荫树（实拍 #17, #26, #28！）
    { x: 84.5, z: -178.0, baseY: GY, h: 9.5, crownR: 3.6 },
    { x: 85.0, z: -192.0, baseY: GY, h: 9.8, crownR: 3.7 },
    { x: 126.0, z: -168.0, baseY: GY, h: 9.2, crownR: 3.4 },
    { x: 136.5, z: -176.0, baseY: GY, h: 9.6, crownR: 3.5 },
    { x: 137.0, z: -190.0, baseY: GY, h: 9.4, crownR: 3.5 },
    // 实训大楼北侧草坪边树
    { x: 138.5, z: -154.0, baseY: GY, h: 9.2, crownR: 3.3 },
    { x: 138.5, z: -164.0, baseY: GY, h: 9.0, crownR: 3.2 },
    // 操场西北角衔接树荫
    { x: -12.0, z: -132.5, baseY: GY, h: 9.4, crownR: 3.5 },
    { x: -24.0, z: -131.5, baseY: GY, h: 9.0, crownR: 3.4 },
    { x: -42.0, z: -131.0, baseY: GY, h: 9.2, crownR: 3.4 },
    { x: -60.0, z: -131.0, baseY: GY, h: 9.5, crownR: 3.5 },
  ].map((t, i) => ({ ...t, seed: 1050 + i * 19 }));
  buildBroadleafBatch(ctx, vegGrp, "ne-trees", trees, floraM);

  return { art: 1, teacherEast: 1, apartmentsTower: 1, trees: trees.length };
}
