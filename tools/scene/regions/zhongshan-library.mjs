// tools/scene/regions/zhongshan-library.mjs
// 中山图书馆（民国西洋文物保护建筑 1:1 重建）+ 东坡湖北岸白石护栏林荫道
// + 湖西绿坡、湖西羽毛球健身场、西北岸小白房与沿湖水泥步道北段
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { G, material, addPart, group, flipUV } from "../lib/glb.mjs";
import { makeRng, mergeGeos, organicFoliageGeo, buildBroadleafBatch } from "../lib/flora.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NC = (n) => path.resolve(HERE, "../assets/north_campus", n);
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);
const DRM = (n) => path.resolve(HERE, "../assets/dorms", n);
const LAK = (n) => path.resolve(HERE, "../assets/lake", n);

export const REGION = {
  id: "zhongshan-library",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  removeNodes: ["library", "west-fitness", "west-pond"],
  legacyEdits: [],
  legacyClips: [
    // 裁剪湖西与图书馆北岸旧地形（保留北侧教工宿舍与小树林边界外区域）
    { node: "terrain", box: [-267.0, -192.0, -40.0, 35.6, -1.5, 1.5] },
    { node: "terrain", materials: ["ground-grass", "ground-woodland", "ground-concrete", "ground-grey-pavers"], box: [-194.0, -128.0, -56.0, -20.0, -1.5, 1.5] },
    { node: "planting", box: [-267.0, -188.0, -40.0, 35.6, -1.5, 30.0] },
    { node: "planting", box: [-192.0, -128.0, -56.0, -20.0, -1.5, 30.0] },
    { node: "landscape-details", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 8.0] },
    { node: "plant-audit-groundcover", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 6.0] },
    { node: "ground-audit-details", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 6.0] },
    { node: "tree-pits", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 6.0] },
    { node: "natural-root-beds", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 6.0] },
    { node: "raised-curbs", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 6.0] },
    { node: "raised-walkways", box: [-267.0, -128.0, -56.0, 35.6, -1.5, 6.0] },
    { node: "campus-edge-transition", box: [-267.0, -193.0, -40.0, 35.6, -1.5, 2.0] },
    { node: "campus-edge-greenery", box: [-267.0, -193.0, -40.0, 35.6, -1.5, 26.0] },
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

function blob(rx, ry, rz, rng, x, y, z) {
  const g = organicFoliageGeo(1, rng);
  g.scale(rx, ry, rz);
  g.translate(x, y, z);
  return g;
}

export function build(doc, ctx, root) {
  const rng = makeRng(20261215);
  const GY = 0.08;

  const M = {
    concrete: material(ctx, "zl-concrete", {
      map: COR("concrete_slab.jpg"),
      normalMap: COR("concrete_slab_normal.jpg"),
      normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"),
      color: "#e6e4de",
      roughness: 1.0,
    }),
    sidewalkTile: material(ctx, "zl-sidewalk", {
      map: DRM("grey_sidewalk_tile.jpg"),
      normalMap: DRM("grey_sidewalk_tile_normal.jpg"),
      normalScale: 0.72,
      roughnessMap: DRM("grey_sidewalk_tile_roughness.jpg"),
      color: "#e6e4de",
      roughness: 1.0,
    }),
    curbStone: material(ctx, "zl-curb", {
      map: COR("road_curb_stone.jpg"),
      normalMap: COR("road_curb_stone_normal.jpg"),
      normalScale: 0.68,
      color: "#dcdad2",
      roughness: 0.88,
    }),
    grass: material(ctx, "zl-grass", { map: LAK("woodland_grass.png"), color: "#c2d8a6", roughness: 0.94 }),
    brickRev: material(ctx, "zl-brick-rev", { map: LAK("brick_revetment.png"), color: "#c8c2b4", roughness: 0.90 }),
    libWhite: material(ctx, "zl-lib-white", { map: NC("lib_white_plaster.jpg"), color: "#ffffff", roughness: 0.84 }),
    libTrim: material(ctx, "zl-lib-trim", { color: "#e6e6de", roughness: 0.80 }),
    libRoof: material(ctx, "zl-lib-roof", { color: "#b6b8b2", roughness: 0.90 }),
    libWin: material(ctx, "zl-lib-win", { map: NC("lib_green_window.jpg"), color: "#ffffff", roughness: 0.30, metalness: 0.10 }),
    libLattice: material(ctx, "zl-lib-lattice", { map: NC("lib_lattice_screen.jpg"), color: "#ffffff", roughness: 0.82 }),
    libDoorGreen: material(ctx, "zl-lib-door", { color: "#366858", roughness: 0.68 }),
    libIronGreen: material(ctx, "zl-lib-iron", { color: "#3b6e5e", roughness: 0.48, metalness: 0.45 }),
    libPlaque: material(ctx, "zl-lib-plaque", { map: NC("lib_heritage_plaque.jpg"), color: "#ffffff", roughness: 0.68 }),
    redNotice: material(ctx, "zl-red-notice", { color: "#c44842", roughness: 0.62 }),
    courtGreen: material(ctx, "zl-court-green", { color: "#689878", roughness: 0.86 }),
    roadWhite: material(ctx, "zl-white-line", { color: "#eeede8", roughness: 0.72 }),
    galvIron: material(ctx, "zl-galv", { color: "#b2babf", roughness: 0.42, metalness: 0.60 }),
    bark: material(ctx, "zl-bark", { color: "#766452", roughness: 0.92 }),
    leafBright: material(ctx, "zl-leaf-l", { color: "#78b656", roughness: 0.78 }),
    leafLush: material(ctx, "zl-leaf-m", { color: "#5c9c48", roughness: 0.82 }),
    leafDeep: material(ctx, "zl-leaf-d", { color: "#467a3c", roughness: 0.86 }),
  };

  // =========================================================================
  // 1. 中山图书馆（合浦县文物保护单位 — 民国南洋西洋两层+三层采光天窗阁楼 1:1 重建！）
  //    中心 (-181.96, -28.0), 宽 18.0m × 深 10.6m, rotY = 0.052
  // =========================================================================
  const libGrp = group(ctx, "zhongshan-library-building", root);
  const lx = -181.96, lz = -28.0, lRot = 0.052;
  const W = 18.0, D = 10.6, H1 = 4.15, H2 = 4.05, H = H1 + H2; // 8.2m 主体高
  const BASE_Y = 0.24;

  const whiteG = [], trimG = [], winG = [], ironG = [], doorG = [], latticeG = [];

  // 临水厚实砖石基座（直插湖床 -2.14 到 BASE_Y=0.24，东/南两面直接入水映影）
  addPart(ctx, libGrp, "lib-foundation",
    tx(worldBox(W + 0.5, BASE_Y + 2.18, D + 0.5, 2.4, 1.2), lx, (BASE_Y - 2.18) * 0.5, lz, 0, lRot, 0), M.brickRev);

  // 两层主体白墙体量
  whiteG.push(tx(worldBox(W, H, D, 4, 4), 0, H * 0.5, 0));

  // 四角与立面古典扁壁柱 + 一二层间水平西洋腰线 + 屋顶叠级挑檐（DJI_0311_f1 & DJI_0310_f3）
  trimG.push(tx(worldBox(W + 0.42, 0.28, D + 0.42, 4, 0.5), 0, H1, 0));
  trimG.push(tx(worldBox(W + 0.65, 0.34, D + 0.65, 4, 0.5), 0, H + 0.08, 0));
  trimG.push(tx(worldBox(W + 0.30, 0.26, D + 0.30, 4, 0.5), 0, 0.13, 0));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      trimG.push(tx(worldBox(0.55, H, 0.55, 1, 3), sx * (W * 0.5 - 0.12), H * 0.5, sz * (D * 0.5 - 0.12)));
    }
  }

  // 辅助：屋顶/露台西洋白石宝瓶栏杆生成器
  function addBalustradeEdge(p1, p2, y0, h = 0.96, postSpacing = 2.8) {
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const ang = Math.atan2(-(p2[1] - p1[1]), p2[0] - p1[0]);
    const mx = (p1[0] + p2[0]) * 0.5, mz = (p1[1] + p2[1]) * 0.5;
    trimG.push(tx(worldBox(len + 0.12, 0.14, 0.20, 2, 0.3), mx, y0 + 0.07, mz, 0, ang, 0));
    trimG.push(tx(worldBox(len + 0.12, 0.14, 0.22, 2, 0.3), mx, y0 + h, mz, 0, ang, 0));
    const nPosts = Math.max(1, Math.round(len / postSpacing));
    for (let i = 0; i <= nPosts; i++) {
      const f = i / nPosts;
      const px = p1[0] + (p2[0] - p1[0]) * f, pz = p1[1] + (p2[1] - p1[1]) * f;
      trimG.push(tx(worldBox(0.30, h + 0.14, 0.30, 0.5, 1), px, y0 + (h + 0.14) * 0.5, pz, 0, ang, 0));
    }
    const nBal = Math.max(4, Math.round(len / 0.28));
    for (let i = 1; i < nBal; i++) {
      const f = i / nBal;
      const bx = p1[0] + (p2[0] - p1[0]) * f, bz = p1[1] + (p2[1] - p1[1]) * f;
      trimG.push(tx(new THREE.CylinderGeometry(0.045, 0.058, h - 0.14, 6), bx, y0 + h * 0.5, bz));
    }
  }

  // 主楼屋顶平板 + 四周白石宝瓶女儿墙（DJI_0310_f3）
  addPart(ctx, libGrp, "lib-main-roof",
    tx(worldBox(W + 0.2, 0.14, D + 0.2, 4, 4), lx, BASE_Y + H + 0.22, lz, 0, lRot, 0), M.libRoof);
  const hw = W * 0.5 + 0.05, hd = D * 0.5 + 0.05;
  addBalustradeEdge([-hw, -hd], [hw, -hd], H + 0.24, 0.98, 3.0);
  addBalustradeEdge([hw, -hd], [hw, hd], H + 0.24, 0.98, 2.7);
  addBalustradeEdge([hw, hd], [-hw, hd], H + 0.24, 0.98, 3.0);
  addBalustradeEdge([-hw, hd], [-hw, -hd], H + 0.24, 0.98, 2.7);

  // 三层中央屋顶采光天窗阁楼（极具辨识度！11.2m × 4.6m × 2.25m + 四周小绿窗 + 顶圈宝瓶栏杆）
  const cW = 11.2, cD = 4.6, cH = 2.25, cY0 = H + 0.26;
  whiteG.push(tx(worldBox(cW, cH, cD, 3, 2), 0, cY0 + cH * 0.5, 0));
  trimG.push(tx(worldBox(cW + 0.36, 0.20, cD + 0.36, 3, 0.5), 0, cY0 + cH + 0.06, 0));
  addPart(ctx, libGrp, "lib-clerestory-roof",
    tx(worldBox(cW + 0.1, 0.12, cD + 0.1, 3, 2), lx, BASE_Y + cY0 + cH + 0.16, lz, 0, lRot, 0), M.libRoof);
  const chw = cW * 0.5 + 0.04, chd = cD * 0.5 + 0.04;
  addBalustradeEdge([-chw, -chd], [chw, -chd], cY0 + cH + 0.16, 0.78, 2.8);
  addBalustradeEdge([chw, -chd], [chw, chd], cY0 + cH + 0.16, 0.78, 2.3);
  addBalustradeEdge([chw, chd], [-chw, chd], cY0 + cH + 0.16, 0.78, 2.8);
  addBalustradeEdge([-chw, chd], [-chw, -chd], cY0 + cH + 0.16, 0.78, 2.3);
  // 阁楼四周小高窗（南北各 5 扇，东西各 2 扇）
  for (let i = 0; i < 5; i++) {
    const wx = -4.2 + i * 2.1;
    winG.push(tx(makeSignBox(1.10, 1.05, 0.08), wx, cY0 + 1.25, cD * 0.5 + 0.03));
    winG.push(tx(makeSignBox(1.10, 1.05, 0.08), wx, cY0 + 1.25, -cD * 0.5 - 0.03));
  }
  for (const wz of [-1.05, 1.05]) {
    winG.push(tx(makeSignBox(1.10, 1.05, 0.08), cW * 0.5 + 0.03, cY0 + 1.25, wz, 0, Math.PI / 2, 0));
    winG.push(tx(makeSignBox(1.10, 1.05, 0.08), -cW * 0.5 - 0.03, cY0 + 1.25, wz, 0, Math.PI / 2, 0));
  }

  // 南立面（朝湖心亭/曲桥！+Z 侧）：居中两层通高方柱门廊（5.8m × 3.2m）+ 民国镂空花窗 + 二层墨绿铁艺护栏
  const pW = 5.8, pD = 3.2, pzFront = D * 0.5 + pD;
  // 门廊四根大白方柱（前 2 根通高至屋檐）+ 二层楼板 + 顶挑檐平板
  for (const sx of [-1, 1]) {
    whiteG.push(tx(worldBox(0.56, H, 0.56, 1, 3), sx * (pW * 0.5 - 0.28), H * 0.5, pzFront - 0.28));
    // 门廊东西两侧一楼民国圆纹镂空花窗墙（实拍 #02 & DJI_0310_f3！）
    latticeG.push(tx(makeSignBox(2.2, H1 - 0.4, 0.20), sx * (pW * 0.5 - 0.22), H1 * 0.5, D * 0.5 + pD * 0.5, 0, Math.PI / 2, 0));
  }
  trimG.push(tx(worldBox(pW + 0.25, 0.26, pD + 0.25, 2, 1), 0, H1, D * 0.5 + pD * 0.5));
  trimG.push(tx(worldBox(pW + 0.55, 0.30, pD + 0.45, 2, 1), 0, H + 0.06, D * 0.5 + pD * 0.5));
  // 二层门廊墨绿铁艺护栏（实拍 #10, #12）
  ironG.push(tx(worldBox(pW - 0.6, 0.08, 0.08, 1, 1), 0, H1 + 1.02, pzFront - 0.28));
  ironG.push(tx(worldBox(pW - 0.6, 0.06, 0.06, 1, 1), 0, H1 + 0.24, pzFront - 0.28));
  for (let i = -10; i <= 10; i++) {
    ironG.push(tx(new THREE.CylinderGeometry(0.018, 0.018, 0.80, 5), i * 0.24, H1 + 0.62, pzFront - 0.28));
  }
  // 南门廊一楼墨绿双开主大门 + 二楼墨绿玻璃门 + 文保青石铭牌 & 红公告牌（#20）
  doorG.push(tx(worldBox(2.0, 2.85, 0.14, 1, 1), 0, 1.45, D * 0.5 + 0.04));
  doorG.push(tx(worldBox(2.0, 2.65, 0.14, 1, 1), 0, H1 + 1.45, D * 0.5 + 0.04));
  addPart(ctx, libGrp, "lib-heritage-plaque",
    tx(makeSignBox(1.15, 0.72, 0.06), lx + 1.85 * Math.cos(lRot) + (D * 0.5 + 0.08) * Math.sin(lRot), BASE_Y + 1.85, lz - 1.85 * Math.sin(lRot) + (D * 0.5 + 0.08) * Math.cos(lRot), 0, lRot, 0),
    M.libPlaque);
  addPart(ctx, libGrp, "lib-red-notice",
    tx(worldBox(0.55, 0.72, 0.06, 1, 1), lx - 1.85 * Math.cos(lRot) + (D * 0.5 + 0.08) * Math.sin(lRot), BASE_Y + 1.85, lz + 1.85 * Math.sin(lRot) + (D * 0.5 + 0.08) * Math.cos(lRot), 0, lRot, 0),
    M.redNotice);

  // 北立面（朝北岸广场！-Z 侧）：实拍 #07 & #14 标志性两层通高「半圆弧拱门厅 + 半圆小阳台」！
  const archW = 3.8, archH = 5.4, archZ = -D * 0.5 - 0.28;
  // 门厅微微凸出框体（左右两墩+顶弧拱券）
  whiteG.push(tx(worldBox(0.95, H - 0.4, 0.65, 1, 3), -archW * 0.5 - 0.45, H * 0.5, archZ));
  whiteG.push(tx(worldBox(0.95, H - 0.4, 0.65, 1, 3), archW * 0.5 + 0.45, H * 0.5, archZ));
  whiteG.push(tx(worldBox(archW + 1.9, 1.25, 0.65, 2, 1), 0, H - 0.75, archZ));
  // 半圆拱券装饰线条（Torus 半环）
  trimG.push(tx(new THREE.TorusGeometry(archW * 0.5, 0.16, 8, 20, Math.PI), 0, archH, archZ - 0.28));
  // 拱洞内二层半圆形白石宝瓶小阳台（#07 & #14 的点睛之笔！）
  trimG.push(tx(new THREE.CylinderGeometry(1.55, 1.55, 0.20, 18, 1, false, Math.PI, Math.PI), 0, H1, -D * 0.5));
  trimG.push(tx(new THREE.TorusGeometry(1.48, 0.08, 6, 18, Math.PI), 0, H1 + 0.92, -D * 0.5, Math.PI / 2, 0, Math.PI));
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI + (k / 10) * Math.PI;
    trimG.push(tx(new THREE.CylinderGeometry(0.04, 0.05, 0.84, 6), Math.cos(a) * 1.48, H1 + 0.48, -D * 0.5 + Math.sin(a) * 1.48));
  }
  // 北立面一二楼居中墨绿双开门
  doorG.push(tx(worldBox(1.85, 2.75, 0.14, 1, 1), 0, 1.42, -D * 0.5 - 0.04));
  doorG.push(tx(worldBox(1.65, 2.45, 0.14, 1, 1), 0, H1 + 1.32, -D * 0.5 - 0.04));

  // 四立面整齐排列薄荷绿木框多格百叶大窗 + 凸出水泥小窗檐（实拍 #07, #14, DJI_0311_f1）
  function addLibWin(x, y, z, ry = 0) {
    winG.push(tx(makeSignBox(1.55, 2.15, 0.10), x, y, z, 0, ry, 0));
    const nx = Math.sin(ry), nz = Math.cos(ry);
    trimG.push(tx(worldBox(1.92, 0.16, 0.38, 1, 0.3), x + nx * 0.14, y + 1.18, z + nz * 0.14, 0, ry, 0));
    trimG.push(tx(worldBox(1.75, 0.12, 0.22, 1, 0.3), x + nx * 0.08, y - 1.12, z + nz * 0.08, 0, ry, 0));
  }
  for (const fy of [1.95, H1 + 1.90]) {
    // 南北两面各 4 扇（避开居中门廊/拱门）
    for (const wx of [-6.9, -4.3, 4.3, 6.9]) {
      addLibWin(wx, fy, D * 0.5 + 0.04, 0);
      addLibWin(wx, fy, -D * 0.5 - 0.04, Math.PI);
    }
    // 东西两山墙各 3 扇（DJI_0311_f1 东立面非常清楚！）
    for (const wz of [-3.3, 0, 3.3]) {
      addLibWin(W * 0.5 + 0.04, fy, wz, Math.PI / 2);
      addLibWin(-W * 0.5 - 0.04, fy, wz, -Math.PI / 2);
    }
  }

  addPart(ctx, libGrp, "lib-walls", tx(mergeGeos(whiteG), lx, BASE_Y, lz, 0, lRot, 0), M.libWhite);
  addPart(ctx, libGrp, "lib-trims-balustrade", tx(mergeGeos(trimG), lx, BASE_Y, lz, 0, lRot, 0), M.libTrim);
  addPart(ctx, libGrp, "lib-windows", tx(mergeGeos(winG), lx, BASE_Y, lz, 0, lRot, 0), M.libWin);
  addPart(ctx, libGrp, "lib-lattice-screens", tx(mergeGeos(latticeG), lx, BASE_Y, lz, 0, lRot, 0), M.libLattice);
  addPart(ctx, libGrp, "lib-doors", tx(mergeGeos(doorG), lx, BASE_Y, lz, 0, lRot, 0), M.libDoorGreen);
  addPart(ctx, libGrp, "lib-porch-iron", tx(mergeGeos(ironG), lx, BASE_Y, lz, 0, lRot, 0), M.libIronGreen);

  // =========================================================================
  // 2. 北岸石柱护栏林荫方砖道 + 图书馆北前坪 + 湖西绿坡、沿湖步道北段与湖西羽毛球场
  // =========================================================================
  const shoreGrp = group(ctx, "north-west-shore-grounds", root);

  // (2A) 图书馆北侧与东侧北岸整片台地（衔接北侧教工宿舍路与小树林西北边）
  const northBankPoly = [
    [-192.5, -56.0], [-128.5, -79.5], [-128.5, -45.5], [-171.8, -27.5], [-192.5, -20.8],
  ];
  addPart(ctx, shoreGrp, "lib-north-bank-grass", flatPoly(northBankPoly, -0.20, GY, 8.0), M.grass);

  // 图书馆北门前浅灰水泥广场（实拍 #07 & #14，衔接 lib-north-walk！）
  const libNorthPlaza = [
    [-193.5, -43.0], [-171.5, -43.0], [-171.5, -31.5], [-193.5, -31.5],
  ];
  addPart(ctx, shoreGrp, "lib-north-plaza", flatPoly(libNorthPlaza, GY - 0.02, GY + 0.04, 6.0), M.concrete);

  // 图书馆以东沿北湖岸红灰方砖林荫道 + 古典白石柱花格护栏（DJI_0311_f1 右上！）
  const neShorePts = [[-172.0, -28.0], [-150.0, -37.2], [-129.0, -45.8]];
  addPart(ctx, shoreGrp, "lib-ne-shore-walk", mergeGeos(stripAlong(neShorePts, 4.2, GY - 0.02, GY + 0.05, 3.0)), M.sidewalkTile);
  const neRailG = [];
  for (let i = 0; i < neShorePts.length - 1; i++) {
    const [x1, z1] = neShorePts[i], [x2, z2] = neShorePts[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1);
    const ang = Math.atan2(-(z2 - z1), x2 - x1);
    const mx = (x1 + x2) * 0.5, mz = (z1 + z2) * 0.5;
    neRailG.push(tx(worldBox(len, 0.18, 0.24, 2, 0.5), mx, GY + 0.14, mz + 1.35, 0, ang, 0));
    neRailG.push(tx(worldBox(len, 0.12, 0.22, 2, 0.3), mx, GY + 0.96, mz + 1.35, 0, ang, 0));
    const nP = Math.max(2, Math.round(len / 3.0));
    for (let s = 0; s <= nP; s++) {
      const f = s / nP;
      neRailG.push(tx(worldBox(0.28, 1.06, 0.28, 0.5, 1), x1 + (x2 - x1) * f, GY + 0.56, z1 + (z2 - z1) * f + 1.35, 0, ang, 0));
    }
    const nB = Math.max(8, Math.round(len / 0.42));
    for (let b = 1; b < nB; b++) {
      const f = b / nB;
      neRailG.push(tx(new THREE.CylinderGeometry(0.04, 0.05, 0.72, 6), x1 + (x2 - x1) * f, GY + 0.56, z1 + (z2 - z1) * f + 1.35));
    }
  }
  addPart(ctx, shoreGrp, "lib-ne-shore-rail", mergeGeos(neRailG), M.libTrim);

  // (2B) 湖西大片绿坡与沿湖步道北段（西起小北街 -266，东抵湖西岸线，南至饭堂北岸 z=35.8 无缝闭合！）
  const westShoreLandPoly = [
    [-266.0, -37.0], [-192.5, -56.0], [-192.5, -20.8], [-240.0, -3.5],
    [-229.8, 22.8], [-224.8, 31.2], [-218.2, 35.8], [-266.0, 35.8],
  ];
  addPart(ctx, shoreGrp, "west-shore-grass", flatPoly(westShoreLandPoly, -0.20, GY, 8.0), M.grass);

  // 湖西沿湖水泥路北段（从北侧教工宿舍1号楼南端一路绕湖西无缝接上饭堂北岸 [-218.2, 35.8]！）
  const westPondNorthPts = [
    [-242.6, -37.5], [-243.8, -9.2], [-234.6, 15.5], [-225.9, 31.1], [-218.2, 35.8],
  ];
  addPart(ctx, shoreGrp, "west-pond-north-road", mergeGeos(stripAlong(westPondNorthPts, 3.6, GY - 0.02, GY + 0.03, 6.0)), M.concrete);

  // 湖西羽毛球/休闲健身场（按原规划坐标 [-255.2, -24.3], 旋转匹配北路倾角）
  const wfX = -255.2, wfZ = -24.3, wfRot = 0.30;
  addPart(ctx, shoreGrp, "west-fitness-pad",
    tx(worldBox(11.4, 0.08, 14.8, 4, 4), wfX, GY + 0.02, wfZ, 0, wfRot, 0), M.concrete);
  addPart(ctx, shoreGrp, "west-fitness-court",
    tx(worldBox(9.2, 0.03, 13.0, 4, 4), wfX, GY + 0.07, wfZ, 0, wfRot, 0), M.courtGreen);
  addPart(ctx, shoreGrp, "west-fitness-lines", tx(mergeGeos([
    tx(worldBox(6.1, 0.01, 0.08, 1, 1), 0, 0.09, -6.1),
    tx(worldBox(6.1, 0.01, 0.08, 1, 1), 0, 0.09, 6.1),
    tx(worldBox(0.08, 0.01, 12.2, 1, 1), -3.05, 0.09, 0),
    tx(worldBox(0.08, 0.01, 12.2, 1, 1), 3.05, 0.09, 0),
    tx(worldBox(6.1, 0.01, 0.08, 1, 1), 0, 0.09, 0),
  ]), wfX, GY, wfZ, 0, wfRot, 0), M.roadWhite);
  addPart(ctx, shoreGrp, "west-fitness-posts", tx(mergeGeos([
    tx(new THREE.CylinderGeometry(0.04, 0.04, 1.65, 8), -3.2, 0.85, 0),
    tx(new THREE.CylinderGeometry(0.04, 0.04, 1.65, 8), 3.2, 0.85, 0),
    tx(worldBox(6.4, 0.03, 0.03, 1, 1), 0, 1.56, 0),
    // 单杠设施
    tx(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), -4.8, 1.12, -3.5),
    tx(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), -4.8, 1.12, -1.2),
    tx(worldBox(0.05, 0.05, 2.3, 1, 1), -4.8, 2.15, -2.35),
  ]), wfX, GY, wfZ, 0, wfRot, 0), M.galvIron);

  // 湖西岸边小白房（见 DJI_0311_f1 左上白墙灰瓦小泵房/门房）
  addPart(ctx, shoreGrp, "west-shore-white-hut",
    tx(worldBox(6.4, 3.1, 4.4, 2, 2), -231.5, GY + 1.55, -23.0, 0, 0.28, 0), M.libWhite);
  addPart(ctx, shoreGrp, "west-shore-white-hut-roof",
    tx(worldBox(6.9, 0.35, 4.9, 2, 2), -231.5, GY + 3.25, -23.0, 0, 0.28, 0), M.libRoof);
  addPart(ctx, shoreGrp, "west-shore-white-hut-door",
    tx(worldBox(1.2, 2.1, 0.12, 1, 1), -231.5, GY + 1.05, -20.78, 0, 0.28, 0), M.libDoorGreen);

  // =========================================================================
  // 3. 北岸与湖西葱郁浓荫乔木（实拍 DJI_0311_f1：图书馆东北大榕树群 + 湖西疏林）
  // =========================================================================
  const vegGrp = group(ctx, "zhongshan-library-vegetation", root);
  const floraM = {
    treeBarkDark: M.bark,
    canopyLight: M.leafBright,
    canopyMid: M.leafLush,
    canopyDark: M.leafDeep,
  };
  const trees = [
    // 图书馆以东沿北湖岸浓荫大榕树群（DJI_0311_f1 右上！）
    { x: -166.5, z: -34.5, baseY: GY, h: 10.6, crownR: 4.4 },
    { x: -158.0, z: -38.0, baseY: GY, h: 10.2, crownR: 4.1 },
    { x: -148.5, z: -41.5, baseY: GY, h: 9.8, crownR: 3.9 },
    { x: -138.5, z: -45.0, baseY: GY, h: 10.4, crownR: 4.2 },
    { x: -154.0, z: -53.5, baseY: GY, h: 9.5, crownR: 3.6 },
    { x: -141.0, z: -58.5, baseY: GY, h: 9.2, crownR: 3.5 },
    { x: -168.5, z: -49.0, baseY: GY, h: 9.4, crownR: 3.6 },
    // 图书馆西侧与湖西绿坡乔木（DJI_0311_f1 左上！）
    { x: -201.5, z: -26.5, baseY: GY, h: 9.6, crownR: 3.8 },
    { x: -210.5, z: -22.0, baseY: GY, h: 9.2, crownR: 3.5 },
    { x: -221.0, z: -18.5, baseY: GY, h: 9.5, crownR: 3.7 },
    { x: -232.0, z: -12.0, baseY: GY, h: 8.8, crownR: 3.4 },
    { x: -216.0, z: -36.5, baseY: GY, h: 9.4, crownR: 3.6 },
    { x: -204.0, z: -42.5, baseY: GY, h: 9.2, crownR: 3.5 },
    { x: -238.5, z: -28.0, baseY: GY, h: 9.0, crownR: 3.5 },
    { x: -249.5, z: -5.5, baseY: GY, h: 8.6, crownR: 3.3 },
    { x: -245.5, z: 12.5, baseY: GY, h: 9.0, crownR: 3.5 },
    { x: -238.0, z: 26.0, baseY: GY, h: 8.8, crownR: 3.4 },
    { x: -255.0, z: 22.0, baseY: GY, h: 8.5, crownR: 3.2 },
  ].map((t, i) => ({ ...t, seed: 901 + i * 19 }));
  buildBroadleafBatch(ctx, vegGrp, "zl-trees", trees, floraM);

  return { library: 1, trees: trees.length };
}
