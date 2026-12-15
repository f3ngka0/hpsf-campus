// tools/scene/regions/surrounding-backdrop.mjs
// 广西合浦县城校外实景包围圈（中景简模街区 + 沿街商铺 + 远景小区高层 + 环校亚热带林带 + 无缝外延地面）
// 全部校外元素采用 campus-edge-* 命名：零阴影贴图开销、极少绘制批次、低面数高写实沉浸感。

import path from "node:path";
import { fileURLToPath } from "node:url";
import { addPart, material, THREE, linearRGB } from "../lib/glb.mjs";
import { makeRng, makeLeafCardCluster } from "../lib/flora.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TEX = (n) => path.resolve(HERE, "../assets/backdrop", n);
const FLORA_TEX = (n) => path.resolve(HERE, "../assets/flora", n);

export const REGION = {
  id: "surrounding-backdrop",
  anchor: [0, 0, 0],
  rotationDeg: 0,
  removeNodes: [],
};

// 精确包络合浦师范四条外围马路（外扩约 16~18m 安全净距，确保绝不侵入校内或压占外围马路）
const CAMPUS_EXCLUSION = [
  [-298, -94],
  [-142, -142],
  [12, -186],
  [78, -218],
  [146, -238],
  [185, -214],
  [192, -76],
  [175, -10],
  [131, 218],
  [-56, 198],
  [-102, 162],
  [-222, 176],
  [-295, 162],
  [-285, 30],
  [-305, -62],
];

function pointInPoly(x, z, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1];
    const xj = poly[j][0], zj = poly[j][1];
    if (((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)) {
      inside = !inside;
    }
  }
  return inside;
}

function distToSegment(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-8) return Math.hypot(px - ax, pz - az);
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

function distToCampusPoly(x, z) {
  let best = Infinity;
  for (let i = 0; i < CAMPUS_EXCLUSION.length; i++) {
    const a = CAMPUS_EXCLUSION[i];
    const b = CAMPUS_EXCLUSION[(i + 1) % CAMPUS_EXCLUSION.length];
    const d = distToSegment(x, z, a[0], a[1], b[0], b[1]);
    if (d < best) best = d;
  }
  return best;
}

function boxClearOfCampus(cx, cz, w, d, rotY, margin = 4.0) {
  if (pointInPoly(cx, cz, CAMPUS_EXCLUSION)) return false;
  if (distToCampusPoly(cx, cz) < margin + Math.min(w, d) * 0.45) return false;
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const hw = w * 0.5 + margin * 0.5, hd = d * 0.5 + margin * 0.5;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const wx = cx + sx * hw * ca - sz * hd * sa;
      const wz = cz + sx * hw * sa + sz * hd * ca;
      if (pointInPoly(wx, wz, CAMPUS_EXCLUSION)) return false;
    }
  }
  return true;
}

/** 轻量级带顶点色几何累加器（支持可选 UV，全部最终合并为单个 BufferGeometry） */
function createBatch(hasUV = false) {
  return { pos: [], norm: [], uv: hasUV ? [] : null, col: [], idx: [], hasUV };
}

function pushQuad(b, p0, p1, p2, p3, n, rgb, uv0, uv1, uv2, uv3) {
  const base = b.pos.length / 3;
  b.pos.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]);
  b.norm.push(n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2], n[0], n[1], n[2]);
  if (b.hasUV) {
    b.uv.push(uv0[0], uv0[1], uv1[0], uv1[1], uv2[0], uv2[1], uv3[0], uv3[1]);
  }
  for (let i = 0; i < 4; i++) b.col.push(rgb[0], rgb[1], rgb[2]);
  b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}

/** 往指定立面批次追加一栋带真实比例 UV（按层高/开间自动平铺）的四面墙体 */
function pushTexturedWalls(b, cx, y0, cz, w, h, d, rotY, rgb, { tileW = 13.6, tileH = 12.8, singleFloorV = false } = {}) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const pt = (lx, ly, lz) => [cx + lx * ca + lz * sa, y0 + ly, cz - lx * sa + lz * ca];
  const nm = (nx, ny, nz) => [nx * ca + nz * sa, ny, -nx * sa + nz * ca];
  const hw = w * 0.5, hd = d * 0.5;
  const uW = Math.max(0.5, Math.round((w / tileW) * 4) / 4);
  const uD = Math.max(0.5, Math.round((d / tileW) * 4) / 4);
  const vH = singleFloorV ? 1.0 : Math.max(0.25, h / tileH);

  // +Z front
  pushQuad(b, pt(-hw, 0, hd), pt(hw, 0, hd), pt(hw, h, hd), pt(-hw, h, hd), nm(0, 0, 1), rgb,
    [0, vH], [uW, vH], [uW, 0], [0, 0]);
  // -Z back
  pushQuad(b, pt(hw, 0, -hd), pt(-hw, 0, -hd), pt(-hw, h, -hd), pt(hw, h, -hd), nm(0, 0, -1), rgb,
    [0, vH], [uW, vH], [uW, 0], [0, 0]);
  // +X right
  pushQuad(b, pt(hw, 0, hd), pt(hw, 0, -hd), pt(hw, h, -hd), pt(hw, h, hd), nm(1, 0, 0), rgb,
    [0, vH], [uD, vH], [uD, 0], [0, 0]);
  // -X left
  pushQuad(b, pt(-hw, 0, -hd), pt(-hw, 0, hd), pt(-hw, h, hd), pt(-hw, h, -hd), nm(-1, 0, 0), rgb,
    [0, vH], [uD, vH], [uD, 0], [0, 0]);
}

/** 往纯色批次追加一个旋转长方体（用于屋顶、女儿墙、楼顶楼梯间、道路条带等） */
function pushSolidBox(b, cx, y0, cz, w, h, d, rotY, rgb, { skipBottom = true } = {}) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const pt = (lx, ly, lz) => [cx + lx * ca + lz * sa, y0 + ly, cz - lx * sa + lz * ca];
  const nm = (nx, ny, nz) => [nx * ca + nz * sa, ny, -nx * sa + nz * ca];
  const hw = w * 0.5, hd = d * 0.5;
  // Top
  pushQuad(b, pt(-hw, h, hd), pt(hw, h, hd), pt(hw, h, -hd), pt(-hw, h, -hd), nm(0, 1, 0), rgb);
  if (!skipBottom) {
    pushQuad(b, pt(-hw, 0, -hd), pt(hw, 0, -hd), pt(hw, 0, hd), pt(-hw, 0, hd), nm(0, -1, 0), rgb);
  }
  // 4 sides
  pushQuad(b, pt(-hw, 0, hd), pt(hw, 0, hd), pt(hw, h, hd), pt(-hw, h, hd), nm(0, 0, 1), rgb);
  pushQuad(b, pt(hw, 0, -hd), pt(-hw, 0, -hd), pt(-hw, h, -hd), pt(hw, h, -hd), nm(0, 0, -1), rgb);
  pushQuad(b, pt(hw, 0, hd), pt(hw, 0, -hd), pt(hw, h, -hd), pt(hw, h, hd), nm(1, 0, 0), rgb);
  pushQuad(b, pt(-hw, 0, -hd), pt(-hw, 0, hd), pt(-hw, h, hd), pt(-hw, h, -hd), nm(-1, 0, 0), rgb);
}

/** 往屋顶批次追加一个低矮四坡顶（广西传统/县城坡屋顶民房点缀） */
function pushHipRoof(b, cx, y0, cz, w, h, d, rotY, rgb) {
  const ca = Math.cos(rotY), sa = Math.sin(rotY);
  const pt = (lx, ly, lz) => [cx + lx * ca + lz * sa, y0 + ly, cz - lx * sa + lz * ca];
  const hw = w * 0.5 + 0.35, hd = d * 0.5 + 0.35;
  const ridge = Math.max(0.4, (w - d) * 0.42);
  const c0 = pt(-hw, 0, hd), c1 = pt(hw, 0, hd), c2 = pt(hw, 0, -hd), c3 = pt(-hw, 0, -hd);
  const r0 = pt(-Math.max(0, ridge), h, 0), r1 = pt(Math.max(0, ridge), h, 0);
  const pushTri = (a, p, c) => {
    const ux = p[0] - a[0], uy = p[1] - a[1], uz = p[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    const base = b.pos.length / 3;
    b.pos.push(a[0], a[1], a[2], p[0], p[1], p[2], c[0], c[1], c[2]);
    b.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    for (let i = 0; i < 3; i++) b.col.push(rgb[0], rgb[1], rgb[2]);
    b.idx.push(base, base + 1, base + 2);
  };
  // Front & back trapezoids
  pushTri(c0, c1, r1); pushTri(c0, r1, r0);
  pushTri(c2, c3, r0); pushTri(c2, r0, r1);
  // Left & right hip triangles
  pushTri(c1, c2, r1);
  pushTri(c3, c0, r0);
}

/** 往树冠/树干批次追加一个外部低模平滑 BufferGeometry（自动拷贝 UV） */
function pushGeoToBatch(b, geo, rgb) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  const idx = geo.index;
  const base = b.pos.length / 3;
  for (let i = 0; i < pos.count; i++) {
    b.pos.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    b.norm.push(norm ? norm.getX(i) : 0, norm ? norm.getY(i) : 1, norm ? norm.getZ(i) : 0);
    if (b.hasUV) b.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    b.col.push(rgb[0], rgb[1], rgb[2]);
  }
  if (idx) {
    for (let i = 0; i < idx.count; i++) b.idx.push(idx.getX(i) + base);
  } else {
    for (let i = 0; i < pos.count; i++) b.idx.push(i + base);
  }
}

function finalizeBatch(b) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(b.norm, 3));
  if (b.hasUV && b.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(b.col, 3));
  const idxArr = b.pos.length / 3 <= 65535 ? new Uint16Array(b.idx) : new Uint32Array(b.idx);
  g.setIndex(new THREE.BufferAttribute(idxArr, 1));
  return g;
}

/** 生成无缝环校外延地面裙边（内环紧接校园外路 y=-0.06m，中环平铺县城街区地面，外环平缓坡接远景平原 y=-2.8m） */
function buildGroundSkirt(apronBatch) {
  // 用极坐标同心环绕校园中心 (-55, -10)，内圈贴合校园边界轮廓，彻底消灭外路边 2.8m 悬空断崖！
  const cx = -55, cz = -10;
  const segs = 72;

  // 对每个方位角求从中心出发穿过 CAMPUS_EXCLUSION 的射线交点半径
  function campusRadiusAt(ang) {
    const dx = Math.cos(ang), dz = Math.sin(ang);
    let bestT = 180;
    for (let i = 0; i < CAMPUS_EXCLUSION.length; i++) {
      const a = CAMPUS_EXCLUSION[i];
      const b = CAMPUS_EXCLUSION[(i + 1) % CAMPUS_EXCLUSION.length];
      const ex = b[0] - a[0], ez = b[1] - a[1];
      const denom = dx * ez - dz * ex;
      if (Math.abs(denom) < 1e-8) continue;
      const rx = a[0] - cx, rz = a[1] - cz;
      const t = (rx * ez - rz * ex) / denom;
      const u = (rx * dz - rz * dx) / denom;
      if (t > 10 && u >= -1e-4 && u <= 1 + 1e-4) {
        bestT = t;
        break;
      }
    }
    return bestT;
  }

  // 4 圈环：r0 贴紧外路外沿略收 16m 保证无缝压底(y=-0.16), r1 城市街区外延(+260m, y=-0.12), r2 城乡绿化过渡(+480m, y=-0.35), r3 平滑落回平原(R=920m, y=-2.85)
  const rings = [];
  const colUrban = linearRGB("#b8b6ad");      // 温和县城混凝土街区底色
  const colSuburb = linearRGB("#9aa684");     // 城乡过渡草绿
  const colCountry = linearRGB("#8b9b74");    // 与远景平原无缝衔接的自然绿
  const colWest = linearRGB("#8e9e77");       // 西侧东坡湖外偏园林田野绿

  for (let k = 0; k <= segs; k++) {
    const ang = (k / segs) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rC = campusRadiusAt(ang);
    const isWest = ca < -0.42; // 西侧（湖外）保持更自然柔和的绿意过渡
    const cInner = isWest ? colWest : colUrban;
    const cMid = isWest ? colCountry : colSuburb;
    rings.push([
      { p: [cx + ca * (rC - 16), -0.18, cz + sa * (rC - 16)], c: cInner },
      { p: [cx + ca * (rC + 10), -0.10, cz + sa * (rC + 10)], c: cInner },
      { p: [cx + ca * (rC + (isWest ? 160 : 320)), -0.12, cz + sa * (rC + (isWest ? 160 : 320))], c: cMid },
      { p: [cx + ca * (rC + 520), -0.55, cz + sa * (rC + 520)], c: colCountry },
      { p: [cx + ca * 980, -2.88, cz + sa * 980], c: colCountry },
    ]);
  }

  const base = apronBatch.pos.length / 3;
  const stride = 5;
  for (let k = 0; k <= segs; k++) {
    for (let r = 0; r < stride; r++) {
      const v = rings[k][r];
      apronBatch.pos.push(v.p[0], v.p[1], v.p[2]);
      apronBatch.norm.push(0, 1, 0);
      apronBatch.col.push(v.c[0], v.c[1], v.c[2]);
    }
  }
  for (let k = 0; k < segs; k++) {
    for (let r = 0; r < stride - 1; r++) {
      const a0 = base + k * stride + r;
      const a1 = a0 + 1;
      const b0 = base + (k + 1) * stride + r;
      const b1 = b0 + 1;
      apronBatch.idx.push(a0, a1, b1, a0, b1, b0);
    }
  }
}

export function build(doc, ctx, regionNode) {
  const rng = makeRng(202604);

  // 全部使用 campus-edge-* 命名 -> 引擎自动跳过阴影贴图绘制（零阴影开销）且启用真实感环境着色！
  const matRes = material(ctx, "campus-edge-facade-res", {
    map: TEX("county_facade_res.png"),
    wrap: "REPEAT",
    color: "#ffffff",
    roughness: 0.86,
  });
  const matShop = material(ctx, "campus-edge-facade-shop", {
    map: TEX("county_facade_shop.png"),
    wrap: "REPEAT",
    color: "#ffffff",
    roughness: 0.84,
  });
  const matTower = material(ctx, "campus-edge-facade-tower", {
    map: TEX("county_facade_tower.png"),
    wrap: "REPEAT",
    color: "#ffffff",
    roughness: 0.82,
  });
  const matRoof = material(ctx, "campus-edge-roof", { color: "#ffffff", roughness: 0.90 });
  const matRoad = material(ctx, "campus-edge-road", { color: "#ffffff", roughness: 0.92 });
  const matApron = material(ctx, "campus-edge-apron", { color: "#ffffff", roughness: 0.96 });
  const matLeaf = material(ctx, "campus-edge-leaf-card", {
    map: FLORA_TEX("leaf_broadleaf.png"),
    wrap: "CLAMP_TO_EDGE",
    alphaMode: "MASK",
    alphaCutoff: 0.42,
    doubleSided: true,
    color: "#ffffff",
    roughness: 0.78,
  });
  const matBark = material(ctx, "campus-edge-bark-bg", { color: "#ffffff", roughness: 0.94 });

  const bRes = createBatch(true);
  const bShop = createBatch(true);
  const bTower = createBatch(true);
  const bRoof = createBatch(false);
  const bRoad = createBatch(false);
  const bApron = createBatch(false);
  const bLeaf = createBatch(true);
  const bBark = createBatch(false);

  // 1) 无缝环校外延地面裙边（填平外路外侧 2.8m 高差并平滑接入远景平原）
  buildGroundSkirt(bApron);

  // 2) 外延县城支路网（从校园四条外围马路自然向外延伸，形成真实城市街廓）
  const asphaltCol = linearRGB("#585d61");
  const roadStrips = [
    // 东侧向东延伸的县城干道（正对东大门及南北两侧支路）
    { x: 370, z: -78, w: 380, d: 12, rot: 0.02 },
    { x: 350, z: 36, w: 370, d: 10, rot: 0.04 },
    { x: 320, z: 165, w: 380, d: 11, rot: 0.06 },
    { x: 360, z: -185, w: 370, d: 10, rot: -0.04 },
    // 东侧南北向街巷
    { x: 265, z: -20, w: 10, d: 460, rot: 0.14 },
    { x: 385, z: -20, w: 11, d: 520, rot: 0.12 },
    { x: 495, z: -10, w: 10, d: 520, rot: 0.10 },
    // 南侧东西向街巷与南北向支路
    { x: -75, z: 278, w: 540, d: 11, rot: -0.06 },
    { x: -70, z: 392, w: 620, d: 12, rot: -0.04 },
    { x: 10, z: 345, w: 10, d: 280, rot: -0.05 },
    { x: -135, z: 330, w: 10, d: 310, rot: -0.03 },
    { x: -245, z: 320, w: 9, d: 290, rot: 0.02 },
    // 北侧东西向街巷与南北向支路
    { x: -60, z: -285, w: 560, d: 11, rot: 0.18 },
    { x: -60, z: -395, w: 640, d: 12, rot: 0.14 },
    { x: -165, z: -310, w: 10, d: 320, rot: 0.05 },
    { x: -35, z: -345, w: 10, d: 310, rot: 0.04 },
    { x: 95, z: -365, w: 10, d: 280, rot: 0.02 },
    // 西侧向西延伸的乡郊/城郊小道
    { x: -450, z: 145, w: 330, d: 9, rot: -0.04 },
    { x: -460, z: -65, w: 340, d: 9, rot: 0.06 },
    { x: -415, z: 40, w: 8, d: 360, rot: 0.02 },
  ];
  for (const rd of roadStrips) {
    // 避开校内部分：把道路切成小段，只保留校外段
    const segLen = 28;
    const isHoriz = rd.w >= rd.d;
    const total = isHoriz ? rd.w : rd.d;
    const n = Math.max(1, Math.round(total / segLen));
    const step = total / n;
    const ca = Math.cos(rd.rot), sa = Math.sin(rd.rot);
    for (let i = 0; i < n; i++) {
      const off = -total * 0.5 + (i + 0.5) * step;
      const sx = isHoriz ? rd.x + off * ca : rd.x + off * sa;
      const sz = isHoriz ? rd.z - off * sa : rd.z + off * ca;
      if (pointInPoly(sx, sz, CAMPUS_EXCLUSION)) continue;
      if (distToCampusPoly(sx, sz) < 4) continue;
      pushSolidBox(
        bRoad, sx, -0.07, sz,
        isHoriz ? step + 0.8 : rd.w, 0.08, isHoriz ? rd.d : step + 0.8,
        rd.rot, asphaltCol,
      );
    }
  }

  // 3) 广西合浦县城真实配色盘（克制低饱和：米白、奶黄、浅灰瓷砖、淡沙红、淡青灰、素灰屋顶）
  const wallPalettes = [
    linearRGB("#e2dfd6"), // 经典米白瓷砖
    linearRGB("#d8d3c6"), // 暖灰白旧楼
    linearRGB("#e5d7be"), // 淡米黄县城小区
    linearRGB("#cfd4d6"), // 清爽浅青灰
    linearRGB("#dec9b8"), // 淡暖沙色
    linearRGB("#d2c4b4"), // 暖石粉灰
    linearRGB("#d9c2b2"), // 柔和淡砖米
    linearRGB("#e6e4de"), // 素白新楼
  ];
  const towerPalettes = [
    linearRGB("#e4e1d8"),
    linearRGB("#dfd5c3"),
    linearRGB("#d4dade"),
    linearRGB("#e0cfc0"),
    linearRGB("#dad7ce"),
  ];
  const roofFlatCols = [
    linearRGB("#8e908d"),
    linearRGB("#7f8280"),
    linearRGB("#9a9890"),
    linearRGB("#868a8e"),
  ];
  const roofPitchCols = [
    linearRGB("#9e5d4d"), // 广西县城暗陶红瓦顶
    linearRGB("#8a5448"),
    linearRGB("#6a747c"), // 青灰瓦顶
  ];
  const shopTintCols = [
    linearRGB("#e2ddd4"),
    linearRGB("#d8d3c9"),
    linearRGB("#e6decb"),
  ];
  const leafPalettes = [
    linearRGB("#e4f0d4"),
    linearRGB("#d4e6c2"),
    linearRGB("#eef6df"),
    linearRGB("#c4dab0"),
    linearRGB("#dcebc9"),
  ];
  const barkCol = linearRGB("#5e5346");

  // 辅助：放置一栋校外简模建筑（自动避让校内与已有楼栋重叠）
  const placedBoxes = [];
  function overlapsExisting(cx, cz, r) {
    for (const o of placedBoxes) {
      const dx = cx - o.x, dz = cz - o.z;
      const minD = r + o.r;
      if (dx * dx + dz * dz < minD * minD) return true;
    }
    return false;
  }

  function addCountyBuilding({ x, z, w, d, floors, rotY = 0, hasShop1F = false, isTower = false, pitched = false }) {
    const rad = Math.hypot(w, d) * 0.46;
    if (!boxClearOfCampus(x, z, w, d, rotY, 4.5)) return false;
    if (overlapsExisting(x, z, rad)) return false;
    placedBoxes.push({ x, z, r: rad });

    const yBase = -0.12;
    const floorH = isTower ? 3.05 : 3.2;
    let yCur = yBase;

    if (hasShop1F) {
      const shopH = 4.0;
      const sCol = shopTintCols[Math.floor(rng() * shopTintCols.length)];
      pushTexturedWalls(bShop, x, yCur, z, w, shopH, d, rotY, sCol, { tileW: 13.2, singleFloorV: true });
      yCur += shopH;
      floors = Math.max(2, floors - 1);
    }

    const bodyH = floors * floorH;
    const wCol = (isTower ? towerPalettes : wallPalettes)[Math.floor(rng() * (isTower ? towerPalettes.length : wallPalettes.length))];
    if (isTower) {
      pushTexturedWalls(bTower, x, yCur, z, w, bodyH, d, rotY, wCol, { tileW: 14.5, tileH: 18.3 });
    } else {
      pushTexturedWalls(bRes, x, yCur, z, w, bodyH, d, rotY, wCol, { tileW: 13.6, tileH: 12.8 });
    }
    const yTop = yCur + bodyH;

    if (pitched) {
      const rCol = roofPitchCols[Math.floor(rng() * roofPitchCols.length)];
      pushHipRoof(bRoof, x, yTop, z, w, Math.min(3.6, Math.min(w, d) * 0.28), d, rotY, rCol);
    } else {
      // 平屋顶 + 微微出挑女儿墙压顶 + 偶发楼梯间小塔楼，天际线瞬间逼真
      const rCol = roofFlatCols[Math.floor(rng() * roofFlatCols.length)];
      pushSolidBox(bRoof, x, yTop, z, w + 0.3, 0.65, d + 0.3, rotY, rCol);
      if (rng() < 0.48) {
        const bw = Math.min(w * 0.35, 5.5), bd = Math.min(d * 0.35, 4.5), bh = 2.2 + rng() * 1.4;
        pushSolidBox(bRoof, x, yTop + 0.65, z, bw, bh, bd, rotY, wCol);
      }
    }
    return true;
  }

  // 4) 沿四条外围马路对面第一排：整齐的临街商铺 & 县城沿街楼（紧贴视线第一道屏障！）
  // 东侧沿廉南路对面（正对东大门及东墙，留出正对东大门马路路口开阔感）
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const rx = 186 - t * 50 + 20;
    const rz = -205 + t * 405;
    const rot = 0.14;
    const isNearGate = Math.abs(rz - (-76)) < 14;
    addCountyBuilding({
      x: rx + (isNearGate ? 10 : 0) + (rng() - 0.5) * 4,
      z: rz,
      w: 13 + rng() * 5,
      d: 18 + rng() * 8,
      floors: 4 + Math.floor(rng() * 3),
      rotY: rot,
      hasShop1F: true,
      pitched: rng() < 0.22,
    });
  }

  // 南侧沿南外路对面
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const rx = -270 + t * 395;
    const rz = (rx < -95 ? 186 : 212 + (rx + 95) * 0.14) + 18;
    addCountyBuilding({
      x: rx,
      z: rz + (rng() - 0.5) * 5,
      w: 18 + rng() * 9,
      d: 12 + rng() * 5,
      floors: 4 + Math.floor(rng() * 4),
      rotY: rx < -95 ? 0.04 : -0.10,
      hasShop1F: rng() < 0.7,
      pitched: rng() < 0.25,
    });
  }

  // 北侧沿北外路对面（操场与教工楼背后）
  for (let i = 0; i < 17; i++) {
    const t = i / 16;
    const rx = -275 + t * 445;
    const rz = -112 - t * 138 - 18;
    addCountyBuilding({
      x: rx,
      z: rz + (rng() - 0.5) * 6,
      w: 19 + rng() * 9,
      d: 13 + rng() * 5,
      floors: 5 + Math.floor(rng() * 4),
      rotY: 0.26,
      hasShop1F: rng() < 0.55,
      pitched: rng() < 0.20,
    });
  }

  // 5) 中景 & 远景合浦县城街区网格（东、南、北纵深 40~480m；西侧偏低矮村镇民居 + 大片林地）
  // 东侧街区（x: 230..560, z: -320..360）
  for (let gx = 238; gx <= 540; gx += 34) {
    for (let gz = -300; gz <= 340; gz += 34) {
      if (rng() < 0.24) continue; // 留出庭院和绿化空隙
      const x = gx + (rng() - 0.5) * 14;
      const z = gz + (rng() - 0.5) * 14;
      const far = gx > 350;
      const isTower = far && rng() < 0.28;
      const floors = isTower ? (11 + Math.floor(rng() * 8)) : (3 + Math.floor(rng() * 6));
      addCountyBuilding({
        x, z,
        w: isTower ? (22 + rng() * 12) : (13 + rng() * 11),
        d: isTower ? (16 + rng() * 7) : (11 + rng() * 9),
        floors,
        rotY: 0.12 + (rng() - 0.5) * 0.12,
        hasShop1F: !isTower && gx < 320 && rng() < 0.35,
        isTower,
        pitched: !isTower && floors <= 4 && rng() < 0.38,
      });
    }
  }

  // 南侧街区（x: -360..280, z: 240..540）
  for (let gx = -340; gx <= 260; gx += 36) {
    for (let gz = 248; gz <= 520; gz += 36) {
      if (rng() < 0.25) continue;
      const x = gx + (rng() - 0.5) * 15;
      const z = gz + (rng() - 0.5) * 15;
      const far = gz > 365;
      const isTower = far && rng() < 0.26;
      const floors = isTower ? (11 + Math.floor(rng() * 7)) : (3 + Math.floor(rng() * 6));
      addCountyBuilding({
        x, z,
        w: isTower ? (24 + rng() * 12) : (14 + rng() * 12),
        d: isTower ? (15 + rng() * 6) : (11 + rng() * 8),
        floors,
        rotY: -0.06 + (rng() - 0.5) * 0.14,
        hasShop1F: !isTower && gz < 310 && rng() < 0.3,
        isTower,
        pitched: !isTower && floors <= 4 && rng() < 0.35,
      });
    }
  }

  // 北侧街区（x: -360..320, z: -530..-210）
  for (let gx = -340; gx <= 300; gx += 36) {
    for (let gz = -510; gz <= -225; gz += 36) {
      if (rng() < 0.24) continue;
      const x = gx + (rng() - 0.5) * 15;
      const z = gz + (rng() - 0.5) * 15;
      const far = gz < -355;
      const isTower = far && rng() < 0.30;
      const floors = isTower ? (11 + Math.floor(rng() * 8)) : (4 + Math.floor(rng() * 6));
      addCountyBuilding({
        x, z,
        w: isTower ? (24 + rng() * 12) : (14 + rng() * 12),
        d: isTower ? (15 + rng() * 6) : (11 + rng() * 8),
        floors,
        rotY: 0.16 + (rng() - 0.5) * 0.14,
        hasShop1F: !isTower && gz > -310 && rng() < 0.28,
        isTower,
        pitched: !isTower && floors <= 4 && rng() < 0.30,
      });
    }
  }

  // 西侧街区（x: -600..-310, z: -260..280）：靠近东坡湖与饭堂西门，以低矮村镇民居、零星小区楼和大片树林为主
  for (let gx = -560; gx <= -320; gx += 38) {
    for (let gz = -240; gz <= 260; gz += 38) {
      if (rng() < 0.42) continue; // 西侧更疏朗，留大片绿树与田园呼吸感
      const x = gx + (rng() - 0.5) * 16;
      const z = gz + (rng() - 0.5) * 16;
      const far = gx < -450;
      const isTower = far && rng() < 0.16;
      const floors = isTower ? (9 + Math.floor(rng() * 5)) : (2 + Math.floor(rng() * 4));
      addCountyBuilding({
        x, z,
        w: isTower ? (20 + rng() * 10) : (11 + rng() * 9),
        d: isTower ? (14 + rng() * 5) : (9 + rng() * 7),
        floors,
        rotY: (rng() - 0.5) * 0.22,
        hasShop1F: false,
        isTower,
        pitched: !isTower && rng() < 0.52,
      });
    }
  }

  // 6) 环校亚热带树墙 & 街区行道树 & 外围生态林带（~420 棵低模平滑乔木，全合并进 2 个网格！）
  const trunkBase = new THREE.CylinderGeometry(0.18, 0.28, 1.0, 5, 1, true);
  function addBgTree(x, z, h, r, seed) {
    if (pointInPoly(x, z, CAMPUS_EXCLUSION)) return;
    if (distToCampusPoly(x, z) < 1.5) return;
    if (overlapsExisting(x, z, r * 0.45)) return;
    const y0 = -0.14;
    const th = h * 0.46;
    const tg = trunkBase.clone();
    tg.scale(1, th, 1);
    tg.translate(x, y0 + th * 0.5, z);
    pushGeoToBatch(bBark, tg, barkCol);

    const cg = makeLeafCardCluster(x, y0 + th + r * 0.56, z, r * 0.95, r * 0.72, r * 0.95, {
      cards: 6,
      rng,
      crownCenter: [x, y0 + th + r * 0.2, z],
      cardScale: 1.55,
    });
    const lCol = leafPalettes[Math.floor(rng() * leafPalettes.length)];
    pushGeoToBatch(bLeaf, cg, lCol);
  }

  // A) 紧贴四条外围马路外侧的行道树墙（第一道人眼视线屏障！）
  for (let i = 0; i < CAMPUS_EXCLUSION.length; i++) {
    const a = CAMPUS_EXCLUSION[i];
    const b = CAMPUS_EXCLUSION[(i + 1) % CAMPUS_EXCLUSION.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = (b[1] - a[1]) / (len || 1);
    const nz = -(b[0] - a[0]) / (len || 1);
    // 判定外法线方向（指向校外）
    const mx = (a[0] + b[0]) * 0.5, mz = (a[1] + b[1]) * 0.5;
    const sign = pointInPoly(mx + nx * 8, mz + nz * 8, CAMPUS_EXCLUSION) ? -1 : 1;
    const count = Math.max(2, Math.floor(len / 13));
    for (let k = 0; k < count; k++) {
      const f = (k + 0.5) / count;
      const off = 4.5 + rng() * 5.0;
      const tx = a[0] + (b[0] - a[0]) * f + nx * sign * off;
      const tz = a[1] + (b[1] - a[1]) * f + nz * sign * off;
      // 东大门正对面略稀疏留出视野
      if (tx > 175 && Math.abs(tz - (-76)) < 14) continue;
      addBgTree(tx, tz, 8.5 + rng() * 4.5, 3.4 + rng() * 1.8, i * 100 + k * 7 + 13);
    }
  }

  // B) 街区缝隙与西侧湖外林地穿插绿树 + 外圈森林缓冲带（R = 480..680m）
  for (let k = 0; k < 340; k++) {
    const ang = rng() * Math.PI * 2;
    const isOuterBelt = k >= 180;
    const rDist = isOuterBelt ? (490 + rng() * 210) : (230 + rng() * 270);
    const tx = -55 + Math.cos(ang) * rDist;
    const tz = -10 + Math.sin(ang) * rDist;
    const h = isOuterBelt ? (12 + rng() * 7) : (9 + rng() * 5);
    const rad = isOuterBelt ? (6.5 + rng() * 4.0) : (3.6 + rng() * 2.2);
    addBgTree(tx, tz, h, rad, 5000 + k * 11);
  }

  // 7) 全部合批输出（整个校外世界仅占 8 个节点！）
  if (bApron.idx.length) addPart(ctx, regionNode, "bg-ground-apron", finalizeBatch(bApron), matApron);
  if (bRoad.idx.length) addPart(ctx, regionNode, "bg-county-roads", finalizeBatch(bRoad), matRoad);
  if (bRes.idx.length) addPart(ctx, regionNode, "bg-county-res", finalizeBatch(bRes), matRes);
  if (bShop.idx.length) addPart(ctx, regionNode, "bg-county-shops", finalizeBatch(bShop), matShop);
  if (bTower.idx.length) addPart(ctx, regionNode, "bg-county-towers", finalizeBatch(bTower), matTower);
  if (bRoof.idx.length) addPart(ctx, regionNode, "bg-county-roofs", finalizeBatch(bRoof), matRoof);
  if (bLeaf.idx.length) addPart(ctx, regionNode, "bg-county-canopy", finalizeBatch(bLeaf), matLeaf);
  if (bBark.idx.length) addPart(ctx, regionNode, "bg-county-trunks", finalizeBatch(bBark), matBark);

  console.log(`[surrounding-backdrop] placed ${placedBoxes.length} county buildings + perimeter tree belt`);
}
