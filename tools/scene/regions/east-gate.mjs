// tools/scene/regions/east-gate.mjs
// 东校门 1:1 重建（严格依据 DJI_0278 / DJI_0458 / DJI_0459 / DJI_0460 与校门 11 张实拍）
// 坐标约定：世界坐标（anchor=[0,0,0]），中轴 z=-77.5，东立面最外沿 x=154.5，西立面 x=145.0，总宽 19.0m（z∈[-87.0,-68.0]）。

import path from "node:path";
import { fileURLToPath } from "node:url";
import { G, material, addPart, addPartMulti, group, THREE } from "../lib/glb.mjs";
import { addTextPlane } from "../lib/details.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const COR = (n) => path.resolve(HERE, "../assets/corridor", n);

export const REGION = {
  id: "east-gate",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  removeNodes: [],
};

const ZC = -77.5; // 门洞东西中轴
const X_WEST = 145.0; // 西立面（朝校内）
const X_S1 = 154.5; // 东立面第一级退台（最外侧）
const X_S2 = 153.75; // 东立面第二级退台（带圆窗与外牌）
const X_S3 = 153.05; // 东立面第三级退台（临拱洞，带圆窗与内牌）
const H_TOWER = 12.8; // 南北塔楼等高
const PLINTH_H = 0.60; // 黑花岗岩勒脚

function makeMaterials(ctx) {
  // 全部按晴天肉眼真实观感取色：低饱和、自然通透、拒绝纯黑窟窿与刺眼大红大蓝
  return {
    marble: material(ctx, "eg-marble", {
      map: COR("gate_marble.png"), color: "#f6f7f5", roughness: 0.48, emissive: "#3a3b38", wrap: "REPEAT",
    }),
    marbleTrim: material(ctx, "eg-marble-trim", {
      map: COR("gate_marble.png"), color: "#f0f1ee", roughness: 0.50, emissive: "#545550", wrap: "REPEAT",
    }),
    soffitLight: material(ctx, "eg-soffit-light", {
      color: "#eaeae6", roughness: 0.72, emissive: "#828480",
    }),
    soffitEdge: material(ctx, "eg-soffit-edge", {
      color: "#9a948c", roughness: 0.65, emissive: "#44403a",
    }),
    whiteTile: material(ctx, "eg-white-tile", {
      map: COR("gate_white_tile.png"), color: "#f6f7f5", roughness: 0.54, emissive: "#2c2d2b", wrap: "REPEAT",
    }),
    // 花岗岩勒脚：日光下肉眼是中深青石板灰，不是纯黑
    plinth: material(ctx, "eg-granite-black", { color: "#686c70", roughness: 0.56, metalness: 0.04 }),
    roofDark: material(ctx, "eg-roof-dark", { map: COR("roof_concrete_dark.png"), color: "#d0d0cc", roughness: 0.90, wrap: "REPEAT" }),
    // 门楼圆窗/方窗玻璃：日光下反天光的柔和灰蓝绿玻璃，告别黑窟窿
    glassDark: material(ctx, "eg-glass-green", { color: "#587670", roughness: 0.22, metalness: 0.14, emissive: "#243432" }),
    winFrame: material(ctx, "eg-win-frame", { color: "#dadcd8", roughness: 0.48 }),
    darkMetal: material(ctx, "eg-dark-metal", { color: "#6e7378", roughness: 0.52, metalness: 0.28 }),
    steel: material(ctx, "eg-steel", { color: "#c2c7cb", roughness: 0.30, metalness: 0.60 }),
    shutterBrown: material(ctx, "eg-shutter-brown", { color: "#8c6e64", roughness: 0.62 }),
    boothBlue: material(ctx, "eg-booth-blue", { color: "#567fa8", roughness: 0.52 }),
    boothWall: material(ctx, "eg-booth-wall", { color: "#eef0f2", roughness: 0.52 }),
    boothRoof: material(ctx, "eg-booth-roof", { color: "#727b84", roughness: 0.62, metalness: 0.15 }),
    // 柔和日照暖珊瑚红灯笼，不再像大红暗血球
    redLantern: material(ctx, "eg-lantern-red", { color: "#c8665a", roughness: 0.48, emissive: "#4a1e18", emissiveStrength: 0.25 }),
    gold: material(ctx, "eg-gold", { color: "#c8ac68", roughness: 0.38, metalness: 0.45 }),
    barrierRed: material(ctx, "eg-barrier-red", { color: "#c46258", roughness: 0.54 }),
    barrierWhite: material(ctx, "eg-barrier-white", { color: "#f2f3f0", roughness: 0.52 }),
    redNotice: material(ctx, "eg-red-notice", { color: "#be6860", roughness: 0.60 }),
    blueBadge: material(ctx, "eg-blue-badge", { color: "#5a88b8", roughness: 0.50 }),
    yellow: material(ctx, "eg-yellow", { color: "#cbb878", roughness: 0.62 }),
    cable: material(ctx, "eg-cable", { color: "#4e5256", roughness: 0.85 }),
    archFascia: material(ctx, "eg-arch-fascia", { map: COR("gate_arch_fascia.png"), color: "#ffffff", alphaMode: "BLEND", roughness: 0.44, emissive: "#483a1e", emissiveStrength: 0.35, wrap: "CLAMP_TO_EDGE" }),
    plaqueS1: material(ctx, "eg-plaque-s1", { map: COR("gate_plaque_s1.png"), roughness: 0.50, metalness: 0.15, wrap: "CLAMP_TO_EDGE" }),
    plaqueS2: material(ctx, "eg-plaque-s2", { map: COR("gate_plaque_s2.png"), roughness: 0.44, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    plaqueN1: material(ctx, "eg-plaque-n1", { map: COR("gate_plaque_n1.png"), roughness: 0.44, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    plaqueN2: material(ctx, "eg-plaque-n2", { map: COR("gate_plaque_n2.png"), roughness: 0.50, metalness: 0.15, wrap: "CLAMP_TO_EDGE" }),
    innerP1: material(ctx, "eg-inner-p1", { map: COR("inner_plaque_1.png"), roughness: 0.46, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    innerP2: material(ctx, "eg-inner-p2", { map: COR("inner_plaque_2.png"), roughness: 0.46, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    innerP3: material(ctx, "eg-inner-p3", { map: COR("inner_plaque_3.png"), roughness: 0.46, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    innerP4: material(ctx, "eg-inner-p4", { map: COR("inner_plaque_4.png"), roughness: 0.46, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    innerP5: material(ctx, "eg-inner-p5", { map: COR("inner_plaque_5.png"), roughness: 0.46, metalness: 0.25, wrap: "CLAMP_TO_EDGE" }),
    signAF1: material(ctx, "eg-sign-af1", { map: COR("sign_aframe_1.png"), roughness: 0.54, wrap: "CLAMP_TO_EDGE" }),
    signAF2: material(ctx, "eg-sign-af2", { map: COR("sign_aframe_2.png"), roughness: 0.54, wrap: "CLAMP_TO_EDGE" }),
    signPed: material(ctx, "eg-sign-ped", { map: COR("sign_ped_entry.png"), roughness: 0.54, wrap: "CLAMP_TO_EDGE" }),
    // 两侧街面邻楼材质（清亮温暖，低饱和）
    nbrPinkTile: material(ctx, "eg-nbr-pink", { map: COR("gate_white_tile.png"), color: "#f2e8e8", roughness: 0.58, wrap: "REPEAT" }),
    nbrBrick: material(ctx, "eg-nbr-brick", { map: COR("training_tile_beige.png"), color: "#d0ab96", roughness: 0.72, wrap: "REPEAT" }),
    nbrPlaster: material(ctx, "eg-nbr-plaster", { map: COR("old_grey_plaster.png"), color: "#e4e2dc", roughness: 0.82, wrap: "REPEAT" }),
    nbrAwning: material(ctx, "eg-nbr-awning", { color: "#e8e6de", roughness: 0.60 }),
    nbrBlueRoof: material(ctx, "eg-nbr-blue-roof", { color: "#90b0c8", roughness: 0.58 }),
    nbrRedFrame: material(ctx, "eg-nbr-red-frame", { color: "#9a6664", roughness: 0.58 }),
    boardRedFrame: material(ctx, "eg-board-red-frame", { color: "#9c625c", roughness: 0.60 }),
    boardBlack: material(ctx, "eg-board-black", { color: "#565a5e", roughness: 0.85 }),
    groundForecourt: material(ctx, "ground-corridor-forecourt", {
      map: COR("concrete_slab.jpg"), normalMap: COR("concrete_slab_normal.jpg"), normalScale: 0.72,
      roughnessMap: COR("concrete_slab_roughness.jpg"), color: "#e6e4de", roughness: 1.0, wrap: "REPEAT",
    }),
  };
}

/** 凹入式圆窗洞（带深绿玻璃、深色内筒、大理石边框，避免共面闪烁） */
function addRecessedPorthole(ctx, parent, name, { x, y, z, r = 0.52, M }) {
  // 外环微凸 4cm
  addPart(ctx, parent, `${name}-ring`, G.torus(r + 0.03, 0.055, {
    rotY: Math.PI / 2, x: x + 0.025, y, z, radialSegments: 8, tubularSegments: 28,
  }), M.marbleTrim);
  // 深色凹筒（嵌在墙外表面向内 0.02..+0.02 之间，这里外侧加薄凹口模拟阴影）
  addPart(ctx, parent, `${name}-sleeve`, G.cylinder(r, r, 0.06, {
    base: false, openEnded: true, radialSegments: 28, rotZ: Math.PI / 2, x: x + 0.015, y, z,
  }), M.darkMetal);
  // 深绿玻璃圆片（在墙面前 +0.022，完全脱离墙面无 z-fight）
  addPart(ctx, parent, `${name}-glass`, G.cylinder(r - 0.03, r - 0.03, 0.02, {
    base: false, radialSegments: 28, rotZ: Math.PI / 2, x: x + 0.022, y, z,
  }), M.glassDark);
}

/** 矩形窗（沿 X 或 Z 墙面） */
function addRectWin(ctx, parent, name, { x, y, z, w, h, facing, M, frameMat }) {
  const fm = frameMat || M.winFrame;
  const alongX = facing === "x+" || facing === "x-";
  const sign = facing === "x+" || facing === "z+" ? 1 : -1;
  const gOff = sign * 0.025;
  const fOff = sign * 0.05;
  if (alongX) {
    addPart(ctx, parent, `${name}-g`, G.box(0.03, h, w, { x: x + gOff, y, z }), M.glassDark);
    addPart(ctx, parent, `${name}-t`, G.box(0.08, 0.08, w + 0.14, { x: x + fOff, y: y + h / 2 + 0.03, z }), fm);
    addPart(ctx, parent, `${name}-b`, G.box(0.08, 0.08, w + 0.14, { x: x + fOff, y: y - h / 2 - 0.03, z }), fm);
    addPart(ctx, parent, `${name}-l`, G.box(0.08, h, 0.08, { x: x + fOff, y, z: z - w / 2 - 0.03 }), fm);
    addPart(ctx, parent, `${name}-r`, G.box(0.08, h, 0.08, { x: x + fOff, y, z: z + w / 2 + 0.03 }), fm);
    addPart(ctx, parent, `${name}-m`, G.box(0.05, h, 0.045, { x: x + fOff, y, z }), fm);
  } else {
    addPart(ctx, parent, `${name}-g`, G.box(w, h, 0.03, { x, y, z: z + gOff }), M.glassDark);
    addPart(ctx, parent, `${name}-t`, G.box(w + 0.14, 0.08, 0.08, { x, y: y + h / 2 + 0.03, z: z + fOff }), fm);
    addPart(ctx, parent, `${name}-b`, G.box(w + 0.14, 0.08, 0.08, { x, y: y - h / 2 - 0.03, z: z + fOff }), fm);
    addPart(ctx, parent, `${name}-l`, G.box(0.08, h, 0.08, { x: x - w / 2 - 0.03, y, z: z + fOff }), fm);
    addPart(ctx, parent, `${name}-r`, G.box(0.08, h, 0.08, { x: x + w / 2 + 0.03, y, z: z + fOff }), fm);
    addPart(ctx, parent, `${name}-m`, G.box(0.045, h, 0.05, { x, y, z: z + fOff }), fm);
    addPart(ctx, parent, `${name}-tr`, G.box(w, 0.045, 0.05, { x, y: y + h * 0.22, z: z + fOff }), fm);
  }
}

export function build(doc, ctx, parent) {
  const M = makeMaterials(ctx);
  buildSymmetricGate(ctx, group(ctx, "gate-structure", parent), M);
  buildGatePassageAndCheckpoint(ctx, group(ctx, "gate-checkpoint", parent), M);
  buildEastForecourtAndNeighbors(ctx, group(ctx, "gate-east-street", parent), M);
}

/* =========================== 1. 对称三退台东校门主体 =========================== */
function buildSymmetricGate(ctx, parent, M) {
  // 左右完全镜像对称：side = -1（北塔 z∈[-87,-81]）, side = +1（南塔 z∈[-74,-68]）
  for (const [tag, side] of [["n", -1], ["s", 1]]) {
    const g = group(ctx, `tower-${tag}`, parent);
    // 三个阶梯切片（从最外到最内，沿东向逐级后退）：
    //   Step 1: |dz| ∈ [6.9, 9.5] (宽 2.6m), x ∈ [X_WEST, X_S1]
    //   Step 2: |dz| ∈ [5.2, 6.9] (宽 1.7m), x ∈ [X_WEST, X_S2]
    //   Step 3: |dz| ∈ [3.5, 5.2] (宽 1.7m), x ∈ [X_WEST, X_S3]
    const steps = [
      { id: "s1", d0: 6.9, d1: 9.5, xE: X_S1, portholes: false, capBlock: false },
      { id: "s2", d0: 5.2, d1: 6.9, xE: X_S2, portholes: true, capBlock: true },
      { id: "s3", d0: 3.5, d1: 5.2, xE: X_S3, portholes: true, capBlock: true },
    ];
    for (const st of steps) {
      const zA = ZC + side * st.d0;
      const zB = ZC + side * st.d1;
      const zMin = Math.min(zA, zB), zMax = Math.max(zA, zB);
      const wZ = zMax - zMin, cz = (zMin + zMax) / 2;
      const dX = st.xE - X_WEST, cx = (X_WEST + st.xE) / 2;
      // 黑花岗岩勒脚（底 0..0.60m，东外扩 2cm）
      addPart(ctx, g, `plinth-${tag}-${st.id}`, G.box(dX + 0.04, PLINTH_H, wZ + 0.02, {
        x: cx + 0.02, y: PLINTH_H / 2, z: cz,
      }), M.plinth);
      // 大理石塔身（y = 0.60..12.80m，退后西立面 0.08m 留给白瓷砖西立面）
      const bodyDX = dX - 0.08;
      const bodyCX = (X_WEST + 0.08 + st.xE) / 2;
      const bodyH = H_TOWER - PLINTH_H;
      addPart(ctx, g, `body-${tag}-${st.id}`, G.box(bodyDX, bodyH, wZ, {
        x: bodyCX, y: PLINTH_H + bodyH / 2, z: cz, uvScale: bodyDX / 2.6, uvScaleV: bodyH / 2.6,
      }), M.marble);

      // Step 2 & Step 3 顶部悬挑装饰方块（实拍 DJI_0459_f3 / DJI_0278_f3 非常标志性！）
      if (st.capBlock) {
        const blkW = 0.72, blkH = 1.15, blkD = 0.42;
        addPart(ctx, g, `capblk-${tag}-${st.id}`, G.box(blkD, blkH, blkW, {
          x: st.xE + blkD / 2, y: H_TOWER - blkH / 2 - 0.15, z: cz,
          uvScale: 0.4, uvScaleV: 0.5,
        }), M.marbleTrim);
      }

      // Step 2 & Step 3 东立面各有 3 个纵向圆窗洞（共 12 个；y=5.45/8.15/10.85 上不碰挑块、下不压铜牌）
      if (st.portholes) {
        const ys = [5.45, 8.15, 10.85];
        for (const [yi, py] of ys.entries()) {
          addRecessedPorthole(ctx, g, `porthole-${tag}-${st.id}-${yi}`, {
            x: st.xE, y: py, z: cz, r: st.id === "s2" ? 0.44 : 0.38, M,
          });
        }
      }
    }

    // 塔顶凹陷平屋面（实拍 DJI_0458_f1 黑色防水方砖屋顶 + 四周大理石女儿墙）
    const zMinT = Math.min(ZC + side * 3.5, ZC + side * 9.5);
    const zMaxT = Math.max(ZC + side * 3.5, ZC + side * 9.5);
    const czT = (zMinT + zMaxT) / 2;
    addPart(ctx, g, `roof-deck-${tag}`, G.box(7.8, 0.14, 5.2, {
      x: X_WEST + 4.3, y: H_TOWER - 0.45, z: czT, uvScale: 2.2, uvScaleV: 1.5,
    }), M.roofDark);

    // 西立面（朝校内，x = X_WEST）：1:1 实拍白方瓷砖四层立面（校门[4][5][7]）
    addPart(ctx, g, `west-tile-${tag}`, G.box(0.10, H_TOWER - 0.25, 6.0, {
      x: X_WEST + 0.04, y: 0.25 + (H_TOWER - 0.25) / 2, z: czT, uvScale: 6.0 / 1.6, uvScaleV: (H_TOWER - 0.25) / 1.6,
    }), M.whiteTile);
    // 西立面底层深灰踢脚线
    addPart(ctx, g, `west-base-${tag}`, G.box(0.14, 0.28, 6.04, {
      x: X_WEST + 0.04, y: 0.14, z: czT,
    }), M.plinth);

    // 西立面四层矩形窗（北塔两列窗 + 底层监控室棕色卷帘门；南塔一列窗）
    if (tag === "n") {
      for (const [fi, fy] of [4.3, 7.3, 10.3].entries()) {
        for (const [ci, wz] of [ZC - 5.0, ZC - 7.8].entries()) {
          addRectWin(ctx, g, `west-win-n-${fi}-${ci}`, { x: X_WEST - 0.01, y: fy, z: wz, w: 1.35, h: 1.55, facing: "x-", M });
        }
      }
      // 二层挂空调外机（校门[4][5] 清晰可见）
      addPart(ctx, g, "west-n-ac", G.box(0.36, 0.56, 0.82, { x: X_WEST - 0.20, y: 5.5, z: ZC - 6.4 }), M.boothWall);
      // 底层校园监控室棕色卷帘门 + 门楣字牌
      addPart(ctx, g, "west-n-shutter", G.box(0.12, 2.55, 2.35, { x: X_WEST - 0.03, y: 1.30, z: ZC - 6.2 }), M.shutterBrown);
      addPart(ctx, g, "west-n-shutter-sign", G.box(0.08, 0.36, 2.6, { x: X_WEST - 0.06, y: 2.82, z: ZC - 6.2 }), M.darkMetal);
    } else {
      for (const [fi, fy] of [4.3, 7.3, 10.3].entries()) {
        addRectWin(ctx, g, `west-win-s-${fi}`, { x: X_WEST - 0.01, y: fy, z: ZC + 5.6, w: 1.35, h: 1.55, facing: "x-", M });
      }
    }

    // 门洞内侧壁（朝向 7m 通道内）：2层与3层各设一扇深框矩形窗（DJI_0278_f5 / 校门[1]）
    const jambZ = ZC + side * 3.5;
    const jambFacing = side === -1 ? "z+" : "z-";
    for (const [fi, fy] of [4.5, 7.2].entries()) {
      addRectWin(ctx, g, `jamb-win-${tag}-${fi}`, {
        x: 151.0, y: fy, z: jambZ, w: 1.55, h: 1.65, facing: jambFacing, M, frameMat: M.darkMetal,
      });
    }
  }

  // 门洞北内侧壁底层（1:1 复原 校门[9]：墨绿框双扇窗 + 5 块荣誉铜牌 + 蓝色圆标！）
  const jNorth = group(ctx, "jamb-north-ground", parent);
  const zJN = ZC - 3.5; // -81.0，朝南 z+
  addRectWin(ctx, jNorth, "jn-double-win", {
    x: 151.3, y: 1.85, z: zJN, w: 1.75, h: 1.35, facing: "z+", M,
  });
  // 5 块水平铜牌（窗左 3 块 + 窗右 2 块，精确参照校门[9]）
  const innerPlaques = [
    [M.innerP1, 149.45, 2.60, 0.72, 0.42],
    [M.innerP2, 148.55, 2.02, 0.68, 0.40],
    [M.innerP3, 149.45, 2.02, 0.72, 0.40],
    [M.innerP4, 152.75, 2.60, 0.68, 0.42],
    [M.innerP5, 152.75, 2.02, 0.68, 0.42],
  ];
  for (const [i, [mat, px, py, pw, ph]] of innerPlaques.entries()) {
    addPart(ctx, jNorth, `jn-plaque-back-${i}`, G.box(pw + 0.05, ph + 0.05, 0.04, { x: px, y: py, z: zJN + 0.025 }), M.darkMetal);
    addTextPlane(ctx, jNorth, `jn-plaque-${i}`, { x: px, y: py, z: zJN + 0.055, w: pw, h: ph, facing: "z+", mat, offset: 0.008 });
  }
  // 窗左下蓝色圆形二维码标
  addPart(ctx, jNorth, "jn-qr-badge", G.cylinder(0.20, 0.20, 0.02, {
    base: false, radialSegments: 20, rotX: Math.PI / 2, x: 148.55, y: 1.35, z: zJN + 0.03,
  }), M.blueBadge);
  // 北内侧壁门洞（西侧）
  addPart(ctx, jNorth, "jn-door", G.box(1.15, 2.35, 0.08, { x: 147.0, y: 1.18, z: zJN + 0.02 }), M.darkMetal);

  // 门洞南内侧壁底层：门窗
  addPart(ctx, parent, "js-door", G.box(1.15, 2.35, 0.08, { x: 148.0, y: 1.18, z: ZC + 3.5 - 0.02 }), M.darkMetal);
  addRectWin(ctx, parent, "js-win", { x: 151.0, y: 1.85, z: ZC + 3.5, w: 1.5, h: 1.35, facing: "z-", M });

  // ---------- 中央段弧形拱桥（进深 2.6m：x∈[150.4, 153.0]，起拱 7.8m，拱顶 8.9m，桥顶 11.4m） ----------
  const archG = group(ctx, "gate-arch-bridge", parent);
  const halfSpan = 3.52;
  const springY = 7.80;
  const rise = 1.10;
  const bridgeTop = 11.45;
  const bridgeDepth = 2.60;
  const bridgeXEast = X_S3 - 0.05; // 153.00，略退于第三级退台，与 DJI_0278_f3 一致
  const R = (halfSpan * halfSpan + rise * rise) / (2 * rise);
  const cy = springY + rise - R;

  // 拱桥实体（Shape u=localZ∈[-halfSpan,+halfSpan], v=y：下沿弧线，上沿 bridgeTop）
  const seg = 48;
  const archShape = new THREE.Shape();
  for (let i = 0; i <= seg; i++) {
    const u = -halfSpan + (2 * halfSpan * i) / seg;
    const vy = cy + Math.sqrt(Math.max(0, R * R - u * u));
    if (i === 0) archShape.moveTo(u, vy);
    else archShape.lineTo(u, vy);
  }
  archShape.lineTo(halfSpan, bridgeTop);
  archShape.lineTo(-halfSpan, bridgeTop);
  archShape.closePath();

  const archGeo = G.facade(archShape, {
    depth: bridgeDepth, xFace: bridgeXEast, zBase: ZC, curveSegments: 48, uvScale: 0.35,
  });
  addPartMulti(ctx, archG, "arch-bridge-body", archGeo, [M.marble, M.soffitLight]);

  // 拱腹前缘细窄深褐收边（外推 0.08m 避免与拱桥前表面共面闪烁）
  const lipShape = new THREE.Shape();
  const rOut = R + 0.14;
  for (let i = 0; i <= seg; i++) {
    const u = -halfSpan + (2 * halfSpan * i) / seg;
    const vy = cy + Math.sqrt(Math.max(0, R * R - u * u)) - 0.015;
    if (i === 0) lipShape.moveTo(u, vy);
    else lipShape.lineTo(u, vy);
  }
  for (let i = seg; i >= 0; i--) {
    const u = -halfSpan + (2 * halfSpan * i) / seg;
    const vy = cy + Math.sqrt(Math.max(0, rOut * rOut - u * u)) - 0.015;
    lipShape.lineTo(u, vy);
  }
  lipShape.closePath();
  addPartMulti(ctx, archG, "arch-lip", G.facade(lipShape, {
    depth: 0.14, xFace: bridgeXEast + 0.08, zBase: ZC, curveSegments: 48, uvScale: 0.5,
  }), [M.marbleTrim, M.soffitEdge]);

  // 东立面拱上实拍校平题字面板（「合浦师范学校 / 何奉昌」，羽化透明边缘无缝融入拱梁）
  addTextPlane(ctx, archG, "gate-title-panel", {
    x: bridgeXEast, y: 10.22, z: ZC, w: 6.75, h: 1.92, facing: "x+", mat: M.archFascia, offset: 0.032,
  });

  // 拱桥顶部低矮大理石檐口花槽 + 中央银色旗杆/挑灯杆（不做成黑横条）
  addPart(ctx, archG, "arch-roof-trough", G.box(bridgeDepth - 0.45, 0.24, 6.85, {
    x: bridgeXEast - bridgeDepth / 2 - 0.10, y: bridgeTop + 0.12, z: ZC,
  }), M.marbleTrim);
  addPart(ctx, archG, "arch-center-pole", G.cylinder(0.03, 0.045, 4.6, {
    radialSegments: 10, x: bridgeXEast - 0.6, y: bridgeTop, z: ZC,
  }), M.steel);

  // ---------- 东立面四块竖铜牌（1:1 按 DJI_0459_f1/f2 摆在 Step 2 与 Step 3，顶部在 y≈4.3m，清晰低于 y=5.65m 圆窗） ----------
  const plaques = [
    { id: "s1", x: X_S2, z: ZC + 6.05, y: 2.55, w: 0.44, h: 2.85, mat: M.plaqueS1 },
    { id: "s2", x: X_S3, z: ZC + 4.35, y: 2.75, w: 0.50, h: 3.15, mat: M.plaqueS2 },
    { id: "n1", x: X_S3, z: ZC - 4.35, y: 2.75, w: 0.50, h: 3.15, mat: M.plaqueN1 },
    { id: "n2", x: X_S2, z: ZC - 6.05, y: 2.65, w: 0.46, h: 2.95, mat: M.plaqueN2 },
  ];
  for (const p of plaques) {
    addPart(ctx, parent, `plaque-${p.id}-back`, G.box(0.04, p.h + 0.06, p.w + 0.06, {
      x: p.x + 0.025, y: p.y, z: p.z,
    }), M.darkMetal);
    addTextPlane(ctx, parent, `plaque-${p.id}-face`, {
      x: p.x + 0.05, y: p.y, z: p.z, w: p.w, h: p.h, facing: "x+", mat: p.mat, offset: 0.008,
    });
  }
  // 南外墩旁红色小公告牌（DJI_0459_f1 实拍）
  addPart(ctx, parent, "plaque-s-red-notice", G.box(0.03, 0.85, 0.55, {
    x: X_S2 + 0.025, y: 2.15, z: ZC + 5.45,
  }), M.redNotice);
}

/* ====================== 2. 门洞内铁栅门/红灯笼 + 校内门卫关卡 ====================== */
function buildGatePassageAndCheckpoint(ctx, parent, M) {
  const y0 = 0.06;

  // 1) 门洞内上方轻钢桁架 + 4 个喜庆红灯笼（DJI_0278 / DJI_0458 / DJI_0459 / 校门[4][5]）
  const xTruss = 150.0, yTruss = 5.65;
  addPart(ctx, parent, "truss-top", G.box(0.08, 0.07, 7.0, { x: xTruss, y: yTruss + 0.22, z: ZC }), M.steel);
  addPart(ctx, parent, "truss-bot", G.box(0.08, 0.07, 7.0, { x: xTruss, y: yTruss - 0.14, z: ZC }), M.steel);
  for (let i = 0; i < 12; i++) {
    const z = ZC - 3.3 + i * 0.6;
    addPart(ctx, parent, `truss-bar-${i}`, G.box(0.05, 0.36, 0.04, { x: xTruss, y: yTruss + 0.04, z }), M.steel);
  }
  for (const [i, dz] of [-2.25, -0.75, 0.75, 2.25].entries()) {
    const lz = ZC + dz;
    addPart(ctx, parent, `lantern-rod-${i}`, G.cylinder(0.015, 0.015, 0.34, { radialSegments: 6, x: xTruss, y: yTruss - 0.48, z: lz }), M.gold);
    addPart(ctx, parent, `lantern-body-${i}`, G.sphere(0.40, { x: xTruss, y: yTruss - 0.90, z: lz, widthSegments: 14, heightSegments: 10 }), M.redLantern);
    addPart(ctx, parent, `lantern-cap-t-${i}`, G.cylinder(0.18, 0.22, 0.07, { radialSegments: 10, x: xTruss, y: yTruss - 0.54, z: lz }), M.gold);
    addPart(ctx, parent, `lantern-cap-b-${i}`, G.cylinder(0.20, 0.16, 0.07, { radialSegments: 10, x: xTruss, y: yTruss - 1.32, z: lz }), M.gold);
    addPart(ctx, parent, `lantern-tassel-${i}`, G.cylinder(0.025, 0.045, 0.44, { radialSegments: 6, x: xTruss, y: yTruss - 1.78, z: lz }), M.gold);
  }

  // 2) 门洞内双开不锈钢铁栅门（半开，中间留人车通行口，DJI_0459_f1）
  const xGate = 149.8;
  for (const [side, z0, z1] of [["s", ZC + 1.15, ZC + 3.45], ["n", ZC - 3.45, ZC - 1.15]]) {
    const len = z1 - z0, zm = (z0 + z1) / 2;
    addPart(ctx, parent, `swing-top-${side}`, G.box(0.06, 0.06, len, { x: xGate, y: y0 + 1.72, z: zm }), M.steel);
    addPart(ctx, parent, `swing-mid-${side}`, G.box(0.06, 0.05, len, { x: xGate, y: y0 + 0.92, z: zm }), M.steel);
    addPart(ctx, parent, `swing-bot-${side}`, G.box(0.06, 0.06, len, { x: xGate, y: y0 + 0.14, z: zm }), M.steel);
    const nBars = 10;
    for (let k = 0; k <= nBars; k++) {
      const bz = z0 + (len * k) / nBars;
      addPart(ctx, parent, `swing-bar-${side}-${k}`, G.box(0.035, 1.62, 0.035, { x: xGate, y: y0 + 0.93, z: bz }), M.steel);
    }
    // 门扇上的蓝色安全提示牌
    addPart(ctx, parent, `swing-sign-${side}`, G.box(0.03, 0.46, 0.95, { x: xGate + 0.04, y: y0 + 1.28, z: zm }), M.boothBlue);
  }

  // 3) 南侧校内门卫岗亭（紧贴南塔西侧，x∈[140.2, 144.6], z∈[-74.2, -70.6]，DJI_0458_f2 / 校门[4][5]）
  const bx = 142.4, bz = -72.4, bw = 4.2, bd = 3.2, bh = 2.95;
  addPart(ctx, parent, "booth-s-base", G.box(bw, 0.92, bd, { x: bx, y: y0 + 0.46, z: bz }), M.boothWall);
  addPart(ctx, parent, "booth-s-glass", G.box(bw - 0.12, 1.15, bd - 0.12, { x: bx, y: y0 + 1.48, z: bz }), M.glassDark);
  // 四角立柱
  for (const [ci, [dx, dz]] of [[-1, -1], [-1, 1], [1, -1], [1, 1]].entries()) {
    addPart(ctx, parent, `booth-s-col-${ci}`, G.box(0.14, 1.22, 0.14, {
      x: bx + dx * (bw / 2 - 0.07), y: y0 + 1.48, z: bz + dz * (bd / 2 - 0.07),
    }), M.boothWall);
  }
  // 醒目亮蓝色门楣檐口 + 深灰波形坡顶（DJI_0458_f2 俯视非常明显）
  addPart(ctx, parent, "booth-s-fascia", G.box(bw + 0.55, 0.44, bd + 0.55, { x: bx, y: y0 + 2.28, z: bz }), M.boothBlue);
  addPart(ctx, parent, "booth-s-roof", G.box(bw + 0.72, 0.24, bd + 0.72, { x: bx, y: y0 + 2.60, z: bz }), M.boothRoof);

  // 4) 双道闸 + 行人闸机 + 车牌识别立柱 + 内侧橡胶减速带（校门[8][9] / DJI_0458_f2）
  const xBar = 144.3;
  // 北侧入口道闸（杆向南伸）
  addPart(ctx, parent, "barrier-n-box", G.box(0.36, 1.12, 0.34, { x: xBar, y: y0 + 0.56, z: ZC - 3.15 }), M.darkMetal);
  addPart(ctx, parent, "barrier-n-arm", G.box(0.08, 0.10, 2.85, { x: xBar, y: y0 + 0.92, z: ZC - 1.65 }), M.barrierWhite);
  for (let i = 0; i < 4; i++) {
    addPart(ctx, parent, `barrier-n-red-${i}`, G.box(0.09, 0.105, 0.32, { x: xBar, y: y0 + 0.92, z: ZC - 2.65 + i * 0.65 }), M.barrierRed);
  }
  // 南侧出口道闸（杆向北伸）
  addPart(ctx, parent, "barrier-s-box", G.box(0.36, 1.12, 0.34, { x: xBar, y: y0 + 0.56, z: ZC + 2.95 }), M.darkMetal);
  addPart(ctx, parent, "barrier-s-arm", G.box(0.08, 0.10, 2.85, { x: xBar, y: y0 + 0.92, z: ZC + 1.45 }), M.barrierWhite);
  for (let i = 0; i < 4; i++) {
    addPart(ctx, parent, `barrier-s-red-${i}`, G.box(0.09, 0.105, 0.32, { x: xBar, y: y0 + 0.92, z: ZC + 0.45 + i * 0.65 }), M.barrierRed);
  }
  // 车牌识别摄像立柱 + 不锈钢人行三辊闸（南侧）
  addPart(ctx, parent, "lpr-post-s", G.box(0.24, 1.45, 0.24, { x: xBar - 0.65, y: y0 + 0.72, z: ZC + 3.05 }), M.steel);
  addPart(ctx, parent, "turnstile-s", G.box(0.95, 0.98, 0.32, { x: xBar - 0.85, y: y0 + 0.49, z: ZC + 3.55 }), M.steel);
  addPart(ctx, parent, "lpr-post-n", G.box(0.22, 1.38, 0.22, { x: xBar - 0.55, y: y0 + 0.69, z: ZC - 3.35 }), M.darkMetal);

  // 内侧黑黄橡胶减速带（x=141.6）
  addPart(ctx, parent, "bump-in-base", G.box(0.36, 0.045, 6.8, { x: 141.6, y: y0 + 0.022, z: ZC }), M.darkMetal);
  for (let i = 0; i < 7; i++) {
    addPart(ctx, parent, `bump-in-y-${i}`, G.box(0.37, 0.048, 0.42, { x: 141.6, y: y0 + 0.024, z: ZC - 3.0 + i * 1.0 }), M.yellow);
  }

  // 5) 北侧不锈钢栅栏 + 蓝牌「← 行人、电动车入口」+ 后方白瓷砖红框大公告栏（校门[8][9]）
  const xF = 144.6, zF0 = ZC - 7.2, zF1 = ZC - 3.5;
  const fLen = zF1 - zF0, fMid = (zF0 + zF1) / 2;
  addPart(ctx, parent, "ped-fence-top", G.box(0.06, 0.06, fLen, { x: xF, y: y0 + 1.68, z: fMid }), M.steel);
  addPart(ctx, parent, "ped-fence-bot", G.box(0.06, 0.06, fLen, { x: xF, y: y0 + 0.16, z: fMid }), M.steel);
  for (let k = 0; k <= 14; k++) {
    addPart(ctx, parent, `ped-fence-b-${k}`, G.box(0.03, 1.56, 0.03, { x: xF, y: y0 + 0.92, z: zF0 + (fLen * k) / 14 }), M.steel);
  }
  addTextPlane(ctx, parent, "ped-entry-sign", {
    x: xF, y: y0 + 1.18, z: fMid + 0.25, w: 1.05, h: 0.52, facing: "x-", mat: M.signPed, offset: 0.05,
  });
  // 白瓷砖墙 + 红框黑底公告栏（紧邻北塔西侧 z≈-85.5）
  addPart(ctx, parent, "north-board-wall", G.box(0.35, 3.1, 4.4, {
    x: 144.0, y: y0 + 1.55, z: -85.4, uvScale: 2.2, uvScaleV: 1.8,
  }), M.whiteTile);
  addPart(ctx, parent, "north-board-frame", G.box(0.08, 1.65, 3.4, { x: 143.80, y: y0 + 1.75, z: -85.4 }), M.boardRedFrame);
  addPart(ctx, parent, "north-board-inner", G.box(0.04, 1.32, 3.05, { x: 143.75, y: y0 + 1.75, z: -85.4 }), M.boardBlack);
}

/* ==================== 3. 门外混凝土前庭 + 标识牌 + 东西两侧街面邻楼 ==================== */
function buildEastForecourtAndNeighbors(ctx, parent, M) {
  const y0 = 0.06;

  // 门外混凝土前庭（无缝衔接门洞与东圩路 x∈[154.0, 166.2], z∈[-94, -61]）
  addPart(ctx, parent, "east-forecourt", G.box(12.2, 0.08, 33.0, {
    x: 160.1, y: 0.02, z: ZC, uvScale: 2.4, uvScaleV: 6.5,
  }), M.groundForecourt);

  // 门前两条极浅旧黄色停让线（实拍 DJI_0459_f1 非常淡，不再用 4 条亮黄粗线）
  for (let i = 0; i < 2; i++) {
    addPart(ctx, parent, `fore-yline-${i}`, G.box(0.07, 0.006, 11.5, {
      x: 156.8 + i * 2.4, y: y0 + 0.004, z: ZC,
    }), M.yellow);
  }

  // 门外铸钢黑黄减速带（x=161.5，全宽 17m）
  addPart(ctx, parent, "bump-out-base", G.box(0.42, 0.055, 17.2, { x: 161.5, y: y0 + 0.028, z: ZC }), M.darkMetal);
  for (let i = 0; i < 16; i++) {
    addPart(ctx, parent, `bump-out-y-${i}`, G.box(0.43, 0.058, 0.46, {
      x: 161.5, y: y0 + 0.030, z: ZC - 8.1 + i * 1.08,
    }), M.yellow);
  }

  // 门外南侧：2 块蓝色 A 字牌 + 3 块红白竖展板（DJI_0459_f1 实拍）
  const afs = [
    [155.2, ZC + 8.35, M.signAF1],
    [155.2, ZC + 7.45, M.signAF2],
  ];
  for (const [i, [ax, az, mat]] of afs.entries()) {
    addPart(ctx, parent, `aframe-bk-${i}`, G.box(0.06, 1.08, 0.80, { x: ax, y: y0 + 0.56, z: az, rotZ: -0.14 }), M.darkMetal);
    addTextPlane(ctx, parent, `aframe-fc-${i}`, { x: ax + 0.04, y: y0 + 0.56, z: az, w: 0.76, h: 1.02, facing: "x+", mat, offset: 0.01 });
  }
  for (let i = 0; i < 3; i++) {
    addPart(ctx, parent, `s-board-${i}`, G.box(0.75, 1.18, 0.06, {
      x: 155.1 + i * 0.75, y: y0 + 0.62, z: ZC + 6.95, rotX: 0.14,
    }), i === 0 ? M.redNotice : M.boothWall);
  }

  // 门外北侧：3 块斜立蓝色展板（DJI_0459_f1 / 校门[1]）
  for (let i = 0; i < 3; i++) {
    addPart(ctx, parent, `n-board-${i}`, G.box(0.82, 1.24, 0.06, {
      x: 155.0 + i * 0.82, y: y0 + 0.64, z: ZC - 6.95, rotX: -0.14,
    }), M.boothBlue);
  }

  // 门外上方黑色架空电缆（高空 3 条 + 街前低位 1 束，DJI_0459_f2 / 校门[0]）
  for (const [i, [cx, cy, sag, rad]] of [
    [158.6, 13.8, 0.35, 0.022],
    [159.4, 14.4, 0.38, 0.020],
    [160.2, 13.2, 0.30, 0.020],
  ].entries()) {
    addPart(ctx, parent, `street-cable-${i}`, G.tube([
      [cx, cy, ZC - 18], [cx, cy - sag, ZC], [cx, cy, ZC + 18],
    ], rad, { tubularSegments: 20, radialSegments: 5 }), M.cable);
  }

  // ---------- 紧贴校门北侧的街面 4 层粉白瓷砖商住楼（DJI_0458_f1 / DJI_0460_f1 / 校门[0]） ----------
  const nn = group(ctx, "neighbor-north-shop", parent);
  const nnX0 = 146.5, nnX1 = 155.4, nnZ0 = -98.5, nnZ1 = -87.0;
  const nnW = nnX1 - nnX0, nnD = nnZ1 - nnZ0, nnCX = (nnX0 + nnX1) / 2, nnCZ = (nnZ0 + nnZ1) / 2;
  addPart(ctx, nn, "nn-body", G.box(nnW, 13.8, nnD, {
    x: nnCX, y: 6.9, z: nnCZ, uvScale: nnD / 2.0, uvScaleV: 13.8 / 2.0,
  }), M.nbrPinkTile);
  addPart(ctx, nn, "nn-roof-shed", G.box(4.8, 2.2, nnD - 1.2, { x: nnCX + 1.2, y: 14.9, z: nnCZ }), M.nbrBlueRoof);
  // 东立面红框三层窗 + 底层木门
  for (const [fi, fy] of [5.0, 8.3, 11.5].entries()) {
    for (const [ci, wz] of [-89.8, -94.6].entries()) {
      addRectWin(ctx, nn, `nn-win-${fi}-${ci}`, { x: nnX1, y: fy, z: wz, w: 2.3, h: 1.8, facing: "x+", M, frameMat: M.nbrRedFrame });
    }
  }
  addPart(ctx, nn, "nn-shop-door", G.box(0.12, 2.7, 2.5, { x: nnX1 + 0.04, y: 1.35, z: -89.8 }), M.shutterBrown);
  addPart(ctx, nn, "nn-shop-sign", G.box(0.10, 0.85, 3.2, { x: nnX1 + 0.06, y: 3.1, z: -89.8 }), M.boothWall);

  // ---------- 紧贴校门南侧的街面 3 层红陶砖商住楼（DJI_0458_f1 / DJI_0460_f1 / 校门[0]） ----------
  const ns = group(ctx, "neighbor-south-shop", parent);
  const nsX0 = 146.5, nsX1 = 155.0, nsZ0 = -68.0, nsZ1 = -56.5;
  const nsW = nsX1 - nsX0, nsD = nsZ1 - nsZ0, nsCX = (nsX0 + nsX1) / 2, nsCZ = (nsZ0 + nsZ1) / 2;
  addPart(ctx, ns, "ns-body", G.box(nsW, 10.6, nsD, {
    x: nsCX, y: 5.3, z: nsCZ, uvScale: nsD / 2.4, uvScaleV: 10.6 / 2.4,
  }), M.nbrBrick);
  addPart(ctx, ns, "ns-side-plaster", G.box(nsW - 0.1, 10.4, 0.16, {
    x: nsCX, y: 5.2, z: nsZ0 + 0.04, uvScale: 2.5, uvScaleV: 3.0,
  }), M.nbrPlaster);
  addPart(ctx, ns, "ns-roof-awning", G.box(nsW + 0.4, 0.22, nsD + 0.4, {
    x: nsCX, y: 11.8, z: nsCZ, rotZ: -0.06,
  }), M.nbrAwning);
  for (const [fi, fy] of [4.8, 8.0].entries()) {
    for (const [ci, wz] of [-64.8, -60.2].entries()) {
      addRectWin(ctx, ns, `ns-win-${fi}-${ci}`, { x: nsX1, y: fy, z: wz, w: 2.4, h: 1.65, facing: "x+", M, frameMat: M.darkMetal });
    }
  }
  // 底层深绿雨棚
  addPart(ctx, ns, "ns-ground-awning", G.box(2.0, 0.14, nsD - 1.0, {
    x: nsX1 + 0.95, y: 2.85, z: nsCZ, rotZ: -0.18,
  }), M.glassDark);
}
