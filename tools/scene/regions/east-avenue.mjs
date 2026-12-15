// tools/scene/regions/east-avenue.mjs
// 东侧大王椰子校道（无缝衔接第一轮 z=-52 至南侧东西校道 z=102）+ 东侧红琉璃瓦黑板报长廊与校外老楼群
// + 三号楼北侧草坪乔木带 + 球场器械室（旅人蕉、石花钵）+ 垃圾池 + 校园小卖部与南侧林荫大道
import path from "node:path";
import { fileURLToPath } from "node:url";
import { G, material, addPart, group } from "../lib/glb.mjs";
import { addTextPlane } from "../lib/details.mjs";
import {
  makeRng, mergeGeos, organicFoliageGeo,
  buildRoyalPalmBatch, buildBroadleafBatch, buildShrubBatch, buildTravelerPalm,
} from "../lib/flora.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);
const DRM = (n) => path.resolve(HERE, "../assets/dorms", n);

export const REGION = {
  id: "east-avenue",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  // 移除旧版黑板报长廊、球场器械室、垃圾池、小卖部与连接部，全部按实拍 1:1 晴天色调重建
  removeNodes: [
    "bulletin-gallery",
    "equipment",
    "garbage-shelter",
    "garbage-shop-connector",
    "shop",
  ],
  legacyEdits: [],
  legacyClips: [
    // 裁剪东侧校道及南端东西路范围内的旧路面、旧路缘、旧树池、旧假树
    { node: "entrance", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "entrance", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "raised-curbs", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "raised-curbs", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "raised-walkways", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "raised-walkways", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "ground-audit-details", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "ground-audit-details", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "tree-pits", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "tree-pits", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "natural-root-beds", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "natural-root-beds", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "graded-planting-ground", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "graded-planting-ground", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    { node: "landscape-details", box: [80.0, 125.0, -64.5, 105.5, -0.5, 4.0] },
    { node: "landscape-details", box: [18.0, 108.0, 86.0, 105.5, -0.5, 4.0] },
    // 清除东校道与南路旧烘焙细杆假棕榈与旧树（保留第一轮 z<-60.5）
    { node: "planting", box: [73.0, 126.0, -60.5, 105.5, -1.0, 30.0] },
    { node: "planting", box: [18.0, 108.0, 86.0, 105.5, -1.0, 30.0] },
  ],
};

function makeMaterials(ctx) {
  return {
    groundConcrete: material(ctx, "ground-ave-concrete", {
      map: COR("concrete_slab.jpg"), normalMap: COR("concrete_slab_normal.jpg"), normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"), color: "#e6e4de", roughness: 1.0, wrap: "REPEAT",
    }),
    groundGrassBlock: material(ctx, "ground-ave-grassblock", {
      map: DRM("grass_block_paver.jpg"), normalMap: DRM("grass_block_paver_normal.jpg"), normalScale: 0.85,
      color: "#e6e4dc", roughness: 0.90, wrap: "REPEAT",
    }),
    groundBrick: material(ctx, "ground-ave-redbrick", {
      map: COR("red_brick_paver.jpg"), normalMap: COR("red_brick_paver_normal.jpg"), normalScale: 0.80,
      roughnessMap: COR("red_brick_paver_roughness.jpg"), color: "#f2e2da", roughness: 1.0, wrap: "REPEAT",
    }),
    groundGreyTile: material(ctx, "ground-ave-greytile", {
      map: DRM("grey_sidewalk_tile.jpg"), normalMap: DRM("grey_sidewalk_tile_normal.jpg"), normalScale: 0.85,
      roughnessMap: DRM("grey_sidewalk_tile_roughness.jpg"), color: "#ecebe4", roughness: 1.0, wrap: "REPEAT",
    }),
    groundGrass: material(ctx, "ground-ave-grass", {
      color: "#7e9a62", roughness: 0.96,
    }),
    groundCurb: material(ctx, "ground-ave-curb", {
      map: COR("road_curb_stone.jpg"), normalMap: COR("road_curb_stone_normal.jpg"), normalScale: 0.75,
      color: "#e2e2dc", roughness: 0.88, wrap: "REPEAT",
    }),
    lineYellow: material(ctx, "ground-ave-yline", {
      color: "#dec05c", roughness: 0.86,
    }),
    // 黑板报长廊与校外老楼
    whiteTile: material(ctx, "ave-white-tile", {
      map: DRM("dorm_white_tile.png"), color: "#f6f7f4", roughness: 0.56, emissive: "#282926", wrap: "REPEAT",
    }),
    redRoof: material(ctx, "ave-red-glazed-tile", {
      map: COR("red_glazed_tile.png"), color: "#ecd6d2", roughness: 0.46, metalness: 0.05, wrap: "REPEAT",
    }),
    woodFrame: material(ctx, "ave-wood-frame", { color: "#887260", roughness: 0.72 }),
    chalkA: material(ctx, "ave-chalk-a", { map: DRM("avenue_chalk_a.png"), roughness: 0.72, wrap: "CLAMP_TO_EDGE" }),
    chalkB: material(ctx, "ave-chalk-b", { map: DRM("avenue_chalk_b.png"), roughness: 0.72, wrap: "CLAMP_TO_EDGE" }),
    poster1: material(ctx, "ave-poster-1", { map: COR("bulletin_poster_1.png"), roughness: 0.60, wrap: "CLAMP_TO_EDGE" }),
    ecoPoster: material(ctx, "ave-eco-poster", { map: DRM("avenue_eco_poster.png"), roughness: 0.60, wrap: "CLAMP_TO_EDGE" }),
    oldPlaster: material(ctx, "ave-old-plaster", {
      map: COR("old_grey_plaster.png"), color: "#e4e3dc", roughness: 0.88, wrap: "REPEAT",
    }),
    oldWarm: material(ctx, "ave-old-warm", {
      map: COR("old_grey_plaster.png"), color: "#e6dcd0", roughness: 0.88, wrap: "REPEAT",
    }),
    roofDark: material(ctx, "ave-roof-dark", {
      map: COR("roof_concrete_dark.png"), color: "#c2c2bc", roughness: 0.92, wrap: "REPEAT",
    }),
    winGlass: material(ctx, "ave-win-glass", { color: "#5e7276", roughness: 0.34, metalness: 0.14 }),
    // 球场器械室
    equipBrick: material(ctx, "ave-equip-brick", {
      map: DRM("equip_cream_brick.png"), color: "#f2ece0", roughness: 0.78, wrap: "REPEAT",
    }),
    equipPlinth: material(ctx, "ave-equip-plinth", { color: "#aeb2b4", roughness: 0.76 }),
    equipRoof: material(ctx, "ave-equip-roof", { color: "#d6d8d2", roughness: 0.82 }),
    equipRidge: material(ctx, "ave-equip-ridge", { color: "#c47d58", roughness: 0.62 }),
    equipVent: material(ctx, "ave-equip-vent", { color: "#5a6062", roughness: 0.78 }),
    stoneUrn: material(ctx, "ave-stone-urn", { color: "#cbc9c0", roughness: 0.82 }),
    // 垃圾池
    garbStone: material(ctx, "ave-garb-stone", {
      map: DRM("garbage_stone_tile.png"), color: "#f4eae2", roughness: 0.82, wrap: "REPEAT",
    }),
    garbMarble: material(ctx, "ave-garb-marble", { color: "#766458", roughness: 0.50 }),
    garbWallIn: material(ctx, "ave-garb-in", { color: "#c8c4bc", roughness: 0.88 }),
    garbBaffle: material(ctx, "ave-garb-baffle", { color: "#4e7ea8", roughness: 0.48, metalness: 0.25 }),
    garbSign: material(ctx, "ave-garb-sign", { map: DRM("garbage_sign.png"), roughness: 0.56, wrap: "CLAMP_TO_EDGE" }),
    // 校园小卖部
    shopFascia: material(ctx, "ave-shop-fascia", { map: DRM("shop_fascia_red.png"), roughness: 0.50, wrap: "CLAMP_TO_EDGE" }),
    shopPoster: material(ctx, "ave-shop-poster", { map: DRM("shop_poster_yellow.png"), roughness: 0.54, wrap: "CLAMP_TO_EDGE" }),
    shopShutter: material(ctx, "ave-shop-shutter", { map: DRM("shop_shutter.png"), roughness: 0.44, metalness: 0.28, wrap: "REPEAT" }),
    shopFridge: material(ctx, "ave-shop-fridge", { color: "#c25a54", roughness: 0.42 }),
    // 路牌 / 垃圾桶 / 金属
    steel: material(ctx, "ave-steel", { color: "#c8cdd2", roughness: 0.28, metalness: 0.65 }),
    sign15: material(ctx, "ave-sign-15", { map: DRM("sign_speed_15.png"), roughness: 0.46, alphaMode: "BLEND", wrap: "CLAMP_TO_EDGE" }),
    // 晴天植物材质（与第一轮保持完全一致的明朗自然绿）
    palmBark: material(ctx, "palm-ave-bark", {
      map: COR("royal_palm_bark.png"), color: "#e0e1d8", roughness: 0.86, wrap: "REPEAT",
    }),
    palmCrownshaft: material(ctx, "palm-ave-sheath", { color: "#72945c", roughness: 0.62 }),
    palmLeafLight: material(ctx, "palm-ave-frond-l", { color: "#86a668", roughness: 0.80, doubleSided: true }),
    palmLeafMid: material(ctx, "palm-ave-frond-m", { color: "#688c52", roughness: 0.82, doubleSided: true }),
    palmLeafDark: material(ctx, "palm-ave-frond-d", { color: "#537442", roughness: 0.84, doubleSided: true }),
    treeBarkDark: material(ctx, "tree-ave-bark-d", { color: "#746a5e", roughness: 0.92 }),
    treeBarkGrey: material(ctx, "tree-ave-bark-g", { color: "#888278", roughness: 0.90 }),
    canopyLight: material(ctx, "canopy-ave-leaf-l", { color: "#8aa86c", roughness: 0.85 }),
    canopyMid: material(ctx, "canopy-ave-leaf-m", { color: "#6f8f56", roughness: 0.86 }),
    canopyDark: material(ctx, "canopy-ave-leaf-d", { color: "#587646", roughness: 0.88 }),
    hedgeBright: material(ctx, "hedge-ave-green", { color: "#7f9d60", roughness: 0.86 }),
  };
}

export function build(doc, ctx, parent) {
  const M = makeMaterials(ctx);
  buildAvenueAndSouthRoad(ctx, group(ctx, "avenue-roads", parent), M);
  buildBulletinGalleryAndNeighbors(ctx, group(ctx, "avenue-gallery-neighbors", parent), M);
  buildEquipmentRoom(ctx, group(ctx, "equipment-room-1to1", parent), M);
  buildGarbageShelterAndConnector(ctx, group(ctx, "garbage-shelter-1to1", parent), M);
  buildAvenueFloraAndFurniture(ctx, group(ctx, "avenue-flora-furniture", parent), M);
}

/* ==================== 1. 东侧校道与南侧东西校道（严格统一标高 top=0.08 路面 / top=0.16 人行道，零重叠零坑洼） ==================== */
function buildAvenueAndSouthRoad(ctx, parent, M) {
  const yRoadTop = 0.08;

  // A) 东侧大王椰子校道主路面（无缝衔接第一轮 z=-52.0 至 z=99.0，宽 8.2m: x∈[93.2, 101.4]，顶面严格 y=0.08）
  addPart(ctx, parent, "ave-road-conc", G.box(8.2, 0.08, 151.0, {
    x: 97.3, y: 0.04, z: 23.5, uvScale: 1.4, uvScaleV: 25.0,
  }), M.groundConcrete);

  // 校道中央单条黄色实线（x = 97.3, z ∈ [-52.0, +95.25]）
  addPart(ctx, parent, "ave-center-yline", G.box(0.15, 0.010, 147.25, {
    x: 97.3, y: yRoadTop + 0.006, z: 21.625,
  }), M.lineYellow);

  // B) 东侧紧贴黑板报长廊的压花红砖人行道（x ∈ [101.4, 103.5], z ∈ [-52.0, +82.8]，顶面统一 y=0.16）
  addPart(ctx, parent, "ave-sidewalk-e", G.box(2.1, 0.16, 134.8, {
    x: 102.45, y: 0.08, z: 15.4, uvScale: 1.4, uvScaleV: 78.0,
  }), M.groundBrick);
  addPart(ctx, parent, "ave-curb-e", G.box(0.20, 0.17, 134.8, {
    x: 101.35, y: 0.085, z: 15.4,
  }), M.groundCurb);

  // C) 西侧混凝土植草砖人行道（分三段避开三号楼北水泥路与一号楼南通道，顶面统一 y=0.16）
  const westWalkSegs = [
    { name: "n", z0: -52.0, z1: -10.2 },
    { name: "m", z0: -1.5, z1: 59.8 },
    { name: "s", z0: 63.2, z1: 87.5 },
  ];
  for (const seg of westWalkSegs) {
    const len = seg.z1 - seg.z0;
    const cz = (seg.z0 + seg.z1) / 2;
    addPart(ctx, parent, `ave-sidewalk-w-${seg.name}`, G.box(3.0, 0.16, len, {
      x: 91.7, y: 0.08, z: cz, uvScale: 1.6, uvScaleV: len / 1.8,
    }), M.groundGrassBlock);
    addPart(ctx, parent, `ave-curb-w-${seg.name}`, G.box(0.20, 0.17, len, {
      x: 93.15, y: 0.085, z: cz,
    }), M.groundCurb);
  }

  // D) 三号楼北侧与北篮球场之间的绿地草坪带（x ∈ [80.6, 90.2], z ∈ [-44.0, -10.2]）
  addPart(ctx, parent, "north-dorm3-lawn", G.box(9.6, 0.14, 33.8, {
    x: 85.4, y: 0.07, z: -27.1,
  }), M.groundGrass);
  addPart(ctx, parent, "north-dorm3-lawn-curb-s", G.box(9.6, 0.18, 0.20, {
    x: 85.4, y: 0.09, z: -10.2,
  }), M.groundCurb);
  // 器械室周边植草砖硬地广场（x ∈ [84.4, 90.2], z ∈ [63.2, 87.5]，与西人行道完全平齐 y=0.16）
  addPart(ctx, parent, "equip-apron-paver", G.box(5.8, 0.16, 24.3, {
    x: 87.3, y: 0.08, z: 75.35, uvScale: 3.0, uvScaleV: 12.5,
  }), M.groundGrassBlock);

  // E) 南侧东西向林荫主校道东段（严格止于 x=93.2 绝不与东校道重叠！x ∈ [18.0, 93.2], z ∈ [91.5, 99.0]，顶面 y=0.08）
  addPart(ctx, parent, "south-road-conc", G.box(75.2, 0.08, 7.5, {
    x: 55.6, y: 0.04, z: 95.25, uvScale: 12.5, uvScaleV: 1.3,
  }), M.groundConcrete);
  addPart(ctx, parent, "south-road-yline", G.box(79.3, 0.010, 0.15, {
    x: 57.65, y: yRoadTop + 0.006, z: 95.25,
  }), M.lineYellow);

  // 南路北侧灰花纹方砖宽人行道 + 红砖边带（x ∈ [18.0, 93.2], z ∈ [87.5, 91.5]，顶面统一 y=0.16）
  addPart(ctx, parent, "south-walk-n", G.box(75.2, 0.16, 3.55, {
    x: 55.6, y: 0.08, z: 89.275, uvScale: 24.0, uvScaleV: 1.2,
  }), M.groundGreyTile);
  addPart(ctx, parent, "south-walk-n-brick-edge", G.box(75.2, 0.16, 0.45, {
    x: 55.6, y: 0.08, z: 91.275, uvScale: 40.0, uvScaleV: 0.3,
  }), M.groundBrick);
  addPart(ctx, parent, "south-curb-n", G.box(75.2, 0.17, 0.20, {
    x: 55.6, y: 0.085, z: 91.48,
  }), M.groundCurb);

  // 南路南侧小卖部前人行道（x ∈ [18.0, 93.5], z ∈ [99.0, 103.0]，齐平紧贴 5 号楼底商，顶面统一 y=0.16）
  addPart(ctx, parent, "south-walk-s", G.box(75.5, 0.16, 4.0, {
    x: 55.75, y: 0.08, z: 101.0, uvScale: 24.0, uvScaleV: 1.4,
  }), M.groundGreyTile);
  addPart(ctx, parent, "south-curb-s", G.box(75.5, 0.17, 0.20, {
    x: 55.75, y: 0.085, z: 99.02,
  }), M.groundCurb);
}

/* ==================== 2. 东侧红琉璃瓦黑板报长廊（无缝接第一轮）+ 校外老楼群 ==================== */
function buildBulletinGalleryAndNeighbors(ctx, parent, M) {
  const y0 = 0.06;
  const gx0 = 103.4;
  const z0 = -52.0, z1 = 82.8, len = z1 - z0, cz = (z0 + z1) / 2;

  // 白条瓷砖底座与墙体
  addPart(ctx, parent, "ave-gal-plinth", G.box(0.55, 0.45, len, {
    x: gx0 + 0.25, y: y0 + 0.22, z: cz,
  }), M.groundCurb);
  addPart(ctx, parent, "ave-gal-wall", G.box(0.48, 2.75, len, {
    x: gx0 + 0.24, y: y0 + 0.45 + 1.375, z: cz, uvScale: len / 1.6, uvScaleV: 1.7,
  }), M.whiteTile);

  // 24 格黑板报/宣传画橱窗（南端最后一格为实拍"温馨提示：伸出您的双手，捡起每一片纸屑"）
  const nBays = 24;
  const baySpan = (len - 2.0) / nBays;
  const frameGeos = [];
  for (let i = 0; i < nBays; i++) {
    const bz = z0 + 1.0 + (i + 0.5) * baySpan;
    const bw = baySpan - 0.58;
    frameGeos.push(G.box(0.12, 1.68, bw + 0.16, { x: gx0 - 0.02, y: y0 + 1.72, z: bz }));
    let mat = M.chalkA;
    if (i === nBays - 1) mat = M.ecoPoster;
    else if (i % 3 === 1) mat = M.chalkB;
    else if (i % 3 === 2) mat = M.poster1;
    addTextPlane(ctx, parent, `ave-gal-art-${i}`, {
      x: gx0 - 0.09, y: y0 + 1.72, z: bz, w: bw, h: 1.52, facing: "x-", mat, offset: 0.01,
    });
  }
  addPart(ctx, parent, "ave-gal-frames", mergeGeos(frameGeos), M.woodFrame);

  // 连续白色挑檐板 + 红琉璃筒瓦坡顶（与第一轮 gal-w-roof 完全同高同倾角衔接！）
  addPart(ctx, parent, "ave-gal-eave-w", G.box(1.45, 0.14, len + 0.2, {
    x: gx0 - 0.35, y: y0 + 3.12, z: cz,
  }), M.whiteTile);
  addPart(ctx, parent, "ave-gal-roof", G.box(1.85, 0.16, len + 0.2, {
    x: gx0 - 0.15, y: y0 + 3.55, z: cz, rotZ: 0.42, uvScale: 1.3, uvScaleV: len / 1.4,
  }), M.redRoof);

  // 紧贴黑板报长廊东侧的校外老居民楼群（DJI_0441_f2 / DJI_0442_f2 / 垃圾池实拍背景）
  const neighbors = [
    { z0: -58.8, z1: -36.0, w: 12.5, h: 13.8, mat: M.oldPlaster, floors: 4 },
    { z0: -35.5, z1: -12.0, w: 11.8, h: 12.4, mat: M.oldWarm, floors: 4 },
    { z0: -11.5, z1: 14.0,  w: 13.0, h: 14.6, mat: M.oldPlaster, floors: 4 },
    { z0: 14.8,  z1: 38.0,  w: 12.0, h: 11.2, mat: M.oldWarm, floors: 3 },
    { z0: 38.8,  z1: 62.0,  w: 13.2, h: 13.4, mat: M.oldPlaster, floors: 4 },
    { z0: 62.8,  z1: 82.6,  w: 12.2, h: 12.0, mat: M.oldWarm, floors: 4 },
  ];
  const winGeos = [];
  for (const [bi, nb] of neighbors.entries()) {
    const bd = nb.z1 - nb.z0;
    const bcz = (nb.z0 + nb.z1) / 2;
    const bcx = gx0 + 0.55 + nb.w / 2;
    addPart(ctx, parent, `east-neighbor-${bi}`, G.box(nb.w, nb.h, bd, {
      x: bcx, y: nb.h / 2, z: bcz, uvScale: bd / 4.2, uvScaleV: nb.h / 3.6,
    }), nb.mat);
    addPart(ctx, parent, `east-neighbor-roof-${bi}`, G.box(nb.w - 0.6, 0.18, bd - 0.6, {
      x: bcx, y: nb.h + 0.08, z: bcz,
    }), M.roofDark);
    // 朝西面向校道的窗户
    const cols = Math.max(3, Math.floor(bd / 3.8));
    for (let fl = 1; fl < nb.floors; fl++) {
      const fy = 2.4 + fl * 3.1;
      if (fy + 1.0 > nb.h) break;
      for (let c = 0; c < cols; c++) {
        const wz = nb.z0 + 2.2 + (c + 0.5) * ((bd - 4.4) / cols);
        winGeos.push(G.box(0.10, 1.55, 1.25, { x: gx0 + 0.52, y: fy, z: wz }));
      }
    }
  }
  if (winGeos.length) addPart(ctx, parent, "east-neighbor-wins", mergeGeos(winGeos), M.winGlass);
}

/* ==================== 3. 球场器械室（平面规划 97.33, 78.19 实拍 1:1 还原） ==================== */
function buildEquipmentRoom(ctx, parent, M) {
  const x0 = 75.0, x1 = 84.4, z0 = 63.6, z1 = 83.8;
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const h = 3.55;

  // 灰色瓷砖勒脚底座
  addPart(ctx, parent, "equip-plinth", G.box(w + 0.14, 0.48, d + 0.14, {
    x: cx, y: 0.24, z: cz,
  }), M.equipPlinth);
  // 米黄水平条砖主体墙身
  addPart(ctx, parent, "equip-body", G.box(w, h - 0.48, d, {
    x: cx, y: 0.48 + (h - 0.48) / 2, z: cz, uvScale: d / 2.2, uvScaleV: (h - 0.48) / 2.2,
  }), M.equipBrick);
  // 檐口下连续长条深灰通风高窗带
  addPart(ctx, parent, "equip-vent-e", G.box(0.10, 0.42, d - 1.2, {
    x: x1 + 0.02, y: h - 0.34, z: cz,
  }), M.equipVent);
  addPart(ctx, parent, "equip-vent-w", G.box(0.10, 0.42, d - 1.2, {
    x: x0 - 0.02, y: h - 0.34, z: cz,
  }), M.equipVent);

  // 东立面标志性 6 道阶梯状砖垛壁柱（平面规划 97.33, 78.19 清晰可见！）
  const pilGeos = [];
  for (let i = 0; i < 6; i++) {
    const pz = z0 + 1.6 + i * ((d - 3.2) / 5);
    pilGeos.push(G.box(0.32, h - 0.55, 0.44, { x: x1 + 0.14, y: 0.48 + (h - 0.55) / 2, z: pz }));
    // 上方阶梯挑出砖托
    pilGeos.push(G.box(0.46, 0.48, 0.50, { x: x1 + 0.20, y: h - 0.38, z: pz }));
  }
  addPart(ctx, parent, "equip-pilasters", mergeGeos(pilGeos), M.equipBrick);

  // 浅灰低坡双坡顶 + 暖橙红屋脊压顶线
  const halfW = w / 2 + 0.45;
  addPart(ctx, parent, "equip-roof-e", G.box(halfW, 0.16, d + 0.7, {
    x: cx + halfW * 0.48, y: h + 0.52, z: cz, rotZ: -0.22,
  }), M.equipRoof);
  addPart(ctx, parent, "equip-roof-w", G.box(halfW, 0.16, d + 0.7, {
    x: cx - halfW * 0.48, y: h + 0.52, z: cz, rotZ: 0.22,
  }), M.equipRoof);
  addPart(ctx, parent, "equip-ridge", G.box(0.36, 0.24, d + 0.74, {
    x: cx, y: h + 1.04, z: cz,
  }), M.equipRidge);
  // 南北山墙三角封檐
  addPart(ctx, parent, "equip-gable-n", G.box(w, 0.85, 0.28, { x: cx, y: h + 0.42, z: z0 + 0.14 }), M.equipBrick);
  addPart(ctx, parent, "equip-gable-s", G.box(w, 0.85, 0.28, { x: cx, y: h + 0.42, z: z1 - 0.14 }), M.equipBrick);

  // 器械室东侧 2 座经典石质高脚圆花钵（实拍紧邻植草砖人行道）
  for (const [ui, uz] of [69.5, 78.2].entries()) {
    const ux = 89.2;
    addPart(ctx, parent, `urn-base-${ui}`, G.cylinder(0.24, 0.30, 0.18, { x: ux, y: 0.12, z: uz, radialSegments: 12 }), M.stoneUrn);
    addPart(ctx, parent, `urn-stem-${ui}`, G.cylinder(0.12, 0.16, 0.46, { x: ux, y: 0.30, z: uz, radialSegments: 10 }), M.stoneUrn);
    addPart(ctx, parent, `urn-bowl-${ui}`, G.cylinder(0.56, 0.20, 0.38, { x: ux, y: 0.74, z: uz, radialSegments: 16 }), M.stoneUrn);
    addPart(ctx, parent, `urn-rim-${ui}`, G.cylinder(0.60, 0.58, 0.08, { x: ux, y: 1.10, z: uz, radialSegments: 16 }), M.stoneUrn);
  }
}

/* ==================== 4. 垃圾池 + 垃圾池至小卖部实体封口连接建筑（彻底封堵东南转角不留空洞！） ==================== */
function buildGarbageShelterAndConnector(ctx, parent, M) {
  const x0 = 98.8, x1 = 105.0, z0 = 82.8, z1 = 92.2;
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const h = 4.15;

  // 地台与西侧斜坡入口
  addPart(ctx, parent, "garb-floor", G.box(w + 0.4, 0.18, d, { x: cx - 0.2, y: 0.09, z: cz }), M.groundConcrete);
  // 北、南、东三面墙（外立面暖桃色文化石砖，内壁浅灰水泥抹面）
  addPart(ctx, parent, "garb-wall-n", G.box(w, h, 0.38, {
    x: cx, y: h / 2, z: z0 + 0.19, uvScale: w / 1.4, uvScaleV: h / 1.4,
  }), M.garbStone);
  addPart(ctx, parent, "garb-wall-s", G.box(w, h, 0.38, {
    x: cx, y: h / 2, z: z1 - 0.19, uvScale: w / 1.4, uvScaleV: h / 1.4,
  }), M.garbStone);
  addPart(ctx, parent, "garb-wall-e", G.box(0.38, h, d - 0.4, {
    x: x1 - 0.19, y: h / 2, z: cz,
  }), M.garbWallIn);

  // 朝西敞开立面：深棕理石包角立柱 + 挑出横梁 + 屋顶挑檐
  addPart(ctx, parent, "garb-col-nw", G.box(0.48, h, 0.56, { x: x0 + 0.22, y: h / 2, z: z0 + 0.28 }), M.garbMarble);
  addPart(ctx, parent, "garb-col-sw", G.box(0.48, h, 0.56, { x: x0 + 0.22, y: h / 2, z: z1 - 0.28 }), M.garbMarble);
  addPart(ctx, parent, "garb-fascia", G.box(0.54, 0.72, d + 0.3, { x: x0 + 0.18, y: h - 0.36, z: cz }), M.garbMarble);
  addPart(ctx, parent, "garb-roof", G.box(w + 0.9, 0.24, d + 0.7, { x: cx - 0.25, y: h + 0.12, z: cz }), M.roofDark);

  // 内部后墙红底白字「请将垃圾倒入斗内」标牌
  addTextPlane(ctx, parent, "garb-sign", {
    x: x1 - 0.40, y: 1.95, z: cz, w: 3.4, h: 1.25, facing: "x-", mat: M.garbSign, offset: 0.02,
  });

  // 蓝色钢制侧挡板（实拍特征！）
  addPart(ctx, parent, "garb-baffle-1", G.box(0.10, 0.92, 2.4, { x: x0 + 0.85, y: 0.62, z: cz - 1.7 }), M.garbBaffle);
  addPart(ctx, parent, "garb-baffle-2", G.box(0.10, 0.92, 2.2, { x: x0 + 0.65, y: 0.62, z: z1 + 1.2 }), M.garbBaffle);

  // 垃圾池南端与小卖部（南侧宿舍 5 号楼东端 x=93.5, z=103.0）之间的实体封口过渡墙与杂物附房（其他 95.83,89.52 右侧 & 79.18,97.11 左侧实拍！）
  // 1) 紧贴垃圾池南侧的封口转角老灰墙房（x ∈ [99.2, 106.0], z ∈ [92.2, 105.5], h = 4.2m）
  addPart(ctx, parent, "garb-conn-east-room", G.box(6.8, 4.2, 13.3, {
    x: 102.6, y: 2.1, z: 98.85, uvScale: 3.2, uvScaleV: 1.5,
  }), M.oldPlaster);
  addPart(ctx, parent, "garb-conn-east-roof", G.box(7.1, 0.22, 13.6, {
    x: 102.6, y: 4.25, z: 98.85,
  }), M.roofDark);
  // 西立面小方铁栅窗（垃圾池实拍右侧可见！）
  addPart(ctx, parent, "garb-conn-win", G.box(0.10, 0.85, 0.85, { x: 99.18, y: 2.45, z: 94.8 }), M.winGlass);
  // 2) 南侧封口过渡墙与底层檐廊（从东封口墙 x=99.2 向西严密接上 5 号楼小卖部东端 x=93.4，z ∈ [102.8, 115.0]，h = 3.8m）
  addPart(ctx, parent, "garb-conn-south-wall", G.box(6.2, 3.85, 12.2, {
    x: 96.4, y: 1.925, z: 108.9, uvScale: 2.4, uvScaleV: 1.4,
  }), M.oldWarm);
  addPart(ctx, parent, "garb-conn-south-roof", G.box(6.5, 0.20, 12.5, {
    x: 96.4, y: 3.92, z: 108.9,
  }), M.roofDark);
  addPart(ctx, parent, "garb-conn-south-cornice", G.box(6.3, 0.28, 0.25, {
    x: 96.4, y: 3.45, z: 102.75,
  }), M.garbMarble);
  // 过渡区人行道封口（x ∈ [93.2, 99.2], z ∈ [99.0, 103.0]）
  addPart(ctx, parent, "garb-conn-walk", G.box(6.0, 0.16, 4.0, {
    x: 96.2, y: 0.08, z: 101.0, uvScale: 2.2, uvScaleV: 1.4,
  }), M.groundGreyTile);
  addPart(ctx, parent, "garb-conn-curb", G.box(6.0, 0.17, 0.20, {
    x: 96.2, y: 0.085, z: 99.02,
  }), M.groundCurb);
}

/* ==================== 6. 校道大王椰子阵列、交替球形绿篱、三号楼北草坪乔木、南路大树与家具 ==================== */
function buildAvenueFloraAndFurniture(ctx, parent, M) {
  const rng = makeRng(202622);

  // A) 东侧校道东西两排 40 株独一无二大王椰子 + 株间修剪球形灌木（DJI_0441_f2 / DJI_0442_f2）
  const palms = [];
  const shrubs = [];
  let pSeed = 3100;
  let sSeed = 4100;

  // 东排（紧贴红砖人行道外缘 x = 102.3, z 从 -48.5 到 +78.5，共 20 株）
  const eastZs = [];
  for (let z = -48.5; z <= 78.8; z += 6.6) eastZs.push(z);
  for (let i = 0; i < eastZs.length; i++) {
    const z = eastZs[i] + (rng() - 0.5) * 0.45;
    palms.push({
      x: 102.25 + (rng() - 0.5) * 0.14, z,
      h: 13.0 + rng() * 2.8, r: 0.33 + rng() * 0.05,
      leanX: -0.25 + (rng() - 0.5) * 0.30, leanZ: (rng() - 0.5) * 0.35,
      baseY: 0.14, seed: pSeed++,
    });
    if (i < eastZs.length - 1) {
      shrubs.push({
        x: 102.25, z: (eastZs[i] + eastZs[i + 1]) * 0.5 + (rng() - 0.5) * 0.3,
        r: 0.68 + rng() * 0.16, y: 0.14, seed: sSeed++, hScale: 0.80 + rng() * 0.12,
      });
    }
  }

  // 西排（植草砖人行道外缘 x = 92.2, z 从 -50.0 到 +82.0，避开三号楼北水泥路口与一号楼南路口）
  const westZs = [];
  for (let z = -50.0; z <= 82.5; z += 6.6) {
    if (z > -10.4 && z < -1.2) continue; // 让开三号楼北水泥路入口
    if (z > 59.5 && z < 63.5) continue;  // 让开一号楼南球场通道
    westZs.push(z);
  }
  for (let i = 0; i < westZs.length; i++) {
    const z = westZs[i] + (rng() - 0.5) * 0.40;
    palms.push({
      x: 92.2 + (rng() - 0.5) * 0.14, z,
      h: 12.8 + rng() * 2.9, r: 0.33 + rng() * 0.05,
      leanX: 0.22 + (rng() - 0.5) * 0.30, leanZ: (rng() - 0.5) * 0.35,
      baseY: 0.14, seed: pSeed++,
    });
    if (i < westZs.length - 1 && (westZs[i + 1] - westZs[i]) < 8.5) {
      shrubs.push({
        x: 92.2, z: (westZs[i] + westZs[i + 1]) * 0.5 + (rng() - 0.5) * 0.3,
        r: 0.70 + rng() * 0.16, y: 0.14, seed: sSeed++, hScale: 0.82 + rng() * 0.12,
      });
    }
  }
  buildRoyalPalmBatch(ctx, parent, "ave-palms", palms, M);
  buildShrubBatch(ctx, parent, "ave-shrubs", shrubs, M);

  // B) 球场器械室外侧 5 株旅人蕉（平面规划 97.33, 78.19 实拍紧靠器械室米黄砖墙！）
  const travelers = [
    { x: 85.4, z: 66.2, h: 4.5, rotY: 0.25, seed: 5101 },
    { x: 85.3, z: 69.8, h: 4.9, rotY: -0.18, seed: 5102 },
    { x: 85.5, z: 74.0, h: 4.4, rotY: 0.12, seed: 5103 },
    { x: 85.4, z: 78.4, h: 4.8, rotY: -0.22, seed: 5104 },
    { x: 85.6, z: 81.8, h: 4.2, rotY: 0.30, seed: 5105 },
  ];
  for (const [ti, tp] of travelers.entries()) {
    buildTravelerPalm(ctx, parent, `equip-traveler-${ti}`, tp, M);
  }

  // C) 三号楼北侧草坪乔木带 + 矮绿篱（平面规划 85.05, 6.5 & DJI_0451 / DJI_0317_f3）
  addPart(ctx, parent, "north-court-hedge", G.box(0.85, 0.92, 31.0, {
    x: 81.2, y: 0.52, z: -27.2,
  }), M.hedgeBright);
  const lawnAndSouthTrees = [
    // 北篮球场东侧草坪 6 株高大遮阴乔木
    { x: 83.2, z: -41.5, h: 11.4, crownR: 3.9, seed: 6101 },
    { x: 83.6, z: -35.8, h: 12.2, crownR: 4.2, seed: 6102 },
    { x: 83.0, z: -29.8, h: 11.8, crownR: 4.0, seed: 6103 },
    { x: 83.8, z: -23.5, h: 12.6, crownR: 4.3, seed: 6104 },
    { x: 83.2, z: -17.5, h: 11.5, crownR: 3.8, seed: 6105 },
    { x: 84.4, z: -12.2, h: 10.6, crownR: 3.5, seed: 6106 },
    // 器械室北侧与南侧大乔木
    { x: 86.2, z: 62.5, h: 10.8, crownR: 3.8, seed: 6107 },
    { x: 87.0, z: 85.8, h: 11.4, crownR: 4.1, seed: 6108 },
    // 南侧东西林荫大道两侧行道树（尺寸参考 DN5 / 平面规划 BWU / 小卖部实拍！）
    { x: 26.0, z: 90.2, h: 10.6, crownR: 3.8, seed: 6201 },
    { x: 37.5, z: 90.2, h: 11.4, crownR: 4.1, seed: 6202 },
    { x: 49.0, z: 90.2, h: 10.9, crownR: 3.9, seed: 6203 },
    { x: 60.5, z: 90.2, h: 11.8, crownR: 4.2, seed: 6204 },
    { x: 72.0, z: 90.2, h: 11.2, crownR: 4.0, seed: 6205 },
    { x: 83.5, z: 90.2, h: 11.6, crownR: 4.1, seed: 6206 },
    // 南路南侧小卖部前遮阴大树
    { x: 34.0, z: 99.6, h: 10.4, crownR: 3.7, seed: 6211 },
    { x: 48.0, z: 99.6, h: 11.2, crownR: 4.0, seed: 6212 },
    { x: 62.5, z: 99.6, h: 11.0, crownR: 3.9, seed: 6213 },
    { x: 76.0, z: 99.6, h: 11.5, crownR: 4.1, seed: 6214 },
    { x: 88.5, z: 99.6, h: 10.8, crownR: 3.8, seed: 6215 },
  ];
  buildBroadleafBatch(ctx, parent, "ave-broadleaf", lawnAndSouthTrees, M);

  // 草坪上两丛自然低矮灌木 + 1 截枯椰桩（平面规划 85.05, 6.5 细节！）
  addPart(ctx, parent, "lawn-bush-0", organicFoliageGeo(0.95, { x: 87.2, y: 0.62, z: -26.5, scaleY: 0.78, seed: 6301 }), M.canopyMid);
  addPart(ctx, parent, "lawn-bush-1", organicFoliageGeo(0.84, { x: 87.8, y: 0.56, z: -18.5, scaleY: 0.76, seed: 6302 }), M.canopyLight);
  addPart(ctx, parent, "lawn-palm-stump", G.cylinder(0.22, 0.28, 1.35, { x: 87.0, y: 0.10, z: -31.5, radialSegments: 9 }), M.palmBark);

  // D) 三号楼东北路口街具：限速 15 交通标牌 + 双柱不锈钢垃圾桶（宿舍 NE 实拍 & DJI_0442_f2）
  // 1) 限速 15 标牌（x = 92.85, z = -1.75，避开墙柱完全露出，面向北与南）
  addPart(ctx, parent, "speed15-pole", G.cylinder(0.035, 0.04, 2.05, { x: 92.85, y: 0.14, z: -1.75, radialSegments: 8 }), M.steel);
  addTextPlane(ctx, parent, "speed15-disc-n", {
    x: 92.85, y: 2.15, z: -1.79, w: 0.68, h: 0.68, facing: "z-", mat: M.sign15, offset: 0.01,
  });
  addTextPlane(ctx, parent, "speed15-disc-s", {
    x: 92.85, y: 2.15, z: -1.71, w: 0.68, h: 0.68, facing: "z+", mat: M.sign15, offset: 0.01,
  });
  // 2) 不锈钢双柱垃圾桶（x = 92.5, z = -10.8）
  const tx = 92.5, tz = -10.8;
  addPart(ctx, parent, "ave-bin-post-l", G.cylinder(0.024, 0.024, 1.28, { x: tx, y: 0.14, z: tz - 0.30, radialSegments: 8 }), M.steel);
  addPart(ctx, parent, "ave-bin-post-r", G.cylinder(0.024, 0.024, 1.28, { x: tx, y: 0.14, z: tz + 0.30, radialSegments: 8 }), M.steel);
  addPart(ctx, parent, "ave-bin-body", G.box(0.36, 0.62, 0.52, { x: tx, y: 0.56, z: tz }), M.steel);
  addPart(ctx, parent, "ave-bin-top", G.box(0.42, 0.10, 0.66, { x: tx, y: 1.44, z: tz }), M.steel);
}
