(function () {
  "use strict";

  const W = window.__HEPU_WINTER__;
  if (!W) return;

  // The original holiday dressing stays intact (night lighting, snow, gate light
  // corridor, facade garlands). This module only replaces the over-scaled market
  // architecture with lightweight, campus-native vignettes.
  function buildNativeCampusVignettes(ctx) {
    const { THREE, root, G, M, fairy, steam, makeRng, kit, addAnim, groundY } = ctx;
    const rng = makeRng(20261215);
    const footprintMat = new THREE.MeshStandardMaterial({
      color: "#64717e", roughness: 0.58, metalness: 0.0,
      transparent: true, opacity: 0.72, depthWrite: false,
    });
    const scuffMat = new THREE.MeshStandardMaterial({
      color: "#536158", roughness: 0.94, metalness: 0.0,
      transparent: true, opacity: 0.56, depthWrite: false,
    });

    const tableTop = [], tableLegs = [], tartan = [], cups = [],
      thermos = [], apples = [], lamps = [], chairFabric = [], chairIron = [],
      stringCord = [], stringBulbs = [], guitarBody = [], guitarNeck = [],
      micIron = [], micHead = [], footprints = [], printSnow = [],
      scuff = [], snowballs = [], rolledBalls = [],
      ribbons = [], tags = [], railingLights = [];

    const addFootprint = (x, z, rot, y, len = 1.0) => {
      const lx = Math.sin(rot) * len;
      const lz = Math.cos(rot) * len;
      footprints.push(G.tx(G.box(0.26, 0.025, 0.46), x, y + 0.045, z, 0, rot, 0));
      footprints.push(G.tx(G.box(0.26, 0.025, 0.46), x - lx * 0.48, y + 0.047, z - lz * 0.48, 0, rot + 0.06, 0));
      printSnow.push(G.tx(G.snowBlob(0.19, 0.025, 0.28, 11000 + footprints.length, 7, 4), x, y + 0.075, z, 0, rot, 0));
    };

    const footprintPath = (points, y) => {
      for (let i = 0; i < points.length - 1; i++) {
        const [x0, z0] = points[i];
        const [x1, z1] = points[i + 1];
        const len = Math.hypot(x1 - x0, z1 - z0);
        const rot = Math.atan2(x1 - x0, z1 - z0);
        const n = Math.max(2, Math.ceil(len / 2.0));
        for (let k = 0; k < n; k++) {
          const f = (k + 0.5) / n;
          addFootprint(x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, rot + Math.sin(k * 1.7) * 0.11, y);
        }
      }
    };

    // 1. A loose campus-table vignette beside the main tree. It uses folding
    //    trestle legs and a removable tartan cloth, not a shop/cabin volume.
    const layout = window.__HEPU_WINTER_LAYOUT__ || {};
    const club = layout.clubCorner || { x: 14.5, y: 0.17, z: -91.5 };
    const tableX = club.x, tableZ = club.z, tableY = club.y;
    tableTop.push(G.tx(G.box(3.6, 0.10, 0.92), tableX, tableY + 0.78, tableZ, 0, 0.12, 0));
    tartan.push(G.tx(G.box(3.72, 0.035, 1.02), tableX, tableY + 0.855, tableZ, 0, 0.12, 0));
    for (const sx of [-1.46, 1.46]) {
      for (const sz of [-0.34, 0.34]) {
        tableLegs.push(G.tx(G.box(0.06, 0.78, 0.06), tableX + sx, tableY + 0.39, tableZ + sz, 0, 0.12, 0));
      }
      tableLegs.push(G.tx(G.box(0.05, 0.05, 0.82), tableX + sx, tableY + 0.35, tableZ, 0, 0.12, 0));
    }

    const onTable = (lx, lz, y) => [tableX + Math.cos(0.12) * lx + Math.sin(0.12) * lz, tableY + y, tableZ - Math.sin(0.12) * lx + Math.cos(0.12) * lz];
    thermos.push(G.tx(G.cylinder(0.16, 0.18, 0.46, 12), ...onTable(-1.0, 0.05, 1.10)));
    thermos.push(G.tx(G.cylinder(0.10, 0.10, 0.12, 10), ...onTable(-1.0, 0.05, 1.39)));
    for (let i = 0; i < 5; i++) {
      const [cx, cy, cz] = onTable(-0.18 + i * 0.25, 0.12 + (i % 2) * 0.14, 0.98);
      cups.push(G.tx(G.cylinder(0.055, 0.043, 0.16, 9), cx, cy, cz));
    }
    for (let i = 0; i < 4; i++) {
      apples.push(G.tx(G.sphere(0.12, 8, 6), ...onTable(0.74 + (i % 2) * 0.27, -0.12 + Math.floor(i / 2) * 0.28, 0.95)));
      apples.push(G.tx(G.cylinder(0.012, 0.016, 0.11, 5), ...onTable(0.74 + (i % 2) * 0.27, -0.12 + Math.floor(i / 2) * 0.28, 1.09)));
    }
    lamps.push(G.tx(G.cylinder(0.04, 0.06, 0.28, 8), ...onTable(1.22, 0.18, 1.02)));
    lamps.push(G.tx(G.cone(0.22, 0.18, 8), ...onTable(1.22, 0.18, 1.27)));
    const tableLampPos = onTable(1.22, 0.18, 1.25);
    fairy.addLight(...tableLampPos, [4.4, 2.5, 0.8], 0.36, 3.1, 2.2);
    steam.addEmitter(tableX + 0.3, tableY + 1.11, tableZ, { count: 12, scale: 0.22, height: 1.1, speed: 0.4, warmth: 0.9 });

    const chairSpots = [[tableX - 3.25, tableZ - 0.4, -0.2], [tableX + 3.25, tableZ + 0.2, Math.PI + 0.2], [tableX + 0.8, tableZ + 1.9, Math.PI * 0.3]];
    for (const [cx, cz, cr] of chairSpots) {
      const cosR = Math.cos(cr), sinR = Math.sin(cr);
      const pw = (lx, ly, lz) => [cx + lx * cosR + lz * sinR, tableY + ly, cz - lx * sinR + lz * cosR];
      chairFabric.push(G.tx(G.box(0.58, 0.07, 0.54), ...pw(0, 0.49, 0), 0, cr, 0));
      chairFabric.push(G.tx(G.box(0.56, 0.54, 0.06), ...pw(0, 0.75, -0.27), -0.14, cr, 0));
      for (const sx of [-0.25, 0.25]) {
        for (const sz of [-0.22, 0.22]) chairIron.push(G.tx(G.cylinder(0.018, 0.024, 0.48, 5), ...pw(sx, 0.24, sz)));
      }
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI * 2 / 3;
        stringBulbs.push(G.tx(G.sphere(0.028, 5, 4), ...pw(Math.cos(a) * 0.45, 0.8 + Math.sin(a) * 0.12, Math.sin(a) * 0.4)));
      }
    }

    guitarBody.push(G.tx(G.sphere(0.34, 10, 8), tableX + 3.2, tableY + 0.32, tableZ - 1.25, 0, 0, 0, 1.0, 1.35, 0.22));
    guitarNeck.push(G.tx(G.box(0.10, 1.45, 0.08), tableX + 3.55, tableY + 1.05, tableZ - 1.25, 0, 0, -0.14));
    micIron.push(G.tx(G.cylinder(0.018, 0.025, 1.7, 6), tableX - 2.0, tableY + 0.85, tableZ + 1.2));
    micHead.push(G.tx(G.sphere(0.09, 8, 6), tableX - 2.0, tableY + 1.73, tableZ + 1.2, 0, 0, 0, 0.72, 1.3, 0.72));

    // Strings from the table edge to the tree-side low fence: overhead, never
    // across a corridor at walking height.
    for (let s = 0; s < 3; s++) {
      const y = tableY + 3.1 + s * 0.55;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const f = i / 14;
        pts.push(new THREE.Vector3(11.5 + f * 11.5, y - Math.sin(f * Math.PI) * 0.75, -72.0 - f * 0.8));
      }
      stringCord.push(G.tube(pts, 0.012, 4));
      for (let i = 2; i < 14; i += 2) {
        const p = pts[i];
        stringBulbs.push(G.tx(G.sphere(0.045, 6, 5), p.x, p.y - 0.1, p.z));
      }
    }

    // 2. Large, intentionally sparse footprints on the snow. They read as
    //    student doodles from the aerial view and never become floor clutter.
    const fieldY = 0.17;
    footprintPath([[12, -102], [16, -98], [20, -102], [24, -98], [27, -102]], fieldY);
    footprintPath([[-69, 89], [-66, 85], [-63, 90], [-59, 86], [-55, 90]], 0.14);

    // Three giant footprints readable from the aerial orbit: a heart, a
    // branching snowflake and a Christmas tree.
    const heartPts = [];
    const flakePts = [];
    const treePts = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26 * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      heartPts.push([-2 + hx * 0.55, -108 + hy * 0.55]);
    }
    for (let arm = 0; arm < 6; arm++) {
      const a = arm * Math.PI / 3;
      for (let r = 0.8; r < 6.2; r += 1.35) flakePts.push([26 + Math.cos(a) * r, -86 + Math.sin(a) * r]);
    }
    const treeOutline = [
      [0, -10], [2.8, -5.4], [1.65, -5.4], [4.0, -0.4], [2.35, -0.4],
      [5.1, 4.4], [1.45, 4.4], [1.45, 7.0], [-1.45, 7.0], [-1.45, 4.4],
      [-5.1, 4.4], [-2.35, -0.4], [-4.0, -0.4], [-1.65, -5.4], [-2.8, -5.4],
    ];
    for (let i = 0; i <= treeOutline.length; i++) {
      const [tx, tz] = treeOutline[i % treeOutline.length];
      treePts.push([-14.0 + tx * 0.92, -88.0 + tz * 0.92]);
    }
    footprintPath(heartPts, fieldY);
    footprintPath(flakePts, fieldY);
    footprintPath(treePts, fieldY);

    for (let i = 0; i < 7; i++) {
      const a = i * 1.9;
      const x = 17 + Math.cos(a) * (3 + i * 0.3), z = -113 + Math.sin(a) * (2 + i * 0.2);
      for (let j = 0; j < 3; j++) snowballs.push(G.tx(G.sphere(0.18 + (i % 3) * 0.05, 7, 5), x + j * 0.34, fieldY + 0.24 + j * 0.2, z));
      for (let j = 0; j < 5; j++) {
        const f = j / 4;
        scuff.push(G.tx(
          G.snowBlob(0.22 - f * 0.05, 0.024, 0.15, 15000 + i * 7 + j, 7, 4),
          x + 0.45 + Math.cos(a) * (0.35 + f * 1.7) - Math.sin(a) * Math.sin(f * Math.PI) * 0.26,
          fieldY + 0.035,
          z + 0.42 + Math.sin(a) * (0.35 + f * 1.7) + Math.cos(a) * Math.sin(f * Math.PI) * 0.26,
          0, -a, 0
        ));
      }
    }
    rolledBalls.push(G.tx(G.snowBlob(0.82, 0.68, 0.8, 12002, 12, 7), 31, fieldY + 0.68, -76));
    for (let j = 0; j < 7; j++) {
      const f = j / 6;
      scuff.push(G.tx(
        G.snowBlob(0.32 - f * 0.1, 0.026, 0.2 - f * 0.05, 15200 + j, 8, 4),
        31.3 + f * 5.8 + Math.sin(f * Math.PI) * 0.4,
        fieldY + 0.038,
        -76.2 + f * 3.2,
        0, -0.5, 0
      ));
    }

    // 3. Wish ribbons tied to the existing railing / low tree branches. The
    //    and tags are all attached to existing edges, not free-standing boards.
    const railStart = [-128.0, -25.0], railEnd = [-119.0, 9.0];
    for (let i = 0; i < 12; i++) {
      const f = i / 11;
      const rx = railStart[0] + (railEnd[0] - railStart[0]) * f;
      const rz = railStart[1] + (railEnd[1] - railStart[1]) * f;
      const y = 0.84 + Math.sin(i * 1.2) * 0.06;
      ribbons.push(G.tube([new THREE.Vector3(rx, y, rz), new THREE.Vector3(rx + 0.1, y - 0.24, rz + 0.08), new THREE.Vector3(rx + 0.04, y - 0.46, rz + 0.12)], 0.024, 4));
      tags.push(G.tx(G.box(0.11, 0.16, 0.015), rx + 0.04, y - 0.48, rz + 0.12, 0, i * 0.4, 0.08));
      if (i % 2 === 0) railingLights.push(G.tx(G.sphere(0.025, 5, 4), rx, y + 0.08, rz));
    }

    // 4. Cap a handful of curb bollards/hydrants with snow and knitwear.
    const bollards = [[118.0, -73.4], [-81.8, 50.6], [-33.2, 50.6]];
    const hats = [], scarves = [], caps = [];
    for (let i = 0; i < bollards.length; i++) {
      const [bx, bz] = bollards[i];
      caps.push(G.tx(G.snowBlob(0.24, 0.09, 0.24, 13000 + i, 8, 5), bx, 0.72, bz));
      hats.push(G.tx(G.sphere(0.19, 8, 6), bx, 0.88, bz, 0, 0, 0, 1, 0.75, 1));
      scarves.push(G.tx(G.torus(0.21, 0.045, 6, 10), bx, 0.82, bz, Math.PI * 0.5, 0, 0));
    }

    root.add(new THREE.Mesh(G.merge(tableTop), M.darkWalnut));
    root.add(new THREE.Mesh(G.merge(tableLegs), M.darkIron));
    root.add(new THREE.Mesh(G.merge(tartan), M.tartanMat));
    root.add(new THREE.Mesh(G.merge(cups), M.cupMat));
    root.add(new THREE.Mesh(G.merge(thermos), M.brassGold));
    root.add(new THREE.Mesh(G.merge(apples), M.crimsonGloss));
    root.add(new THREE.Mesh(G.merge(lamps), M.darkIron));
    root.add(new THREE.Mesh(G.merge(chairFabric), M.darkWalnut));
    root.add(new THREE.Mesh(G.merge(chairIron), M.darkIron));
    root.add(new THREE.Mesh(G.merge(stringCord), M.darkIron));
    root.add(new THREE.Mesh(G.merge(stringBulbs), M.hdrBrightGold));
    root.add(new THREE.Mesh(G.merge(guitarBody), M.logTimber));
    root.add(new THREE.Mesh(G.merge(guitarNeck), M.darkWalnut));
    root.add(new THREE.Mesh(G.merge(micIron), M.darkIron));
    root.add(new THREE.Mesh(G.merge(micHead), M.darkIron));
    root.add(new THREE.Mesh(G.merge(footprints), footprintMat));
    root.add(new THREE.Mesh(G.merge(printSnow), M.snow));
    root.add(new THREE.Mesh(G.merge(scuff), scuffMat));
    root.add(new THREE.Mesh(G.merge(snowballs), M.snow));
    root.add(new THREE.Mesh(G.merge(rolledBalls), M.snow));
    root.add(new THREE.Mesh(G.merge(ribbons), M.crimsonGloss));
    root.add(new THREE.Mesh(G.merge(tags), M.snow));
    root.add(new THREE.Mesh(G.merge(railingLights), M.hdrBrightGold));
    root.add(new THREE.Mesh(G.merge(caps), M.snow));
    root.add(new THREE.Mesh(G.merge(hats), M.burgundyVelvet));
    root.add(new THREE.Mesh(G.merge(scarves), M.giftMats[3]));

    // 5. Warm water lanterns scattered over the cold open-water pocket in the
    //    lake. Sample the real water and lotus polygons so nothing lands on a
    //    bank, bridge or the dense lotus bed.
    const inPolygon = (x, z, poly) => {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], zi = poly[i][1];
        const xj = poly[j][0], zj = poly[j][1];
        if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
      }
      return inside;
    };
    const waterBodies = ctx.campusData?.waterBodies || [];
    const lotusBeds = ctx.campusData?.lotusBeds || [];
    const isOpenWater = (x, z) => {
      if (!waterBodies.some((body) => inPolygon(x, z, body.polygon || []))) return false;
      return !lotusBeds.some((bed) => inPolygon(x, z, bed.polygon || []) && !(bed.holes || []).some((hole) => inPolygon(x, z, hole)));
    };
    const lanterns = [], lanternGlow = [], lanternReflections = [];
    const lanternPetalMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.95, 0.72, 0.17) });
    const lanternFlameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 1.18, 0.28) });
    const poolMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.8, 1.28, 0.3),
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const reflectionMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(3.2, 1.45, 0.38),
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    for (let tries = 0; tries < 1400 && lanterns.length < 26; tries++) {
      const x = -231 + rng() * 96;
      const z = 5 + rng() * 111;
      if (!isOpenWater(x, z)) continue;
      const waterY = (Number.isFinite(groundY(x, z)) ? groundY(x, z) : 0) + 0.012;
      const g = new THREE.Group();
      g.name = "lake-water-lantern";
      g.position.set(x, waterY, z);
      g.userData.baseY = waterY;
      g.add(new THREE.Mesh(G.tx(G.cylinder(0.35, 0.39, 0.035, 12), 0, 0.016, 0), M.pineDeep));
      const petals = [];
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        petals.push(G.tx(G.sphere(0.135, 7, 5), Math.cos(a) * 0.27, 0.095, Math.sin(a) * 0.27, 0, -a, 0, 1.58, 0.34, 0.82));
      }
      g.add(new THREE.Mesh(G.merge(petals), lanternPetalMat));
      const glow = new THREE.Mesh(G.tx(G.sphere(0.19, 10, 8), 0, 0.27, 0, 0, 0, 0, 0.94, 1.08, 0.94), lanternFlameMat);
      g.add(glow);
      root.add(g);
      lanterns.push(g);
      lanternGlow.push(G.tx(G.cylinder(0.62, 0.62, 0.008, 14), x, waterY + 0.006, z));
      lanternReflections.push(G.tx(G.box(0.38, 0.006, 0.95 + rng() * 0.85), x, waterY + 0.018, z + 0.42, 0, rng() * Math.PI, 0));
      const phase = (lanterns.length - 1) * 0.9;
      fairy.addLight(x, waterY + 0.32, z, [4.6, 2.15, 0.52], 0.72, phase, 2.6);
      fairy.addLight(x, waterY + 0.34, z, [2.6, 1.28, 0.34], 1.15, phase + 0.5, 2.2);
    }
    const glowMesh = G.merge(lanternGlow);
    const reflectionMesh = G.merge(lanternReflections);
    if (glowMesh) root.add(new THREE.Mesh(glowMesh, poolMat));
    if (reflectionMesh) root.add(new THREE.Mesh(reflectionMesh, reflectionMat));
    addAnim((dt, t) => {
      for (let i = 0; i < lanterns.length; i++) {
        lanterns[i].position.y = lanterns[i].userData.baseY + Math.sin(t * 0.55 + i * 1.2) * 0.025;
        lanterns[i].rotation.z = Math.sin(t * 0.4 + i) * 0.035;
      }
    });

    // 6. Four high-density anchors: main tree/table; lake pavilion; side lawn;
    //    east gate. The rest of the field stays a cold negative space.
    kit.addSpruce(-96.0, 0.12, 67.0, { height: 7.2, radius: 2.5, gifts: 15, star: true, seed: 7101 });
    kit.addSpruce(8.6, 0.12, 126.0, { height: 7.0, radius: 2.4, gifts: 14, star: true, seed: 7102 });

    // Boundary tree lights and a tiny "gift chair" pair around the hero tree.
    kit.addOverheadCanopy([-69.0, 42.5], [-47.0, 42.5], [-69.0, 46.2], [-47.0, 46.2], 7.0, {
      strands: 6, sag: 0.9, zigzag: true, stars: true, lanterns: true, seed: 7201,
    });
    kit.addOverheadCanopy([-126.5, 88.5], [-101.0, 88.5], [-126.5, 96.0], [-101.0, 96.0], 6.4, {
      strands: 8, sag: 0.75, zigzag: true, stars: true, lanterns: true, seed: 7202,
    });
  }

  W.registerBuilder(buildNativeCampusVignettes);
})();
