// tools/scene/regions/east-corridor.mjs
// 学校大门到「珠乡园丁的摇篮」整段路环境 1:1 重构：
//   - 地面混凝土分格、黄中线、实训大楼前黄色停车位、南侧压花红砖人行道+花岗岩路缘石
//   - L 形红琉璃瓦翘角黑板报长廊 + 南侧老建筑群 + 北侧老灰楼/老瓦房
//   - 双面题字墙（东：珠乡园丁的摇篮/柳斌题；西：发展体育运动 增强人民体质/毛泽东）+ 弧形草坪与三层花带 + 椭圆圆管操场围栏
//   - 10 株独一无二大王椰子（粗灰环纹干 + 绿色光滑叶鞘颈 + 多层羽状拱叶）+ 6 个石鼓凳 + 4 个低矮圆形瓷砖花池
//   - 1 株转角苏铁 + 1 个不锈钢双柱垃圾桶 + 3 盏九球莲花庭院灯 + 13 株独一无二分叉阔叶乔木与圆锥常绿树

import path from "node:path";
import { fileURLToPath } from "node:url";
import { G, material, addPart, group, THREE } from "../lib/glb.mjs";
import { organicFoliageGeo as smoothOrganicFoliageGeo, makeLeafCardCluster, getFloraCardMats } from "../lib/flora.mjs";
import { addTextPlane } from "../lib/details.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);

export const REGION = {
  id: "east-corridor",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  // 移除全部旧错误体块（位置偏差 9~15m，旧北围墙位于实训楼与老灰楼之间）
  removeNodes: ["gate", "guard-booth", "gate-approach", "entrance-inscription", "training", "north-boundary-wall"],
  legacyEdits: [],
  // 精准按世界盒裁剪本走廊内的旧路、旧树、旧围栏与旧黑板报错位北段，避免穿模与重影
  legacyClips: [
    // 操场东缘护栏（完整覆盖东弧段 z∈[-128,-56]，避免新旧双层护栏重叠）
    { node: "sports-surfaces", materials: ["sport-rail", "white"], box: [70.0, 96.0, -128.0, -56.0, -0.5, 4.0] },
    // 旧黑板报长廊错位的北段（z∈[-76,-42]），保留南段与南椰道衔接
    { node: "bulletin-gallery", box: [101.0, 154.0, -76.0, -42.0, -0.5, 6.0] },
    // 走廊内的旧混凝土路/黄线/路缘/红砖/树池/绿篱
    { node: "entrance", box: [91.5, 175.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "bulletin-lane", box: [135.0, 165.0, -149.0, -70.0, -0.5, 4.0] },
    { node: "raised-curbs", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "raised-walkways", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "ground-audit-details", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "tree-pits", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "natural-root-beds", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "graded-planting-ground", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    { node: "landscape-details", box: [91.5, 165.0, -149.0, -64.0, -0.5, 4.0] },
    // 清除走廊内所有旧的烘焙假树/细杆棕榈（保留 z>-60 南侧椰道及操场西侧）
    { node: "planting", box: [85.0, 168.0, -149.0, -60.5, -1.0, 30.0] },
  ],
};

// 确定性伪随机数，保证每株植物独一无二且可复现
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeMaterials(ctx) {
  // 晴天肉眼自然色调：明亮清朗、柔和低饱和，与校园其余区域氛围融为一体
  return {
    groundConcrete: material(ctx, "ground-corridor-concrete", {
      map: COR("concrete_slab.jpg"), normalMap: COR("concrete_slab_normal.jpg"), normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"), color: "#e6e4de", roughness: 1.0, wrap: "REPEAT",
    }),
    groundBrick: material(ctx, "ground-corridor-redbrick", {
      map: COR("red_brick_paver.jpg"), normalMap: COR("red_brick_paver_normal.jpg"), normalScale: 0.80,
      roughnessMap: COR("red_brick_paver_roughness.jpg"), color: "#f2e2da", roughness: 1.0, wrap: "REPEAT",
    }),
    groundGrass: material(ctx, "ground-corridor-grass", {
      color: "#7e9a62", roughness: 0.96,
    }),
    groundCurb: material(ctx, "ground-corridor-curb", {
      map: COR("road_curb_stone.jpg"), normalMap: COR("road_curb_stone_normal.jpg"), normalScale: 0.75,
      color: "#e2e2dc", roughness: 0.88, wrap: "REPEAT",
    }),
    lineYellow: material(ctx, "ground-corridor-yline", {
      color: "#dec05c", roughness: 0.86,
    }),
    grateDark: material(ctx, "ground-corridor-grate", {
      color: "#6c7074", roughness: 0.74,
    }),
    // 题字墙材质：温和暖棕石框，不发暗红发黑
    monEast: material(ctx, "ec-mon-east", {
      map: COR("monument_east_zhu.png"), color: "#ffffff", roughness: 0.48, emissive: "#32312e", wrap: "CLAMP_TO_EDGE",
    }),
    monWest: material(ctx, "ec-mon-west", {
      map: COR("monument_west_mao.png"), color: "#ffffff", roughness: 0.56, emissive: "#2e2a24", wrap: "CLAMP_TO_EDGE",
    }),
    monFrame: material(ctx, "ec-mon-frame", { color: "#806b60", roughness: 0.56 }),
    monPlinth: material(ctx, "ec-mon-plinth", { color: "#ada49a", roughness: 0.78 }),
    railMetal: material(ctx, "ec-track-rail", { color: "#c4c4be", roughness: 0.48, metalness: 0.28 }),
    // 红琉璃瓦黑板报长廊 & 老建筑群（晒旧温润砖红瓦 + 清爽浅灰白建筑）
    whiteTile: material(ctx, "ec-white-tile", {
      map: COR("gate_white_tile.png"), color: "#f6f7f4", roughness: 0.56, emissive: "#2c2d2a", wrap: "REPEAT",
    }),
    redRoof: material(ctx, "ec-red-glazed-tile", {
      map: COR("red_glazed_tile.png"), color: "#ecd6d2", roughness: 0.46, metalness: 0.05, wrap: "REPEAT",
    }),
    redRidge: material(ctx, "ec-red-ridge", { color: "#a8645e", roughness: 0.46, metalness: 0.05 }),
    oldPlaster: material(ctx, "ec-old-plaster", {
      map: COR("old_grey_plaster.png"), color: "#e4e3dd", roughness: 0.88, wrap: "REPEAT",
    }),
    roofDark: material(ctx, "ec-roof-dark", {
      map: COR("roof_concrete_dark.png"), color: "#c4c4be", roughness: 0.92, wrap: "REPEAT",
    }),
    oldTileRoof: material(ctx, "ec-old-tile-roof", { color: "#8e7b70", roughness: 0.88 }),
    poster1: material(ctx, "ec-bulletin-p1", { map: COR("bulletin_poster_1.png"), roughness: 0.60, wrap: "CLAMP_TO_EDGE" }),
    chalk1: material(ctx, "ec-bulletin-c1", { map: COR("bulletin_chalk_1.png"), roughness: 0.74, wrap: "CLAMP_TO_EDGE" }),
    darkWin: material(ctx, "ec-dark-win", { color: "#5c6c70", roughness: 0.34, metalness: 0.14 }),
    woodFrame: material(ctx, "ec-wood-frame", { color: "#887260", roughness: 0.72 }),
    // 花池 / 石鼓凳 / 垃圾桶 / 九球路灯
    planterTile: material(ctx, "ec-planter-maroon", { color: "#8e6a66", roughness: 0.66 }),
    planterRim: material(ctx, "ec-planter-rim", { color: "#a4b6be", roughness: 0.58 }),
    stoneStool: material(ctx, "ec-stone-stool", { color: "#8c8278", roughness: 0.84 }),
    steel: material(ctx, "ec-steel", { color: "#c8cdd2", roughness: 0.28, metalness: 0.65 }),
    lampPole: material(ctx, "ec-lamp-pole", { color: "#a29f94", roughness: 0.42, metalness: 0.42 }),
    lampNeck: material(ctx, "ec-lamp-neck", { color: "#cfc29a", roughness: 0.46, emissive: "#524a30", emissiveStrength: 0.25 }),
    lampCup: material(ctx, "ec-lamp-cup", { color: "#cfbe88", roughness: 0.44, metalness: 0.28 }),
    lampGlobe: material(ctx, "ec-lamp-globe", { color: "#faf6e8", roughness: 0.30, emissive: "#ece4c8", emissiveStrength: 0.38 }),
    // 植物专用材质：日光下自然通透的亚热带低饱和绿（不再暗沉浓重）
    palmBark: material(ctx, "palm-royal-bark", {
      map: COR("royal_palm_bark.png"), color: "#e0e1d8", roughness: 0.86, wrap: "REPEAT",
    }),
    palmCrownshaft: material(ctx, "palm-sheath-green", { color: "#72945c", roughness: 0.62 }),
    palmLeafLight: material(ctx, "palm-frond-light", { color: "#86a668", roughness: 0.80, doubleSided: true }),
    palmLeafMid: material(ctx, "palm-frond-mid", { color: "#688c52", roughness: 0.82, doubleSided: true }),
    palmLeafDark: material(ctx, "palm-frond-dark", { color: "#537442", roughness: 0.84, doubleSided: true }),
    treeBarkDark: material(ctx, "tree-bark-dark", { color: "#746a5e", roughness: 0.92 }),
    treeBarkGrey: material(ctx, "tree-bark-grey", { color: "#868076", roughness: 0.90 }),
    canopyLight: material(ctx, "canopy-leaf-light", { color: "#8aa86c", roughness: 0.85 }),
    canopyMid: material(ctx, "canopy-leaf-mid", { color: "#6f8f56", roughness: 0.86 }),
    canopyDark: material(ctx, "canopy-leaf-dark", { color: "#587646", roughness: 0.88 }),
    canopyConifer: material(ctx, "canopy-pine-dark", { color: "#547248", roughness: 0.86 }),
    hedgeBright: material(ctx, "hedge-dwarf-green", { color: "#8aa866", roughness: 0.86 }),
    flowerRed: material(ctx, "flower-bed-red", { color: "#c26c64", roughness: 0.70 }),
    crotonBronze: material(ctx, "leaf-croton-bronze", { color: "#8a6d56", roughness: 0.80 }),
    cycadBark: material(ctx, "cycad-trunk-dark", { color: "#7c7062", roughness: 0.92 }),
    cycadLeaf: material(ctx, "cycad-frond-green", { color: "#5c844c", roughness: 0.76, doubleSided: true }),
    soil: material(ctx, "soil-corridor", { color: "#7a6a58", roughness: 0.96 }),
  };
}

export function build(doc, ctx, parent) {
  const M = makeMaterials(ctx);
  buildPavingAndMarkings(ctx, group(ctx, "corridor-paving", parent), M);
  buildSouthGalleryAndNeighbors(ctx, group(ctx, "south-gallery-neighbors", parent), M);
  buildNorthOldBuildings(ctx, group(ctx, "north-old-buildings", parent), M);
  buildMonumentWallAndTrackEdge(ctx, group(ctx, "monument-and-track", parent), M);
  buildUniquePlantsAndFurniture(ctx, group(ctx, "corridor-plants-lamps", parent), M);
}

/* ==================== 1. 混凝土地面、黄中线、停车位、南侧压花红砖人行道 ==================== */
function buildPavingAndMarkings(ctx, parent, M) {
  const y0 = 0.06;

  // 1) 主入口广场与大道混凝土面（x ∈ [93.2, 154.5], z ∈ [-99.0, -73.6]）
  addPart(ctx, parent, "plaza-main-conc", G.box(61.3, 0.08, 25.4, {
    x: 123.85, y: 0.02, z: -86.3, uvScale: 10.2, uvScaleV: 4.2,
  }), M.groundConcrete);

  // 2) 实训大楼西侧校道混凝土面（x ∈ [90.0, 109.5], z ∈ [-148.5, -98.0]）
  addPart(ctx, parent, "west-road-conc", G.box(19.5, 0.08, 50.5, {
    x: 99.75, y: 0.02, z: -123.25, uvScale: 3.2, uvScaleV: 8.4,
  }), M.groundConcrete);
  // 实训大楼北侧连接地面（x ∈ [90.0, 137.0], z ∈ [-151.0, -146.5]）
  addPart(ctx, parent, "north-road-conc", G.box(47.0, 0.08, 5.0, {
    x: 113.5, y: 0.02, z: -148.8, uvScale: 8.0, uvScaleV: 1.0,
  }), M.groundConcrete);
  // 南侧椰道衔接混凝土面（x ∈ [93.2, 103.5], z ∈ [-73.8, -52.0]）
  addPart(ctx, parent, "south-link-conc", G.box(10.3, 0.08, 21.8, {
    x: 98.35, y: 0.02, z: -62.9, uvScale: 1.8, uvScaleV: 3.6,
  }), M.groundConcrete);

  // 西侧校道横向混凝土排水篦子（实训大楼高层俯拍明显可见）
  addPart(ctx, parent, "west-road-drain", G.box(14.5, 0.015, 0.38, {
    x: 101.8, y: y0 + 0.005, z: -136.5,
  }), M.grateDark);

  // 3) 入口大道中央单条黄色实线（z = -77.5，从校门 x=154.2 笔直通往摇篮广场 x=104.0）
  addPart(ctx, parent, "center-yellow-line", G.box(50.2, 0.010, 0.15, {
    x: 129.1, y: y0 + 0.006, z: -77.5,
  }), M.lineYellow);

  // 4) 实训大楼前 & 老灰楼前黄色停车位标线（DJI_0458_f2 / DJI_0443_f1 / 校门[7]）
  // 实训大楼前垂直车位（z ∈ [-88.8, -84.0], x 从 111.5 到 135.5，每 2.4m 一条线）
  addPart(ctx, parent, "park-top-line", G.box(24.0, 0.008, 0.11, { x: 123.5, y: y0 + 0.006, z: -88.8 }), M.lineYellow);
  for (let i = 0; i <= 10; i++) {
    const px = 111.5 + i * 2.4;
    addPart(ctx, parent, `park-slot-${i}`, G.box(0.11, 0.008, 4.7, { x: px, y: y0 + 0.006, z: -86.45 }), M.lineYellow);
  }
  // 老灰楼前车位线（x ∈ [136.5, 143.5], z ∈ [-87.0, -83.8]）
  for (let i = 0; i < 4; i++) {
    addPart(ctx, parent, `park-e-slot-${i}`, G.box(0.11, 0.008, 3.2, { x: 137.0 + i * 2.2, y: y0 + 0.006, z: -85.4 }), M.lineYellow);
  }

  // 5) 南侧压花红砖人行道（x ∈ [103.4, 145.0], z ∈ [-73.8, -70.4]，高出路面 14cm + 花岗岩路缘石）
  addPart(ctx, parent, "sidewalk-red-main", G.box(41.6, 0.14, 3.4, {
    x: 124.2, y: 0.07, z: -72.1, uvScale: 24.0, uvScaleV: 2.0,
  }), M.groundBrick);
  // 路缘石北缘（z = -73.8）
  addPart(ctx, parent, "sidewalk-curb-n", G.box(41.6, 0.16, 0.22, {
    x: 124.2, y: 0.08, z: -73.85,
  }), M.groundCurb);
  // 西南弧形转角人行道（连接南侧椰道 x ∈ [101.6, 103.5], z ∈ [-70.4, -52.0]）
  addPart(ctx, parent, "sidewalk-corner-arc", G.cylinder(2.1, 2.1, 0.14, {
    radialSegments: 16, x: 103.8, y: 0.0, z: -71.8,
  }), M.groundBrick);
  addPart(ctx, parent, "sidewalk-red-south", G.box(2.2, 0.14, 18.6, {
    x: 102.5, y: 0.07, z: -61.2, uvScale: 1.4, uvScaleV: 11.0,
  }), M.groundBrick);
  addPart(ctx, parent, "sidewalk-curb-w", G.box(0.22, 0.16, 18.6, {
    x: 101.35, y: 0.08, z: -61.2,
  }), M.groundCurb);
}

/* ============= 2. L 形红琉璃瓦翘角黑板报长廊 + 南侧相邻多层老建筑群 ============= */
function buildSouthGalleryAndNeighbors(ctx, parent, M) {
  const y0 = 0.06;

  // A) 东西向主段黑板报长廊（朝北面向入口大道：z = -70.4, x ∈ [103.4, 144.8], 高 3.2m）
  const gx0 = 103.4, gx1 = 144.8, gLen = gx1 - gx0, gCX = (gx0 + gx1) / 2;
  const gZ = -70.4;
  // 白条瓷砖底座与墙身
  addPart(ctx, parent, "gal-n-plinth", G.box(gLen + 0.1, 0.45, 0.55, { x: gCX, y: y0 + 0.22, z: gZ + 0.25 }), M.groundCurb);
  addPart(ctx, parent, "gal-n-wall", G.box(gLen, 2.75, 0.48, {
    x: gCX, y: y0 + 0.45 + 1.375, z: gZ + 0.24, uvScale: gLen / 1.6, uvScaleV: 1.7,
  }), M.whiteTile);

  // 7 格实拍玻璃/黑板报橱窗（朝北 z-）
  const nBays = 7;
  const baySpan = (gLen - 2.6) / nBays;
  for (let i = 0; i < nBays; i++) {
    const bx = gx0 + 1.3 + (i + 0.5) * baySpan;
    const bw = baySpan - 0.55;
    addPart(ctx, parent, `gal-n-frame-${i}`, G.box(bw + 0.16, 1.68, 0.12, { x: bx, y: y0 + 1.72, z: gZ - 0.02 }), M.woodFrame);
    addTextPlane(ctx, parent, `gal-n-art-${i}`, {
      x: bx, y: y0 + 1.72, z: gZ - 0.09, w: bw, h: 1.52, facing: "z-", mat: i % 2 === 0 ? M.poster1 : M.chalk1, offset: 0.01,
    });
  }

  // 红琉璃筒瓦挑檐坡顶（沿北侧出挑 1.15m，斜度 28°）
  addPart(ctx, parent, "gal-n-eave-white", G.box(gLen + 1.6, 0.14, 1.45, {
    x: gCX - 0.1, y: y0 + 3.12, z: gZ - 0.35,
  }), M.whiteTile);
  addPart(ctx, parent, "gal-n-roof", G.box(gLen + 1.8, 0.16, 1.85, {
    x: gCX - 0.1, y: y0 + 3.55, z: gZ - 0.15, rotX: -0.42, uvScale: gLen / 1.4, uvScaleV: 1.3,
  }), M.redRoof);

  // B) 南向转角延伸段黑板报长廊（朝西面向南侧椰道：x = 103.4, z ∈ [-70.4, -52.0]）
  const sz0 = -70.4, sz1 = -52.0, sLen = sz1 - sz0, sCZ = (sz0 + sz1) / 2;
  addPart(ctx, parent, "gal-w-plinth", G.box(0.55, 0.45, sLen, { x: gx0 + 0.25, y: y0 + 0.22, z: sCZ }), M.groundCurb);
  addPart(ctx, parent, "gal-w-wall", G.box(0.48, 2.75, sLen, {
    x: gx0 + 0.24, y: y0 + 0.45 + 1.375, z: sCZ, uvScale: sLen / 1.6, uvScaleV: 1.7,
  }), M.whiteTile);
  for (let i = 0; i < 4; i++) {
    const bz = sz0 + 1.4 + (i + 0.5) * ((sLen - 2.4) / 4);
    addPart(ctx, parent, `gal-w-frame-${i}`, G.box(0.12, 1.68, 3.3, { x: gx0 - 0.02, y: y0 + 1.72, z: bz }), M.woodFrame);
    addTextPlane(ctx, parent, `gal-w-art-${i}`, {
      x: gx0 - 0.09, y: y0 + 1.72, z: bz, w: 3.12, h: 1.52, facing: "x-", mat: M.chalk1, offset: 0.01,
    });
  }
  addPart(ctx, parent, "gal-w-eave-white", G.box(1.45, 0.14, sLen + 1.2, {
    x: gx0 - 0.35, y: y0 + 3.12, z: sCZ - 0.1,
  }), M.whiteTile);
  addPart(ctx, parent, "gal-w-roof", G.box(1.85, 0.16, sLen + 1.4, {
    x: gx0 - 0.15, y: y0 + 3.55, z: sCZ - 0.1, rotZ: 0.42, uvScale: 1.3, uvScaleV: sLen / 1.4,
  }), M.redRoof);

  // C) 西北转角标志性红琉璃瓦上翘角脊（「翘角」校门[3] 近景特写！）
  const cX = gx0 - 0.95, cZ = gZ - 0.95;
  addPart(ctx, parent, "gal-corner-hip", G.tube([
    [gx0 + 0.45, y0 + 4.08, gZ + 0.45],
    [gx0 - 0.35, y0 + 3.65, gZ - 0.35],
    [cX, y0 + 3.45, cZ],
    [cX - 0.28, y0 + 3.72, cZ - 0.28],
    [cX - 0.36, y0 + 4.18, cZ - 0.36],
  ], 0.09, { tubularSegments: 16, radialSegments: 8 }), M.redRidge);
  addPart(ctx, parent, "gal-corner-ornament", G.box(0.32, 0.44, 0.32, {
    x: gx0 - 0.1, y: y0 + 3.92, z: gZ - 0.1, rotY: Math.PI / 4,
  }), M.redRidge);

  // D) 黑板报长廊后方紧贴的南侧老建筑群（校门[3][4][5][7] / DJI_0458_f2 / DJI_0451.JPG）
  // 1) 转角白瓷砖 4 层楼（x ∈ [103.9, 114.2], z ∈ [-69.9, -59.0], h = 14.2m，北退让位南椰道）
  addPart(ctx, parent, "south-bldg-w", G.box(10.3, 14.2, 10.9, {
    x: 109.05, y: 7.1, z: -64.45, uvScale: 5.5, uvScaleV: 8.5,
  }), M.whiteTile);
  addPart(ctx, parent, "south-bldg-w-roof", G.box(9.6, 0.16, 10.2, { x: 109.05, y: 14.25, z: -64.45 }), M.roofDark);
  addPart(ctx, parent, "south-bldg-w-tank", G.cylinder(0.65, 0.65, 1.7, { x: 108.0, y: 14.3, z: -64.5 }), M.steel);
  // 白瓷砖楼朝北与朝西的带铁栅方窗（校门[3] 清晰可见）
  for (const [fi, fy] of [5.8, 9.2, 12.2].entries()) {
    for (const [ci, wx] of [106.5, 110.5].entries()) {
      addPart(ctx, parent, `sbw-win-n-${fi}-${ci}`, G.box(1.3, 1.5, 0.10, { x: wx, y: fy, z: -69.92 }), M.darkWin);
    }
    for (const [ci, wz] of [-67.2, -64.0, -60.8].entries()) {
      addPart(ctx, parent, `sbw-win-w-${fi}-${ci}`, G.box(0.10, 1.5, 1.3, { x: 103.88, y: fy, z: wz }), M.darkWin);
    }
  }

  // 2) 中段风化灰泥 4 层老楼（x ∈ [114.2, 134.5], z ∈ [-69.9, -56.5], h = 14.4m，带拱顶窗与方窗）
  addPart(ctx, parent, "south-bldg-m", G.box(20.3, 14.4, 13.4, {
    x: 124.35, y: 7.2, z: -63.2, uvScale: 6.0, uvScaleV: 4.5,
  }), M.oldPlaster);
  addPart(ctx, parent, "south-bldg-m-roof", G.box(19.6, 0.16, 12.6, { x: 124.35, y: 14.45, z: -63.2 }), M.roofDark);
  for (const [fi, fy] of [5.6, 9.0, 12.0].entries()) {
    for (let ci = 0; ci < 5; ci++) {
      const wx = 116.5 + ci * 3.8;
      addPart(ctx, parent, `sbm-win-${fi}-${ci}`, G.box(1.25, 1.65, 0.10, { x: wx, y: fy, z: -69.92 }), M.darkWin);
      addPart(ctx, parent, `sbm-hood-${fi}-${ci}`, G.box(1.45, 0.14, 0.35, { x: wx, y: fy + 0.90, z: -70.05 }), M.groundCurb);
    }
  }

  // 3) 东段老灰瓦坡顶平房（紧贴门卫岗亭南侧，x ∈ [134.5, 145.0], z ∈ [-69.8, -58.5], DJI_0458_f2 俯视）
  addPart(ctx, parent, "south-bldg-e", G.box(10.5, 6.2, 11.3, {
    x: 139.75, y: 3.1, z: -64.15, uvScale: 3.5, uvScaleV: 2.2,
  }), M.oldPlaster);
  addPart(ctx, parent, "south-bldg-e-roof", G.box(10.8, 0.22, 11.8, {
    x: 139.75, y: 6.45, z: -64.15, rotX: 0.12,
  }), M.roofDark);
}

/* ==================== 3. 北侧老灰楼 & 老瓦房（校门北塔与实训大楼之间） ==================== */
function buildNorthOldBuildings(ctx, parent, M) {
  // 1) 标志性风化老灰楼（4层半，x ∈ [137.4, 144.8], z ∈ [-98.2, -87.8], h = 15.0m，校门[4][5][7][8]）
  const gx0 = 137.4, gx1 = 144.8, gz0 = -98.2, gz1 = -87.8;
  const gw = gx1 - gx0, gd = gz1 - gz0, gcx = (gx0 + gx1) / 2, gcz = (gz0 + gz1) / 2;
  addPart(ctx, parent, "old-grey-body", G.box(gw, 15.0, gd, {
    x: gcx, y: 7.5, z: gcz, uvScale: 3.5, uvScaleV: 4.8,
  }), M.oldPlaster);
  addPart(ctx, parent, "old-grey-roof", G.box(gw - 0.5, 0.16, gd - 0.5, { x: gcx, y: 15.05, z: gcz }), M.roofDark);
  // 屋顶楼梯间 + 两个圆水箱（校门[7] 顶部清晰可见）
  addPart(ctx, parent, "old-grey-pent", G.box(2.6, 2.2, 3.2, { x: gcx + 0.6, y: 16.1, z: gcz + 1.5 }), M.oldPlaster);
  addPart(ctx, parent, "old-grey-tank1", G.cylinder(0.65, 0.65, 1.5, { x: gcx - 1.2, y: 15.1, z: gcz - 2.0 }), M.steel);
  addPart(ctx, parent, "old-grey-tank2", G.box(1.5, 1.3, 1.5, { x: gcx + 1.4, y: 15.7, z: gcz - 2.8 }), M.darkWin);

  // 老灰楼西立面（面向广场/实训大楼，带小挑檐的 4 层复古小木窗，校门[4][7]）
  for (const [fi, fy] of [4.2, 7.2, 10.2, 13.0].entries()) {
    for (const [ci, wz] of [-96.2, -93.4, -90.6, -88.8].entries()) {
      addPart(ctx, parent, `og-win-w-${fi}-${ci}`, G.box(0.10, 1.05, 0.85, { x: gx0 - 0.03, y: fy, z: wz }), M.woodFrame);
      addPart(ctx, parent, `og-hood-w-${fi}-${ci}`, G.box(0.32, 0.12, 1.05, { x: gx0 - 0.14, y: fy + 0.60, z: wz }), M.groundCurb);
    }
  }
  // 老灰楼南立面（面向入口大道，小挑檐木窗）
  for (const [fi, fy] of [4.2, 7.2, 10.2, 13.0].entries()) {
    for (const [ci, wx] of [139.2, 142.4].entries()) {
      addPart(ctx, parent, `og-win-s-${fi}-${ci}`, G.box(0.85, 1.05, 0.10, { x: wx, y: fy, z: gz1 + 0.03 }), M.woodFrame);
      addPart(ctx, parent, `og-hood-s-${fi}-${ci}`, G.box(1.05, 0.12, 0.32, { x: wx, y: fy + 0.60, z: gz1 + 0.14 }), M.groundCurb);
    }
  }

  // 2) 老灰楼北侧的单层老瓦房（实训大楼[19] 警务亭背后清晰可见）
  addPart(ctx, parent, "old-tile-house", G.box(6.2, 4.2, 6.8, {
    x: 141.0, y: 2.1, z: -102.2, uvScale: 2.4, uvScaleV: 1.6,
  }), M.oldPlaster);
  addPart(ctx, parent, "old-tile-roof-w", G.box(3.8, 0.18, 7.2, {
    x: 139.4, y: 4.7, z: -102.2, rotZ: 0.34,
  }), M.oldTileRoof);
  addPart(ctx, parent, "old-tile-roof-e", G.box(3.8, 0.18, 7.2, {
    x: 142.6, y: 4.7, z: -102.2, rotZ: -0.34,
  }), M.oldTileRoof);

  // 3) 老灰楼前白矮院墙与花池台（z = -87.4, x ∈ [136.5, 144.2]）
  addPart(ctx, parent, "old-grey-front-wall", G.box(7.8, 2.2, 0.28, {
    x: 140.3, y: 1.1, z: -87.7, uvScale: 3.5, uvScaleV: 1.2,
  }), M.whiteTile);
  addPart(ctx, parent, "old-grey-planter", G.box(7.6, 0.38, 1.4, {
    x: 140.3, y: 0.24, z: -86.9,
  }), M.groundCurb);
}

/* ============= 4. 双面题字墙（「珠乡园丁的摇篮」/「发展体育运动」）+ 操场东缘弧形草坪与护栏 ============= */
function buildMonumentWallAndTrackEdge(ctx, parent, M) {
  const y0 = 0.06;
  // 中心位于 (93.0, -78.2)：紧邻跑道外缘(maxX=92.00) 东侧 0.65m，与校门中轴(z=-77.5)几乎完全正对！
  const mx = 93.0, mz = -78.2;
  const mLen = 11.5, mThick = 0.65, mPanelH = 2.85, mPlinthH = 0.48, mBorder = 0.40;
  const totalH = mPlinthH + mPanelH + mBorder; // 3.73m

  // 1) 灰色花岗岩底座 + 暗红石条带
  addPart(ctx, parent, "mon-plinth", G.box(mThick + 0.14, mPlinthH, mLen + 0.14, {
    x: mx, y: y0 + mPlinthH / 2, z: mz,
  }), M.monPlinth);
  // 2) 深棕红花岗岩边框本体（包含顶边、南北两侧厚边及背底）
  addPart(ctx, parent, "mon-frame-body", G.box(mThick, mPanelH + mBorder, mLen, {
    x: mx, y: y0 + mPlinthH + (mPanelH + mBorder) / 2, z: mz,
  }), M.monFrame);

  // 3) 东立面（朝校门）：1:1 实拍校平「珠乡园丁的摇篮 / 柳斌题」大理石浮雕贴面
  const innerW = mLen - mBorder * 2; // 10.7m
  const innerH = mPanelH - 0.08; // 2.77m
  const innerY = y0 + mPlinthH + mPanelH / 2;
  addTextPlane(ctx, parent, "mon-face-east-zhu", {
    x: mx + mThick / 2, y: innerY, z: mz, w: innerW, h: innerH, facing: "x+", mat: M.monEast, offset: 0.025,
  });

  // 4) 西立面（朝操场）：1:1 洁净「发展体育运动 增强人民体质 — 毛泽东」毛体红字石碑面
  addTextPlane(ctx, parent, "mon-face-west-mao", {
    x: mx - mThick / 2, y: innerY, z: mz, w: innerW, h: innerH, facing: "x-", mat: M.monWest, offset: 0.025,
  });

  // 5) 题字墙东侧弧形草坪带 + 花岗岩路缘石（DJI_0440_f2/f3 / 校门[6]）
  addPart(ctx, parent, "mon-grass-strip", G.box(3.4, 0.12, 20.5, {
    x: 93.8, y: 0.06, z: -78.2,
  }), M.groundGrass);
  addPart(ctx, parent, "mon-grass-curb", G.box(0.24, 0.16, 20.6, {
    x: 95.55, y: 0.08, z: -78.2,
  }), M.groundCurb);

  // 6) 墙脚三层立体自然花带（连续有机起伏灌木+鲜红花簇+暗红棕朱蕉，告别圆珠排列感）
  const monBeds = [
    { name: "mon-hedge", x: mx + 1.05, y: y0 + 0.19, r: 0.25, sy: 0.68, mat: M.hedgeBright, seed: 11 },
    { name: "mon-redflw", x: mx + 0.72, y: y0 + 0.30, r: 0.29, sy: 0.75, mat: M.flowerRed, seed: 29 },
    { name: "mon-croton", x: mx + 0.44, y: y0 + 0.46, r: 0.32, sy: 0.92, mat: M.crotonBronze, seed: 47 },
  ];
  for (const b of monBeds) {
    const geos = [];
    for (let i = 0; i < 24; i++) {
      const fz = mz - mLen / 2 + 0.35 + (i * (mLen - 0.7)) / 23;
      const jx = (((i * 37 + b.seed) % 13) - 6) * 0.014;
      const jr = 0.85 + (((i * 19 + b.seed) % 9) / 9) * 0.32;
      geos.push(organicFoliageGeo(b.r * jr, {
        x: b.x + jx, y: b.y, z: fz, scaleX: 0.95, scaleY: b.sy, scaleZ: 1.25, amp: 0.26, seed: b.seed + i * 7,
      }));
    }
    addPart(ctx, parent, b.name, mergeGeos(geos), b.mat);
  }

  // 7) 操场东缘特色椭圆圆管金属护栏（完整沿东弧从 z=-124 延至 z=-58，无双层重影）
  const trackXAtZ = (z) => {
    const dz = (z - (-84.0)) / 39.5;
    const t = Math.max(0, 1 - dz * dz);
    return 54.4 + 37.85 * Math.sqrt(t);
  };
  const railZStep = 2.4;
  let rIdx = 0;
  for (let z = -122.0; z <= -58.0; z += railZStep) {
    const zNext = z + railZStep;
    const x1 = trackXAtZ(z), x2 = trackXAtZ(zNext);
    const xm = (x1 + x2) / 2, zm = (z + zNext) / 2;
    const dx = x2 - x1, dz = zNext - z;
    const len = Math.hypot(dx, dz);
    const rotY = Math.atan2(dx, dz);
    // 立柱
    addPart(ctx, parent, `rail-post-${rIdx}`, G.cylinder(0.025, 0.025, 0.92, {
      radialSegments: 6, x: x1, y: y0, z,
    }), M.railMetal);
    // 上下水平圆管 + 中间标志性折线横杆（实拍操场围栏特征）
    addPart(ctx, parent, `rail-top-${rIdx}`, G.box(0.04, 0.04, len, { x: xm, y: y0 + 0.88, z: zm, rotY }), M.railMetal);
    addPart(ctx, parent, `rail-bot-${rIdx}`, G.box(0.04, 0.04, len, { x: xm, y: y0 + 0.36, z: zm, rotY }), M.railMetal);
    addPart(ctx, parent, `rail-mid-${rIdx}`, G.box(0.03, 0.03, len * 0.72, { x: xm, y: y0 + 0.62, z: zm, rotY }), M.railMetal);
    rIdx++;
  }
}

/* ============= 5. 独一无二植物、大王椰子、圆花池、石鼓凳、苏铁、垃圾桶与九球庭院灯 ============= */
function buildUniquePlantsAndFurniture(ctx, parent, M) {
  const y0 = 0.06;

  // A) 6 株南侧红砖人行道大王椰子 + 6 个雕花石鼓凳（校门[3][4][5][7] / DJI_0458_f2）
  const southPalms = [
    { x: 138.5, z: -72.0, h: 16.2, r: 0.34, leanX: -0.25, leanZ: -0.18, seed: 101 },
    { x: 132.0, z: -72.0, h: 15.6, r: 0.33, leanX: 0.18, leanZ: -0.22, seed: 202 },
    { x: 125.5, z: -72.0, h: 16.8, r: 0.36, leanX: -0.15, leanZ: -0.12, seed: 303 },
    { x: 119.0, z: -72.0, h: 15.9, r: 0.34, leanX: 0.22, leanZ: -0.28, seed: 404 },
    { x: 112.5, z: -72.0, h: 16.5, r: 0.35, leanX: -0.18, leanZ: -0.20, seed: 505 },
    { x: 105.6, z: -72.0, h: 15.4, r: 0.34, leanX: 0.14, leanZ: -0.32, seed: 606 },
  ];
  for (const [i, p] of southPalms.entries()) {
    buildHeroRoyalPalm(ctx, group(ctx, `palm-south-${i}`, parent), p, M);
  }
  // 6 个深棕圆雕石鼓凳（穿插在人行道大王椰子之间，校门[3][5] 特写）
  const stoolXs = [135.2, 128.8, 122.2, 115.8, 109.0, 104.2];
  for (const [i, sx] of stoolXs.entries()) {
    const sy = 0.14;
    addPart(ctx, parent, `stool-base-${i}`, G.cylinder(0.28, 0.32, 0.14, { radialSegments: 14, x: sx, y: sy, z: -72.1 }), M.stoneStool);
    addPart(ctx, parent, `stool-mid-${i}`, G.cylinder(0.24, 0.26, 0.22, { radialSegments: 14, x: sx, y: sy + 0.14, z: -72.1 }), M.stoneStool);
    addPart(ctx, parent, `stool-top-${i}`, G.cylinder(0.30, 0.28, 0.12, { radialSegments: 14, x: sx, y: sy + 0.36, z: -72.1 }), M.stoneStool);
  }

  // B) 4 株北侧广场大王椰子（两两成对：实训大楼前 2 株 + 老灰楼前 2 株），配低矮圆形红砖蓝边花池！
  const northPalms = [
    { x: 114.8, z: -82.6, h: 16.6, r: 0.36, leanX: -0.20, leanZ: 0.15, seed: 707 },
    { x: 122.2, z: -82.6, h: 17.2, r: 0.37, leanX: 0.16, leanZ: 0.18, seed: 808 },
    { x: 137.0, z: -82.6, h: 16.0, r: 0.35, leanX: -0.14, leanZ: 0.12, seed: 909 },
    { x: 142.2, z: -82.6, h: 16.9, r: 0.36, leanX: 0.22, leanZ: 0.10, seed: 1010 },
  ];
  for (const [i, p] of northPalms.entries()) {
    buildCircularTiledPlanter(ctx, group(ctx, `planter-north-${i}`, parent), p.x, p.z, y0, M, p.seed);
    buildHeroRoyalPalm(ctx, group(ctx, `palm-north-${i}`, parent), { ...p, baseY: y0 + 0.30 }, M);
  }

  // C) 转角标志性大苏铁（紧靠红瓦翘角 (103.4, -71.2)，校门[3] 前景主角！）
  buildCycad(ctx, group(ctx, "corner-cycad", parent), 103.5, -71.3, 0.14, M);

  // D) 转角不锈钢双立柱翻斗垃圾桶（紧靠红砖人行道圆弧路缘 (104.5, -73.4)，校门[4][5] 前景！）
  buildStainlessTrashBin(ctx, group(ctx, "corner-trashbin", parent), 104.5, -73.4, 0.14, M);

  // E) 3 盏标志性九球莲花庭院灯（实训大楼[18] / 校门[4][5][7][8]：全部位于大道北侧 z≈-82.8..-83.2！）
  const lamps = [
    [127.8, -83.2],
    [138.5, -82.8],
    [144.2, -82.8],
  ];
  for (const [i, [lx, lz]] of lamps.entries()) {
    buildNineGlobeLamp(ctx, group(ctx, `lamp-nine-${i}`, parent), lx, lz, y0, M);
  }

  // F) 9 株独一无二的操场东缘及题字墙两侧高大阔叶乔木（DJI_0458_f3 / DJI_0451 / DJI_0318_f1 / 校门[6]）
  const broadleafTrees = [
    // 摇篮碑南北两大门神乔木（校门[6] & DJI_0440_f2）
    { x: 93.8, z: -86.2, h: 12.8, crownR: 4.2, airy: true, seed: 1111 }, // 北侧稍稀疏舒展树冠
    { x: 93.6, z: -70.8, h: 13.6, crownR: 4.5, airy: false, seed: 1222 }, // 南侧浓密高大树冠
    // 摇篮碑西南侧树群
    { x: 91.2, z: -65.2, h: 12.2, crownR: 4.0, airy: false, seed: 1333 },
    { x: 87.8, z: -60.6, h: 11.4, crownR: 3.8, airy: false, seed: 1444 },
    // 操场东缘弧线北段 5 株乔木（实训大楼西立面正对面，从南到北沿跑道弧排布，DJI_0458_f3 / 实训大楼[2]）
    { x: 93.4, z: -91.5, h: 10.6, crownR: 3.3, airy: true, seed: 1555 },
    { x: 92.6, z: -97.6, h: 11.4, crownR: 3.6, airy: true, seed: 1666 },
    { x: 91.5, z: -104.2, h: 12.4, crownR: 3.9, airy: false, seed: 1777 },
    { x: 89.8, z: -111.8, h: 13.8, crownR: 4.4, airy: false, seed: 1888 },
    { x: 87.5, z: -119.8, h: 13.0, crownR: 4.2, airy: false, seed: 1999 },
  ];
  for (const [i, t] of broadleafTrees.entries()) {
    buildUniqueBroadleafTree(ctx, group(ctx, `broadleaf-track-${i}`, parent), t, M);
  }
  // 摇篮碑南侧草坪上的两团自然灌木（DJI_0440_f3 / DJI_0318_f1）
  addPart(ctx, parent, "sw-grass-bush-0", organicFoliageGeo(1.08, { x: 95.0, y: 0.65, z: -68.2, scaleY: 0.78, amp: 0.20, seed: 501 }), M.canopyMid);
  addPart(ctx, parent, "sw-grass-bush-1", organicFoliageGeo(0.88, { x: 94.2, y: 0.54, z: -66.0, scaleY: 0.80, amp: 0.20, seed: 509 }), M.canopyLight);

  // G) 老灰楼前白墙下 2 株浓密深绿圆锥常绿乔木（校门[4][5][7][8]）
  buildConicalTree(ctx, group(ctx, "conical-oldgrey-0", parent), 138.8, -87.0, 6.4, 1.9, 2101, M);
  buildConicalTree(ctx, group(ctx, "conical-oldgrey-1", parent), 142.2, -87.0, 6.9, 2.05, 2202, M);

  // H) 校门外两侧街面行道树（DJI_0458_f1 / 校门[0]）
  buildUniqueBroadleafTree(ctx, group(ctx, "street-tree-s", parent), { x: 158.0, z: -61.5, h: 10.5, crownR: 3.8, airy: false, seed: 2303 }, M);
  buildUniqueBroadleafTree(ctx, group(ctx, "street-tree-n", parent), { x: 158.2, z: -93.5, h: 9.8, crownR: 3.5, airy: false, seed: 2404 }, M);
}

/* ========================= 植物与家具精细生成器 ========================= */

/** 1:1 英雄级大王椰子（粗壮微鼓灰环纹干 + 标志性绿色光滑叶鞘颈 + 34~38 片自然拱垂羽状叶） */
function buildHeroRoyalPalm(ctx, parent, { x, z, h = 16.0, r = 0.35, leanX = 0, leanZ = 0, baseY = 0.10, seed = 1 }, M) {
  const rng = makeRng(seed);
  const shaftH = 1.65; // 绿色光滑叶鞘颈高
  const trunkH = h - shaftH - 1.6;
  const segs = 10;

  // 1) 略带自然弯曲的灰白环纹主干（由 10 段渐变圆台拼接，根盘膨大、中段略鼓）
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs, t1 = (i + 1) / segs;
    const yA = baseY + t0 * trunkH, yB = baseY + t1 * trunkH;
    const radAt = (t) => {
      const flare = t < 0.08 ? 1.38 - t * 4.5 : 1.0;
      const belly = 1.0 + 0.08 * Math.sin(t * Math.PI);
      return r * flare * belly * (1 - 0.28 * t);
    };
    const rBot = radAt(t0), rTop = radAt(t1);
    const xA = x + leanX * t0 * t0, zA = z + leanZ * t0 * t0;
    const xB = x + leanX * t1 * t1, zB = z + leanZ * t1 * t1;
    const xm = (xA + xB) / 2, zm = (zA + zB) / 2;
    addPart(ctx, parent, `t-${i}`, G.cylinder(rTop, rBot, (yB - yA) + 0.06, {
      radialSegments: 10, x: xm, y: yA, z: zm, uvScale: 1.0, uvScaleV: 0.65,
    }), M.palmBark);
  }

  // 2) 标志性大王椰子绿色光滑叶鞘颈（crownshaft）
  const topX = x + leanX, topZ = z + leanZ;
  const shaftBaseY = baseY + trunkH;
  addPart(ctx, parent, "crownshaft", G.cylinder(r * 0.62, r * 0.78, shaftH, {
    radialSegments: 10, x: topX, y: shaftBaseY, z: topZ,
  }), M.palmCrownshaft);

  // 3) 34~38 片浓密多层羽状拱形椰叶（合并成浅/中/深三色 BufferGeometry，低 drawcall 高逼真度）
  const crownY = shaftBaseY + shaftH - 0.15;
  const frondCount = 34 + Math.floor(rng() * 5);
  const span = 3.2 + rng() * 0.65;
  const buckets = [
    { pos: [], uv: [], idx: [], mat: M.palmLeafLight, name: "fronds-light" },
    { pos: [], uv: [], idx: [], mat: M.palmLeafMid, name: "fronds-mid" },
    { pos: [], uv: [], idx: [], mat: M.palmLeafDark, name: "fronds-dark" },
  ];

  for (let f = 0; f < frondCount; f++) {
    const tier = f < 8 ? 0 : f < 22 ? 1 : 2; // 0=顶部上扬, 1=中层大拱, 2=下层浓垂
    const angle = (f / frondCount) * Math.PI * 2 + rng() * 0.28;
    const ux = Math.cos(angle), uz = Math.sin(angle);
    const wx = -uz, wz = ux;
    const bkt = buckets[(f + Math.floor(rng() * 2)) % 3];
    const fLen = span * (tier === 0 ? 0.68 : tier === 1 ? 1.0 : 0.94) * (0.88 + rng() * 0.24);
    const archH = tier === 0 ? 1.85 : tier === 1 ? 0.85 : 0.15;
    const droop = tier === 0 ? 0.45 : tier === 1 ? 1.85 : 2.85;

    // 沿叶轴布 16 对斜垂小羽片（每片宽 0.11m，形成饱满蓬松的大王椰子羽冠）
    const pairs = 16;
    for (let k = 0; k < pairs; k++) {
      const t = 0.08 + 0.88 * (k / (pairs - 1));
      const rr = t * fLen;
      const ry = crownY + archH * Math.sin(t * Math.PI * 0.72) - droop * t * t;
      const px = topX + ux * rr, pz = topZ + uz * rr;
      const leafLen = (0.48 + 0.52 * Math.sin(t * Math.PI)) * (0.72 + rng() * 0.22);
      const hw = 0.055;

      for (const side of [-1, 1]) {
        const sAng = 0.68 + rng() * 0.25;
        const dx = ux * Math.cos(sAng) + wx * side * Math.sin(sAng);
        const dz = uz * Math.cos(sAng) + wz * side * Math.sin(sAng);
        const dy = tier === 0 ? 0.12 - t * 0.45 : -(0.45 + 0.55 * t);
        const tipX = px + dx * leafLen, tipZ = pz + dz * leafLen, tipY = ry + dy * leafLen;
        const base = bkt.pos.length / 3;
        bkt.pos.push(
          px - ux * hw, ry + 0.02, pz - uz * hw,
          px + ux * hw, ry + 0.02, pz + uz * hw,
          tipX + ux * hw * 0.35, tipY, tipZ + uz * hw * 0.35,
          tipX - ux * hw * 0.35, tipY, tipZ - uz * hw * 0.35,
        );
        bkt.uv.push(0, 0, 1, 0, 1, 1, 0, 1);
        bkt.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
  }

  for (const b of buckets) {
    if (!b.pos.length) continue;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
    geo.setIndex(b.idx);
    geo.computeVertexNormals();
    addPart(ctx, parent, b.name, geo, b.mat);
  }
}

/** 生成自然不规则有机树叶/灌木团块（复用 flora.mjs 焊接平滑树冠几何） */
function organicFoliageGeo(r, opts = {}) {
  return smoothOrganicFoliageGeo(r, { scaleY: 0.84, amp: 0.22, flatBottom: 0.68, ...opts });
}

/** 合并同材质 BufferGeometry，兼顾海量细碎叶簇与高帧率 */
function mergeGeos(list) {
  let totalV = 0, totalI = 0;
  for (const g of list) {
    totalV += g.attributes.position.count;
    totalI += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(totalV * 3);
  const nrm = new Float32Array(totalV * 3);
  const uv = new Float32Array(totalV * 2);
  const idx = new Uint32Array(totalI);
  let vo = 0, io = 0;
  for (const g of list) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      pos[(vo + i) * 3] = p.getX(i); pos[(vo + i) * 3 + 1] = p.getY(i); pos[(vo + i) * 3 + 2] = p.getZ(i);
      if (n) { nrm[(vo + i) * 3] = n.getX(i); nrm[(vo + i) * 3 + 1] = n.getY(i); nrm[(vo + i) * 3 + 2] = n.getZ(i); }
      if (u) { uv[(vo + i) * 2] = u.getX(i); uv[(vo + i) * 2 + 1] = u.getY(i); }
    }
    if (g.index) {
      const a = g.index.array;
      for (let k = 0; k < a.length; k++) idx[io++] = a[k] + vo;
    } else {
      for (let k = 0; k < p.count; k++) idx[io++] = vo + k;
    }
    vo += p.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/** 低矮圆形红砖蓝边大花池（实训大楼前 & 老灰楼前大王椰子标配，有机低灌木与红叶中心丛） */
function buildCircularTiledPlanter(ctx, parent, x, z, y0, M, seed) {
  const rng = makeRng(seed + 77);
  const r = 1.48, h = 0.34;
  addPart(ctx, parent, "wall", G.cylinder(r, r + 0.04, h, { radialSegments: 28, x, y: y0, z }), M.planterTile);
  addPart(ctx, parent, "rim", G.cylinder(r + 0.10, r + 0.10, 0.08, { radialSegments: 28, x, y: y0 + h, z }), M.planterRim);
  addPart(ctx, parent, "soil", G.cylinder(r - 0.08, r - 0.08, 0.04, { radialSegments: 24, x, y: y0 + h - 0.03, z }), M.soil);
  const bushA = [], bushB = [], centerR = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + rng() * 0.25;
    const dist = 0.88 + rng() * 0.28;
    const g = organicFoliageGeo(0.32 + rng() * 0.10, {
      x: x + Math.cos(a) * dist, y: y0 + h + 0.14, z: z + Math.sin(a) * dist, scaleY: 0.68, amp: 0.25, seed: seed + i * 11, detail: 1,
    });
    if (i % 3 === 0) bushA.push(g); else bushB.push(g);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + rng() * 0.3;
    centerR.push(organicFoliageGeo(0.24 + rng() * 0.06, {
      x: x + Math.cos(a) * 0.56, y: y0 + h + 0.24, z: z + Math.sin(a) * 0.56, scaleY: 0.92, amp: 0.28, seed: seed + 90 + i * 7, detail: 1,
    }));
  }
  addPart(ctx, parent, "rim-bush-a", mergeGeos(bushA), M.hedgeBright);
  addPart(ctx, parent, "rim-bush-b", mergeGeos(bushB), M.canopyMid);
  addPart(ctx, parent, "center-red", mergeGeos(centerR), M.crotonBronze);
}

/** 标志性转角大苏铁（放射状深绿硬质羽叶，校门[3] 近景） */
function buildCycad(ctx, parent, x, z, y0, M) {
  addPart(ctx, parent, "trunk", G.cylinder(0.22, 0.28, 0.95, { radialSegments: 10, x, y: y0, z }), M.cycadBark);
  const pos = [], uv = [], idx = [];
  const nFronds = 26;
  for (let i = 0; i < nFronds; i++) {
    const tier = i < 10 ? 0 : 1;
    const a = (i / nFronds) * Math.PI * 2 + tier * 0.2;
    const ux = Math.cos(a), uz = Math.sin(a);
    const wx = -uz, wz = ux;
    const len = tier === 0 ? 1.15 : 1.55;
    const tipY = y0 + 0.92 + (tier === 0 ? 0.55 : -0.15);
    const midX = x + ux * len * 0.55, midZ = z + uz * len * 0.55, midY = y0 + 0.92 + (tier === 0 ? 0.52 : 0.34);
    const tipX = x + ux * len, tipZ = z + uz * len;
    const wMid = 0.24;
    const b = pos.length / 3;
    pos.push(
      x, y0 + 0.90, z,
      midX + wx * wMid, midY, midZ + wz * wMid,
      tipX, tipY, tipZ,
      midX - wx * wMid, midY, midZ - wz * wMid,
    );
    uv.push(0, 0, 1, 0.5, 0.5, 1, 0, 0.5);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  addPart(ctx, parent, "fronds", geo, M.cycadLeaf);
}

/** 不锈钢双立柱翻斗垃圾桶（校门[4][5] 实拍同款） */
function buildStainlessTrashBin(ctx, parent, x, z, y0, M) {
  addPart(ctx, parent, "post-n", G.cylinder(0.03, 0.03, 1.38, { radialSegments: 10, x, y: y0, z: z - 0.28 }), M.steel);
  addPart(ctx, parent, "post-s", G.cylinder(0.03, 0.03, 1.38, { radialSegments: 10, x, y: y0, z: z + 0.28 }), M.steel);
  addPart(ctx, parent, "top-bar", G.box(0.10, 0.05, 0.60, { x, y: y0 + 1.38, z }), M.steel);
  addPart(ctx, parent, "bin-body", G.box(0.34, 0.62, 0.44, { x, y: y0 + 0.62, z }), M.steel);
  addPart(ctx, parent, "bin-hood", G.box(0.38, 0.05, 0.52, { x, y: y0 + 1.06, z }), M.steel);
}

/** 1:1 复古九球莲花庭院灯（1顶+4上+4下，实训大楼[18] / 校门[4][5][7][8] 近景精确还原） */
function buildNineGlobeLamp(ctx, parent, x, z, y0, M) {
  // 八角喇叭形不锈钢底座
  addPart(ctx, parent, "base-low", G.cylinder(0.24, 0.34, 0.16, { radialSegments: 8, x, y: y0, z }), M.steel);
  addPart(ctx, parent, "base-cone", G.cylinder(0.11, 0.24, 0.72, { radialSegments: 8, x, y: y0 + 0.16, z }), M.steel);
  // 主灯杆（高约 5.6m）
  addPart(ctx, parent, "pole", G.cylinder(0.065, 0.095, 4.4, { radialSegments: 10, x, y: y0 + 0.88, z }), M.lampPole);
  // 倒梯形半透明暖黄六角灯笼颈（实拍极有辨识度！）
  const neckY = y0 + 5.28;
  addPart(ctx, parent, "neck-lantern", G.cylinder(0.34, 0.12, 1.05, { radialSegments: 6, x, y: neckY, z }), M.lampNeck);
  addPart(ctx, parent, "neck-cap", G.cylinder(0.42, 0.34, 0.12, { radialSegments: 6, x, y: neckY + 1.05, z }), M.lampPole);

  const headY = neckY + 1.15;
  // 1) 顶心主球（高出 1.25m）
  addPart(ctx, parent, "center-stem", G.cylinder(0.03, 0.04, 1.15, { radialSegments: 8, x, y: headY, z }), M.lampPole);
  addPart(ctx, parent, "globe-top", G.sphere(0.21, { x, y: headY + 1.25, z, widthSegments: 12, heightSegments: 10 }), M.lampGlobe);

  // 2) 上层 4 盏弯臂莲花杯球灯 + 下层 4 盏宽弯臂莲花杯球灯（交错 45°）
  for (let i = 0; i < 4; i++) {
    const a1 = (i * Math.PI) / 2;
    const gx1 = x + Math.cos(a1) * 0.52, gz1 = z + Math.sin(a1) * 0.52, gy1 = headY + 0.72;
    addPart(ctx, parent, `arm-u-${i}`, G.tube([
      [x, headY + 0.22, z],
      [x + Math.cos(a1) * 0.34, headY + 0.18, z + Math.sin(a1) * 0.34],
      [gx1, gy1 - 0.16, gz1],
    ], 0.022, { tubularSegments: 8, radialSegments: 5 }), M.lampPole);
    addPart(ctx, parent, `cup-u-${i}`, G.cylinder(0.16, 0.06, 0.14, { radialSegments: 8, x: gx1, y: gy1 - 0.18, z: gz1 }), M.lampCup);
    addPart(ctx, parent, `globe-u-${i}`, G.sphere(0.18, { x: gx1, y: gy1 + 0.04, z: gz1, widthSegments: 10, heightSegments: 8 }), M.lampGlobe);

    const a2 = a1 + Math.PI / 4;
    const gx2 = x + Math.cos(a2) * 0.92, gz2 = z + Math.sin(a2) * 0.92, gy2 = headY + 0.32;
    addPart(ctx, parent, `arm-l-${i}`, G.tube([
      [x, headY + 0.08, z],
      [x + Math.cos(a2) * 0.58, headY - 0.18, z + Math.sin(a2) * 0.58],
      [gx2, gy2 - 0.16, gz2],
    ], 0.022, { tubularSegments: 8, radialSegments: 5 }), M.lampPole);
    addPart(ctx, parent, `cup-l-${i}`, G.cylinder(0.16, 0.06, 0.14, { radialSegments: 8, x: gx2, y: gy2 - 0.18, z: gz2 }), M.lampCup);
    addPart(ctx, parent, `globe-l-${i}`, G.sphere(0.18, { x: gx2, y: gy2 + 0.04, z: gz2, widthSegments: 10, heightSegments: 8 }), M.lampGlobe);
  }
}

/** 独一无二的分叉阔叶大乔木（二级自然分叉 + 24~32 簇不规则起伏碎叶冠层，彻底告别圆球棒棒糖） */
function buildUniqueBroadleafTree(ctx, parent, { x, z, h = 12.0, crownR = 3.8, airy = false, seed = 1 }, M) {
  const rng = makeRng(seed);
  const barkMat = seed % 2 === 0 ? M.treeBarkDark : M.treeBarkGrey;
  const forkY = h * (0.28 + rng() * 0.09);
  const rBase = 0.22 + (h / 14) * 0.14;
  const leanX = (rng() - 0.5) * 0.50, leanZ = (rng() - 0.5) * 0.50;

  // 主干与根盘
  addPart(ctx, parent, "trunk", G.tube([
    [x, 0.0, z],
    [x + leanX * 0.4, forkY * 0.5, z + leanZ * 0.4],
    [x + leanX, forkY, z + leanZ],
  ], rBase * 0.85, { tubularSegments: 6, radialSegments: 7 }), barkMat);
  addPart(ctx, parent, "root-flare", G.cylinder(rBase * 0.88, rBase * 1.38, 0.72, { radialSegments: 8, x, y: 0.0, z }), barkMat);

  const gLight = [], gMid = [], gDark = [];
  const nBranches = 5 + (seed % 2);
  const crownBaseY = forkY + h * 0.14;
  for (let b = 0; b < nBranches; b++) {
    const ang = (b / nBranches) * Math.PI * 2 + rng() * 0.52;
    const reach = crownR * (0.55 + rng() * 0.38);
    const tipY = forkY + h * (0.36 + rng() * 0.22);
    const tx = x + leanX + Math.cos(ang) * reach;
    const tz = z + leanZ + Math.sin(ang) * reach;
    const mx = x + leanX + Math.cos(ang) * reach * 0.52;
    const mz = z + leanZ + Math.sin(ang) * reach * 0.52;
    const my = (forkY + tipY) * 0.52;

    addPart(ctx, parent, `branch-${b}`, G.tube([
      [x + leanX, forkY - 0.15, z + leanZ],
      [mx, my, mz],
      [tx, tipY, tz],
    ], rBase * 0.32, { tubularSegments: 5, radialSegments: 5 }), barkMat);

    // 二级细枝分叉
    for (const sgn of [-1, 1]) {
      const subAng = ang + sgn * (0.45 + rng() * 0.35);
      const subLen = crownR * (0.30 + rng() * 0.22);
      const sx = mx + Math.cos(subAng) * subLen;
      const sz = mz + Math.sin(subAng) * subLen;
      const sy = my + h * (0.14 + rng() * 0.12);
      addPart(ctx, parent, `sub-${b}-${sgn > 0 ? 1 : 0}`, G.tube([
        [mx, my, mz], [sx, sy, sz],
      ], rBase * 0.16, { tubularSegments: 3, radialSegments: 4 }), barkMat);
    }

    // 每条主枝生成 3~4 簇交错真叶卡片（彻底告别实心叶球）
    const ecCrownCenter = [x + leanX, forkY + h * 0.34, z + leanZ];
    const nClusters = airy ? 3 : 4;
    for (let c = 0; c < nClusters; c++) {
      const ca = ang + (rng() - 0.5) * 1.45;
      const cd = (0.15 + rng() * 0.85) * (crownR * 0.48);
      const cx = tx + Math.cos(ca) * cd * 0.72;
      const cz = tz + Math.sin(ca) * cd * 0.72;
      const cy = Math.max(crownBaseY, tipY + (rng() - 0.35) * 1.8);
      const cr = (airy ? 1.15 : 1.38) + rng() * 0.45;
      const geo = makeLeafCardCluster(cx, cy, cz, cr, cr * 0.68, cr, {
        cards: airy ? 5 : 7, rng, crownCenter: ecCrownCenter, cardScale: 1.38,
      });
      if (cy > h * 0.74) gLight.push(geo);
      else if (c % 2 === 0) gMid.push(geo);
      else gDark.push(geo);
    }
  }
  const ecCrownCenter = [x + leanX, forkY + h * 0.34, z + leanZ];
  // 树冠顶部错落真叶收冠
  for (let a = 0; a < 3; a++) {
    const ang = (a / 3) * Math.PI * 2 + rng() * 0.8;
    const dist = rng() * crownR * 0.35;
    const cr = crownR * (airy ? 0.38 : 0.45);
    gLight.push(makeLeafCardCluster(
      x + leanX + Math.cos(ang) * dist,
      h - crownR * (0.26 + rng() * 0.14),
      z + leanZ + Math.sin(ang) * dist,
      cr, cr * 0.65, cr,
      { cards: airy ? 5 : 7, rng, crownCenter: ecCrownCenter, cardScale: 1.42 },
    ));
  }
  const ecCardMats = getFloraCardMats(ctx, "broadleaf");
  if (gLight.length) addPart(ctx, parent, "canopy-light", mergeGeos(gLight), ecCardMats.light);
  if (gMid.length) addPart(ctx, parent, "canopy-mid", mergeGeos(gMid), ecCardMats.mid);
  if (gDark.length) addPart(ctx, parent, "canopy-dark", mergeGeos(gDark), ecCardMats.dark);
}

/** 老灰楼前浓密深绿圆锥常绿乔木（层叠尖簇松柏/榕树感，非圆球堆叠） */
function buildConicalTree(ctx, parent, x, z, h, rMax, seed, M) {
  const rng = makeRng(seed);
  addPart(ctx, parent, "trunk", G.cylinder(0.12, 0.18, h * 0.35, { radialSegments: 7, x, y: 0.35, z }), M.treeBarkDark);
  const gA = [], gB = [];
  for (let lv = 0; lv < 7; lv++) {
    const t = lv / 6;
    const ly = 1.45 + t * (h - 1.8);
    const lr = rMax * (1.0 - t * 0.72);
    const nCl = lv < 5 ? 6 : 3;
    for (let k = 0; k < nCl; k++) {
      const a = (k / nCl) * Math.PI * 2 + lv * 0.55 + rng() * 0.35;
      const d = lr * 0.42;
      const geo = organicFoliageGeo(lr * 0.52, {
        x: x + Math.cos(a) * d, y: ly + (rng() - 0.5) * 0.3, z: z + Math.sin(a) * d,
        scaleX: 1.05, scaleY: 0.85, scaleZ: 1.05, amp: 0.30, seed: seed + lv * 23 + k * 7, detail: 1,
      });
      if ((lv + k) % 2 === 0) gA.push(geo); else gB.push(geo);
    }
  }
  addPart(ctx, parent, "cone-a", mergeGeos(gA), M.canopyConifer);
  addPart(ctx, parent, "cone-b", mergeGeos(gB), M.canopyDark);
}
