// tools/scene/regions/north-teacher-dorms.mjs
// 北侧教工宿舍 1~7 号楼（按实拍 #11/#12/#13 & DJI_0310/0311 真实米黄红线/浅灰白外墙、
// 凹阳台、防盗网窗、单元雨篷、屋顶楼梯间与太阳能热水器 1:1 重建）+ 斜向北校道 PBR 升级与林荫绿化
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { material, addPart, group, flipUV } from "../lib/glb.mjs";
import { makeRng, mergeGeos, buildBroadleafBatch } from "../lib/flora.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NC = (n) => path.resolve(HERE, "../assets/north_campus", n);
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);
const LAK = (n) => path.resolve(HERE, "../assets/lake", n);

export const REGION = {
  id: "north-teacher-dorms",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  removeNodes: [
    "teacher-1", "teacher-2", "teacher-3", "teacher-4",
    "teacher-5", "teacher-6", "teacher-7", "north",
  ],
  legacyEdits: [],
  legacyClips: [
    // 裁剪北侧教工宿舍 1~7 号楼下方及斜向北路一带的旧地面、旧假树与碎块
    { node: "terrain", box: [-271.0, -78.0, -120.0, -34.0, -1.5, 1.5] },
    { node: "planting", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 30.0] },
    { node: "landscape-details", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 8.0] },
    { node: "ground-audit-details", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 6.0] },
    { node: "tree-pits", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 6.0] },
    { node: "natural-root-beds", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 6.0] },
    { node: "raised-curbs", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 6.0] },
    { node: "raised-walkways", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 6.0] },
    { node: "campus-edge-transition", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 2.0] },
    { node: "campus-edge-greenery", box: [-271.0, -82.0, -120.0, -34.0, -1.5, 28.0] },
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

export function build(doc, ctx, root) {
  const GY = 0.08;

  const M = {
    concrete: material(ctx, "ntd-concrete", {
      map: COR("concrete_slab.jpg"),
      normalMap: COR("concrete_slab_normal.jpg"),
      normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"),
      color: "#e6e4de",
      roughness: 1.0,
    }),
    curbStone: material(ctx, "ntd-curb", {
      map: COR("road_curb_stone.jpg"),
      normalMap: COR("road_curb_stone_normal.jpg"),
      normalScale: 0.68,
      color: "#dcdad2",
      roughness: 0.88,
    }),
    grass: material(ctx, "ntd-grass", { map: LAK("woodland_grass.png"), color: "#c2d8a6", roughness: 0.94 }),
    wallCream: material(ctx, "ntd-wall-cream", { map: NC("dorm_tile_cream.jpg"), color: "#ffffff", roughness: 0.82 }),
    wallGrey: material(ctx, "ntd-wall-grey", { map: NC("dorm_grey_wall.jpg"), color: "#ffffff", roughness: 0.85 }),
    coralStripe: material(ctx, "ntd-coral-stripe", { color: "#c47466", roughness: 0.78 }),
    whiteTrim: material(ctx, "ntd-white-trim", { color: "#eaeae2", roughness: 0.78 }),
    roofGrey: material(ctx, "ntd-roof-grey", { color: "#a4a6a0", roughness: 0.92 }),
    balconyDark: material(ctx, "ntd-balcony-in", { color: "#a4a29c", roughness: 0.88 }),
    win: material(ctx, "ntd-win", { map: NC("res_window_grille.jpg"), color: "#ffffff", roughness: 0.30, metalness: 0.15 }),
    doorBlue: material(ctx, "ntd-door-blue", { color: "#4e7b9a", roughness: 0.58 }),
    railMetal: material(ctx, "ntd-rail-metal", { color: "#aeb6bc", roughness: 0.45, metalness: 0.55 }),
    stainless: material(ctx, "ntd-stainless", { color: "#d0d6da", roughness: 0.28, metalness: 0.70 }),
    bark: material(ctx, "ntd-bark", { color: "#766452", roughness: 0.92 }),
    leafBright: material(ctx, "ntd-leaf-l", { color: "#78b656", roughness: 0.78 }),
    leafLush: material(ctx, "ntd-leaf-m", { color: "#5c9c48", roughness: 0.82 }),
    leafDeep: material(ctx, "ntd-leaf-d", { color: "#467a3c", roughness: 0.86 }),
  };

  // =========================================================================
  // 1. 北侧斜向大基地地坪 + 斜向北校道（PBR 混凝土路面 + 路缘石）+ 操场西北衔接草坪
  // =========================================================================
  const groundGrp = group(ctx, "north-dorms-ground", root);

  // 教工宿舍 1~7 号楼及斜向北路下方整块平整水泥底坪（严丝合缝北靠校界、南接湖西/图书馆/小树林！）
  const dormApronPoly = [
    [-271.5, -52.0], [-244.0, -61.5], [-200.0, -76.5], [-136.0, -100.0],
    [-86.0, -118.0], [-80.0, -96.0], [-128.5, -79.0], [-192.5, -55.5], [-265.0, -30.5],
  ];
  addPart(ctx, groundGrp, "ntd-concrete-apron", flatPoly(dormApronPoly, -0.22, GY, 6.0), M.concrete);

  // 北侧教工宿舍主校道（衔接湖西路、图书馆北路、小树林北侧、操场西北通道！）
  const northRoadPts = [
    [-262.0, -32.2], [-192.2, -57.9], [-129.3, -81.8], [-82.0, -96.9],
  ];
  addPart(ctx, groundGrp, "ntd-north-road", mergeGeos(stripAlong(northRoadPts, 5.2, GY - 0.02, GY + 0.03, 6.0)), M.concrete);

  // 教工宿舍 6/7 号楼南侧与小树林/操场西端之间的绿地补缝带
  const northGreenGap = [
    [-128.5, -79.5], [-86.0, -94.0], [-88.0, -64.0], [-128.5, -45.5],
  ];
  addPart(ctx, groundGrp, "ntd-east-green-buffer", flatPoly(northGreenGap, -0.22, GY - 0.01, 8.0), M.grass);

  // =========================================================================
  // 2. 7 栋北侧教工宿舍 1:1 精细合批重建（精准贴合每栋原始 CAD 位置与斜向转角！）
  // =========================================================================
  const dormsGrp = group(ctx, "north-teacher-dorm-buildings", root);

  // 从 CAD 轮廓精准求出的 7 栋参数：cx, cz, len(沿楼长), dep(进深), rotY, floors, style
  const specs = [
    { id: "teacher-1", cx: -255.72, cz: -46.57, len: 24.0, dep: 10.8, rot: 0.302, floors: 7, style: "cream" },
    { id: "teacher-2", cx: -231.85, cz: -54.11, len: 22.1, dep: 11.1, rot: 0.302, floors: 7, style: "cream" },
    { id: "teacher-3", cx: -209.29, cz: -61.53, len: 19.9, dep: 10.1, rot: 0.319, floors: 6, style: "cream" },
    { id: "teacher-4", cx: -179.50, cz: -72.85, len: 37.5, dep: 9.6, rot: 0.332, floors: 4, style: "grey" },
    { id: "teacher-5", cx: -147.04, cz: -84.32, len: 23.2, dep: 11.2, rot: 0.318, floors: 6, style: "cream" },
    { id: "teacher-6", cx: -120.70, cz: -94.86, len: 25.0, dep: 9.4, rot: 0.361, floors: 4, style: "grey" },
    { id: "teacher-7", cx: -96.40, cz: -104.35, len: 20.6, dep: 12.6, rot: 0.375, floors: 6, style: "cream" },
  ];

  const creamWallG = [], greyWallG = [], coralG = [], trimG = [], roofG = [], darkG = [], winG = [], doorG = [], railG = [], solarG = [];

  for (const s of specs) {
    const flH = 3.05;
    const totalH = s.floors * flH;
    const targetWall = s.style === "cream" ? creamWallG : greyWallG;
    const wLocal = [], cLocal = [], tLocal = [], rLocal = [], dkLocal = [], wnLocal = [], drLocal = [], rlLocal = [], slLocal = [];

    // 主楼体量 + 屋顶灰平板 + 女儿墙
    wLocal.push(tx(worldBox(s.len, totalH, s.dep, 4, 4), 0, totalH * 0.5, 0));
    rLocal.push(tx(worldBox(s.len + 0.3, 0.22, s.dep + 0.3, 5, 5), 0, totalH + 0.11, 0));
    // 女儿墙压边
    tLocal.push(tx(worldBox(s.len + 0.45, 0.85, 0.28, 3, 1), 0, totalH + 0.55, s.dep * 0.5 + 0.04));
    tLocal.push(tx(worldBox(s.len + 0.45, 0.85, 0.28, 3, 1), 0, totalH + 0.55, -s.dep * 0.5 - 0.04));
    tLocal.push(tx(worldBox(0.28, 0.85, s.dep + 0.35, 3, 1), -s.len * 0.5 - 0.04, totalH + 0.55, 0));
    tLocal.push(tx(worldBox(0.28, 0.85, s.dep + 0.35, 3, 1), s.len * 0.5 + 0.04, totalH + 0.55, 0));

    // 标志性珊瑚红水平+垂直装饰线条（见实拍 #13！）
    if (s.style === "cream") {
      cLocal.push(tx(worldBox(s.len + 0.12, 0.32, s.dep + 0.12, 3, 0.5), 0, flH + 0.04, 0));
      cLocal.push(tx(worldBox(s.len + 0.12, 0.34, s.dep + 0.12, 3, 0.5), 0, totalH - 0.16, 0));
      for (const sx of [-1, 1]) {
        cLocal.push(tx(worldBox(0.45, totalH, 0.22, 1, 4), sx * (s.len * 0.5 - 0.22), totalH * 0.5, s.dep * 0.5 + 0.04));
        cLocal.push(tx(worldBox(0.22, totalH, 0.45, 1, 4), sx * (s.len * 0.5 + 0.04), totalH * 0.5, s.dep * 0.5 - 0.22));
      }
    } else {
      tLocal.push(tx(worldBox(s.len + 0.16, 0.24, s.dep + 0.16, 3, 0.5), 0, flH, 0));
      tLocal.push(tx(worldBox(s.len + 0.16, 0.26, s.dep + 0.16, 3, 0.5), 0, totalH, 0));
    }

    // 南立面（朝校园北路 +Z）：交替排布「宽凹阳台 + 防盗网玻璃大窗 + 空调外机」
    const bays = Math.max(4, Math.round(s.len / 3.6));
    const bayW = (s.len - 1.6) / bays;
    const zS = s.dep * 0.5, zN = -s.dep * 0.5;
    for (let fl = 0; fl < s.floors; fl++) {
      const fy = fl * flH;
      for (let b = 0; b < bays; b++) {
        const bx = -s.len * 0.5 + 0.8 + (b + 0.5) * bayW;
        const isBalcony = (b % 2 === 0);
        if (fl === 0 && (b === Math.floor(bays / 2) || (bays >= 8 && b === 1) || (bays >= 8 && b === bays - 2))) {
          // 单元主入口蓝灰铁门 + 挑出平雨篷
          drLocal.push(tx(worldBox(1.55, 2.35, 0.14, 1, 1), bx, 1.18, zS + 0.05));
          tLocal.push(tx(worldBox(2.4, 0.18, 1.25, 1, 0.5), bx, 2.55, zS + 0.62));
        } else if (isBalcony && fl >= 1) {
          // 凹阳台深色背景 + 凸出浅色阳台实栏板 + 银灰防盗铁栅栏 + 白色空调外机（#11/#12！）
          const bw = Math.min(2.65, bayW - 0.55);
          dkLocal.push(tx(worldBox(bw, 2.35, 0.12, 1, 1), bx, fy + 1.48, zS + 0.03));
          tLocal.push(tx(worldBox(bw + 0.16, 1.05, 0.36, 1, 1), bx, fy + 0.58, zS + 0.22));
          tLocal.push(tx(worldBox(bw + 0.18, 0.16, 0.42, 1, 1), bx, fy + 2.95, zS + 0.22));
          rlLocal.push(tx(worldBox(bw, 1.35, 0.06, 1, 1), bx, fy + 1.82, zS + 0.36));
          tLocal.push(tx(worldBox(0.75, 0.52, 0.28, 1, 1), bx + bw * 0.32, fy + 0.65, zS + 0.45));
        } else {
          // 铝合金防盗网大窗
          const ww = Math.min(2.05, bayW - 0.75);
          wnLocal.push(tx(makeSignBox(ww, 1.52, 0.08), bx, fy + 1.55, zS + 0.05));
        }
        // 北立面同样规整开窗
        wnLocal.push(tx(makeSignBox(Math.min(1.85, bayW - 0.8), 1.45, 0.08), bx, fy + 1.55, zN - 0.05));
      }
      // 山墙小窗（#13 两侧山墙可见两列小窗）
      for (const sx of [-1, 1]) {
        wnLocal.push(tx(makeSignBox(1.25, 1.35, 0.08), sx * (s.len * 0.5 + 0.05), fy + 1.55, -1.8, 0, Math.PI / 2, 0));
        wnLocal.push(tx(makeSignBox(1.25, 1.35, 0.08), sx * (s.len * 0.5 + 0.05), fy + 1.55, 1.8, 0, Math.PI / 2, 0));
      }
    }

    // 屋顶楼梯间出屋面小房 + 太阳能热水器（真实居民楼天际线！）
    const nStairs = s.len > 30 ? 2 : 1;
    for (let k = 0; k < nStairs; k++) {
      const sx = nStairs === 1 ? 0 : (k === 0 ? -9.5 : 9.5);
      wLocal.push(tx(worldBox(4.2, 2.75, 4.4, 2, 2), sx, totalH + 1.38, -1.5));
      rLocal.push(tx(worldBox(4.6, 0.20, 4.8, 2, 2), sx, totalH + 2.82, -1.5));
    }
    for (let k = -1; k <= 1; k += 2) {
      const rx = k * (s.len * 0.26);
      slLocal.push(tx(new THREE.CylinderGeometry(0.28, 0.28, 1.65, 10), rx, totalH + 1.15, 1.6, 0, 0, Math.PI / 2));
      rlLocal.push(tx(worldBox(1.5, 0.08, 1.4, 1, 1), rx, totalH + 0.72, 2.35, 0.55, 0, 0));
    }

    const place = (arr, dest) => {
      if (!arr.length) return;
      dest.push(tx(mergeGeos(arr), s.cx, GY, s.cz, 0, s.rot, 0));
    };
    place(wLocal, targetWall);
    place(cLocal, coralG);
    place(tLocal, trimG);
    place(rLocal, roofG);
    place(dkLocal, darkG);
    place(wnLocal, winG);
    place(drLocal, doorG);
    place(rlLocal, railG);
    place(slLocal, solarG);
  }

  addPart(ctx, dormsGrp, "ntd-walls-cream", mergeGeos(creamWallG), M.wallCream);
  addPart(ctx, dormsGrp, "ntd-walls-grey", mergeGeos(greyWallG), M.wallGrey);
  addPart(ctx, dormsGrp, "ntd-coral-stripes", mergeGeos(coralG), M.coralStripe);
  addPart(ctx, dormsGrp, "ntd-trims", mergeGeos(trimG), M.whiteTrim);
  addPart(ctx, dormsGrp, "ntd-roofs", mergeGeos(roofG), M.roofGrey);
  addPart(ctx, dormsGrp, "ntd-balcony-backs", mergeGeos(darkG), M.balconyDark);
  addPart(ctx, dormsGrp, "ntd-windows", mergeGeos(winG), M.win);
  addPart(ctx, dormsGrp, "ntd-doors", mergeGeos(doorG), M.doorBlue);
  addPart(ctx, dormsGrp, "ntd-rails", mergeGeos(railG), M.railMetal);
  addPart(ctx, dormsGrp, "ntd-solar", mergeGeos(solarG), M.stainless);

  // =========================================================================
  // 3. 北校道南侧整齐行道遮荫乔木（实拍 #11/#12 道路一侧葱郁树荫，完全避开路面和宿舍楼！）
  // =========================================================================
  const vegGrp = group(ctx, "north-dorms-vegetation", root);
  const floraM = {
    treeBarkDark: M.bark,
    canopyLight: M.leafBright,
    canopyMid: M.leafLush,
    canopyDark: M.leafDeep,
  };
  const trees = [
    { x: -248.0, z: -31.5, baseY: GY, h: 8.8, crownR: 3.2 },
    { x: -234.0, z: -36.8, baseY: GY, h: 9.2, crownR: 3.4 },
    { x: -220.0, z: -42.2, baseY: GY, h: 9.0, crownR: 3.3 },
    { x: -206.0, z: -47.5, baseY: GY, h: 8.8, crownR: 3.2 },
    { x: -178.0, z: -57.8, baseY: GY, h: 9.4, crownR: 3.5 },
    { x: -164.0, z: -63.0, baseY: GY, h: 9.0, crownR: 3.3 },
    { x: -150.0, z: -68.2, baseY: GY, h: 9.2, crownR: 3.4 },
    { x: -136.0, z: -73.5, baseY: GY, h: 9.0, crownR: 3.3 },
    { x: -121.0, z: -79.2, baseY: GY, h: 9.2, crownR: 3.4 },
    { x: -107.0, z: -84.0, baseY: GY, h: 9.4, crownR: 3.5 },
    { x: -94.0, z: -88.2, baseY: GY, h: 9.0, crownR: 3.3 },
  ].map((t, i) => ({ ...t, seed: 960 + i * 17 }));
  buildBroadleafBatch(ctx, vegGrp, "ntd-road-trees", trees, floraM);

  return { dorms: specs.length, trees: trees.length };
}
