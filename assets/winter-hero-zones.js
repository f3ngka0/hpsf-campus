(function () {
  "use strict";

  const W = window.__HEPU_WINTER__;
  if (!W) return;

  // =========================================================================
  // ZONE A: Colossal 24m Realistic Snowy Norwegian Spruce Christmas Tree
  //         & Rustic Gift Plaza at Sports Field Center (3.505, -83.982)
  // =========================================================================
  function buildHeroChristmasTree(ctx) {
    const { THREE, root, G, M, fairy, makeRng, addAnim, WIND_DIR } = ctx;
    const cx = 3.505, cz = -83.982, baseY = 0.17;
    const treeGrp = new THREE.Group();
    treeGrp.name = "hero-christmas-tree-plaza";
    treeGrp.position.set(cx, baseY, cz);
    root.add(treeGrp);

    const rng = makeRng(20261225);

    // 1. Sturdy gnarled dark wet bark trunk (height 21.8m)
    const trunkGeo = G.cylinder(0.14, 0.92, 22.0, 14);
    G.tx(trunkGeo, 0, 11.0, 0);
    const trunkMesh = new THREE.Mesh(trunkGeo, M.logTimber);
    treeGrp.add(trunkMesh);

    // 2. 16 Organic Overlapping Drooping Spruce Bough Tiers (NOT a plastic cone!)
    //    Each tier radiates layered drooping needle bough fans + thick fluffy snow cushions on upper needles!
    const deepBoughs = [];
    const midBoughs = [];
    const snowCushions = [];
    const redBaubles = [];
    const redMatteBaubles = [];
    const goldBaubles = [];
    const bowGeos = [];
    const garlandGeos = [];

    const totalTiers = 16;
    const tierStartY = 2.05;
    const tierEndY = 22.6;
    const maxRadius = 6.95;

    for (let t = 0; t < totalTiers; t++) {
      const f = t / (totalTiers - 1); // 0 = bottom wide, 1 = spire top
      const yBase = tierStartY + Math.pow(f, 0.96) * (tierEndY - tierStartY);
      // Organic silhouette with slight natural tier swell & irregularity
      const tierR = maxRadius * Math.pow(1 - f * 0.91, 0.88) * (0.94 + 0.10 * Math.sin(t * 2.1));
      const branchCount = Math.max(6, Math.round(20 - f * 12));
      const angleOff = t * 0.78 + rng() * 0.35;

      const tierTips = [];

      for (let b = 0; b < branchCount; b++) {
        const ang = angleOff + (b / branchCount) * Math.PI * 2 + (rng() - 0.5) * 0.24;
        const bLen = tierR * (0.86 + rng() * 0.24);
        const droop = (0.38 + (1 - f) * 0.24) + (rng() - 0.5) * 0.12;
        const cosA = Math.cos(ang), sinA = Math.sin(ang);

        // Main sweeping bough + 2 lateral side shoots to build thick, feathery, layered real spruce volume
        const subOffsets = [
          { dAng: 0, lenMul: 1.0, yMul: 0, radMul: 1.0 },
          { dAng: -0.26, lenMul: 0.78, yMul: -0.08, radMul: 0.78 },
          { dAng: 0.26, lenMul: 0.78, yMul: -0.06, radMul: 0.78 },
        ];
        for (let s = 0; s < subOffsets.length; s++) {
          const so = subOffsets[s];
          const sa = ang + so.dAng;
          const sc = Math.cos(sa), ss = Math.sin(sa);
          const sLen = bLen * so.lenMul;
          const rStart = 0.22 + (1 - f) * 0.35;

          // Build 3 overlapping needle-spray tufts along each bough curving downward under snow weight
          const segs = s === 0 ? 3 : 2;
          for (let k = 0; k < segs; k++) {
            const kf = (k + 0.55) / segs;
            const dist = rStart + kf * (sLen - rStart);
            const py = yBase + so.yMul - droop * dist * 0.44 - kf * kf * 0.42;
            const px = sc * dist;
            const pz = ss * dist;
            const tuftR = (0.34 + (1 - f) * 0.52) * (1.08 - kf * 0.36) * so.radMul;
            const tuftL = (sLen / segs) * 1.18;

            // Broad lush layered spruce needle bough fan oriented radially outward & gracefully drooping
            const spray = G.cone(tuftR * 1.26, tuftL * 1.18, 7);
            G.tx(spray, 0, 0, 0, 0, 0, -Math.PI * 0.5 + 0.34 + kf * 0.20, 1.0, 1.0, 0.66);
            G.tx(spray, px, py, pz, 0, -sa, 0);
            if ((k + s + t) % 2 === 0) deepBoughs.push(spray);
            else midBoughs.push(spray);

            // Fluffy snow blanket resting cleanly ABOVE the drooping upper pine needles (zero green dots poking through!)
            if (s === 0 && k >= 1) {
              const snW = tuftR * (1.02 + rng() * 0.16);
              const snH = (0.17 + (1 - f) * 0.10) * (0.90 + rng() * 0.20);
              const snL = tuftL * 0.84;
              const snowCap = G.snowBlob(snL * 0.56, snH, snW * 0.80, t * 100 + b * 17 + k * 7 + s, 8, 5);
              G.tx(snowCap, 0, 0, 0, 0, 0, -0.32 - kf * 0.18);
              G.tx(snowCap, px + sc * 0.22 + WIND_DIR.x * 0.05, py + tuftR * 0.90 + 0.17, pz + ss * 0.22 + WIND_DIR.z * 0.05, 0, -sa, 0);
              snowCushions.push(snowCap);
            }
          }
        }

        // Branch tip world-local coordinate for ornaments, garlands, and lights
        const tipDist = bLen * 0.94;
        const tipX = cosA * tipDist;
        const tipZ = sinA * tipDist;
        const tipY = yBase - droop * tipDist * 0.46 - 0.36;
        tierTips.push(new THREE.Vector3(tipX, tipY, tipZ));

        // Inner-to-outer warm-gold micro-LED fairy lights woven deep through the branches!
        const lightsPerBranch = Math.max(3, Math.round(7 - f * 4));
        for (let li = 0; li < lightsPerBranch; li++) {
          const lf = 0.24 + (li / lightsPerBranch) * 0.74;
          const ld = bLen * lf;
          const lAng = ang + (rng() - 0.5) * 0.22;
          const lx = cx + Math.cos(lAng) * ld;
          const lz = cz + Math.sin(lAng) * ld;
          const ly = baseY + yBase - droop * ld * 0.42 - lf * lf * 0.30 + (rng() - 0.4) * 0.24;
          // Rich warm amber-gold inner glow, occasional champagne sparkle near tips
          const warmCol = rng() > 0.22 ? [4.2, 2.45, 0.86] : [4.6, 3.15, 1.45];
          fairy.addLight(lx, ly, lz, warmCol, 0.26 + rng() * 0.16, rng() * 6.28, 2.0 + rng() * 2.5);
        }

        // Glossy & matte burgundy-crimson and champagne-gold Christmas baubles!
        if (t < totalTiers - 1 && (b % 1 === 0)) {
          const bDist = bLen * (0.72 + rng() * 0.24);
          const bx = cosA * bDist + (rng() - 0.5) * 0.25;
          const bz = sinA * bDist + (rng() - 0.5) * 0.25;
          const by = yBase - droop * bDist * 0.46 - 0.55;
          const br = (0.20 + (1 - f) * 0.12) * (0.85 + rng() * 0.35);
          const orb = G.tx(G.sphere(br, 10, 8), bx, by, bz);
          const pick = rng();
          if (pick < 0.42) redBaubles.push(orb);
          else if (pick < 0.64) redMatteBaubles.push(orb);
          else goldBaubles.push(orb);
        }

        // Giant plush burgundy velvet ribbon bows tucked rhythmically around the snowy tree!
        if (t >= 1 && t <= totalTiers - 3 && b % Math.max(2, Math.floor(branchCount / 3)) === (t % 2)) {
          const bowDist = bLen * 0.88;
          const bx = cosA * bowDist;
          const bz = sinA * bowDist;
          const by = yBase - droop * bowDist * 0.44 - 0.16;
          const bow = G.velvetBow(0.72 + (1 - f) * 0.45, 0.18);
          G.tx(bow, bx, by, bz, 0.12, Math.atan2(bx, bz), 0);
          bowGeos.push(bow);
        }
      }

      // Smooth silky golden garland swags looping softly between neighboring branch tips
      if (t >= 1 && t < totalTiers - 1 && tierTips.length >= 4) {
        for (let i = 0; i < tierTips.length; i++) {
          const p0 = tierTips[i];
          const p1 = tierTips[(i + 1) % tierTips.length];
          const pts = [];
          const gSegs = 12;
          for (let s = 0; s <= gSegs; s++) {
            const u = s / gSegs;
            const mx = p0.x + (p1.x - p0.x) * u;
            const mz = p0.z + (p1.z - p0.z) * u;
            const sag = Math.sin(u * Math.PI) * (0.28 + (1 - f) * 0.24);
            const my = p0.y + (p1.y - p0.y) * u - sag;
            pts.push(new THREE.Vector3(mx, my, mz));
            if (s === 3 || s === 6 || s === 9) {
              fairy.addLight(cx + mx, baseY + my, cz + mz, [4.0, 2.55, 0.95], 0.20, rng() * 6.28, 3.1);
            }
          }
          garlandGeos.push(G.tube(pts, 0.048 + (1 - f) * 0.025, 6));
        }
      }
    }

    // Top spire tip spruce tuft
    const topCone = G.tx(G.cone(0.68, 2.4, 8), 0, 22.8, 0);
    midBoughs.push(topCone);
    snowCushions.push(G.tx(G.snowBlob(0.45, 0.36, 0.45, 991, 8, 6), 0, 23.2, 0));

    // Merge & add all spruce tree layers
    if (deepBoughs.length) treeGrp.add(new THREE.Mesh(G.merge(deepBoughs), M.pineDeep));
    if (midBoughs.length) treeGrp.add(new THREE.Mesh(G.merge(midBoughs), M.pineMid));
    if (snowCushions.length) treeGrp.add(new THREE.Mesh(G.merge(snowCushions), M.snow));
    if (redBaubles.length) treeGrp.add(new THREE.Mesh(G.merge(redBaubles), M.crimsonGloss));
    if (redMatteBaubles.length) treeGrp.add(new THREE.Mesh(G.merge(redMatteBaubles), M.crimsonMatte));
    if (goldBaubles.length) treeGrp.add(new THREE.Mesh(G.merge(goldBaubles), M.champagneGloss));
    if (bowGeos.length) treeGrp.add(new THREE.Mesh(G.merge(bowGeos), M.burgundyVelvet));
    if (garlandGeos.length) treeGrp.add(new THREE.Mesh(G.merge(garlandGeos), M.brassGold));

    // 3. Sculpted Radiant 3D Bethlehem Star crowning the spire (y = 24.55m)!
    const starGrp = new THREE.Group();
    starGrp.position.set(0, 24.55, 0);
    // Double crossed 8-point brass + glowing HDR inner star so it looks sharp from EVERY 360° angle!
    const starOuter1 = new THREE.Mesh(G.star3D(1.55, 0.56, 0.34, 8), M.brassGold);
    const starOuter2 = new THREE.Mesh(G.star3D(1.55, 0.56, 0.34, 8), M.brassGold);
    starOuter2.rotation.y = Math.PI * 0.5;
    const starCore1 = new THREE.Mesh(G.star3D(1.22, 0.44, 0.38, 8), M.hdrBrightGold);
    const starCore2 = new THREE.Mesh(G.star3D(1.22, 0.44, 0.38, 8), M.hdrBrightGold);
    starCore2.rotation.y = Math.PI * 0.5;
    starGrp.add(starOuter1, starOuter2, starCore1, starCore2);
    // Central HDR glowing star halo orb
    fairy.addLight(cx, baseY + 24.55, cz, [6.5, 4.4, 1.8], 1.55, 0.0, 1.8);
    treeGrp.add(starGrp);
    addAnim((dt, t) => {
      starGrp.rotation.y = t * 0.28;
      const pulse = 1.0 + 0.04 * Math.sin(t * 2.6);
      starGrp.scale.setScalar(pulse);
    });

    // 4. Snow-Capped Rustic Round Timber Log Low Fence + Pine & Red-Berry Garland Perimeter (r = 8.45m)
    const fenceR = 8.45;
    const posts = 28;
    const logGeos = [], fenceSnowGeos = [], fencePineGeos = [], fenceBerryGeos = [];
    for (let i = 0; i < posts; i++) {
      const a0 = (i / posts) * Math.PI * 2;
      const a1 = ((i + 1) / posts) * Math.PI * 2;
      const px0 = Math.cos(a0) * fenceR, pz0 = Math.sin(a0) * fenceR;
      const px1 = Math.cos(a1) * fenceR, pz1 = Math.sin(a1) * fenceR;
      // Leave a natural welcoming 2.4m photo entry gap on the South face (+Z)
      const isGap = (a0 > Math.PI * 0.43 && a0 < Math.PI * 0.57);
      // Vertical rustic timber log post + snow cap
      logGeos.push(G.tx(G.cylinder(0.11, 0.13, 1.12, 8), px0, 0.56, pz0));
      fenceSnowGeos.push(G.tx(G.snowBlob(0.14, 0.08, 0.14, 600 + i, 7, 5), px0, 1.14, pz0));

      if (!isGap) {
        const mx = (px0 + px1) * 0.5, mz = (pz0 + pz1) * 0.5;
        const segLen = Math.hypot(px1 - px0, pz1 - pz0);
        const yaw = Math.atan2(px1 - px0, pz1 - pz0);
        // Two horizontal split-log rails
        for (const ry of [0.42, 0.86]) {
          logGeos.push(G.tx(G.cylinder(0.065, 0.065, segLen + 0.08, 7), mx, ry, mz, Math.PI * 0.5, yaw, 0));
        }
        // Sculpted snow pillow atop top rail
        fenceSnowGeos.push(G.tx(G.snowBlob(0.11, 0.075, segLen * 0.52, 700 + i, 7, 5), mx, 0.94, mz, 0, yaw, 0));
        // Draped evergreen pine & red-berry swag along the outer fence rail!
        const swagPts = [];
        for (let s = 0; s <= 5; s++) {
          const u = s / 5;
          const sx = px0 + (px1 - px0) * u;
          const sz = pz0 + (pz1 - pz0) * u;
          const out = 1.02;
          const sy = 0.86 - Math.sin(u * Math.PI) * 0.34;
          swagPts.push(new THREE.Vector3(sx * out, sy, sz * out));
          if (s === 2 || s === 3) {
            fenceBerryGeos.push(G.tx(G.sphere(0.055, 6, 5), sx * 1.035, sy - 0.02, sz * 1.035));
            fairy.addLight(cx + sx * 1.035, baseY + sy, cz + sz * 1.035, [3.8, 2.2, 0.8], 0.18, i * 0.5 + s, 2.8);
          }
        }
        fencePineGeos.push(G.tube(swagPts, 0.11, 6));
      }
    }
    treeGrp.add(new THREE.Mesh(G.merge(logGeos), M.logTimber));
    treeGrp.add(new THREE.Mesh(G.merge(fenceSnowGeos), M.snow));
    treeGrp.add(new THREE.Mesh(G.merge(fencePineGeos), M.pineDeep));
    treeGrp.add(new THREE.Mesh(G.merge(fenceBerryGeos), M.berryRed));

    // 5. 46 Stacked Wrapped Christmas Gift Boxes (kraft, tartan, burgundy, forest, candy-stripe)
    //    with crossed gold/red ribbons, 3D bows, and fresh snow nestled in the bow folds!
    const giftBuckets = M.giftMats.map(() => []);
    const ribbonGold = [], ribbonRed = [], giftSnow = [];
    for (let i = 0; i < 46; i++) {
      const ang = rng() * Math.PI * 2;
      const dist = i < 34 ? (1.6 + rng() * 5.6) : (7.8 + rng() * 1.9);
      // Avoid blocking the south center photo gap slightly
      const gx = Math.cos(ang) * dist;
      const gz = Math.sin(ang) * dist;
      const bw = 0.65 + rng() * 1.15;
      const bh = 0.52 + rng() * 1.05;
      const bd = 0.65 + rng() * 1.10;
      const stacked = i % 5 === 0 ? 0.58 : 0.0;
      const gy = stacked + bh * 0.5;
      const rotY = rng() * Math.PI * 2;
      const matIdx = i % M.giftMats.length;

      giftBuckets[matIdx].push(G.tx(G.box(bw, bh, bd), gx, gy, gz, 0, rotY, 0));
      const ribTarget = (matIdx === 1 || matIdx === 4) ? ribbonGold : ribbonRed;
      // Crossed vertical & top ribbons
      ribTarget.push(G.tx(G.box(bw + 0.03, bh + 0.03, 0.11), gx, gy, gz, 0, rotY, 0));
      ribTarget.push(G.tx(G.box(0.11, bh + 0.03, bd + 0.03), gx, gy, gz, 0, rotY, 0));
      // Plush top ribbon bow
      const gBow = G.velvetBow(0.32 + bw * 0.14, 0.05);
      G.tx(gBow, gx, gy + bh * 0.5 + 0.06, gz, -Math.PI * 0.45, rotY, 0);
      ribTarget.push(gBow);
      // Fresh snow tucked into the top & bow folds!
      giftSnow.push(G.tx(G.snowBlob(bw * 0.36, 0.07 + rng() * 0.06, bd * 0.36, 800 + i, 7, 5),
        gx + WIND_DIR.x * 0.08, gy + bh * 0.5 + 0.04, gz + WIND_DIR.z * 0.08, 0, rotY, 0));
    }
    giftBuckets.forEach((arr, idx) => {
      if (arr.length) treeGrp.add(new THREE.Mesh(G.merge(arr), M.giftMats[idx]));
    });
    if (ribbonGold.length) treeGrp.add(new THREE.Mesh(G.merge(ribbonGold), M.brassGold));
    if (ribbonRed.length) treeGrp.add(new THREE.Mesh(G.merge(ribbonRed), M.burgundyVelvet));
    if (giftSnow.length) treeGrp.add(new THREE.Mesh(G.merge(giftSnow), M.snow));

    // 6. 6 Upward Warm-Amber Ground Spotlights projecting visible Volumetric Light Cones up into the snowy crown!
    const spotHousing = [], spotLenses = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      const sx = Math.cos(a) * 9.8, sz = Math.sin(a) * 9.8;
      // Ground fixture angled inward toward tree crown
      spotHousing.push(G.tx(G.cylinder(0.16, 0.22, 0.42, 10), sx, 0.24, sz));
      spotLenses.push(G.tx(G.sphere(0.14, 8, 6), sx, 0.46, sz));
      fairy.addLight(cx + sx, baseY + 0.52, cz + sz, [4.6, 2.75, 1.05], 0.55, i * 1.1, 1.6);

      // Soft translucent upward volumetric beam cutting through blizzard snow!
      const beamH = 18.5;
      const beamGeo = G.cylinder(3.4, 0.22, beamH, 16, true);
      const beamMesh = new THREE.Mesh(beamGeo, M.uplightBeamMat);
      // Tilt inward toward upper tree core
      const tiltRad = 0.34;
      const midX = sx - Math.cos(a) * Math.sin(tiltRad) * (beamH * 0.5);
      const midZ = sz - Math.sin(a) * Math.sin(tiltRad) * (beamH * 0.5);
      beamMesh.position.set(midX, 0.42 + Math.cos(tiltRad) * (beamH * 0.5), midZ);
      beamMesh.lookAt(cx, baseY + 18.0, cz);
      beamMesh.rotateX(Math.PI * 0.5);
      beamMesh.renderOrder = 14;
      treeGrp.add(beamMesh);
    }
    treeGrp.add(new THREE.Mesh(G.merge(spotHousing), M.darkIron));
    treeGrp.add(new THREE.Mesh(G.merge(spotLenses), M.hdrBrightGold));

    // 7. Scattered fallen red berries & pine needles on the snow outside the fence!
    const fallenBerries = [], fallenNeedles = [];
    for (let i = 0; i < 42; i++) {
      const a = rng() * Math.PI * 2;
      const d = 8.8 + rng() * 4.5;
      fallenBerries.push(G.tx(G.sphere(0.045, 5, 4), Math.cos(a) * d, 0.04, Math.sin(a) * d));
      if (i % 2 === 0) {
        fallenNeedles.push(G.tx(G.box(0.28, 0.03, 0.06), Math.cos(a) * (d + 0.3), 0.03, Math.sin(a) * (d + 0.3), 0, rng() * 6.28, 0));
      }
    }
    treeGrp.add(new THREE.Mesh(G.merge(fallenBerries), M.berryRed));
    treeGrp.add(new THREE.Mesh(G.merge(fallenNeedles), M.pineDeep));
  }

  // =========================================================================
  // ZONE B: Steaming Cozy Christmas Chalet Market & Hot Drink Stalls
  //         (6 fully detailed dark-walnut wooden chalets with rising wind-swept steam!)
  // =========================================================================
  function buildChalet(ctx, opts) {
    const { THREE, root, G, T, M, steam, fairy, makeRng, addAnim, WIND_DIR } = ctx;
    const { x, y, z, rotY = 0, variant = 0, hasPostbox = false, hasBrazier = true } = opts;
    const rng = makeRng(4500 + variant * 137);

    const grp = new THREE.Group();
    grp.name = `christmas-chalet-${variant}`;
    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    root.add(grp);

    const Wc = 4.4, Dc = 2.9, wallH = 2.65, ridgeH = 4.15;
    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    const toWorld = (lx, ly, lz) => [
      x + lx * cosR + lz * sinR,
      y + ly,
      z - lx * sinR + lz * cosR,
    ];

    // 1. Dark walnut timber cabin body with OPEN serving counter window on Front (+Z)!
    const woodGeos = [];
    // Floor deck + stone plinth
    woodGeos.push(G.tx(G.box(Wc + 0.36, 0.18, Dc + 0.52), 0, 0.09, 0.08));
    // Back wall, Left wall, Right wall
    woodGeos.push(G.tx(G.box(Wc, wallH, 0.16), 0, wallH * 0.5 + 0.16, -Dc * 0.5 + 0.08));
    woodGeos.push(G.tx(G.box(0.16, wallH, Dc), -Wc * 0.5 + 0.08, wallH * 0.5 + 0.16, 0));
    woodGeos.push(G.tx(G.box(0.16, wallH, Dc),  Wc * 0.5 - 0.08, wallH * 0.5 + 0.16, 0));
    // Front lower counter apron (0..1.08m) + left/right corner posts + upper lintel beam
    woodGeos.push(G.tx(G.box(Wc, 1.02, 0.18), 0, 0.67, Dc * 0.5 - 0.09));
    woodGeos.push(G.tx(G.box(0.46, wallH, 0.22), -Wc * 0.5 + 0.23, wallH * 0.5 + 0.16, Dc * 0.5 - 0.11));
    woodGeos.push(G.tx(G.box(0.46, wallH, 0.22),  Wc * 0.5 - 0.23, wallH * 0.5 + 0.16, Dc * 0.5 - 0.11));
    woodGeos.push(G.tx(G.box(Wc, 0.42, 0.24), 0, wallH - 0.05, Dc * 0.5 - 0.11));
    // Wide exterior timber serving counter shelf protruding outward (+Z)
    woodGeos.push(G.tx(G.box(Wc - 0.45, 0.10, 0.64), 0, 1.18, Dc * 0.5 + 0.14));
    // Gable triangular wall infills on Left & Right ends
    for (const sx of [-Wc * 0.5 + 0.09, Wc * 0.5 - 0.09]) {
      for (let step = 0; step < 5; step++) {
        const sf = step / 5;
        const sw = Dc * (1 - sf * 0.88);
        woodGeos.push(G.tx(G.box(0.14, 0.30, sw), sx, wallH + 0.28 + step * 0.27, 0));
      }
    }
    // Steep overhanging pitched gable roof planks (front slope + back slope)
    const roofSlopeW = Wc + 0.96;
    const slopeLen = Math.hypot(Dc * 0.5 + 0.65, ridgeH - wallH);
    const slopeAng = Math.atan2(ridgeH - wallH, Dc * 0.5 + 0.65);
    woodGeos.push(G.tx(G.box(roofSlopeW, 0.14, slopeLen), 0, (wallH + ridgeH) * 0.5 + 0.04, (Dc * 0.5 + 0.65) * 0.5, slopeAng, 0, 0));
    woodGeos.push(G.tx(G.box(roofSlopeW, 0.14, slopeLen), 0, (wallH + ridgeH) * 0.5 + 0.04, -(Dc * 0.5 + 0.65) * 0.5, -slopeAng, 0, 0));
    // Interior wooden shelf along back wall
    woodGeos.push(G.tx(G.box(Wc - 0.5, 0.08, 0.42), 0, 1.65, -Dc * 0.5 + 0.38));
    grp.add(new THREE.Mesh(G.merge(woodGeos), M.darkWalnut));

    // 2. Warm Glowing Interior Backdrop (makes the open chalet counter radiate cozy golden firelight!)
    const backGlow = new THREE.Mesh(G.box(Wc - 0.48, wallH - 0.35, 0.08), M.hdrWarmInterior);
    backGlow.position.set(0, wallH * 0.5 + 0.15, -Dc * 0.5 + 0.22);
    grp.add(backGlow);

    // 3. Smooth Continuous Sculpted Overhanging Snow Blanket on Pitched Roof + Delicate Crystal Eave Icicles!
    const roofSnow = [];
    // Continuous smooth overhanging snow slabs on both roof slopes
    roofSnow.push(G.tx(G.box(roofSlopeW + 0.14, 0.24, slopeLen + 0.16), 0, (wallH + ridgeH) * 0.5 + 0.19, (Dc * 0.5 + 0.65) * 0.5, slopeAng, 0, 0));
    roofSnow.push(G.tx(G.box(roofSlopeW + 0.14, 0.24, slopeLen + 0.16), 0, (wallH + ridgeH) * 0.5 + 0.19, -(Dc * 0.5 + 0.65) * 0.5, -slopeAng, 0, 0));
    // Smooth continuous snow ridge cylinder & gentle soft overhanging eave lips (NO separate spherical beads!)
    roofSnow.push(G.tx(G.cylinder(0.20, 0.20, roofSlopeW + 0.14, 10), 0, ridgeH + 0.16, 0, 0, 0, Math.PI * 0.5));
    roofSnow.push(G.tx(G.cylinder(0.14, 0.16, roofSlopeW + 0.14, 10), 0, wallH + 0.02, Dc * 0.5 + 0.62, 0, 0, Math.PI * 0.5));
    roofSnow.push(G.tx(G.cylinder(0.14, 0.16, roofSlopeW + 0.14, 10), 0, wallH + 0.02, -(Dc * 0.5 + 0.62), 0, 0, Math.PI * 0.5));
    // Soft organic wind-drifted snow mounds blended seamlessly on the eave
    for (let i = 0; i <= 4; i++) {
      const rx = -roofSlopeW * 0.38 + (i / 4) * roofSlopeW * 0.76;
      roofSnow.push(G.tx(G.snowBlob(0.75, 0.13, 0.26, 200 + variant * 20 + i, 8, 5), rx, wallH + 0.04, Dc * 0.5 + 0.56));
    }
    grp.add(new THREE.Mesh(G.merge(roofSnow), M.snow));

    // Gleaming delicate crystal icicles hanging organically along front & back eaves!
    const icicleGeos = [];
    for (const ez of [Dc * 0.5 + 0.62, -(Dc * 0.5 + 0.62)]) {
      for (let i = 0; i < 24; i++) {
        const ix = -roofSlopeW * 0.47 + (i / 23) * roofSlopeW * 0.94 + (rng() - 0.5) * 0.12;
        const ilen = 0.18 + Math.pow(rng(), 1.3) * 0.46;
        icicleGeos.push(G.tx(G.cone(0.016 + ilen * 0.045, ilen, 5), ix, wallH - 0.04 - ilen * 0.5, ez, Math.PI, 0, 0));
      }
    }
    grp.add(new THREE.Mesh(G.merge(icicleGeos), M.iceCrystal));

    // 4. Deep Burgundy / Forest-Green Canvas Awning Gently Fluttering in the Blizzard Wind!
    const awningMat = variant % 2 === 0 ? M.awningRed : M.awningGreen;
    const awningGrp = new THREE.Group();
    awningGrp.position.set(0, wallH - 0.08, Dc * 0.5 + 0.08);
    const awMain = G.tx(G.box(Wc - 0.3, 0.04, 1.05), 0, -0.18, 0.52, 0.38, 0, 0);
    // Scalloped front canvas valance flap
    const awFlap = G.tx(G.box(Wc - 0.3, 0.28, 0.04), 0, -0.48, 0.98);
    const awSnow = G.tx(G.snowBlob((Wc - 0.5) * 0.48, 0.07, 0.36, 400 + variant, 8, 5), 0, -0.11, 0.46, 0.38, 0, 0);
    awningGrp.add(new THREE.Mesh(G.merge([awMain, awFlap]), awningMat));
    awningGrp.add(new THREE.Mesh(awSnow, M.snow));
    grp.add(awningGrp);
    addAnim((dt, t) => {
      awningGrp.rotation.x = Math.sin(t * 3.1 + variant * 1.7) * 0.032 + Math.sin(t * 6.4 + variant) * 0.012;
    });

    // 5. Lush Evergreen Pine, Red Berry & Vintage Edison Tungsten Bulb Garland across the Front Eave!
    const eavePine = [], eaveBerries = [], eaveBows = [], bulbGeos = [];
    const garlandPts = [];
    for (let s = 0; s <= 12; s++) {
      const u = s / 12;
      const gx = -(Wc * 0.5 + 0.15) + u * (Wc + 0.30);
      const sag = Math.sin(u * Math.PI * 2) * 0.12;
      const gy = wallH - 0.14 - Math.abs(sag);
      garlandPts.push(new THREE.Vector3(gx, gy, Dc * 0.5 + 0.18));
      if (s % 2 === 1) {
        eaveBerries.push(G.tx(G.sphere(0.055, 6, 5), gx, gy - 0.04, Dc * 0.5 + 0.24));
      }
      // Hanging vintage warm tungsten Edison bulbs!
      if (s > 0 && s < 12) {
        bulbGeos.push(G.tx(G.sphere(0.055, 7, 6), gx, gy - 0.16, Dc * 0.5 + 0.22));
        const [wx, wy, wz] = toWorld(gx, gy - 0.16, Dc * 0.5 + 0.22);
        fairy.addLight(wx, wy, wz, [4.6, 2.55, 0.85], 0.36, s * 0.7 + variant, 2.2);
      }
    }
    eavePine.push(G.pineGarland(garlandPts, 0.14, 700 + variant));
    // Two festive burgundy velvet bows at the front corners + crisp wreath hanging cleanly on the front awning valance (ZERO roof overlap!)
    eaveBows.push(G.tx(G.velvetBow(0.48, 0.14), -Wc * 0.43, wallH - 0.26, Dc * 0.5 + 0.28));
    eaveBows.push(G.tx(G.velvetBow(0.48, 0.14),  Wc * 0.43, wallH - 0.26, Dc * 0.5 + 0.28));
    eavePine.push(G.tx(G.pineWreath(0.28, 0.09, 750 + variant), 0, wallH - 0.42, Dc * 0.5 + 1.12));
    eaveBows.push(G.tx(G.velvetBow(0.32, 0.08), 0, wallH - 0.66, Dc * 0.5 + 1.18));
    // 5b. 360-Degree Cozy Rear & Gable Wall Dressing (warm frosted rear lattice window + feathered pine wreath + fairy lights so chalets look gorgeous from BEHIND too!)
    const rearWinFrame = G.merge([
      G.tx(G.box(1.22, 0.92, 0.08), 0, 1.72, -Dc * 0.5 - 0.03),
      G.tx(G.box(1.36, 0.09, 0.18), 0, 1.24, -Dc * 0.5 - 0.07), // Window sill
    ]);
    grp.add(new THREE.Mesh(rearWinFrame, M.logTimber));
    grp.add(new THREE.Mesh(G.tx(G.box(1.06, 0.76, 0.05), 0, 1.72, -Dc * 0.5 - 0.06), M.hdrWarmInterior));
    // Crossed wooden mullions on rear window + snow sill + festive rear wreath & rear eave bulbs!
    grp.add(new THREE.Mesh(G.merge([
      G.tx(G.box(0.05, 0.78, 0.07), 0, 1.72, -Dc * 0.5 - 0.08),
      G.tx(G.box(1.08, 0.05, 0.07), 0, 1.72, -Dc * 0.5 - 0.08),
    ]), M.darkWalnut));
    grp.add(new THREE.Mesh(G.tx(G.snowBlob(0.64, 0.06, 0.10, 480 + variant, 7, 4), 0, 1.32, -Dc * 0.5 - 0.10), M.snow));
    eavePine.push(G.tx(G.pineWreath(0.32, 0.10, 770 + variant), -1.35, 1.78, -Dc * 0.5 - 0.06, 0, Math.PI, 0));
    eavePine.push(G.tx(G.pineWreath(0.32, 0.10, 780 + variant),  1.35, 1.78, -Dc * 0.5 - 0.06, 0, Math.PI, 0));
    eaveBows.push(G.tx(G.velvetBow(0.34, 0.08), -1.35, 1.50, -Dc * 0.5 - 0.14, 0, Math.PI, 0));
    eaveBows.push(G.tx(G.velvetBow(0.34, 0.08),  1.35, 1.50, -Dc * 0.5 - 0.14, 0, Math.PI, 0));
    for (let s = 1; s <= 7; s++) {
      const rx = -Wc * 0.46 + (s / 8) * Wc * 0.92;
      const [wx, wy, wz] = toWorld(rx, wallH - 0.14, -Dc * 0.5 - 0.22);
      fairy.addLight(wx, wy, wz, [4.3, 2.45, 0.86], 0.28, s * 0.8 + variant, 2.4);
    }
    grp.add(new THREE.Mesh(G.merge(eavePine), M.pineDeep));
    grp.add(new THREE.Mesh(G.merge(eaveBerries), M.berryRed));
    grp.add(new THREE.Mesh(G.merge(eaveBows), M.burgundyVelvet));
    grp.add(new THREE.Mesh(G.merge(bulbGeos), M.hdrBrightGold));

    // 6. CLOSEUP-WORTHY SERVING COUNTER MICRO-PROPS!
    const counterY = 1.24;
    const counterZ = Dc * 0.5 + 0.16;
    // (a) Gleaming Antique Brass Hot-Drink Samovar / Mulled Wine Kettle (-1.15 on counter)
    const brassGeos = [];
    brassGeos.push(G.tx(G.cylinder(0.22, 0.26, 0.54, 14), -1.15, counterY + 0.27, counterZ));
    brassGeos.push(G.tx(G.sphere(0.22, 12, 8), -1.15, counterY + 0.54, counterZ, 0, 0, 0, 1, 0.65, 1));
    brassGeos.push(G.tx(G.cylinder(0.05, 0.05, 0.14, 8), -1.15, counterY + 0.68, counterZ));
    brassGeos.push(G.tx(G.cylinder(0.025, 0.025, 0.18, 6), -1.15, counterY + 0.20, counterZ + 0.26, Math.PI * 0.45, 0, 0));
    // Brass tabletop lantern on right side (+1.35)
    brassGeos.push(G.tx(G.cylinder(0.12, 0.14, 0.06, 8), 1.35, counterY + 0.03, counterZ));
    brassGeos.push(G.tx(G.cone(0.16, 0.12, 8), 1.35, counterY + 0.36, counterZ));
    grp.add(new THREE.Mesh(G.merge(brassGeos), M.brassGold));
    const lanternCore = new THREE.Mesh(G.tx(G.cylinder(0.085, 0.085, 0.24, 8), 1.35, counterY + 0.18, counterZ), M.hdrBrightGold);
    grp.add(lanternCore);
    const [ltX, ltY, ltZ] = toWorld(1.35, counterY + 0.20, counterZ);
    fairy.addLight(ltX, ltY, ltZ, [4.8, 2.8, 1.0], 0.42, variant, 2.0);

    // (b) Stacked Pyramid of Red-and-White Snowflake Christmas Paper Cups! (-0.35 on counter)
    const cupGeos = [];
    for (let row = 0; row < 3; row++) {
      const cnt = 3 - row;
      for (let c = 0; c < cnt; c++) {
        const cxOff = -0.38 + (c - (cnt - 1) * 0.5) * 0.14;
        cupGeos.push(G.tx(G.cylinder(0.055, 0.042, 0.14, 10), cxOff, counterY + 0.07 + row * 0.135, counterZ + 0.04));
      }
    }
    grp.add(new THREE.Mesh(G.merge(cupGeos), M.cupMat));

    // (c) Glass Jars packed with Cinnamon Sticks & Fluffy White Marshmallows (+0.32 & +0.62)
    const jarGlass = [], marshGeos = [], cinnGeos = [];
    jarGlass.push(G.tx(G.cylinder(0.11, 0.11, 0.28, 10), 0.30, counterY + 0.14, counterZ));
    jarGlass.push(G.tx(G.cylinder(0.10, 0.10, 0.26, 10), 0.60, counterY + 0.13, counterZ));
    for (let m = 0; m < 10; m++) {
      marshGeos.push(G.tx(G.sphere(0.036, 6, 5), 0.30 + (rng() - 0.5) * 0.10, counterY + 0.06 + rng() * 0.16, counterZ + (rng() - 0.5) * 0.10));
    }
    for (let c = 0; c < 6; c++) {
      cinnGeos.push(G.tx(G.cylinder(0.014, 0.014, 0.20, 6), 0.60 + (rng() - 0.5) * 0.08, counterY + 0.12, counterZ + (rng() - 0.5) * 0.08, (rng() - 0.5) * 0.3, 0, (rng() - 0.5) * 0.3));
    }
    grp.add(new THREE.Mesh(G.merge(jarGlass), M.glassClear));
    grp.add(new THREE.Mesh(G.merge(marshGeos), M.snow));
    grp.add(new THREE.Mesh(G.merge(cinnGeos), M.logTimber));

    // (d) Glowing Roasted-Chestnut Charcoal Stove right beside counter (+1.95, 0, +1.55)
    const stoveGeo = G.merge([
      G.tx(G.cylinder(0.32, 0.28, 0.78, 12), 1.95, 0.39, Dc * 0.5 + 0.32),
      G.tx(G.cylinder(0.38, 0.34, 0.14, 12), 1.95, 0.84, Dc * 0.5 + 0.32),
    ]);
    grp.add(new THREE.Mesh(stoveGeo, M.darkIron));
    const emberDisc = new THREE.Mesh(G.tx(G.cylinder(0.31, 0.31, 0.06, 12), 1.95, 0.90, Dc * 0.5 + 0.32), M.hdrEmber);
    grp.add(emberDisc);
    const [emX, emY, emZ] = toWorld(1.95, 0.95, Dc * 0.5 + 0.32);
    fairy.addLight(emX, emY, emZ, [5.0, 1.55, 0.32], 0.48, variant * 2.1, 4.5);

    // (e) Hand-Chalked Wooden Menu Blackboard (A-frame standing outside left + hanging fascia menu!)
    const menuMat = new THREE.MeshStandardMaterial({
      map: T.chalkMenu(variant), roughness: 0.75, metalness: 0.0,
      emissive: "#ffe2b0", emissiveMap: T.chalkMenu(variant), emissiveIntensity: 0.28,
    });
    const menuBoard = new THREE.Mesh(G.box(0.84, 1.08, 0.06), menuMat);
    menuBoard.position.set(-Wc * 0.5 - 0.55, 0.64, Dc * 0.5 + 0.62);
    menuBoard.rotation.set(-0.16, 0.24, 0);
    grp.add(menuBoard);
    const aBack = new THREE.Mesh(G.tx(G.box(0.82, 1.06, 0.05), -Wc * 0.5 - 0.55, 0.62, Dc * 0.5 + 0.26, 0.16, 0.24, 0), M.darkWalnut);
    grp.add(aBack);
    grp.add(new THREE.Mesh(G.tx(G.snowBlob(0.44, 0.07, 0.12, 510 + variant, 7, 5), -Wc * 0.5 - 0.55, 1.18, Dc * 0.5 + 0.44, 0, 0.24, 0), M.snow));

    // (f) Optional Snow-Topped Vintage Crimson Christmas Postbox (邮筒)!
    if (hasPostbox) {
      const pbX = -Wc * 0.5 - 1.35, pbZ = Dc * 0.5 + 0.15;
      const pbBody = G.merge([
        G.tx(G.cylinder(0.28, 0.32, 1.28, 14), pbX, 0.64, pbZ),
        G.tx(G.sphere(0.30, 12, 8), pbX, 1.28, pbZ, 0, 0, 0, 1, 0.55, 1),
        G.tx(G.cylinder(0.34, 0.34, 0.07, 14), pbX, 1.24, pbZ),
      ]);
      grp.add(new THREE.Mesh(pbBody, M.postboxRed));
      grp.add(new THREE.Mesh(G.tx(G.box(0.24, 0.05, 0.06), pbX, 1.04, pbZ + 0.28), M.darkIron));
      grp.add(new THREE.Mesh(G.tx(G.snowBlob(0.32, 0.13, 0.32, 550 + variant, 8, 6), pbX, 1.46, pbZ), M.snow));
    }

    // (g) Glowing Patio Fire-Brazier / Warm Standing Heater beside chalet!
    if (hasBrazier) {
      const brX = Wc * 0.5 + 1.15, brZ = Dc * 0.5 + 0.78;
      const brBody = G.merge([
        G.tx(G.cylinder(0.36, 0.16, 0.42, 10), brX, 0.78, brZ),
        G.tx(G.cylinder(0.06, 0.08, 0.68, 8), brX, 0.34, brZ),
        G.tx(G.cylinder(0.28, 0.32, 0.08, 10), brX, 0.04, brZ),
      ]);
      grp.add(new THREE.Mesh(brBody, M.darkIron));
      grp.add(new THREE.Mesh(G.tx(G.sphere(0.28, 8, 6), brX, 0.96, brZ, 0, 0, 0, 1, 0.55, 1), M.hdrEmber));
      const [bx, by, bz] = toWorld(brX, 1.08, brZ);
      fairy.addLight(bx, by, bz, [5.2, 1.75, 0.38], 0.58, variant * 3.3, 5.2);
      // Rising heat mist from the brazier
      steam.addEmitter(bx, by + 0.10, bz, { count: 16, scale: 0.58, height: 2.6, speed: 0.42, warmth: 1.0 });
    }

    // 7. SIGNATURE KILLER ANCHOR: Thick Billowing Milky-Amber Hot-Drink & Chestnut-Stove Steam Plumes
    //    rising generously out from under the wooden eaves and bending sharply downwind into the blizzard!
    const [ketX, ketY, ketZ] = toWorld(-1.15, counterY + 0.74, counterZ);
    steam.addEmitter(ketX, ketY, ketZ, { count: 42, scale: 1.08, height: 3.6, speed: 0.34, warmth: 1.0 });
    const [stX, stY, stZ] = toWorld(1.95, 1.02, Dc * 0.5 + 0.32);
    steam.addEmitter(stX, stY, stZ, { count: 48, scale: 1.24, height: 4.3, speed: 0.36, warmth: 0.96 });
  }

  function buildChristmasMarkets(ctx) {
    // 1. Sports Field Christmas Wonderland Market Row (4 steaming wooden chalets curving warmly toward the 24m Tree!)
    const sportsChalets = [
      { x: -16.5, y: 0.17, z: -55.5, rotY:  2.66, variant: 0, hasPostbox: true,  hasBrazier: true },
      { x: -24.5, y: 0.17, z: -59.2, rotY:  2.36, variant: 1, hasPostbox: false, hasBrazier: true },
      { x:  23.5, y: 0.17, z: -55.5, rotY: -2.66, variant: 2, hasPostbox: true,  hasBrazier: true },
      { x:  31.5, y: 0.17, z: -59.2, rotY: -2.36, variant: 3, hasPostbox: false, hasBrazier: true },
    ];
    // 2. Dongpo Lake Scenic Waterfront Market (aligned cleanly along Library NE promenade & North Plaza, zero tree/rail overlap!)
    const lakeChalets = [
      { x: -175.8, y: 0.12, z: -38.2, rotY:  0.18, variant: 1, hasPostbox: true,  hasBrazier: true },
      { x: -144.2, y: 0.12, z: -37.2, rotY: -0.39, variant: 3, hasPostbox: false, hasBrazier: true },
    ];
    // 3. Central Campus Heart Chalet (facing ENE directly into the Office Plaza & glowing reindeer!)
    const centralChalets = [
      { x: -8.5, y: 0.12, z: 13.5, rotY: 1.25, variant: 0, hasPostbox: true, hasBrazier: true },
    ];
    // 4. Campus-Wide Sub-District Cozy Hot-Drink & Bakery Chalets (oriented cleanly toward main visitor sightlines!)
    const districtChalets = [
      { x: -42.5, y: 0.12, z:  33.0, rotY:  1.15, variant: 2, hasPostbox: true,  hasBrazier: true }, // Teaching 1/2 Courtyard facing East Arch!
      { x:  72.5, y: 0.10, z:  38.8, rotY: -1.55, variant: 0, hasPostbox: true,  hasBrazier: true }, // Dorms 1-2 Courtyard!
      { x: -26.0, y: 0.12, z: 122.2, rotY:  0.05, variant: 1, hasPostbox: true,  hasBrazier: true }, // Comprehensive North Plaza!
      { x: -209.5, y: 0.12, z: 66.5, rotY:  2.35, variant: 3, hasPostbox: false, hasBrazier: true }, // West Canteen & Pergola facing NW approach!
      { x:  98.5, y: 0.12, z: -108.0, rotY: -0.65, variant: 2, hasPostbox: true, hasBrazier: true }, // Training & Art Plaza facing SW plaza!
    ];
    for (const c of [...sportsChalets, ...lakeChalets, ...centralChalets, ...districtChalets]) {
      buildChalet(ctx, c);
    }
  }

  // =========================================================================
  // ZONE C: 6 Secondary Courtyard Christmas Trees + 7 Overhead Bistro Light Canopies
  //         + 7 Festive Pine-Wrapped Walkway Arches + Sports Field Corner Vignettes!
  // =========================================================================
  function buildCampusPlazasAndCanopies(ctx) {
    const { THREE, root, G, M, kit, fairy, steam } = ctx;

    // 1. Six Lush Multi-Tier Community Christmas Trees in EVERY Major Sub-Plaza!
    const plazaTrees = [
      { x:  -58.0, y: 0.12, z:   32.0, height: 6.8, radius: 2.35, gifts: 14, seed: 6101 }, // Teaching 1 & 2 Courtyard Heart!
      { x:    2.2, y: 0.12, z:  123.5, height: 7.0, radius: 2.40, gifts: 14, seed: 6102 }, // Comprehensive Rotunda Plaza!
      { x:   51.5, y: 0.10, z:   38.8, height: 6.2, radius: 2.15, gifts: 12, seed: 6103 }, // Dorms 1-2 Community Courtyard!
      { x: -226.5, y: 0.12, z:   68.5, height: 6.0, radius: 2.10, gifts: 12, seed: 6104 }, // West Canteen Courtyard!
      { x:   96.5, y: 0.12, z: -122.0, height: 6.6, radius: 2.25, gifts: 14, seed: 6105 }, // Training & Art Plaza!
      { x:  140.5, y: 0.14, z:  -70.5, height: 4.4, radius: 1.50, gifts:  6, seed: 6106 }, // East Gate Welcome South Tree!
      { x:  140.5, y: 0.14, z:  -84.5, height: 4.4, radius: 1.50, gifts:  6, seed: 6107 }, // East Gate Welcome North Tree!
    ];
    for (const pt of plazaTrees) {
      kit.addSpruce(pt.x, pt.y, pt.z, { height: pt.height, radius: pt.radius, gifts: pt.gifts, star: true, seed: pt.seed });
    }

    // 2. Overhead Cross-Street & Courtyard Warm Edison Bistro & Star Canopies (every wire anchored flush to REAL walls/palms!)
    // A. Teaching 1 & Teaching 2 Courtyard Overhead Starry Canopy — split cleanly to follow Teaching 2's exact U-shaped footprint!
    kit.addOverheadCanopy([-90.0, 20.3], [-72.5, 20.3], [-90.0, 44.1], [-72.5, 44.1], 7.35, {
      strands: 4, sag: 1.05, zigzag: true, stars: true, lanterns: true, seed: 6201,
    });
    kit.addOverheadCanopy([-71.0, 10.3], [-33.0, 10.3], [-71.0, 44.1], [-33.0, 44.1], 7.65, {
      strands: 8, sag: 1.45, zigzag: true, stars: true, lanterns: true, seed: 6211,
    });
    kit.addOverheadCanopy([-31.8, 15.8], [-24.6, 15.8], [-31.8, 44.1], [-24.6, 44.1], 7.35, {
      strands: 3, sag: 1.15, zigzag: true, stars: true, lanterns: false, seed: 6212,
    });
    // B. Dormitory 2 & 1 Courtyard Canopy!
    kit.addOverheadCanopy([35.0, 31.0], [87.0, 31.0], [35.0, 45.5], [87.0, 45.5], 6.85, {
      strands: 11, sag: 1.05, zigzag: true, stars: true, lanterns: true, seed: 6202,
    });
    // C. Dormitory 3 & 2 Cozy Alley Canopy!
    kit.addOverheadCanopy([36.0, 16.0], [87.0, 16.0], [36.0, 20.4], [87.0, 20.4], 6.35, {
      strands: 9, sag: 0.55, zigzag: true, stars: true, lanterns: false, seed: 6203,
    });
    // D. East Gate Grand Royal Palm Avenue Overhead Festival Canopy!
    kit.addOverheadCanopy([105.0, -82.4], [141.5, -82.4], [105.0, -72.2], [141.5, -72.2], 7.05, {
      strands: 9, sag: 0.85, zigzag: true, stars: true, lanterns: false, seed: 6204,
    });
    // E. East Boulevard 124m Twin Palm Avenue Overhead Canopy!
    kit.addOverheadCanopy([92.4, -46.0], [92.4, 76.0], [102.0, -46.0], [102.0, 76.0], 6.75, {
      strands: 18, sag: 0.78, zigzag: true, stars: true, lanterns: true, seed: 6205,
    });
    // F. Central North-South Main Promenade Canopy (Office South -> South Complex!)
    kit.addOverheadCanopy([-2.8, 52.0], [-2.8, 86.0], [10.2, 52.0], [10.2, 86.0], 6.75, {
      strands: 8, sag: 0.85, zigzag: true, stars: true, lanterns: false, seed: 6206,
    });
    // G. West Canteen Courtyard Cozy Bistro Canopy!
    kit.addOverheadCanopy([-248.0, 56.8], [-215.0, 56.8], [-248.0, 79.4], [-215.0, 79.4], 6.65, {
      strands: 8, sag: 1.15, zigzag: true, stars: true, lanterns: true, seed: 6207,
    });

    // 3. Seven Glowing Pine-Wrapped Festive Walkway Portal Arches!
    const arches = [
      { x:    4.7, y: 0.17, z:  -44.2, rotY: 0.0,            w: 6.4, h: 4.8 }, // Sports Stage -> 24m Tree Grand Entry Arch!
      { x:   49.5, y: 0.17, z:  -84.0, rotY: Math.PI * 0.5,  w: 5.8, h: 4.5 }, // East Gate -> 24m Tree Entry Arch!
      { x:  -26.5, y: 0.12, z:   32.5, rotY: Math.PI * 0.5,  w: 5.4, h: 4.2 }, // Teaching 1/2 Courtyard East Arch!
      { x:  -52.8, y: 0.12, z:   77.6, rotY: Math.PI * 0.5,  w: 4.4, h: 3.8 }, // Children's Playground Gate Arch!
      { x:  -15.5, y: 0.12, z:  120.0, rotY: 0.0,            w: 5.4, h: 4.2 }, // Comprehensive Courtyard North Arch!
      { x:   34.5, y: 0.10, z:   39.0, rotY: Math.PI * 0.5,  w: 5.0, h: 4.0 }, // Dormitory Courtyard West Entry Arch!
      { x: -200.4, y: 0.12, z:   59.4, rotY: 0.0,            w: 4.6, h: 3.8 }, // 44m Lakeside Pergola North Entry Arch!
    ];
    arches.forEach((a, i) => {
      kit.addFestiveArch(a.x, a.y, a.z, a.rotY, { width: a.w, height: a.h, seed: 6300 + i * 17 });
    });

    // 4. Sports Field Perimeter Cozy Lantern-Brazier & Mini-Tree Corner Islands (fills the open snowy pitch tastefully!)
    const fieldCorners = [
      [-26.0, -98.0], [33.0, -98.0], [-26.0, -70.0], [33.0, -70.0],
      [-4.0, -104.0], [11.0, -104.0],
    ];
    const brIron = [], brEmber = [];
    fieldCorners.forEach(([fx, fz], i) => {
      kit.addSpruce(fx, 0.17, fz, { height: 2.85, radius: 1.05, potted: true, gifts: 3, seed: 6400 + i });
      const bx = fx + (fx < 3.5 ? 1.85 : -1.85);
      brIron.push(G.tx(G.cylinder(0.32, 0.14, 0.38, 10), bx, 0.17 + 0.72, fz));
      brIron.push(G.tx(G.cylinder(0.05, 0.07, 0.62, 8), bx, 0.17 + 0.31, fz));
      brEmber.push(G.tx(G.sphere(0.24, 8, 6), bx, 0.17 + 0.90, fz, 0, 0, 0, 1, 0.55, 1));
      fairy.addLight(bx, 0.17 + 1.02, fz, [5.0, 1.8, 0.42], 0.52, i * 1.9, 4.4);
      steam.addEmitter(bx, 0.17 + 1.08, fz, { count: 12, scale: 0.48, height: 2.1, speed: 0.40, warmth: 1.0 });
    });
    root.add(new THREE.Mesh(G.merge(brIron), M.darkIron));
    root.add(new THREE.Mesh(G.merge(brEmber), M.hdrEmber));
  }

  W.registerBuilder((ctx) => {
    buildHeroChristmasTree(ctx);
    buildChristmasMarkets(ctx);
    buildCampusPlazasAndCanopies(ctx);
  });
})();
