// tools/scene/regions/east-dorms.mjs
// 学生宿舍 3 号楼（5层弧形窗楣+V柱砖红雨棚+北水泥路+篮球场铁艺栏杆与2.9m缺口+西鹅卵石石径+充电棚+水塔）
// + 学生宿舍 2 号楼（按实拍纠偏至 z∈[24.0,34.2] 正对办公楼东墙与教职工车棚，3层南外走廊+入口铁门+宣传栏围墙）
// + 二/一号楼黄色花纹方砖中庭与圆形白瓷砖花坛
// + 学生宿舍 1 号楼（4层+屋顶楼梯间+西大门停车场与大乔木+南侧标语围墙）
import path from "node:path";
import { fileURLToPath } from "node:url";
import { G, material, addPart, group } from "../lib/glb.mjs";
import { addTextPlane } from "../lib/details.mjs";
import {
  mergeGeos, organicFoliageGeo,
  buildRoyalPalmBatch, buildBroadleafBatch, buildSculptedTree,
} from "../lib/flora.mjs";
import { makeVehicleMaterials, buildScooterBatch } from "../lib/vehicles.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);
const DRM = (n) => path.resolve(HERE, "../assets/dorms", n);

export const REGION = {
  id: "east-dorms",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  // 移除旧版宿舍 1/2/3 号楼与错位车棚，按实拍 1:1 精确重建
  removeNodes: ["dorm-3", "dorm-2", "dorm-1", "office-carports"],
  legacyEdits: [],
  legacyClips: [
    // 清除宿舍区及三号楼北路、西侧石径范围内的旧路面/路缘/树池/假树
    { node: "gym-road", box: [22.0, 35.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "cross", box: [22.0, 92.5, 54.0, 64.0, -0.5, 4.0] },
    { node: "entrance", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "raised-curbs", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "raised-walkways", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "ground-audit-details", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "tree-pits", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "natural-root-beds", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "graded-planting-ground", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    { node: "landscape-details", box: [22.0, 91.0, -12.0, 64.0, -0.5, 4.0] },
    // 体育馆南侧鹅卵石石径区域裁剪旧地面细节
    { node: "raised-curbs", box: [-18.0, 29.0, -2.6, 2.2, -0.5, 4.0] },
    { node: "raised-walkways", box: [-18.0, 29.0, -2.6, 2.2, -0.5, 4.0] },
    { node: "ground-audit-details", box: [-18.0, 29.0, -2.6, 2.2, -0.5, 4.0] },
    // 清除宿舍区旧烘焙植物（保留体育馆西侧与办公楼西侧）
    { node: "planting", box: [21.0, 91.0, -11.5, 64.5, -1.0, 30.0] },
  ],
};

function makeMaterials(ctx) {
  return {
    groundConcrete: material(ctx, "ground-drm-concrete", {
      map: COR("concrete_slab.jpg"), normalMap: COR("concrete_slab_normal.jpg"), normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"), color: "#e6e4de", roughness: 1.0, wrap: "REPEAT",
    }),
    groundPebble: material(ctx, "ground-drm-pebble", {
      map: DRM("pebble_path.png"), color: "#e6e2da", roughness: 0.90, wrap: "REPEAT",
    }),
    groundYellowTile: material(ctx, "ground-drm-yellowtile", {
      map: DRM("courtyard_yellow_tile.png"), color: "#ece6d8", roughness: 0.86, wrap: "REPEAT",
    }),
    groundPinkPath: material(ctx, "ground-drm-pinkpath", {
      color: "#cca0a0", roughness: 0.88,
    }),
    groundBrickTrim: material(ctx, "ground-drm-bricktrim", {
      map: COR("red_brick_paver.jpg"), normalMap: COR("red_brick_paver_normal.jpg"), normalScale: 0.80,
      roughnessMap: COR("red_brick_paver_roughness.jpg"), color: "#f0dfd6", roughness: 1.0, wrap: "REPEAT",
    }),
    groundGrass: material(ctx, "ground-drm-grass", {
      color: "#7f9b63", roughness: 0.96,
    }),
    groundCurb: material(ctx, "ground-drm-curb", {
      map: COR("road_curb_stone.jpg"), normalMap: COR("road_curb_stone_normal.jpg"), normalScale: 0.75,
      color: "#e2e2dc", roughness: 0.88, wrap: "REPEAT",
    }),
    lineWhite: material(ctx, "ground-drm-wline", {
      color: "#ecece6", roughness: 0.70,
    }),
    // 宿舍主体材质（晴天自然白竖条瓷砖，明亮不发黑）
    whiteTile: material(ctx, "drm-white-tile", {
      map: DRM("dorm_white_tile.png"), color: "#f6f7f4", roughness: 0.54, emissive: "#282926", wrap: "REPEAT",
    }),
    tilePlinth: material(ctx, "drm-tile-plinth", { color: "#8e9296", roughness: 0.72 }),
    eyebrowGrey: material(ctx, "drm-eyebrow-grey", { color: "#d4d6d2", roughness: 0.68 }),
    porticoStone: material(ctx, "drm-portico-stone", {
      map: DRM("dorm_portico_stone.png"), color: "#f0e4de", roughness: 0.64, wrap: "REPEAT",
    }),
    marbleVCol: material(ctx, "drm-marble-vcol", { color: "#dfddd6", roughness: 0.44 }),
    stepBeige: material(ctx, "drm-step-beige", { color: "#dcd4c4", roughness: 0.60 }),
    dormWin: material(ctx, "drm-window", {
      map: DRM("dorm_window.png"), color: "#f2f5f2", roughness: 0.34, metalness: 0.12, wrap: "CLAMP_TO_EDGE",
    }),
    acFront: material(ctx, "drm-ac-front", {
      map: DRM("ac_front.png"), color: "#ffffff", roughness: 0.52, wrap: "CLAMP_TO_EDGE",
    }),
    acBody: material(ctx, "drm-ac-body", { color: "#e6e6e0", roughness: 0.58 }),
    corridorFloor: material(ctx, "drm-corr-floor", { color: "#dfd8ca", roughness: 0.66 }),
    corridorWall: material(ctx, "drm-corr-wall", { color: "#e2e3de", roughness: 0.74 }),
    doorWood: material(ctx, "drm-door-wood", { color: "#7c6050", roughness: 0.72 }),
    roofFlat: material(ctx, "drm-roof-flat", {
      map: COR("roof_concrete_dark.png"), color: "#c2c2bc", roughness: 0.92, wrap: "REPEAT",
    }),
    roofTileBrown: material(ctx, "drm-roof-brown", { color: "#9c7868", roughness: 0.84 }),
    // 铁艺栏杆 / 不锈钢水塔 / 车棚彩钢瓦
    steelSilver: material(ctx, "drm-steel-silver", { color: "#c8cdd2", roughness: 0.30, metalness: 0.58 }),
    fenceBrick: material(ctx, "drm-fence-brick", { color: "#c49e88", roughness: 0.82 }),
    shedRoofBlue: material(ctx, "drm-shed-blue", { color: "#c8d0d4", roughness: 0.48, metalness: 0.28 }),
    shedRoofCyan: material(ctx, "drm-shed-cyan", { color: "#9ac2d2", roughness: 0.46, metalness: 0.24 }),
    shedRoofWhite: material(ctx, "drm-shed-white", { color: "#dce2e4", roughness: 0.46, metalness: 0.24 }),
    shedWall: material(ctx, "drm-shed-wall", { color: "#e6e6e0", roughness: 0.80 }),
    staffShedSign: material(ctx, "drm-staff-shed-sign", { map: DRM("staff_shed_sign.png"), roughness: 0.50, wrap: "CLAMP_TO_EDGE" }),
    fireRed: material(ctx, "drm-fire-red", { color: "#cc443e", roughness: 0.42 }),
    ironDark: material(ctx, "drm-iron-dark", { color: "#545a5e", roughness: 0.44, metalness: 0.52 }),
    wallCapBrown: material(ctx, "drm-cap-brown", { color: "#805a52", roughness: 0.64 }),
    wallTrimBlue: material(ctx, "drm-trim-blue", { color: "#6898be", roughness: 0.54 }),
    plasterWall: material(ctx, "drm-plaster-wall", { color: "#e4e4de", roughness: 0.86 }),
    // 标识与宣传栏贴图
    signDorm3: material(ctx, "drm-sign-3", { map: DRM("sign_dorm_3.png"), roughness: 0.44, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    signDorm2: material(ctx, "drm-sign-2", { map: DRM("sign_dorm_2.png"), roughness: 0.44, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    signDorm1: material(ctx, "drm-sign-1", { map: DRM("sign_dorm_1.png"), roughness: 0.44, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    board1: material(ctx, "drm-board-1", { map: DRM("dorm2_board_1.png"), roughness: 0.56, wrap: "CLAMP_TO_EDGE" }),
    board2: material(ctx, "drm-board-2", { map: DRM("dorm2_board_2.png"), roughness: 0.56, wrap: "CLAMP_TO_EDGE" }),
    board3: material(ctx, "drm-board-3", { map: DRM("dorm2_board_3.png"), roughness: 0.56, wrap: "CLAMP_TO_EDGE" }),
    d2GatePosters: material(ctx, "drm-d2-gate-posters", { map: DRM("dorm2_gate_posters.png"), roughness: 0.54, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    d2GablePosters: material(ctx, "drm-d2-gable-posters", { map: DRM("dorm2_gable_posters.png"), roughness: 0.54, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    d1GateSigns: material(ctx, "drm-d1-gate-signs", { map: DRM("dorm1_gate_signs.png"), roughness: 0.52, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    southBanner: material(ctx, "drm-south-banner", { map: DRM("dorm1_south_banner.png"), roughness: 0.54, wrap: "CLAMP_TO_EDGE" }),
    // 晴天自然植物材质
    palmBark: material(ctx, "palm-drm-bark", {
      map: COR("royal_palm_bark.png"), color: "#e0e1d8", roughness: 0.86, wrap: "REPEAT",
    }),
    palmCrownshaft: material(ctx, "palm-drm-sheath", { color: "#72945c", roughness: 0.62 }),
    palmLeafLight: material(ctx, "palm-drm-frond-l", { color: "#86a668", roughness: 0.80, doubleSided: true }),
    palmLeafMid: material(ctx, "palm-drm-frond-m", { color: "#688c52", roughness: 0.82, doubleSided: true }),
    palmLeafDark: material(ctx, "palm-drm-frond-d", { color: "#537442", roughness: 0.84, doubleSided: true }),
    treeBarkDark: material(ctx, "tree-drm-bark-d", { color: "#746a5e", roughness: 0.92 }),
    canopyLight: material(ctx, "canopy-drm-leaf-l", { color: "#8aa86c", roughness: 0.85 }),
    canopyMid: material(ctx, "canopy-drm-leaf-m", { color: "#6f8f56", roughness: 0.86 }),
    canopyDark: material(ctx, "canopy-drm-leaf-d", { color: "#587646", roughness: 0.88 }),
    hedgeBox: material(ctx, "hedge-drm-box", { color: "#5d7d4a", roughness: 0.86 }),
    flowerRed: material(ctx, "flower-drm-hibiscus", { color: "#cc6c64", roughness: 0.68 }),
    soil: material(ctx, "soil-drm", { color: "#7d6d5b", roughness: 0.96 }),
  };
}

export function build(doc, ctx, parent) {
  const M = makeMaterials(ctx);
  buildRoadsStonePathAndFences(ctx, group(ctx, "dorms-roads-stonepath", parent), M);
  buildDorm3(ctx, group(ctx, "dorm-3-1to1", parent), M);
  buildDorm2AndBulletinWall(ctx, group(ctx, "dorm-2-1to1", parent), M);
  buildDormCourtyard(ctx, group(ctx, "dorm-2-1-courtyard", parent), M);
  buildDorm1(ctx, group(ctx, "dorm-1-1to1", parent), M);
  buildDormFlora(ctx, group(ctx, "dorm-flora", parent), M);
}

/* ==================== 1. 三号楼北水泥路、篮球场铁艺栏杆(留2.9m缺口)、体育馆南鹅卵石石径（统一路面 top=0.08） ==================== */
function buildRoadsStonePathAndFences(ctx, parent, M) {
  const yRoadTop = 0.08;

  // A) 三号楼北侧宽阔水泥路（从 x=30.5 向东严丝合缝接东校道 x=93.2，零重叠体育馆东通道 gym-east-lane x∈[26.3,30.5]！）
  addPart(ctx, parent, "dorm3-north-conc", G.box(62.7, 0.08, 8.7, {
    x: 61.85, y: 0.04, z: -5.85, uvScale: 10.5, uvScaleV: 1.5,
  }), M.groundConcrete);
  // 体育馆东南角-鹅卵石路-充电棚北端干净衔接水泥地坪（x ∈ [24.4, 29.4], z ∈ [-1.5, +0.9]，零缝隙、零重叠！）
  addPart(ctx, parent, "gym-se-junction-conc", G.box(5.0, 0.08, 2.4, {
    x: 26.9, y: 0.04, z: -0.3, uvScale: 1.0, uvScaleV: 0.5,
  }), M.groundConcrete);

  // B) 宿舍西侧宽敞笔直南北通道水泥路（x ∈ [24.4, 31.8], z ∈ [18.4, 47.5] + 一号楼西停车场 z ∈ [47.5, 62.8]，严丝合缝贴齐围墙 x=31.8！）
  addPart(ctx, parent, "dorm-west-lane-conc", G.box(7.4, 0.08, 29.1, {
    x: 28.1, y: 0.04, z: 32.95, uvScale: 1.4, uvScaleV: 5.2,
  }), M.groundConcrete);
  // 一号楼西侧停车场（x ∈ [24.4, 31.8], z ∈ [47.5, 62.8]，南接南球场北围栏 z=62.8，东接宣传栏围墙与一号楼铁门 x=31.8！）
  addPart(ctx, parent, "dorm1-west-park-conc", G.box(7.4, 0.08, 15.3, {
    x: 28.1, y: 0.04, z: 55.15, uvScale: 1.5, uvScaleV: 2.8,
  }), M.groundConcrete);
  const parkLines = [];
  for (let i = 0; i < 4; i++) {
    parkLines.push(G.box(4.6, 0.008, 0.10, { x: 27.0, y: yRoadTop + 0.006, z: 48.8 + i * 2.6 }));
  }
  parkLines.push(G.box(0.10, 0.008, 11.2, { x: 30.2, y: yRoadTop + 0.006, z: 53.4 }));
  addPart(ctx, parent, "dorm1-park-wlines", mergeGeos(parkLines), M.lineWhite);

  // 一号楼南侧院内宽敞水泥通道（从一号楼铁门 x=31.8 一直向东通往东校道 x=93.2，z ∈ [57.0, 62.8]，顶面统一 y=0.08！）
  addPart(ctx, parent, "dorm1-south-lane", G.box(61.4, 0.08, 5.8, {
    x: 62.5, y: 0.04, z: 59.9, uvScale: 10.5, uvScaleV: 1.0,
  }), M.groundConcrete);
  // 宣传栏围墙东侧与一号楼西山墙之间的平整内院过渡带（x ∈ [31.8, 34.6], z ∈ [45.8, 57.0]）
  addPart(ctx, parent, "d1-west-inner-apron", G.box(2.8, 0.08, 11.2, {
    x: 33.2, y: 0.04, z: 51.4, uvScale: 0.6, uvScaleV: 2.0,
  }), M.groundConcrete);

  // C) 标志性鹅卵石石径（沿体育馆南墙整齐收口于 x=24.4 接东侧粉红步道：x ∈ [-17.4, 24.4], z ∈ [-1.4, +0.9]，顶面 y=0.12）
  addPart(ctx, parent, "gym-south-pebble-path", G.box(41.8, 0.12, 2.3, {
    x: 3.5, y: 0.06, z: -0.25, uvScale: 17.0, uvScaleV: 1.0,
  }), M.groundPebble);
  // 石径两侧白瓷砖矮路缘石（宿舍 31.76,-8.38 & 操场 56.32,-5.48 实拍！）
  addPart(ctx, parent, "pebble-curb-n", G.box(41.8, 0.18, 0.20, { x: 3.5, y: 0.09, z: -1.45 }), M.whiteTile);
  addPart(ctx, parent, "pebble-curb-s", G.box(41.8, 0.18, 0.20, { x: 3.5, y: 0.09, z: 0.95 }), M.whiteTile);

  // D) 充电棚西侧粉红水泥步道（x ∈ [24.4, 26.7], z ∈ [0.9, 18.4]）+ 东向连通道（z ∈ [16.4, 18.4]），自然连接草坪环道与宿舍通道！
  addPart(ctx, parent, "shed-west-pink-path", G.box(2.3, 0.095, 17.5, {
    x: 25.55, y: 0.0475, z: 9.65,
  }), M.groundPinkPath);
  addPart(ctx, parent, "shed-south-pink-link", G.box(5.2, 0.095, 2.0, {
    x: 29.2, y: 0.0475, z: 17.4,
  }), M.groundPinkPath);
  // 充电棚南侧至二号楼西北角之间的水泥过渡带（x ∈ [26.7, 32.0], z ∈ [15.8, 16.4]）
  addPart(ctx, parent, "d3-d2-west-apron", G.box(5.3, 0.08, 0.8, {
    x: 29.35, y: 0.04, z: 16.1, uvScale: 1.0, uvScaleV: 0.3,
  }), M.groundConcrete);

  // E) 北篮球场南缘银灰铁艺栏杆 + 红砖底座（x ∈ [29.9, 80.6], z = -10.15，西端精准留 2.9m 缺口！）
  const fx0 = 29.9, fx1 = 80.6, fLen = fx1 - fx0, fcx = (fx0 + fx1) / 2, fz = -10.15;
  addPart(ctx, parent, "ncourt-fence-base", G.box(fLen, 0.48, 0.30, {
    x: fcx, y: 0.24, z: fz,
  }), M.fenceBrick);
  const barGeos = [];
  barGeos.push(G.box(fLen, 0.06, 0.06, { x: fcx, y: 0.62, z: fz }));
  barGeos.push(G.box(fLen, 0.06, 0.06, { x: fcx, y: 2.38, z: fz }));
  barGeos.push(G.box(fLen, 0.05, 0.05, { x: fcx, y: 2.52, z: fz }));
  for (let x = fx0; x <= fx1 + 0.01; x += 2.8) {
    barGeos.push(G.box(0.08, 2.12, 0.08, { x: Math.min(x, fx1), y: 1.52, z: fz }));
  }
  for (let x = fx0 + 0.25; x < fx1 - 0.1; x += 0.34) {
    barGeos.push(G.box(0.028, 1.88, 0.028, { x, y: 1.50, z: fz }));
  }
  addPart(ctx, parent, "ncourt-fence-steel", mergeGeos(barGeos), M.steelSilver);

  // F) 贴着篮球场栏杆的 3 座半圆形混凝土树池（宿舍 34.4, -6.35 实拍！体育馆东南路口保持完全敞开水泥路，无堵路树池！）
  for (const [pi, px] of [36.5, 51.0, 68.5].entries()) {
    addPart(ctx, parent, `ncourt-planter-${pi}`, G.cylinder(1.15, 1.15, 0.26, {
      x: px, y: 0.08, z: -9.65, radialSegments: 14,
    }), M.groundCurb);
    addPart(ctx, parent, `ncourt-planter-soil-${pi}`, G.cylinder(0.98, 0.98, 0.28, {
      x: px, y: 0.08, z: -9.65, radialSegments: 12,
    }), M.soil);
  }
}

/* ==================== 2. 学生宿舍 3 号楼（5 层弧形窗楣 + V柱砖红雨棚 + 西侧充电棚/水塔 + 东U形墙） ==================== */
function buildDorm3(ctx, parent, M) {
  const x0 = 33.5, x1 = 89.5, w = x1 - x0, cx = (x0 + x1) / 2;
  const zN = -1.6, zS = 15.8, d = zS - zN, cz = (zN + zS) / 2;
  const floors = 5, flH = 3.25, H = floors * flH + 0.6; // 16.85m
  const bays = 12, bayW = w / bays;

  // 主体 5 层白条瓷砖楼体（北侧房区主体 z∈[-1.6, 12.6]，南侧为开放外走廊+弧形阳台 z∈[12.6, 15.8]）
  const bodyD = 14.2;
  addPart(ctx, parent, "d3-main-body", G.box(w, H, bodyD, {
    x: cx, y: H / 2, z: zN + bodyD / 2, uvScale: w / 2.2, uvScaleV: H / 2.2,
  }), M.whiteTile);
  // 屋面与女儿墙压顶 + 2 座屋顶楼梯间（DJI_0444_f2 航拍可见！）
  addPart(ctx, parent, "d3-roof-slab", G.box(w - 0.6, 0.18, d - 0.6, {
    x: cx, y: H + 0.05, z: cz,
  }), M.roofFlat);
  addPart(ctx, parent, "d3-penthouse-w", G.box(7.2, 3.1, 5.4, {
    x: x0 + 6.5, y: H + 1.55, z: zN + 9.2, uvScale: 3.2, uvScaleV: 1.5,
  }), M.whiteTile);
  addPart(ctx, parent, "d3-penthouse-e", G.box(7.8, 3.1, 5.4, {
    x: cx + 8.5, y: H + 1.55, z: zN + 9.2, uvScale: 3.5, uvScaleV: 1.5,
  }), M.whiteTile);

  // 北立面散水台阶（宿舍 28.87,-7.35 实拍！）
  addPart(ctx, parent, "d3-apron-n", G.box(w + 0.4, 0.22, 1.35, {
    x: cx, y: 0.11, z: zN - 0.65,
  }), M.groundCurb);

  // 批量合批北立面：12 跨 × 5 层 窗、空调外机、弧形窗楣、顶层半圆挑檐、柱墩、底层方绿篱
  const winGeos = [], acBodyGeos = [], acFrontGeos = [], eyebrowGeos = [], topCanopyGeos = [], pierGeos = [], hedgeGeos = [];

  for (let b = 0; b <= bays; b++) {
    const px = x0 + b * bayW;
    pierGeos.push(G.box(0.42, H, 0.28, { x: px, y: H / 2, z: zN - 0.10 }));
  }

  for (let b = 0; b < bays; b++) {
    const bx = x0 + (b + 0.5) * bayW;
    const isPorticoBay = (b === 5 || b === 6);

    // 5 层顶标志性半圆形白瓷砖挑檐（每跨一个，DJI_0444_f2 & 宿舍近拍！）
    topCanopyGeos.push(G.cylinder(bayW * 0.46, bayW * 0.46, 0.92, {
      x: bx, y: H - 0.95, z: zN - 0.02, radialSegments: 14,
    }));

    for (let fl = 0; fl < floors; fl++) {
      const fy = 1.65 + fl * flH;
      // 1F 门廊两跨不放普通窗和绿篱（后面做银色推拉铁门）
      if (fl === 0 && isPorticoBay) continue;

      // 铝合金推拉窗（大窗 + 侧小窗）
      winGeos.push(G.box(2.05, 1.62, 0.08, { x: bx - 0.55, y: fy, z: zN - 0.02 }));
      winGeos.push(G.box(0.95, 1.62, 0.08, { x: bx + 1.15, y: fy, z: zN - 0.02 }));

      // 标志性成对白色空调外机（每跨每层 2 台，高还原实拍！）
      for (const acOff of [0.18, 1.38]) {
        const ax = bx + acOff - 0.25, ay = fy - 0.36;
        acBodyGeos.push(G.box(0.76, 0.54, 0.32, { x: ax, y: ay, z: zN - 0.22 }));
        acFrontGeos.push(G.box(0.72, 0.50, 0.04, { x: ax, y: ay, z: zN - 0.39 }));
      }

      // 1F~4F 每跨弧形灰白混凝土挑檐窗楣（项目最核心建筑辨识点！）
      if (fl < 4) {
        eyebrowGeos.push(G.cylinder(bayW * 0.44, bayW * 0.44, 0.24, {
          x: bx, y: fy + 0.96, z: zN - 0.05, radialSegments: 12,
        }));
      }
    }

    // 底层窗下整齐修剪方绿篱（门廊两跨除外）
    if (!isPorticoBay) {
      hedgeGeos.push(G.box(bayW - 0.55, 0.88, 0.78, { x: bx, y: 0.64, z: zN - 0.52 }));
    }
  }

  addPart(ctx, parent, "d3-n-piers", mergeGeos(pierGeos), M.whiteTile);
  addPart(ctx, parent, "d3-n-wins", mergeGeos(winGeos), M.dormWin);
  addPart(ctx, parent, "d3-n-ac-body", mergeGeos(acBodyGeos), M.acBody);
  addPart(ctx, parent, "d3-n-ac-front", mergeGeos(acFrontGeos), M.acFront);
  addPart(ctx, parent, "d3-n-eyebrows", mergeGeos(eyebrowGeos), M.eyebrowGrey);
  addPart(ctx, parent, "d3-n-top-canopies", mergeGeos(topCanopyGeos), M.whiteTile);
  addPart(ctx, parent, "d3-n-hedges", mergeGeos(hedgeGeos), M.hedgeBox);

  // 标志性北大门：弧形砖红石材挑出雨棚 + V 字形双斜大理石柱 + 米色瓷砖两级台阶 + 银色防盗推拉门（宿舍 28.87,-7.35 实拍！）
  const portX = x0 + 6.0 * bayW; // 位于第 6、7 跨正中 (x = 61.5)
  const portW = bayW * 2.02;
  // 两级米色瓷砖台阶平台
  addPart(ctx, parent, "d3-port-step1", G.box(portW + 0.8, 0.18, 3.1, { x: portX, y: 0.09, z: zN - 1.55 }), M.stepBeige);
  addPart(ctx, parent, "d3-port-step2", G.box(portW + 0.3, 0.18, 2.55, { x: portX, y: 0.27, z: zN - 1.28 }), M.stepBeige);
  // 弧形砖红石材雨棚（半圆弧挑出 2.95m，高 1.28m）
  addPart(ctx, parent, "d3-port-canopy-rect", G.box(portW, 1.28, 1.5, {
    x: portX, y: 4.05, z: zN - 0.75, uvScale: 4.5, uvScaleV: 1.0,
  }), M.porticoStone);
  addPart(ctx, parent, "d3-port-canopy-arc", G.cylinder(portW * 0.50, portW * 0.50, 1.28, {
    x: portX, y: 3.41, z: zN - 1.50, radialSegments: 20, uvScale: 5.0, uvScaleV: 1.0,
  }), M.porticoStone);
  // V 字形双斜柱（从台阶前端一点向左右上方张开支撑弧形雨棚！）
  addPart(ctx, parent, "d3-vcol-l", G.tube([
    [portX - 0.18, 0.36, zN - 2.35],
    [portX - 1.25, 3.45, zN - 2.35],
  ], 0.22, { tubularSegments: 4, radialSegments: 6 }), M.marbleVCol);
  addPart(ctx, parent, "d3-vcol-r", G.tube([
    [portX + 0.18, 0.36, zN - 2.35],
    [portX + 1.25, 3.45, zN - 2.35],
  ], 0.22, { tubularSegments: 4, radialSegments: 6 }), M.marbleVCol);
  // 门洞两扇银色金属网格防盗推拉门
  addPart(ctx, parent, "d3-port-gate-l", G.box(bayW - 0.5, 2.75, 0.10, { x: portX - bayW * 0.5, y: 1.72, z: zN - 0.04 }), M.steelSilver);
  addPart(ctx, parent, "d3-port-gate-r", G.box(bayW - 0.5, 2.75, 0.10, { x: portX + bayW * 0.5, y: 1.72, z: zN - 0.04 }), M.steelSilver);

  // 南立面：5 层开放式外走廊 + 标志性半圆弧阳台（宿舍 88.99, 38.53 实拍！）
  const sSlabGeos = [], sRailGeos = [], sColGeos = [], sArcGeos = [];
  for (let fl = 0; fl <= floors; fl++) {
    const sy = fl * flH + (fl === 0 ? 0.35 : 0.08);
    sSlabGeos.push(G.box(w, 0.22, 3.2, { x: cx, y: sy, z: zS - 1.6 }));
    if (fl > 0 && fl < floors) {
      // 外走廊矮墙与栏杆
      sRailGeos.push(G.box(w, 1.05, 0.16, { x: cx, y: sy + 0.55, z: zS - 0.08 }));
      // 4 处半圆形挑出弧形阳台
      for (const ab of [2, 5, 8, 10]) {
        sArcGeos.push(G.cylinder(1.55, 1.55, 1.05, {
          x: x0 + (ab + 0.5) * bayW, y: sy + 0.05, z: zS + 0.05, radialSegments: 14,
        }));
      }
    }
  }
  for (let b = 0; b <= bays; b += 2) {
    sColGeos.push(G.box(0.45, H, 0.45, { x: x0 + b * bayW, y: H / 2, z: zS - 0.24 }));
  }
  addPart(ctx, parent, "d3-s-slabs", mergeGeos(sSlabGeos), M.corridorFloor);
  addPart(ctx, parent, "d3-s-rails", mergeGeos(sRailGeos), M.whiteTile);
  addPart(ctx, parent, "d3-s-arcs", mergeGeos(sArcGeos), M.whiteTile);
  addPart(ctx, parent, "d3-s-cols", mergeGeos(sColGeos), M.whiteTile);

  // 西山墙「学生宿舍 3 号 楼」立体标识牌（宿舍 20.14, 2.19 & 24.68, 7.82 实拍！）
  addTextPlane(ctx, parent, "d3-west-sign", {
    x: x0 - 0.06, y: 6.2, z: zN + 4.8, w: 4.8, h: 2.4, facing: "x-", mat: M.signDorm3, offset: 0.02,
  });

  // 东端标志性「U 形镂空铁艺白瓷砖院墙」（连接三号楼东山墙至校道人行道：x∈[89.5, 92.6], z=-1.2，宿舍 94.9,-11.04！）
  addPart(ctx, parent, "d3-east-wall-low", G.box(3.1, 0.92, 0.34, { x: 91.05, y: 0.46, z: -1.2 }), M.whiteTile);
  addPart(ctx, parent, "d3-east-wall-pil-e", G.box(0.75, 2.35, 0.42, { x: 92.25, y: 1.18, z: -1.2 }), M.whiteTile);
  const eastRailBars = [
    G.box(2.35, 0.05, 0.05, { x: 90.70, y: 1.02, z: -1.2 }),
    G.box(2.35, 0.05, 0.05, { x: 90.70, y: 2.18, z: -1.2 }),
  ];
  for (let rx = 89.7; rx <= 91.75; rx += 0.22) {
    eastRailBars.push(G.box(0.028, 1.24, 0.028, { x: rx, y: 1.60, z: -1.2 }));
  }
  addPart(ctx, parent, "d3-east-wall-rail", mergeGeos(eastRailBars), M.steelSilver);

  // 西侧整洁设备小院 + 校园电动车集中充电棚 + 院内 3 座不锈钢圆柱水塔与通透铁艺围笼（#08, #17, #24, #33 实拍！）
  // 1) 西北门洞白瓷砖围墙（z = -1.6, x ∈ [29.4, 33.5]）+ 真实镂空竖条铁艺安全门（绝不做实心铁板！）
  addPart(ctx, parent, "d3-nw-wall-w", G.box(1.9, 2.65, 0.30, { x: 30.35, y: 1.325, z: -1.6 }), M.whiteTile);
  addPart(ctx, parent, "d3-nw-wall-top", G.box(4.1, 0.50, 0.30, { x: 31.45, y: 2.40, z: -1.6 }), M.whiteTile);
  addPart(ctx, parent, "d3-yard-floor", G.box(4.1, 0.12, 17.4, { x: 31.45, y: 0.06, z: 7.1 }), M.groundConcrete);
  // 院子南口封闭短墙（z = 15.8）与通透铁栏门
  addPart(ctx, parent, "d3-sw-wall", G.box(1.7, 2.55, 0.28, { x: 30.25, y: 1.28, z: 15.8 }), M.whiteTile);
  const nwGateBars = [
    G.box(2.15, 0.05, 0.05, { x: 32.38, y: 0.22, z: -1.6 }),
    G.box(2.15, 0.05, 0.05, { x: 32.38, y: 1.15, z: -1.6 }),
    G.box(2.15, 0.05, 0.05, { x: 32.38, y: 2.10, z: -1.6 }),
    G.box(2.25, 0.05, 0.05, { x: 32.25, y: 0.22, z: 15.8 }),
    G.box(2.25, 0.05, 0.05, { x: 32.25, y: 2.15, z: 15.8 }),
  ];
  for (let gx = 31.42; gx <= 33.36; gx += 0.18) {
    nwGateBars.push(G.box(0.025, 1.92, 0.025, { x: gx, y: 1.16, z: -1.6 }));
    nwGateBars.push(G.box(0.025, 1.96, 0.025, { x: gx, y: 1.18, z: 15.8 }));
  }
  addPart(ctx, parent, "d3-nw-gate", mergeGeos(nwGateBars), M.ironDark);

  // 2) 西侧南北向充电棚（后墙 x = 29.4, 棚顶 x ∈ [26.7, 29.5], z ∈ [-1.2, 16.2]，精准收口在三号楼南缘，留出三/二号楼通道！#17 & #33 实拍！）
  addPart(ctx, parent, "d3-shed-pad", G.box(2.75, 0.16, 17.4, { x: 28.05, y: 0.08, z: 7.5 }), M.groundConcrete);
  addPart(ctx, parent, "d3-shed-wall", G.box(0.28, 2.55, 17.4, { x: 29.4, y: 1.28, z: 7.5 }), M.shedWall);
  addPart(ctx, parent, "d3-shed-roof", G.box(3.0, 0.08, 17.8, {
    x: 28.0, y: 2.52, z: 7.5, rotZ: 0.11,
  }), M.shedRoofBlue);
  const shedPosts = [];
  for (let pz = -1.0; pz <= 16.05; pz += 2.83) {
    shedPosts.push(G.cylinder(0.042, 0.042, 2.28, { x: 26.78, y: 0.14, z: pz, radialSegments: 8 }));
  }
  addPart(ctx, parent, "d3-shed-posts", mergeGeos(shedPosts), M.steelSilver);
  // 充电棚南端内墙红色灭火器（#17 / #33 清晰可见！）
  addPart(ctx, parent, "d3-shed-ext", G.cylinder(0.075, 0.075, 0.52, { x: 29.16, y: 1.35, z: 15.2, radialSegments: 10 }), M.fireRed);

  // 3) 院内 3 座不锈钢圆柱保温水箱 + 真实通透钢条围笼（#24 实拍：绝不做实心银板！）
  for (const [ti, tz] of [4.2, 8.2, 12.2].entries()) {
    addPart(ctx, parent, `d3-watertank-${ti}`, G.cylinder(1.12, 1.12, 2.85, {
      x: 30.95, y: 0.14, z: tz, radialSegments: 18,
    }), M.steelSilver);
  }
  const cageBars = [
    G.box(0.05, 0.05, 12.2, { x: 32.25, y: 0.30, z: 8.2 }),
    G.box(0.05, 0.05, 12.2, { x: 32.25, y: 1.25, z: 8.2 }),
    G.box(0.05, 0.05, 12.2, { x: 32.25, y: 2.18, z: 8.2 }),
  ];
  for (let cz = 2.2; cz <= 14.25; cz += 0.30) {
    cageBars.push(G.box(0.025, 2.02, 0.025, { x: 32.25, y: 1.18, z: cz }));
  }
  addPart(ctx, parent, "d3-tank-cage", mergeGeos(cageBars), M.ironDark);

  // 4) 三号楼西侧充电棚内整齐停放的 7 辆电动车（#17 实拍！）
  const VM = makeVehicleMaterials(ctx, "d3veh");
  const d3Colors = ["pink", "white", "grey", "red", "blue", "grey", "white"];
  const d3Scooters = d3Colors.map((color, i) => ({
    x: 28.15, z: 0.6 + i * 2.25, y: 0.16, rotY: Math.PI / 2 + (i % 3 - 1) * 0.07, color, box: i % 2 === 0,
  }));
  buildScooterBatch(ctx, parent, "d3-shed-scooters", d3Scooters, VM);
}

/* ==================== 3. 学生宿舍 2 号楼（严格对齐平面图与航拍 z∈[20.5,30.7]）+ 9.6m蓝白教职工车棚 + 整条齐平围墙与两座宿舍大门 ==================== */
function buildDorm2AndBulletinWall(ctx, parent, M) {
  // 按校园平面图 + DJI_0963_f2 + #28/#29/#31/#32/#33 实拍 1:1 定位：
  // 二号楼 3 层，x∈[31.8, 89.5], z∈[20.5, 30.7]：西山墙正对教职工车棚南半段与办公楼东北翼，西南入口铁门斜对教职工车棚！
  const x0 = 31.8, x1 = 89.5, w = x1 - x0, cx = (x0 + x1) / 2;
  const zN = 20.5, zS = 30.7, d = zS - zN, cz = (zN + zS) / 2;
  const floors = 3, flH = 3.25, H = floors * flH + 0.85; // 10.6m
  const bays = 12, bayW = w / bays;

  // 主体房间区（z ∈ [20.5, 27.9]）+ 南侧开放外走廊（z ∈ [27.9, 30.7]）
  const bodyD = 7.4;
  addPart(ctx, parent, "d2-body", G.box(w, H, bodyD, {
    x: cx, y: H / 2, z: zN + bodyD / 2, uvScale: w / 2.2, uvScaleV: H / 2.2,
  }), M.whiteTile);
  addPart(ctx, parent, "d2-roof", G.box(w - 0.5, 0.18, d - 0.5, {
    x: cx, y: H + 0.04, z: cz,
  }), M.roofFlat);
  // 西端实心白砖山墙（覆盖外走廊侧面，挂「学生宿舍 2 号 楼」字牌 + 底部水泥台、白色排水管与防疫/平面图展板 #36 实拍！）
  addPart(ctx, parent, "d2-west-gable", G.box(0.45, H, d, {
    x: x0 + 0.22, y: H / 2, z: cz, uvScale: d / 2.2, uvScaleV: H / 2.2,
  }), M.whiteTile);
  addPart(ctx, parent, "d2-west-plinth", G.box(0.42, 0.42, d + 0.1, {
    x: x0 - 0.18, y: 0.21, z: cz,
  }), M.groundCurb);
  addPart(ctx, parent, "d2-west-pipe", G.cylinder(0.055, 0.055, d, {
    x: x0 - 0.08, y: 0.48, z: zN, rotX: Math.PI / 2, radialSegments: 8,
  }), M.shedWall);
  addTextPlane(ctx, parent, "d2-west-sign", {
    x: x0 - 0.05, y: 6.1, z: cz - 0.6, w: 4.2, h: 2.1, facing: "x-", mat: M.signDorm2, offset: 0.02,
  });
  addTextPlane(ctx, parent, "d2-west-posters", {
    x: x0 - 0.05, y: 1.55, z: zS - 3.2, w: 4.8, h: 1.55, facing: "x-", mat: M.d2GablePosters, offset: 0.02,
  });

  // 北立面：12 跨 × 3 层窗与成对空调外机（DJI_0445_f2 实拍！）
  const nWins = [], nAcB = [], nAcF = [];
  for (let b = 1; b < bays; b++) {
    const bx = x0 + (b + 0.5) * bayW;
    for (let fl = 0; fl < floors; fl++) {
      const fy = 1.65 + fl * flH;
      nWins.push(G.box(1.95, 1.58, 0.08, { x: bx - 0.5, y: fy, z: zN - 0.02 }));
      nWins.push(G.box(0.85, 1.58, 0.08, { x: bx + 1.1, y: fy, z: zN - 0.02 }));
      for (const ao of [0.20, 1.30]) {
        nAcB.push(G.box(0.74, 0.52, 0.30, { x: bx + ao - 0.2, y: fy - 0.36, z: zN - 0.20 }));
        nAcF.push(G.box(0.70, 0.48, 0.04, { x: bx + ao - 0.2, y: fy - 0.36, z: zN - 0.36 }));
      }
    }
  }
  addPart(ctx, parent, "d2-n-wins", mergeGeos(nWins), M.dormWin);
  addPart(ctx, parent, "d2-n-ac-b", mergeGeos(nAcB), M.acBody);
  addPart(ctx, parent, "d2-n-ac-f", mergeGeos(nAcF), M.acFront);

  // 南立面：标志性 3 层白瓷砖方柱开放外走廊 + 银色栏杆 + 宿舍木门与竖窗（#31 实拍！）
  const sSlabs = [], sCols = [], sRails = [], sDoors = [], sWins = [];
  for (let fl = 0; fl <= floors; fl++) {
    const sy = fl * flH + (fl === 0 ? 0.30 : 0.08);
    sSlabs.push(G.box(w, 0.22, 2.8, { x: cx, y: sy, z: zS - 1.4 }));
    if (fl > 0 && fl < floors) {
      sRails.push(G.box(w - 0.6, 0.96, 0.16, { x: cx, y: sy + 0.50, z: zS - 0.12 }));
      sRails.push(G.box(w - 0.6, 0.05, 0.05, { x: cx, y: sy + 1.12, z: zS - 0.12 }));
    }
  }
  for (let b = 0; b <= bays; b++) {
    sCols.push(G.box(0.42, H, 0.42, { x: x0 + b * bayW, y: H / 2, z: zS - 0.22 }));
    if (b < bays) {
      const bx = x0 + (b + 0.5) * bayW;
      for (let fl = 0; fl < floors; fl++) {
        const fy = 0.30 + fl * flH;
        sDoors.push(G.box(0.95, 2.15, 0.08, { x: bx - 1.0, y: fy + 1.08, z: zN + bodyD + 0.02 }));
        sWins.push(G.box(1.55, 1.55, 0.08, { x: bx + 0.65, y: fy + 1.35, z: zN + bodyD + 0.02 }));
      }
    }
  }
  addPart(ctx, parent, "d2-s-slabs", mergeGeos(sSlabs), M.corridorFloor);
  addPart(ctx, parent, "d2-s-cols", mergeGeos(sCols), M.whiteTile);
  addPart(ctx, parent, "d2-s-rails", mergeGeos(sRails), M.whiteTile);
  addPart(ctx, parent, "d2-s-doors", mergeGeos(sDoors), M.doorWood);
  addPart(ctx, parent, "d2-s-wins", mergeGeos(sWins), M.dormWin);

  // ==================== 办公楼东北角「教职工车棚」1:1 重建（DJI_0963_f2 + #32 + #33 实拍！） ====================
  // 紧贴办公楼东北翼北墙 z=24.1 向北延展至 z=14.5（总长 9.6m），南半浅蓝彩钢瓦 + 北半银白彩钢瓦，西高东低斜顶+轻型桁架钢梁，东檐挑出过路沿至 x=25.05！
  addPart(ctx, parent, "office-staff-shed-pad", G.box(4.35, 0.28, 9.6, {
    x: 22.48, y: 0.14, z: 19.3,
  }), M.groundConcrete);
  addPart(ctx, parent, "office-staff-shed-curb", G.box(0.28, 0.32, 9.6, {
    x: 24.66, y: 0.16, z: 19.3,
  }), M.groundCurb);
  // 蓝白双段斜顶（西缘 x=20.15 高 y=3.14 → 东檐 x=25.05 低 y=2.40，rotZ = -0.15）
  addPart(ctx, parent, "office-staff-shed-roof-s", G.box(4.95, 0.07, 4.95, {
    x: 22.60, y: 2.76, z: 21.65, rotZ: -0.15,
  }), M.shedRoofCyan);
  addPart(ctx, parent, "office-staff-shed-roof-n", G.box(4.95, 0.07, 4.95, {
    x: 22.60, y: 2.76, z: 16.75, rotZ: -0.15,
  }), M.shedRoofWhite);
  // 4 榀通透钢管柱 + 菱形/三角形钢桁架梁 + 5 根纵檩条（#33 实拍！）
  const oShedFrame = [];
  for (const pz of [14.8, 17.8, 20.8, 23.8]) {
    oShedFrame.push(
      G.cylinder(0.046, 0.046, 2.26, { x: 24.12, y: 0.28, z: pz, radialSegments: 8 }),
      G.cylinder(0.046, 0.046, 2.76, { x: 20.65, y: 0.28, z: pz, radialSegments: 8 }),
      // 顶部斜弦 + 水平底弦 + 腹杆
      G.box(4.80, 0.05, 0.05, { x: 22.58, y: 2.70, z: pz, rotZ: -0.15 }),
      G.box(3.55, 0.045, 0.045, { x: 22.38, y: 2.40, z: pz }),
      G.box(0.04, 0.42, 0.04, { x: 21.6, y: 2.62, z: pz }),
      G.box(0.04, 0.28, 0.04, { x: 22.8, y: 2.54, z: pz }),
    );
  }
  for (let pi = 0; pi < 5; pi++) {
    const px = 20.4 + pi * 1.10;
    const py = 3.04 - pi * 0.165;
    oShedFrame.push(G.box(0.04, 0.04, 9.7, { x: px, y: py, z: 19.25 }));
  }
  addPart(ctx, parent, "office-staff-shed-posts", mergeGeos(oShedFrame), M.ironDark);
  // 办公楼东北翼北墙蓝牌「通告 / 教职工车棚」（避开东侧立柱完整清晰展示！#32 右侧实拍！）
  addTextPlane(ctx, parent, "office-staff-shed-sign", {
    x: 23.05, y: 2.08, z: 24.06, w: 1.65, h: 0.66, facing: "z-", mat: M.staffShedSign, offset: 0.02,
  });
  // 教职工车棚内整齐停放的 5 辆电动车（#33 实拍！）
  const VM2 = makeVehicleMaterials(ctx, "offveh");
  buildScooterBatch(ctx, parent, "office-shed-scooters", [
    { x: 22.4, z: 16.0, y: 0.28, rotY: -Math.PI / 2 + 0.08, color: "blue", box: true },
    { x: 22.5, z: 17.6, y: 0.28, rotY: -Math.PI / 2 - 0.06, color: "grey", box: false },
    { x: 22.3, z: 19.3, y: 0.28, rotY: -Math.PI / 2 + 0.05, color: "grey", box: true },
    { x: 22.5, z: 21.0, y: 0.28, rotY: -Math.PI / 2 - 0.07, color: "white", box: true },
    { x: 22.3, z: 22.6, y: 0.28, rotY: -Math.PI / 2 + 0.06, color: "blue", box: true },
  ], VM2);

  // ==================== 宿舍西侧整条齐平围墙线（x = 31.8，严格齐平二号楼西山墙，含二号楼铁门 + 4跨宣传栏与拱形花窗 + 一号楼大门 + 南门柱直连球场栏杆！） ====================
  const wx = 31.8;

  // A) 二号楼西南侧短翼墙（z ∈ [30.7, 32.8]，无缝连接二号楼西山墙，贴「七步洗手法 / 溺水警钟」#28/#29 实拍！）
  addPart(ctx, parent, "d2-gate-wing-plinth", G.box(0.46, 0.50, 2.1, { x: wx, y: 0.25, z: 31.75 }), M.tilePlinth);
  addPart(ctx, parent, "d2-gate-wing-body", G.box(0.44, 1.98, 2.1, {
    x: wx, y: 0.50 + 0.99, z: 31.75, uvScale: 1.2, uvScaleV: 1.2,
  }), M.whiteTile);
  addTextPlane(ctx, parent, "d2-gate-wing-posters", {
    x: wx - 0.24, y: 1.48, z: 31.75, w: 1.85, h: 1.38, facing: "x-", mat: M.d2GatePosters, offset: 0.01,
  });

  // B) 二号楼双开尖头铁艺大门（z ∈ [32.8, 35.8]，宽 3.0m，斜对办公楼教职工车棚，直通二号楼南走廊与中庭！#28/#29 实拍！）
  addPart(ctx, parent, "d2-gate-sill", G.box(0.50, 0.14, 3.0, { x: wx, y: 0.07, z: 34.3 }), M.groundCurb);
  const g2Bars = [
    G.box(0.06, 0.06, 2.94, { x: wx, y: 0.22, z: 34.3 }),
    G.box(0.06, 0.06, 2.94, { x: wx, y: 1.28, z: 34.3 }),
    G.box(0.06, 0.06, 2.94, { x: wx, y: 2.32, z: 34.3 }),
    G.box(0.07, 2.55, 0.07, { x: wx, y: 1.42, z: 34.26 }),
    G.box(0.07, 2.55, 0.07, { x: wx, y: 1.42, z: 34.34 }),
  ];
  for (let gz = 32.94; gz <= 35.68; gz += 0.17) {
    g2Bars.push(G.box(0.028, 2.66, 0.028, { x: wx, y: 1.48, z: gz }));
  }
  addPart(ctx, parent, "d2-gate-steel", mergeGeos(g2Bars), M.ironDark);

  // C) 连续 20.6m 四跨白瓷砖宣传栏围墙（z ∈ [35.8, 56.4]，含中段真实贯通拱形扇面镂空窗 z∈[46.7, 48.3]！#31/#34/#38/#40 实拍！）
  const bwZ0 = 35.8, bwWin0 = 46.7, bwWin1 = 48.3, bwZ1 = 56.4;
  const bwLen = bwZ1 - bwZ0, bwCZ = (bwZ0 + bwZ1) / 2;
  // 连续灰色瓷砖勒脚 + 顶部棕红挑檐与面向西侧的浅蓝顶饰板（东面齐平墙体，不再出现从后面看像“怪墙”的悬空蓝脊！）
  addPart(ctx, parent, "d2-bwall-plinth", G.box(0.48, 0.50, bwLen, { x: wx, y: 0.25, z: bwCZ }), M.tilePlinth);
  // 墙身北段（z ∈ [35.8, 46.7]）+ 墙身南段（z ∈ [48.3, 56.4]）+ 拱窗下矮墙与上过梁
  const lenN = bwWin0 - bwZ0, lenS = bwZ1 - bwWin1, winW = bwWin1 - bwWin0, winCZ = (bwWin0 + bwWin1) / 2;
  addPart(ctx, parent, "d2-bwall-body-n", G.box(0.44, 1.98, lenN, {
    x: wx, y: 0.50 + 0.99, z: bwZ0 + lenN / 2, uvScale: lenN / 1.8, uvScaleV: 1.2,
  }), M.whiteTile);
  addPart(ctx, parent, "d2-bwall-body-s", G.box(0.44, 1.98, lenS, {
    x: wx, y: 0.50 + 0.99, z: bwWin1 + lenS / 2, uvScale: lenS / 1.8, uvScaleV: 1.2,
  }), M.whiteTile);
  addPart(ctx, parent, "d2-bwall-win-sill", G.box(0.44, 0.54, winW, { x: wx, y: 0.50 + 0.27, z: winCZ }), M.whiteTile);
  addPart(ctx, parent, "d2-bwall-win-lintel", G.box(0.44, 0.44, winW, { x: wx, y: 2.26, z: winCZ }), M.whiteTile);
  // 标志性中段拱形扇面木/红砖竖格花窗（正反双面通透可见！#34 / #40 实拍！）
  const fanBars = [
    G.box(0.32, 0.08, winW, { x: wx, y: 1.06, z: winCZ }),
    G.box(0.32, 0.08, winW, { x: wx, y: 2.02, z: winCZ }),
  ];
  for (let i = -3; i <= 3; i++) {
    fanBars.push(G.box(0.24, 0.96, 0.07, { x: wx, y: 1.54, z: winCZ + i * 0.22 }));
  }
  addPart(ctx, parent, "d2-bwall-fan-lattice", mergeGeos(fanBars), M.wallCapBrown);
  // 顶部棕红压顶挑檐（东缘齐平墙体 x=32.02，西缘挑出遮雨至 x=31.36！）+ 浅蓝彩钢前沿饰板
  addPart(ctx, parent, "d2-bwall-cap", G.box(0.66, 0.14, bwLen + 0.16, { x: wx - 0.11, y: 2.55, z: bwCZ }), M.wallCapBrown);
  addPart(ctx, parent, "d2-bwall-blue", G.box(0.10, 0.28, bwLen, { x: wx - 0.36, y: 2.75, z: bwCZ }), M.wallTrimBlue);
  // 4 块实拍玻璃宣传橱窗贴图（朝西面向通道与停车场！）
  addTextPlane(ctx, parent, "d2-bwall-art-1", {
    x: wx - 0.23, y: 1.48, z: 38.8, w: 4.4, h: 1.46, facing: "x-", mat: M.board1, offset: 0.01,
  });
  addTextPlane(ctx, parent, "d2-bwall-art-2", {
    x: wx - 0.23, y: 1.48, z: 43.9, w: 4.3, h: 1.46, facing: "x-", mat: M.board2, offset: 0.01,
  });
  addTextPlane(ctx, parent, "d2-bwall-art-3", {
    x: wx - 0.23, y: 1.48, z: 50.6, w: 3.4, h: 1.46, facing: "x-", mat: M.board2, offset: 0.01,
  });
  addTextPlane(ctx, parent, "d2-bwall-art-4", {
    x: wx - 0.23, y: 1.48, z: 54.4, w: 2.9, h: 1.46, facing: "x-", mat: M.board3, offset: 0.01,
  });

  // D) 一号楼双开尖头铁艺大门（z ∈ [56.4, 59.6]，宽 3.2m，正对一号楼南走廊入口通道，紧靠南球场北围栏！#38/#40 实拍！）
  addPart(ctx, parent, "d1-gate-sill", G.box(0.50, 0.14, 3.2, { x: wx, y: 0.07, z: 58.0 }), M.groundCurb);
  const g1Bars = [
    G.box(0.06, 0.06, 3.14, { x: wx, y: 0.22, z: 58.0 }),
    G.box(0.06, 0.06, 3.14, { x: wx, y: 1.28, z: 58.0 }),
    G.box(0.06, 0.06, 3.14, { x: wx, y: 2.32, z: 58.0 }),
    G.box(0.07, 2.55, 0.07, { x: wx, y: 1.42, z: 57.96 }),
    G.box(0.07, 2.55, 0.07, { x: wx, y: 1.42, z: 58.04 }),
  ];
  for (let gz = 56.55; gz <= 59.48; gz += 0.18) {
    g1Bars.push(G.box(0.028, 2.66, 0.028, { x: wx, y: 1.48, z: gz }));
  }
  addPart(ctx, parent, "d1-gate-steel", mergeGeos(g1Bars), M.ironDark);

  // E) 一号楼大门南侧白瓷砖门柱墙（z ∈ [59.6, 62.8]，严丝合缝交汇南球场北围栏 z=62.8 与一号楼南标语墙！#38/#40 实拍！）
  addPart(ctx, parent, "d1-gate-pier-plinth", G.box(0.48, 0.50, 3.2, { x: wx, y: 0.25, z: 61.2 }), M.tilePlinth);
  addPart(ctx, parent, "d1-gate-pier-body", G.box(0.44, 2.02, 3.2, {
    x: wx, y: 0.50 + 1.01, z: 61.2, uvScale: 1.8, uvScaleV: 1.2,
  }), M.whiteTile);
  addTextPlane(ctx, parent, "d1-gate-pier-signs", {
    x: wx - 0.24, y: 1.68, z: 60.8, w: 1.35, h: 1.65, facing: "x-", mat: M.d1GateSigns, offset: 0.01,
  });
}

/* ==================== 4. 二号楼与一号楼之间的黄色花纹方砖院子 + 圆形白瓷砖花坛（精准对齐 z∈[30.7, 45.8]！） ==================== */
function buildDormCourtyard(ctx, parent, M) {
  const x0 = 32.0, x1 = 91.2, w = x1 - x0, cx = (x0 + x1) / 2;

  // 北侧混凝土走道（紧贴二号楼南走廊：z ∈ [30.7, 33.7]）
  addPart(ctx, parent, "court-conc-strip", G.box(w, 0.09, 3.0, {
    x: cx, y: 0.045, z: 32.2, uvScale: 10.0, uvScaleV: 0.6,
  }), M.groundConcrete);
  // 红砖镶边带（z = 33.9）
  addPart(ctx, parent, "court-brick-edge", G.box(w, 0.095, 0.42, {
    x: cx, y: 0.048, z: 33.9, uvScale: 30.0, uvScaleV: 0.3,
  }), M.groundBrickTrim);
  // 南侧大面积黄色花纹方砖铺装（z ∈ [34.1, 45.8]）
  addPart(ctx, parent, "court-yellow-pave", G.box(w, 0.09, 11.7, {
    x: cx, y: 0.045, z: 39.95, uvScale: 16.0, uvScaleV: 3.3,
  }), M.groundYellowTile);

  // 三号楼与二号楼之间内院水泥地（z ∈ [15.8, 20.5]）
  addPart(ctx, parent, "court-3-2-conc", G.box(w, 0.08, 4.7, {
    x: cx, y: 0.04, z: 18.15, uvScale: 10.0, uvScaleV: 1.0,
  }), M.groundConcrete);

  // 4 座标志性圆形白瓷砖花坛（z = 39.8）
  for (const [fi, fx] of [42.0, 56.5, 71.0, 84.5].entries()) {
    const fz = 39.8;
    addPart(ctx, parent, `court-bed-rim-${fi}`, G.cylinder(1.85, 1.85, 0.42, {
      x: fx, y: 0.09, z: fz, radialSegments: 20, uvScale: 4.0, uvScaleV: 0.4,
    }), M.whiteTile);
    addPart(ctx, parent, `court-bed-soil-${fi}`, G.cylinder(1.65, 1.65, 0.44, {
      x: fx, y: 0.09, z: fz, radialSegments: 16,
    }), M.soil);
    addPart(ctx, parent, `court-bed-bush-${fi}`, organicFoliageGeo(1.18, {
      x: fx, y: 1.25, z: fz, scaleY: 0.92, amp: 0.24, seed: 7101 + fi * 17, detail: 2,
    }), fi % 2 === 0 ? M.canopyMid : M.canopyDark);
    addPart(ctx, parent, `court-bed-flower-${fi}`, organicFoliageGeo(0.55, {
      x: fx + 0.35, y: 1.65, z: fz - 0.25, scaleY: 0.72, amp: 0.28, seed: 7201 + fi * 13, detail: 1,
    }), M.flowerRed);
  }

  // 东侧院墙（沿校道西缘封闭宿舍院子：x = 90.6, z ∈ [15.8, 45.8]）
  addPart(ctx, parent, "court-east-wall-low", G.box(0.34, 1.05, 30.0, { x: 90.4, y: 0.52, z: 30.8 }), M.whiteTile);
  addPart(ctx, parent, "court-east-hedge", G.box(0.75, 1.85, 29.6, { x: 90.75, y: 1.05, z: 30.8 }), M.hedgeBox);
}

/* ==================== 5. 学生宿舍 1 号楼（严格对齐平面图 x∈[34.4,90.5], z∈[45.8,57.0] + 南侧标语围墙） ==================== */
function buildDorm1(ctx, parent, M) {
  const x0 = 34.4, x1 = 90.5, w = x1 - x0, cx = (x0 + x1) / 2;
  const zN = 45.8, zS = 57.0, d = zS - zN, cz = (zN + zS) / 2;
  const floors = 4, flH = 3.25, H = floors * flH + 0.85; // 13.85m
  const bays = 12, bayW = w / bays;

  // 主体 4 层白条瓷砖楼体
  const bodyD = 8.6;
  addPart(ctx, parent, "d1-body", G.box(w, H, bodyD, {
    x: cx, y: H / 2, z: zN + bodyD / 2, uvScale: w / 2.2, uvScaleV: H / 2.2,
  }), M.whiteTile);
  // 坡屋顶（暖褐旧瓦坡顶，DJI_0445_f2 左上实拍！）+ 屋顶楼梯间
  const halfD = d * 0.52;
  addPart(ctx, parent, "d1-roof-n", G.box(w + 0.4, 0.18, halfD, {
    x: cx, y: H + 0.62, z: cz - halfD * 0.46, rotX: -0.22,
  }), M.roofTileBrown);
  addPart(ctx, parent, "d1-roof-s", G.box(w + 0.4, 0.18, halfD, {
    x: cx, y: H + 0.62, z: cz + halfD * 0.46, rotX: 0.22,
  }), M.roofTileBrown);
  addPart(ctx, parent, "d1-penthouse", G.box(7.8, 3.0, 4.8, {
    x: cx - 10.5, y: H + 1.50, z: cz, uvScale: 3.5, uvScaleV: 1.4,
  }), M.whiteTile);

  // 北立面：12 跨 × 4 层窗与成对白色空调外机
  const nWins = [], nAcB = [], nAcF = [];
  for (let b = 0; b < bays; b++) {
    const bx = x0 + (b + 0.5) * bayW;
    for (let fl = 0; fl < floors; fl++) {
      const fy = 1.65 + fl * flH;
      nWins.push(G.box(1.95, 1.58, 0.08, { x: bx - 0.52, y: fy, z: zN - 0.02 }));
      nWins.push(G.box(0.85, 1.58, 0.08, { x: bx + 1.12, y: fy, z: zN - 0.02 }));
      for (const ao of [0.22, 1.32]) {
        nAcB.push(G.box(0.74, 0.52, 0.30, { x: bx + ao - 0.2, y: fy - 0.36, z: zN - 0.20 }));
        nAcF.push(G.box(0.70, 0.48, 0.04, { x: bx + ao - 0.2, y: fy - 0.36, z: zN - 0.36 }));
      }
    }
  }
  addPart(ctx, parent, "d1-n-wins", mergeGeos(nWins), M.dormWin);
  addPart(ctx, parent, "d1-n-ac-b", mergeGeos(nAcB), M.acBody);
  addPart(ctx, parent, "d1-n-ac-f", mergeGeos(nAcF), M.acFront);

  // 南立面：4 层开放式外走廊（直通一号楼铁门！）
  const sSlabs = [], sCols = [], sRails = [], sDoors = [];
  for (let fl = 0; fl <= floors; fl++) {
    const sy = fl * flH + (fl === 0 ? 0.30 : 0.08);
    sSlabs.push(G.box(w, 0.22, 2.6, { x: cx, y: sy, z: zS - 1.3 }));
    if (fl > 0 && fl < floors) {
      sRails.push(G.box(w - 0.6, 0.96, 0.16, { x: cx, y: sy + 0.50, z: zS - 0.10 }));
    }
  }
  for (let b = 0; b <= bays; b++) {
    sCols.push(G.box(0.42, H, 0.42, { x: x0 + b * bayW, y: H / 2, z: zS - 0.20 }));
    if (b < bays) {
      const bx = x0 + (b + 0.5) * bayW;
      for (let fl = 0; fl < floors; fl++) {
        sDoors.push(G.box(0.95, 2.15, 0.08, { x: bx - 0.6, y: 1.38 + fl * flH, z: zN + bodyD + 0.02 }));
      }
    }
  }
  addPart(ctx, parent, "d1-s-slabs", mergeGeos(sSlabs), M.corridorFloor);
  addPart(ctx, parent, "d1-s-cols", mergeGeos(sCols), M.whiteTile);
  addPart(ctx, parent, "d1-s-rails", mergeGeos(sRails), M.whiteTile);
  addPart(ctx, parent, "d1-s-doors", mergeGeos(sDoors), M.doorWood);

  // 西山墙「学生宿舍 1 号 楼」标识（一号楼铁门已与西侧围墙线 x=31.8 严丝合缝建成！）
  addTextPlane(ctx, parent, "d1-west-sign", {
    x: x0 - 0.05, y: 7.4, z: cz, w: 4.5, h: 2.25, facing: "x-", mat: M.signDorm1, offset: 0.02,
  });

  // 一号楼南侧与南篮球场之间的粉刷矮墙 + 彩色校园标语（起于 x=31.8 严丝合缝接一号楼南门柱！）
  addPart(ctx, parent, "d1-south-wall", G.box(44.2, 2.15, 0.30, {
    x: 53.9, y: 1.08, z: 62.8,
  }), M.plasterWall);
  addTextPlane(ctx, parent, "d1-south-banner", {
    x: 56.5, y: 1.32, z: 62.98, w: 12.5, h: 1.28, facing: "z+", mat: M.southBanner, offset: 0.01,
  });
}

/* ==================== 6. 宿舍区独一无二植物群（三号楼前造型树、西草坪大王椰子、停车场粗干大乔木、中庭棕榈） ==================== */
function buildDormFlora(ctx, parent, M) {
  // 1) 三号楼北水泥路旁半圆树池的 3 株造型罗汉松/庭院扭干树（宿舍 34.4, -6.35 实拍！）
  buildSculptedTree(ctx, parent, "d3-sculpted-0", { x: 36.5, z: -9.65, h: 4.3, seed: 8101 }, M);
  buildSculptedTree(ctx, parent, "d3-sculpted-1", { x: 51.0, z: -9.65, h: 3.9, seed: 8102 }, M);
  buildSculptedTree(ctx, parent, "d3-sculpted-2", { x: 68.5, z: -9.65, h: 4.5, seed: 8103 }, M);

  // 2) 宿舍二、一号楼中间院子 2 株高挑棕榈（对齐新花坛中心 z=39.8！）
  const dormPalms = [
    { x: 38.0, z: 39.8, h: 11.8, r: 0.30, leanX: -0.2, leanZ: 0.1, baseY: 0.10, seed: 8204 },
    { x: 64.0, z: 39.8, h: 12.4, r: 0.31, leanX: 0.18, leanZ: -0.15, baseY: 0.10, seed: 8205 },
  ];
  buildRoyalPalmBatch(ctx, parent, "dorm-palms", dormPalms, M);

  // 3) 宿舍区全部独一无二阔叶遮阴大乔木（精准对应 #17/#33/#38/#40，不挡车棚、不挡大门、不挤占夹道！）
  const dormTrees = [
    // 三号楼西草坪充电棚前单株标志性遮阴乔木（#17 / #33 实拍！）
    { x: 22.8, z: 9.2, h: 8.6, crownR: 2.7, seed: 8302 },
    // 二号楼入口院内遮阴乔木（退进中庭内不挤占大门与夹道！）
    { x: 37.8, z: 35.8, h: 9.0, crownR: 2.8, seed: 8303 },
    // 一号楼西侧停车场内 2 株整齐错落大树 + 球场北路沿 2 株整齐行道树（#40 / #38 精准还原！）
    { x: 24.0, z: 52.8, h: 10.6, crownR: 2.7, leanX: -0.20, seed: 8304 },
    { x: 27.6, z: 54.4, h: 10.8, crownR: 2.7, leanX: 0.12, seed: 8305 },
    { x: 20.8, z: 60.8, h: 10.4, crownR: 2.7, seed: 8307 },
    { x: 28.0, z: 61.3, h: 10.6, crownR: 2.7, seed: 8308 },
    // 一号楼南标语墙后高大遮阴树（补充图片 70.53, 62.77 实拍！）
    { x: 42.0, z: 61.4, h: 11.2, crownR: 3.6, seed: 8309 },
    { x: 54.0, z: 61.4, h: 12.0, crownR: 3.8, seed: 8310 },
    { x: 66.0, z: 61.4, h: 11.6, crownR: 3.7, seed: 8311 },
  ];
  buildBroadleafBatch(ctx, parent, "dorm-broadleaf", dormTrees, M);

  // 4) 办公楼北草坪东缘教职工车棚正北侧的圆柏丛（z=12.4，与加长后的 9.6m 教职工车棚北端 z=14.5 精准衔接！#33 & DJI_0963_f2 实拍！）
  addPart(ctx, parent, "d3-west-cypress", organicFoliageGeo(1.18, {
    x: 21.8, y: 1.38, z: 12.4, scaleX: 0.95, scaleY: 1.36, scaleZ: 0.95, amp: 0.22, seed: 8401, detail: 2,
  }), M.canopyDark);
}
