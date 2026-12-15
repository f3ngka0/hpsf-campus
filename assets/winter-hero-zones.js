(function () {
  "use strict";

  const W = window.__HEPU_WINTER__;
  if (!W) return;

  // =========================================================================
  // ZONE A: Colossal 24m Realistic Snowy Norwegian Spruce Christmas Tree
  //         & Rustic Gift Plaza at Sports Field Center (3.505, -83.982)
  // =========================================================================
  function buildHeroChristmasTree(ctx) {
    const { THREE, root, G, T, M, fairy, makeRng, addAnim, WIND_DIR } = ctx;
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

    // 8. A single campus photo frame leaning against the tree fence, with a
    //    removable card and warm bulb border. It is furniture-scale and does
    //    not create a second building silhouette.
    const frame = new THREE.Group();
    frame.name = "tree-campus-photo-frame";
    frame.position.set(7.25, 0.17, -80.6);
    frame.rotation.y = -0.48;
    const fw = 2.75, fh = 2.15, ft = 0.16;
    const fWood = new THREE.Mesh(G.merge([
      G.tx(G.box(fw, ft, 0.12), 0, 0.10, 0),
      G.tx(G.box(fw, ft, 0.12), 0, fh, 0),
      G.tx(G.box(ft, fh, 0.12), -fw * 0.5, fh * 0.5, 0),
      G.tx(G.box(ft, fh, 0.12), fw * 0.5, fh * 0.5, 0),
      G.tx(G.box(0.12, fh * 0.74, 0.12), -fw * 0.5 + 0.55, fh * 0.36, -0.25, 0.22, 0, 0),
      G.tx(G.box(0.12, fh * 0.74, 0.12), fw * 0.5 - 0.55, fh * 0.36, -0.25, -0.22, 0, 0),
    ]), M.logTimber);
    frame.add(fWood);
    const cardMat = new THREE.MeshStandardMaterial({
      color: "#d9c9a6", roughness: 0.88, metalness: 0,
      emissive: "#ffe0a0", emissiveIntensity: 0.12,
    });
    const card = new THREE.Mesh(G.box(fw - 0.45, fh - 0.45, 0.035), cardMat);
    card.position.set(0, fh * 0.5, -0.09);
    frame.add(card);
    const bulbs = [];
    for (let i = 0; i < 18; i++) {
      const u = i / 17;
      const bx = -fw * 0.5 + u * fw;
      bulbs.push(G.tx(G.sphere(0.032, 5, 4), bx, 0.12, 0.12));
      bulbs.push(G.tx(G.sphere(0.032, 5, 4), bx, fh + 0.05, 0.12));
    }
    frame.add(new THREE.Mesh(G.merge(bulbs), M.hdrBrightGold));
    const [fx0, fy0, fz0] = [frame.position.x, frame.position.y, frame.position.z];
    for (let i = 0; i < 6; i++) {
      const a = -fw * 0.5 + (i / 5) * fw;
      const wx = fx0 + Math.cos(frame.rotation.y) * a;
      const wz = fz0 - Math.sin(frame.rotation.y) * a;
      fairy.addLight(wx, fy0 + fh + 0.06, wz + 0.14, [4.1, 2.5, 0.9], 0.17, i * 0.8, 2.8);
    }
    treeGrp.add(frame);
  }

  function buildChristmasMarkets(ctx) {
    // Deliberately empty: market chalets are replaced by the lightweight
    // campus vignettes in winter-revamp.js. Kept as a named extension point.
  }

  // =========================================================================
  // ZONE C: 6 Secondary Courtyard Christmas Trees + 7 Overhead Bistro Light Canopies
  //         + 7 Festive Pine-Wrapped Walkway Arches + Sports Field Corner Vignettes!
  // =========================================================================
  function buildCampusPlazasAndCanopies(ctx) {
    const { THREE, root, G, M, kit, fairy, steam } = ctx;

    // 1. Three generous community trees, kept at the side of existing plazas.
    //    The teaching courtyard's former centre-line tree moved to the north lawn.
    const plazaTrees = [
      { x:   87.0, y: 0.12, z:   -6.0, height: 6.4, radius: 2.20, gifts: 12, seed: 6105 },
      { x:  140.5, y: 0.14, z:  -66.5, height: 4.2, radius: 1.45, gifts:  6, seed: 6106 },
      { x:  140.5, y: 0.14, z:  -88.5, height: 4.2, radius: 1.45, gifts:  6, seed: 6107 },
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
      { x:   45.5, y: 0.17, z:  -84.0, rotY: Math.PI * 0.5,  w: 5.8, h: 4.5 }, // East Gate -> 24m Tree Entry Arch!
      { x:  -26.5, y: 0.12, z:   32.5, rotY: Math.PI * 0.5,  w: 5.4, h: 4.2 }, // Teaching 1/2 Courtyard East Arch!
      { x:  -52.8, y: 0.12, z:   77.6, rotY: Math.PI * 0.5,  w: 4.4, h: 3.8 }, // Children's Playground Gate Arch!
      { x:  -15.5, y: 0.12, z:  120.0, rotY: 0.0,            w: 5.4, h: 4.2 }, // Comprehensive Courtyard North Arch!
      { x:   34.5, y: 0.10, z:   39.0, rotY: Math.PI * 0.5,  w: 5.0, h: 4.0 }, // Dormitory Courtyard West Entry Arch!
      { x: -200.4, y: 0.12, z:   59.4, rotY: 0.0,            w: 4.6, h: 3.8 }, // 44m Lakeside Pergola North Entry Arch!
    ];
    arches.forEach((a, i) => {
      kit.addFestiveArch(a.x, a.y, a.z, a.rotY, { width: a.w, height: a.h, seed: 6300 + i * 17 });
    });

    // 4. No pitch-corner islands: the sports field stays open cold negative space.
  }

  W.registerBuilder((ctx) => {
    buildHeroChristmasTree(ctx);
    buildChristmasMarkets(ctx);
    buildCampusPlazasAndCanopies(ctx);
  });
})();
