// tools/scene/regions/training-building.mjs
// 实训大楼（含西侧「图书馆」入口、南侧门廊/台阶/坡道/石栏花坛/警务亭/消防栓、北侧地下车库、屋顶阶梯与大水塔）
// 1:1 严格依据 21 张实训大楼实拍（含作者红字尺寸标注）+ DJI_0443 / DJI_0451 / DJI_0458 航拍。
// 主体坐标（对齐全部 21 机位与 clearanceFootprints）：
//   主体 x ∈ [109.3, 136.3] (宽 27.0m = 7.5 + 12.0 + 7.5)
//   主体 z ∈ [-146.9, -97.9] (长 49.0m = 8 + 12 + 9 + 12 + 8)
//   南门廊 x ∈ [116.8, 128.8] (12.0m), z ∈ [-97.9, -91.9] (深 6.0m), 阶梯 z ∈ [-91.9, -88.8]

import path from "node:path";
import { fileURLToPath } from "node:url";
import { G, material, addPart, group, THREE } from "../lib/glb.mjs";
import { addTextPlane } from "../lib/details.mjs";
import { organicFoliageGeo } from "../lib/flora.mjs";

/** 生成自然起伏的有机灌木/花团几何（复用焊接平滑法线） */
function organicBushGeo(r, opts = {}) {
  return organicFoliageGeo(r, { scaleY: 0.85, amp: 0.14, flatBottom: 0.65, detail: 2, ...opts });
}

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);

export const REGION = {
  id: "training-building",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  removeNodes: [],
};

const X0 = 109.3, X1 = 136.3; // 27.0m 东西宽
const Z0 = -146.9, Z1 = -97.9; // 49.0m 南北长
const XC = (X0 + X1) / 2; // 122.8
const ZC = (Z0 + Z1) / 2; // -122.4
const H_BASE = 1.0; // 半地下室百叶层高 1m
const H_FLOOR = 4.0; // 标准层高 4m × 5 层 = 20m -> 主檐口 y = 21.0m
const H_MAIN = H_BASE + 5 * H_FLOOR; // 21.0m
const H_TOWER = 24.5; // 南北角楼 & 东半顶层高 24.5m

function makeMaterials(ctx) {
  // 晴天肉眼自然观感配色：通透浅暖瓷砖、柔和灰蓝天光玻璃、低饱和自然植物
  return {
    beigeTile: material(ctx, "tb-beige-tile", {
      map: COR("training_tile_beige.png"), color: "#f8f2ec", roughness: 0.62, emissive: "#342e28", wrap: "REPEAT",
    }),
    greyTile: material(ctx, "tb-grey-tile", {
      map: COR("training_tile_grey.png"), color: "#eceeed", roughness: 0.64, emissive: "#323432", wrap: "REPEAT",
    }),
    stepTile: material(ctx, "tb-step-tile", {
      map: COR("training_tile_beige.png"), color: "#e8dac6", roughness: 0.72, wrap: "REPEAT",
    }),
    curtainBlue: material(ctx, "tb-curtain-blue", {
      map: COR("training_curtain_blue.png"), color: "#eef6fc", roughness: 0.22, metalness: 0.20, emissive: "#263a4a", wrap: "REPEAT",
    }),
    winBlue: material(ctx, "tb-win-blue", {
      color: "#6b95b0", roughness: 0.22, metalness: 0.18, emissive: "#223442",
    }),
    darkGlass: material(ctx, "tb-dark-glass", {
      color: "#56707e", roughness: 0.24, metalness: 0.15, emissive: "#1e2c34",
    }),
    aluFrame: material(ctx, "tb-alu-frame", { color: "#e8ebee", roughness: 0.38, metalness: 0.35 }),
    darkFrame: material(ctx, "tb-dark-frame", { color: "#6c7378", roughness: 0.48, metalness: 0.25 }),
    steel: material(ctx, "tb-steel", { color: "#c8cdd0", roughness: 0.30, metalness: 0.62 }),
    roofDark: material(ctx, "tb-roof-dark", { map: COR("roof_concrete_dark.png"), color: "#cfd0cc", roughness: 0.90, wrap: "REPEAT" }),
    concrete: material(ctx, "tb-concrete", {
      map: COR("concrete_slab.jpg"), normalMap: COR("concrete_slab_normal.jpg"), normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"), color: "#e6e4de", roughness: 1.0, wrap: "REPEAT",
    }),
    stoneRail: material(ctx, "tb-stone-rail", { color: "#c8cac6", roughness: 0.72 }),
    acWhite: material(ctx, "tb-ac-white", { color: "#f0f0ec", roughness: 0.50 }),
    pipeWhite: material(ctx, "tb-pipe-white", { color: "#f0f2f0", roughness: 0.48 }),
    hydrantRed: material(ctx, "tb-hydrant-red", { color: "#b85c54", roughness: 0.52, metalness: 0.12 }),
    signMain: material(ctx, "tb-sign-main", {
      map: COR("training_sign_main.png"), alphaMode: "BLEND", roughness: 0.36, metalness: 0.42, emissive: "#785e24", emissiveStrength: 0.32, doubleSided: true,
    }),
    signLib: material(ctx, "tb-sign-lib", {
      map: COR("training_sign_lib.png"), alphaMode: "BLEND", roughness: 0.36, metalness: 0.42, emissive: "#785e24", emissiveStrength: 0.32, doubleSided: true,
    }),
    // 警务岗亭材质（柔和户外褪色蓝）
    kioskBlue: material(ctx, "tb-kiosk-blue", { color: "#527da8", roughness: 0.52 }),
    kioskWhite: material(ctx, "tb-kiosk-white", { color: "#eef0f2", roughness: 0.55 }),
    kioskRoof: material(ctx, "tb-kiosk-roof", { color: "#8498aa", roughness: 0.60, metalness: 0.14 }),
    beaconRed: material(ctx, "tb-beacon-red", { color: "#c86258", roughness: 0.40, emissive: "#481c18" }),
    // 植物（低饱和、通透自然绿与温和梅紫红）
    shrubDark: material(ctx, "tb-hedge-dark", { color: "#587848", roughness: 0.88 }),
    shrubMid: material(ctx, "tb-hedge-mid", { color: "#6d8f56", roughness: 0.88 }),
    shrubPurple: material(ctx, "tb-hedge-purple", { color: "#785c62", roughness: 0.88 }),
    shrubBright: material(ctx, "tb-leaf-bright", { color: "#8ca864", roughness: 0.85 }),
    flowerRed: material(ctx, "tb-flower-red", { color: "#c26a62", roughness: 0.72 }),
    soil: material(ctx, "soil-tb-bed", { color: "#786858", roughness: 0.96 }),
    garageDark: material(ctx, "tb-garage-dark", { color: "#4e5256", roughness: 0.92 }),
    signBlue: material(ctx, "tb-sign-blue", { color: "#4e7ba8", roughness: 0.52 }),
  };
}

export function build(doc, ctx, parent) {
  const M = makeMaterials(ctx);
  buildMainVolumeAndRoof(ctx, group(ctx, "tb-volume", parent), M);
  buildSouthFacadeAndPortico(ctx, group(ctx, "tb-south", parent), M);
  buildWestFacadeAndLibraryEntry(ctx, group(ctx, "tb-west", parent), M);
  buildEastFacade(ctx, group(ctx, "tb-east", parent), M);
  buildNorthFacadeAndGarage(ctx, group(ctx, "tb-north", parent), M);
  buildPoliceKioskAndProps(ctx, group(ctx, "tb-props", parent), M);
}

/* =========================== 1. 主体体块与屋顶阶梯+大水塔 =========================== */
function buildMainVolumeAndRoof(ctx, parent, M) {
  const W = X1 - X0, D = Z1 - Z0; // 27 × 49

  // 主体 5 层基础盒体（y = 0..21.0m，内收 0.25m 留给各立面真实凹凸框架与玻璃）
  addPart(ctx, parent, "tb-core", G.box(W - 0.1, H_MAIN, D - 0.1, {
    x: XC, y: H_MAIN / 2, z: ZC, uvScale: D / 2.2, uvScaleV: H_MAIN / 2.2,
  }), M.beigeTile);

  // 屋顶阶梯造型（1:1 按实训大楼高层俯拍 & DJI_0443_f1/f2/f3）：
  // 1) 西半较低平屋面（深灰旧防水水泥 y = 21.0m）
  addPart(ctx, parent, "tb-roof-west", G.box(13.2, 0.14, D - 1.2, {
    x: X0 + 6.8, y: H_MAIN + 0.05, z: ZC, uvScale: 4, uvScaleV: 12,
  }), M.roofDark);

  // 2) 东半高出 1 层的 6 层顶棚长条（x ∈ [122.4, 136.3], z ∈ [-145.5, -98.5], y = 21.0..24.2m）
  const eBarW = 13.8, eBarD = 47.0, eBarH = 3.2;
  addPart(ctx, parent, "tb-roof-east-bar", G.box(eBarW, eBarH, eBarD, {
    x: X1 - eBarW / 2 - 0.05, y: H_MAIN + eBarH / 2, z: ZC + 0.4, uvScale: 10, uvScaleV: 1.5,
  }), M.beigeTile);
  addPart(ctx, parent, "tb-roof-east-deck", G.box(eBarW - 0.6, 0.12, eBarD - 0.6, {
    x: X1 - eBarW / 2 - 0.05, y: H_MAIN + eBarH + 0.05, z: ZC + 0.4, uvScale: 4, uvScaleV: 12,
  }), M.roofDark);
  // 东半顶条朝西的高窗（实拍航拍清晰可见）
  for (let i = 0; i < 6; i++) {
    const wz = Z0 + 6.5 + i * 6.8;
    addPart(ctx, parent, `tb-pent-win-${i}`, G.box(0.08, 1.35, 3.2, {
      x: X1 - eBarW - 0.06, y: H_MAIN + 1.85, z: wz,
    }), M.darkGlass);
  }

  // 3) 南侧和北侧两端高出女儿墙的角楼实体（高至 H_TOWER = 24.5m）
  // 南角楼跨全宽 27m（z ∈ [-105.8, -97.9]）
  addPart(ctx, parent, "tb-south-attic", G.box(W, H_TOWER - H_MAIN, 8.0, {
    x: XC, y: H_MAIN + (H_TOWER - H_MAIN) / 2, z: Z1 - 4.0, uvScale: 8, uvScaleV: 1.6,
  }), M.beigeTile);
  addPart(ctx, parent, "tb-south-attic-roof", G.box(W - 0.8, 0.10, 7.2, {
    x: XC, y: H_TOWER + 0.04, z: Z1 - 4.0, uvScale: 6, uvScaleV: 2,
  }), M.roofDark);
  // 北角楼（z ∈ [-146.9, -139.0]）
  addPart(ctx, parent, "tb-north-attic", G.box(W, H_TOWER - H_MAIN, 7.9, {
    x: XC, y: H_MAIN + (H_TOWER - H_MAIN) / 2, z: Z0 + 3.95, uvScale: 8, uvScaleV: 1.6,
  }), M.beigeTile);
  addPart(ctx, parent, "tb-north-attic-roof", G.box(W - 0.8, 0.10, 7.1, {
    x: XC, y: H_TOWER + 0.04, z: Z0 + 3.95, uvScale: 6, uvScaleV: 2,
  }), M.roofDark);

  // 4) 西立面中部女儿墙上方的浅米色退台墙（y=21.0..23.2m）
  addPart(ctx, parent, "tb-west-parapet-setback", G.box(0.5, 2.2, 33.2, {
    x: X0 + 1.4, y: H_MAIN + 1.1, z: ZC, uvScale: 12, uvScaleV: 1.0,
  }), M.beigeTile);

  // 5) 西北角标志性卧式不锈钢大水塔（实拍俯拍最醒目地标之一，避免端盖重叠共面）
  const wtX = X0 + 5.2, wtZ = Z0 + 4.8;
  addPart(ctx, parent, "tb-watertank-ped", G.box(4.8, 1.3, 5.2, {
    x: wtX, y: H_TOWER + 0.65, z: wtZ,
  }), M.roofDark);
  addPart(ctx, parent, "tb-watertank-cyl", G.cylinder(1.38, 1.38, 4.2, {
    base: false, openEnded: true, radialSegments: 24, rotX: Math.PI / 2, x: wtX, y: H_TOWER + 2.55, z: wtZ,
  }), M.steel);
  addPart(ctx, parent, "tb-watertank-cap-n", G.sphere(1.37, { x: wtX, y: H_TOWER + 2.55, z: wtZ - 2.12, widthSegments: 16, heightSegments: 10 }), M.steel);
  addPart(ctx, parent, "tb-watertank-cap-s", G.sphere(1.37, { x: wtX, y: H_TOWER + 2.55, z: wtZ + 2.12, widthSegments: 16, heightSegments: 10 }), M.steel);
  // 支架
  for (const [si, dz] of [-1.2, 1.2].entries()) {
    addPart(ctx, parent, `tb-watertank-leg-${si}`, G.box(1.9, 1.1, 0.25, { x: wtX, y: H_TOWER + 1.5, z: wtZ + dz }), M.darkFrame);
  }
}

/* =========================== 2. 南立面 + 门廊 + 金字 + 坡道与花坛 =========================== */
function buildSouthFacadeAndPortico(ctx, parent, M) {
  const y0 = 0.06;
  const zS = Z1; // -97.9

  // 1) 南立面左右两侧各 7.5m 翼部：外缘竖蓝玻璃带 + 实体粉米色墙垛（顶层灰装饰方块）+ 内侧竖蓝玻璃带
  for (const [side, sx] of [["w", -1], ["e", 1]]) {
    const outerGlassX = XC + sx * 12.65; // 1.45m 宽竖蓝窗带
    const innerGlassX = XC + sx * 6.95; // 1.45m 宽竖蓝窗带
    const pierX = XC + sx * 9.80;

    // 外/内两条通高蓝玻璃幕墙带（y = 0.6..22.8m）
    for (const [gtag, gx] of [["out", outerGlassX], ["in", innerGlassX]]) {
      addPart(ctx, parent, `s-glass-${side}-${gtag}`, G.box(1.45, 22.0, 0.14, {
        x: gx, y: 11.6, z: zS + 0.02, uvScale: 0.6, uvScaleV: 5.5,
      }), M.curtainBlue);
      // 白色开启窗扇框（每层一格，实拍清晰可见）
      for (let f = 0; f < 5; f++) {
        const fy = 1.6 + f * 4.0;
        addPart(ctx, parent, `s-winf-${side}-${gtag}-${f}`, G.box(1.42, 0.08, 0.18, { x: gx, y: fy + 1.2, z: zS + 0.05 }), M.aluFrame);
        addPart(ctx, parent, `s-winb-${side}-${gtag}-${f}`, G.box(1.42, 0.08, 0.18, { x: gx, y: fy - 0.1, z: zS + 0.05 }), M.aluFrame);
      }
    }
    // 顶部灰方形凸出装饰板（实训大楼[17] 正对视角最标志性特征！）
    addPart(ctx, parent, `s-top-grey-panel-${side}`, G.box(3.4, 3.2, 0.24, {
      x: pierX, y: 21.4, z: zS + 0.14, uvScale: 1.8, uvScaleV: 1.6,
    }), M.greyTile);
    // 顶部蓝玻璃过梁连结左右窗带
    addPart(ctx, parent, `s-top-bridge-glass-${side}`, G.box(5.6, 1.4, 0.10, {
      x: pierX, y: 22.1, z: zS + 0.02, uvScale: 1.5, uvScaleV: 0.4,
    }), M.curtainBlue);
  }

  // 2) 南立面中央 12.0m 宏伟三段蓝玻璃幕墙（中宽 6.2m + 左右各 2.1m + 灰框架 + 6层四格高窗）
  addPart(ctx, parent, "s-center-grey-frame", G.box(12.2, 18.8, 0.22, {
    x: XC, y: 12.4, z: zS + 0.04, uvScale: 5.0, uvScaleV: 7.5,
  }), M.greyTile);
  // 中央主幕墙
  addPart(ctx, parent, "s-curtain-mid", G.box(6.2, 15.8, 0.12, {
    x: XC, y: 11.4, z: zS + 0.14, uvScale: 2.0, uvScaleV: 4.5,
  }), M.curtainBlue);
  // 左右窄幕墙
  for (const [t, dx] of [["l", -4.55], ["r", 4.55]]) {
    addPart(ctx, parent, `s-curtain-${t}`, G.box(2.05, 15.8, 0.12, {
      x: XC + dx, y: 11.4, z: zS + 0.14, uvScale: 0.75, uvScaleV: 4.5,
    }), M.curtainBlue);
  }
  // 6 层四格带框横向蓝高窗（y = 21.3..23.0m）
  for (let i = 0; i < 4; i++) {
    const cx = XC - 4.35 + i * 2.90;
    addPart(ctx, parent, `s-clere-g-${i}`, G.box(2.35, 1.55, 0.12, { x: cx, y: 22.0, z: zS + 0.14 }), M.curtainBlue);
    addPart(ctx, parent, `s-clere-f-${i}`, G.box(1.55, 0.92, 0.18, { x: cx, y: 22.0, z: zS + 0.18 }), M.darkFrame);
    addPart(ctx, parent, `s-clere-in-${i}`, G.box(1.30, 0.68, 0.20, { x: cx, y: 22.0, z: zS + 0.19 }), M.winBlue);
  }

  // 3) 南侧入口大门廊（12.0m 宽 × 6.0m 进深 × 4.6m 高，z ∈ [-97.9, -91.9]）
  const pW = 12.0, pD = 6.0, pH = 4.65;
  const zPFront = zS + pD; // -91.9
  const platY = 1.12; // 门廊平台标高（8 级台阶）
  // 门廊平台底座
  addPart(ctx, parent, "portico-platform", G.box(pW, platY, pD, {
    x: XC, y: platY / 2, z: zS + pD / 2, uvScale: 5, uvScaleV: 0.6,
  }), M.stepTile);
  // 门廊粗壮方柱（左右各一，1.15m×1.15m）
  for (const [t, dx] of [["l", -pW / 2 + 0.58], ["r", pW / 2 - 0.58]]) {
    addPart(ctx, parent, `portico-col-${t}`, G.box(1.15, pH - platY, 1.15, {
      x: XC + dx, y: platY + (pH - platY) / 2, z: zPFront - 0.58, uvScale: 0.6, uvScaleV: 1.8,
    }), M.beigeTile);
  }
  // 门廊厚檐梁与顶板（高 1.25m）
  addPart(ctx, parent, "portico-canopy", G.box(pW + 0.16, 1.28, pD + 0.12, {
    x: XC, y: pH - 0.64, z: zS + pD / 2 + 0.04, uvScale: 5.5, uvScaleV: 0.65,
  }), M.beigeTile);
  addPart(ctx, parent, "portico-roof-slab", G.box(pW - 0.4, 0.12, pD - 0.4, {
    x: XC, y: pH + 0.02, z: zS + pD / 2,
  }), M.roofDark);

  // 门廊内退玻璃门厅（深玻璃门 + 东侧公告牌 + 自行车停放）
  addPart(ctx, parent, "portico-lobby-glass", G.box(8.8, 3.2, 0.12, { x: XC, y: platY + 1.6, z: zS + 1.2 }), M.darkGlass);
  addPart(ctx, parent, "portico-lobby-door", G.box(2.8, 2.5, 0.16, { x: XC, y: platY + 1.25, z: zS + 1.24 }), M.darkFrame);
  // 门廊右侧安全宣传栏与不锈钢栏杆
  addPart(ctx, parent, "portico-east-rail", G.box(0.06, 1.0, 4.2, { x: XC + pW / 2 - 0.25, y: platY + 0.52, z: zS + 3.2 }), M.steel);
  addPart(ctx, parent, "portico-notice", G.box(0.08, 1.35, 2.1, { x: XC + pW / 2 - 0.45, y: platY + 1.15, z: zS + 2.6 }), M.concrete);

  // 门廊顶上巨幅立体金色书法「实 训 大 楼」（含后方黑色支撑钢架）
  addTextPlane(ctx, parent, "portico-gold-sign", {
    x: XC, y: pH + 1.15, z: zPFront - 0.28, w: 9.8, h: 2.35, facing: "z+", mat: M.signMain, offset: 0.02,
  });
  for (let i = 0; i < 4; i++) {
    const sx = XC - 3.6 + i * 2.4;
    addPart(ctx, parent, `sign-strut-${i}`, G.box(0.06, 1.65, 0.06, {
      x: sx, y: pH + 0.78, z: zPFront - 0.55, rotX: 0.28,
    }), M.darkFrame);
  }

  // 4) 南侧 8 级宽大米黄瓷砖台阶（z ∈ [-91.9, -88.8]）+ 两侧阶梯斜墙与红色盆花
  const nSteps = 8;
  const stepD = 3.1 / nSteps;
  const stepH = (platY - y0) / nSteps;
  for (let i = 0; i < nSteps; i++) {
    const curD = (nSteps - i) * stepD;
    addPart(ctx, parent, `s-step-${i}`, G.box(pW - 0.7, stepH, stepD + 0.04, {
      x: XC, y: y0 + (i + 0.5) * stepH, z: zPFront + curD - stepD / 2, uvScale: 4.5, uvScaleV: 0.12,
    }), M.stepTile);
  }
  // 两侧阶梯斜护墙 + 鲜艳红色盆花带（实训大楼[21] / DJI_0458_f2 极醒目）
  for (const [side, sx] of [["w", -1], ["e", 1]]) {
    const wx = XC + sx * (pW / 2 - 0.22);
    for (let k = 0; k < 5; k++) {
      const kh = platY * (1 - k * 0.17);
      const kz = zPFront + 0.32 + k * 0.58;
      addPart(ctx, parent, `cheek-${side}-${k}`, G.box(0.42, kh, 0.62, { x: wx, y: y0 + kh / 2, z: kz }), M.beigeTile);
      // 红色盆花簇紧贴斜墙内侧（自然多瓣叶花丛）
      addPart(ctx, parent, `step-flw-${side}-${k}`, organicBushGeo(0.24, {
        x: wx - sx * 0.36, y: y0 + kh - 0.14, z: kz, scaleY: 0.72, amp: 0.22, seed: k * 13 + (sx > 0 ? 7 : 3),
      }), M.flowerRed);
      addPart(ctx, parent, `step-flw-l-${side}-${k}`, organicBushGeo(0.22, {
        x: wx - sx * 0.44, y: y0 + kh - 0.22, z: kz + 0.16, scaleY: 0.65, amp: 0.22, seed: k * 17 + 5,
      }), M.shrubDark);
    }
  }

  // 5) 门廊西侧：无障碍不锈钢坡道 + 青灰石栏花坛（红花檵木+亮绿灌木，实训大楼[15][18]）
  const rX0 = X0 + 0.2, rX1 = XC - pW / 2; // 109.5..116.8
  const rW = rX1 - rX0, rCX = (rX0 + rX1) / 2;
  // 坡道实体（向东爬升至 platY）
  for (let i = 0; i < 6; i++) {
    const segW = rW / 6;
    const sh = y0 + ((i + 0.5) / 6) * (platY - y0);
    addPart(ctx, parent, `ramp-seg-${i}`, G.box(segW + 0.04, sh, 1.55, {
      x: rX0 + (i + 0.5) * segW, y: sh / 2, z: zS + 3.0,
    }), M.beigeTile);
  }
  // 坡道双层不锈钢扶手
  addPart(ctx, parent, "ramp-rail-front", G.box(rW, 0.05, 0.05, {
    x: rCX, y: 1.45, z: zS + 3.72, rotZ: 0.14,
  }), M.steel);
  addPart(ctx, parent, "ramp-rail-back", G.box(rW, 0.05, 0.05, {
    x: rCX, y: 1.45, z: zS + 2.28, rotZ: 0.14,
  }), M.steel);
  for (let i = 0; i <= 5; i++) {
    const px = rX0 + (rW * i) / 5;
    const py = y0 + (i / 5) * (platY - y0);
    addPart(ctx, parent, `ramp-post-f-${i}`, G.cylinder(0.025, 0.025, 0.95, { x: px, y: py, z: zS + 3.72 }), M.steel);
    addPart(ctx, parent, `ramp-post-b-${i}`, G.cylinder(0.025, 0.025, 0.95, { x: px, y: py, z: zS + 2.28 }), M.steel);
  }

  // 西侧青灰石栏花坛（z ∈ [-93.5, -90.6]）
  buildStonePlanter(ctx, parent, "planter-sw", rX0 + 0.2, rX1 - 0.6, zS + 4.3, zS + 7.2, M, true);

  // 6) 门廊东侧：青灰石栏花坛 + 室外红色消防栓（实训大楼[19][21]）
  const eX0 = XC + pW / 2 + 0.4, eX1 = X1 - 0.3; // 129.2..136.0
  buildStonePlanter(ctx, parent, "planter-se", eX0, eX1, zS + 4.3, zS + 7.2, M, false);

  // 红色消防栓（紧贴东侧花坛西南角 (129.6, -89.8)，实训大楼[21] 清晰可见）
  const hx = 129.6, hz = -89.8;
  addPart(ctx, parent, "hydrant-pipe", G.cylinder(0.06, 0.06, 0.68, { radialSegments: 10, x: hx, y: y0, z: hz }), M.stoneRail);
  addPart(ctx, parent, "hydrant-head", G.cylinder(0.11, 0.10, 0.32, { radialSegments: 10, x: hx, y: y0 + 0.69, z: hz }), M.hydrantRed);
  addPart(ctx, parent, "hydrant-arm", G.box(0.32, 0.09, 0.09, { x: hx, y: y0 + 0.84, z: hz }), M.hydrantRed);
}

/** 青灰石栏杆花坛（雕花石柱 + 挡板 + 紫红红花檵木 + 亮绿灌木） */
function buildStonePlanter(ctx, parent, name, x0, x1, z0, z1, M, isWest) {
  const y0 = 0.06;
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  addPart(ctx, parent, `${name}-soil`, G.box(w - 0.2, 0.46, d - 0.2, { x: cx, y: y0 + 0.23, z: cz }), M.soil);
  // 石栏板（南/东/西）
  addPart(ctx, parent, `${name}-rail-s`, G.box(w, 0.56, 0.14, { x: cx, y: y0 + 0.28, z: z1 }), M.stoneRail);
  addPart(ctx, parent, `${name}-rail-w`, G.box(0.14, 0.56, d, { x: x0, y: y0 + 0.28, z: cz }), M.stoneRail);
  addPart(ctx, parent, `${name}-rail-e`, G.box(0.14, 0.56, d, { x: x1, y: y0 + 0.28, z: cz }), M.stoneRail);
  for (let i = 0; i <= 3; i++) {
    const px = x0 + (w * i) / 3;
    addPart(ctx, parent, `${name}-post-${i}`, G.box(0.24, 0.76, 0.24, { x: px, y: y0 + 0.38, z: z1 }), M.stoneRail);
  }
  // 修剪成低矮连片拱形的红花檵木（暗紫红自然灌木丛）+ 后方亮绿灌木
  for (let i = 0; i < 5; i++) {
    const sx = x0 + 0.6 + ((w - 1.2) * i) / 4;
    addPart(ctx, parent, `${name}-purp-${i}`, organicBushGeo(0.76, {
      x: sx, y: y0 + 0.56, z: cz + 0.25, scaleX: 1.15, scaleY: 0.62, scaleZ: 1.05, amp: 0.16, seed: i * 19 + (isWest ? 1 : 9),
    }), M.shrubPurple);
    addPart(ctx, parent, `${name}-grn-${i}`, organicBushGeo(0.62, {
      x: sx, y: y0 + 0.84, z: cz - 0.55, scaleX: 1.05, scaleY: 0.78, scaleZ: 0.95, amp: 0.18, seed: i * 23 + 4,
    }), isWest ? M.shrubBright : M.shrubMid);
  }
}

/* =========================== 3. 西立面（「图书馆」入口 + 9 开间灰框架 + 7 圆球灌木） =========================== */
function buildWestFacadeAndLibraryEntry(ctx, parent, M) {
  const y0 = 0.06;
  const xW = X0; // 109.3

  // 1) 半地下室 1m 暗百叶带 + 1m 挑出米黄瓷砖腰线（实训大楼[12] 作者红字标注 1m×1m）
  addPart(ctx, parent, "w-basement-louver", G.box(0.18, 0.95, 33.2, { x: xW - 0.02, y: 0.48, z: ZC }), M.darkFrame);
  addPart(ctx, parent, "w-drip-ledge", G.box(0.92, 0.18, 33.4, {
    x: xW - 0.42, y: 1.08, z: ZC, uvScale: 16, uvScaleV: 0.3,
  }), M.beigeTile);

  // 2) 南角楼西面（z ∈ [-105.9, -97.9], 高 24.5m）：两列竖蓝玻璃窗 + 2 台空调 + 白色雨水管
  // 南侧楼梯间窄蓝窗带（z=-99.6）+ 北侧宽蓝幕墙列（z=-103.6）
  addPart(ctx, parent, "w-stower-glass1", G.box(0.14, 22.6, 1.55, {
    x: xW - 0.04, y: 12.1, z: Z1 - 1.65, uvScale: 0.6, uvScaleV: 5.5,
  }), M.curtainBlue);
  for (let f = 0; f < 5; f++) {
    addPart(ctx, parent, `w-stower-glass2-${f}`, G.box(0.14, 3.1, 2.35, {
      x: xW - 0.04, y: 2.8 + f * 4.1, z: Z1 - 5.2, uvScale: 0.9, uvScaleV: 1.1,
    }), M.curtainBlue);
  }
  // 白色落水管 + 2 台挂壁空调外机（实训大楼[5][7]）
  addPart(ctx, parent, "w-pipe-1", G.cylinder(0.065, 0.065, 22.8, { x: xW - 0.14, y: 0.2, z: Z1 - 3.3 }), M.pipeWhite);
  addPart(ctx, parent, "w-pipe-2", G.cylinder(0.065, 0.065, 20.8, { x: xW - 0.14, y: 0.2, z: Z1 - 7.7 }), M.pipeWhite);
  addPart(ctx, parent, "w-stower-ac1", G.box(0.38, 0.56, 0.85, { x: xW - 0.24, y: 15.2, z: Z1 - 3.6 }), M.acWhite);
  addPart(ctx, parent, "w-stower-ac2", G.box(0.38, 0.56, 0.85, { x: xW - 0.24, y: 11.4, z: Z1 - 4.0 }), M.acWhite);

  // 3) 北角楼西面（z ∈ [-146.9, -139.0]）：北缘窄通高蓝玻璃缝
  addPart(ctx, parent, "w-ntower-slit", G.box(0.14, 22.4, 0.85, {
    x: xW - 0.04, y: 12.0, z: Z0 + 1.5, uvScale: 0.35, uvScaleV: 5.5,
  }), M.curtainBlue);

  // 4) 中部 33.0m 灰色外凸混凝土梁柱网格（z ∈ [-139.0, -106.0]）：
  //    北 3 间 (4m×3 = 12m) + 中央「图书馆」9m 宽 + 南 3 间 (4m×3 = 12m) = 33.0m！
  const gridZ0 = -139.0, gridZ1 = -106.0;
  // 水平灰梁（每层楼板 + 顶檐 0.9m 宽灰带）
  for (let f = 0; f <= 5; f++) {
    const by = H_BASE + f * H_FLOOR;
    const bh = f === 5 ? 1.15 : 0.48;
    addPart(ctx, parent, `w-beam-${f}`, G.box(0.52, bh, 33.4, {
      x: xW - 0.22, y: by, z: ZC, uvScale: 16, uvScaleV: 0.35,
    }), M.greyTile);
  }
  // 竖向灰柱位置：北3间边界 + 中间9m边界 + 南3间边界
  const colZs = [-139.0, -135.0, -131.0, -127.0, -118.0, -114.0, -110.0, -106.0];
  for (const [ci, cz] of colZs.entries()) {
    addPart(ctx, parent, `w-col-${ci}`, G.box(0.56, H_MAIN + 0.5, 0.52, {
      x: xW - 0.24, y: (H_MAIN + 0.5) / 2, z: cz, uvScale: 0.35, uvScaleV: 10,
    }), M.greyTile);
  }

  // 5) 教室窗（南北各 3 间 × 5 层 = 30 扇 3.0m×2.0m 蓝玻璃白框推拉窗 + 空调外机）
  const bayCenters = [-137.0, -133.0, -129.0, -116.0, -112.0, -108.0];
  for (const [bi, bz] of bayCenters.entries()) {
    for (let f = 0; f < 5; f++) {
      const wy = H_BASE + f * H_FLOOR + 2.05;
      addPart(ctx, parent, `w-win-g-${bi}-${f}`, G.box(0.08, 1.95, 2.95, { x: xW - 0.04, y: wy, z: bz }), M.winBlue);
      addPart(ctx, parent, `w-win-f-${bi}-${f}`, G.box(0.12, 0.07, 3.0, { x: xW - 0.06, y: wy + 0.42, z: bz }), M.aluFrame);
      addPart(ctx, parent, `w-win-m-${bi}-${f}`, G.box(0.12, 1.95, 0.07, { x: xW - 0.06, y: wy, z: bz }), M.aluFrame);
      // 散落空调外机（2~4 层部分开间，匹配实训大楼[5][13]）
      if ((f === 1 || f === 2 || f === 3) && (bi + f) % 2 === 0) {
        addPart(ctx, parent, `w-ac-${bi}-${f}`, G.box(0.36, 0.54, 0.80, {
          x: xW - 0.24, y: H_BASE + f * H_FLOOR + 0.55, z: bz + 1.1,
        }), M.acWhite);
      }
    }
  }

  // 6) 中央 9.0m 宽「图书馆」西入口与通高蓝玻璃幕墙（z ∈ [-127.0, -118.0]）
  const libZ = -122.5;
  for (let f = 1; f < 5; f++) {
    const wy = H_BASE + f * H_FLOOR + 2.05;
    addPart(ctx, parent, `w-lib-curt-${f}`, G.box(0.12, 2.95, 8.4, {
      x: xW - 0.05, y: wy, z: libZ, uvScale: 3.0, uvScaleV: 1.0,
    }), M.curtainBlue);
  }
  // 一层深玻璃入口 + 银白门套 + 米黄雨棚 + 8 级台阶 + 立体金字「图书馆」（实训大楼[14]）
  addPart(ctx, parent, "w-lib-lobby", G.box(0.14, 3.6, 8.4, { x: xW - 0.04, y: 1.1 + 1.8, z: libZ }), M.darkGlass);
  addPart(ctx, parent, "w-lib-portal-t", G.box(0.24, 0.36, 4.2, { x: xW - 0.14, y: 3.7, z: libZ }), M.aluFrame);
  addPart(ctx, parent, "w-lib-portal-l", G.box(0.24, 2.7, 0.36, { x: xW - 0.14, y: 2.35, z: libZ - 1.92 }), M.aluFrame);
  addPart(ctx, parent, "w-lib-portal-r", G.box(0.24, 2.7, 0.36, { x: xW - 0.14, y: 2.35, z: libZ + 1.92 }), M.aluFrame);
  // 雨棚
  addPart(ctx, parent, "w-lib-canopy", G.box(2.4, 0.65, 9.2, {
    x: xW - 1.15, y: 4.85, z: libZ, uvScale: 4.5, uvScaleV: 0.4,
  }), M.beigeTile);
  // 雨棚上方「图书馆」金色立体字
  addTextPlane(ctx, parent, "w-lib-gold-sign", {
    x: xW - 2.32, y: 6.18, z: libZ, w: 6.4, h: 1.95, facing: "x-", mat: M.signLib, offset: 0.03,
  });
  // 8 级宽台阶 + 两侧斜墙
  for (let i = 0; i < 8; i++) {
    const sd = 2.6 / 8, sh = 1.04 / 8;
    addPart(ctx, parent, `w-lib-step-${i}`, G.box(sd + 0.04, sh, 8.2, {
      x: xW - (8 - i) * sd + sd / 2, y: y0 + (i + 0.5) * sh, z: libZ,
    }), M.stepTile);
  }
  for (const [side, sz] of [["n", libZ - 4.3], ["s", libZ + 4.3]]) {
    addPart(ctx, parent, `w-lib-cheek-${side}`, G.box(2.5, 0.85, 0.36, {
      x: xW - 1.25, y: y0 + 0.42, z: sz,
    }), M.beigeTile);
  }

  // 7) 西立面脚下 7 棵修剪大灌木球（自然微糙枝叶起伏，非光滑圆球）
  const westShrubs = [
    [-100.5, 0.96], [-104.8, 0.88], [-109.2, 1.04], [-113.4, 0.98], [-116.8, 1.10],
    [-128.8, 1.06], [-133.6, 0.92],
  ];
  for (const [i, [sz, r]] of westShrubs.entries()) {
    addPart(ctx, parent, `w-shrub-${i}`, organicBushGeo(r, {
      x: xW - 1.55, y: y0 + r * 0.64, z: sz, scaleY: 0.82, amp: 0.14, seed: 300 + i * 17,
    }), i % 2 === 0 ? M.shrubDark : M.shrubMid);
  }
}

/* =========================== 4. 东立面（校门[8]可见的 5 层灰框架教室立面） =========================== */
function buildEastFacade(ctx, parent, M) {
  const xE = X1; // 136.3
  for (let f = 0; f <= 5; f++) {
    addPart(ctx, parent, `e-beam-${f}`, G.box(0.42, f === 5 ? 0.9 : 0.44, 38.0, {
      x: xE + 0.16, y: H_BASE + f * H_FLOOR, z: ZC, uvScale: 16, uvScaleV: 0.3,
    }), M.greyTile);
  }
  for (let i = 0; i < 9; i++) {
    const cz = Z0 + 5.5 + i * 4.5;
    addPart(ctx, parent, `e-col-${i}`, G.box(0.46, H_MAIN, 0.45, {
      x: xE + 0.18, y: H_MAIN / 2, z: cz,
    }), M.greyTile);
    if (i < 8) {
      for (let f = 0; f < 5; f++) {
        const wy = H_BASE + f * H_FLOOR + 2.05;
        addPart(ctx, parent, `e-win-${i}-${f}`, G.box(0.08, 1.9, 3.4, {
          x: xE + 0.03, y: wy, z: cz + 2.25,
        }), M.winBlue);
      }
    }
  }
  // 东面南角竖蓝玻璃带（校门[8]清晰可见）
  addPart(ctx, parent, "e-south-curt", G.box(0.14, 22.0, 1.4, {
    x: xE + 0.04, y: 11.6, z: Z1 - 1.8, uvScale: 0.5, uvScaleV: 5.5,
  }), M.curtainBlue);
}

/* =========================== 5. 北立面 + 西北角地下车库坡道 =========================== */
function buildNorthFacadeAndGarage(ctx, parent, M) {
  const zN = Z0; // -146.9
  // 中央通高深蓝楼梯间玻璃幕墙（实训大楼[8][16]）
  addPart(ctx, parent, "n-stair-curt", G.box(4.2, 23.8, 0.16, {
    x: XC, y: 12.1, z: zN - 0.04, uvScale: 1.5, uvScaleV: 7.0,
  }), M.curtainBlue);
  // 东西翼凹槽窄横蓝百叶窗
  for (const [side, sx] of [["w", X0 + 2.4], ["e", X1 - 2.4]]) {
    for (let f = 0; f < 6; f++) {
      addPart(ctx, parent, `n-louver-${side}-${f}`, G.box(3.4, 0.78, 0.10, {
        x: sx, y: 3.0 + f * 3.7, z: zN - 0.03,
      }), M.winBlue);
    }
  }
  // 西北侧地下车库入口坡道（校门[10] 精确尺寸：4m 门口 + 地下车库门洞与蓝色提示牌）
  addPart(ctx, parent, "n-side-canopy", G.box(4.0, 0.55, 1.8, { x: X0 + 2.2, y: 3.1, z: zN - 0.9 }), M.beigeTile);
  addPart(ctx, parent, "n-side-door", G.box(2.8, 2.5, 0.12, { x: X0 + 2.2, y: 1.3, z: zN - 0.05 }), M.garageDark);
  // 地下车库混凝土挡墙与黑洞口（紧贴大楼北面）
  addPart(ctx, parent, "n-garage-lintel", G.box(7.2, 1.15, 0.6, { x: X0 - 3.6, y: 2.35, z: zN - 1.5 }), M.concrete);
  addPart(ctx, parent, "n-garage-void", G.box(6.4, 2.1, 1.2, { x: X0 - 3.6, y: 1.05, z: zN - 1.2 }), M.garageDark);
  addPart(ctx, parent, "n-garage-wall-w", G.box(0.35, 1.6, 5.2, { x: X0 - 7.1, y: 0.8, z: zN - 3.8 }), M.concrete);
  addPart(ctx, parent, "n-garage-sign", G.box(2.2, 0.65, 0.08, { x: X0 - 2.5, y: 2.35, z: zN - 1.85 }), M.signBlue);
}

/* ==================== 6. 实训大楼东南角蓝白警务岗亭（实训大楼[19][21]） ==================== */
function buildPoliceKioskAndProps(ctx, parent, M) {
  const y0 = 0.06;
  const kx = 136.8, kz = -90.4, kw = 2.6, kd = 2.4;
  addPart(ctx, parent, "kiosk-lower-blue", G.box(kw, 0.95, kd, { x: kx, y: y0 + 0.48, z: kz }), M.kioskBlue);
  addPart(ctx, parent, "kiosk-lower-trim", G.box(kw + 0.04, 0.95, 0.65, { x: kx, y: y0 + 0.48, z: kz + kd / 2 - 0.32 }), M.kioskWhite);
  addPart(ctx, parent, "kiosk-glass", G.box(kw - 0.14, 1.08, kd - 0.14, { x: kx, y: y0 + 1.48, z: kz }), M.darkGlass);
  for (const [i, [dx, dz]] of [[-1, -1], [-1, 1], [1, -1], [1, 1]].entries()) {
    addPart(ctx, parent, `kiosk-col-${i}`, G.box(0.14, 1.15, 0.14, {
      x: kx + dx * (kw / 2 - 0.07), y: y0 + 1.48, z: kz + dz * (kd / 2 - 0.07),
    }), M.kioskWhite);
  }
  // 蓝色警务室门楣（「合浦县公安局 廉州派出所 校园治安执勤点」）+ 顶灯
  addPart(ctx, parent, "kiosk-fascia", G.box(kw + 0.45, 0.42, kd + 0.45, { x: kx, y: y0 + 2.22, z: kz }), M.kioskBlue);
  addPart(ctx, parent, "kiosk-roof", G.box(kw + 0.56, 0.16, kd + 0.56, { x: kx, y: y0 + 2.50, z: kz }), M.kioskRoof);
  addPart(ctx, parent, "kiosk-beacon", G.cylinder(0.08, 0.09, 0.18, { x: kx - 0.95, y: y0 + 2.58, z: kz + kd / 2 + 0.1 }), M.beaconRed);
}
