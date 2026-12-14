(function () {
  "use strict";

  const W = window.__HEPU_WINTER__;
  if (!W) return;

  function samplePolyline(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i], [x1, z1] = pts[i + 1];
      const len = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(1, Math.ceil(len / step));
      for (let k = 0; k < n; k++) {
        const f = k / n;
        out.push([x0 + (x1 - x0) * f, z0 + (z1 - z0) * f]);
      }
    }
    if (pts.length) out.push(pts[pts.length - 1]);
    return out;
  }

  // =========================================================================
  // 1. Southern Royal Palms × Blizzard × Warm Gold Spiral Fairy Lights
  // =========================================================================
  function buildPalmFairyLights(ctx) {
    const { THREE, root, G, M, fairy, makeRng } = ctx;
    const rng = makeRng(1101);
    const palms = [
      // East Gate Palm Avenue South Row
      [138.5, -72.0, 0.14, 0.36], [132.0, -72.0, 0.14, 0.35], [125.5, -72.0, 0.14, 0.38],
      [119.0, -72.0, 0.14, 0.36], [112.5, -72.0, 0.14, 0.37], [105.6, -72.0, 0.14, 0.36],
      // East Gate Palm Avenue North Row
      [114.8, -82.6, 0.40, 0.38], [122.2, -82.6, 0.40, 0.39], [137.0, -82.6, 0.40, 0.37], [142.2, -82.6, 0.40, 0.38],
      // Office North Lawn Hero Palm Row
      [-13.5, 2.8, 0.08, 0.36], [-6.2, 2.8, 0.08, 0.37], [1.2, 2.8, 0.08, 0.36],
      [8.6, 2.8, 0.08, 0.37], [15.8, 2.8, 0.08, 0.35], [21.6, 2.8, 0.08, 0.34],
      // Dorm Courtyard & Grove / Library Hero Palms
      [38.0, 39.8, 0.10, 0.33], [64.0, 39.8, 0.10, 0.34],
      [-108.5, -28.0, 0.10, 0.36], [-184.2, -12.2, 0.14, 0.34],
      [-112.0, -53.0, 0.10, 0.32], [-116.5, -52.5, 0.10, 0.34], [-104.0, -21.0, 0.10, 0.34],
    ];
    // Add the 40 East Corridor Avenue Royal Palms (east x=102.25, west x=92.2)!
    for (let z = -48.5; z <= 78.8; z += 6.6) palms.push([102.25, z, 0.14, 0.36]);
    for (let z = -50.0; z <= 82.5; z += 6.6) {
      if ((z > -10.4 && z < -1.2) || (z > 59.5 && z < 63.5)) continue;
      palms.push([92.2, z, 0.14, 0.36]);
    }

    const icicleBeads = [];
    for (let pi = 0; pi < palms.length; pi++) {
      const [px, pz, py0, r] = palms[pi];
      // Dense spiral of razor-fine warm-gold micro-LEDs coiled tightly around trunk (0.65m .. 7.4m)
      const turns = 10;
      const steps = 42;
      const hSpan = 6.6;
      const rad = r + 0.06;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const a = f * turns * Math.PI * 2 + pi * 0.8;
        const lx = px + Math.cos(a) * rad;
        const lz = pz + Math.sin(a) * rad;
        const ly = py0 + 0.72 + f * hSpan;
        fairy.addLight(lx, ly, lz, [3.9, 2.35, 0.84], 0.15, pi * 0.7 + s * 0.25, 2.2 + (s % 3) * 0.5);
      }
      // Subtle crystal ice droplets hanging from frond tips on focal East Gate & Library palms
      if (pi < 18) {
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + rng() * 0.5;
          const dr = 1.9 + rng() * 1.4;
          icicleBeads.push(G.tx(G.cone(0.032, 0.32 + rng() * 0.22, 5), px + Math.cos(a) * dr, py0 + 11.4 + rng() * 2.2, pz + Math.sin(a) * dr, Math.PI, 0, 0));
        }
      }
    }
    if (icicleBeads.length) {
      root.add(new THREE.Mesh(G.merge(icicleBeads), M.iceCrystal));
    }
  }

  // =========================================================================
  // 2. Roadside Broadleaf Trees ("Warm Below, Frozen Above") + Swaying Ornaments
  // =========================================================================
  function buildBroadleafDecor(ctx) {
    const { THREE, root, G, M, fairy, makeRng, addAnim } = ctx;
    const rng = makeRng(2202);

    const trees = [
      // East Gate monument & track east rim
      [93.8, -86.2, 0.12, 0.28, true], [93.6, -70.8, 0.12, 0.30, true],
      [91.2, -65.2, 0.12, 0.26, false], [87.8, -60.6, 0.12, 0.25, false],
      [93.4, -91.5, 0.12, 0.24, false], [92.6, -97.6, 0.12, 0.25, false], [91.5, -104.2, 0.12, 0.27, false],
      // Teaching 2 North & West Avenue Rows
      [-87.0, -5.4, 0.10, 0.22, false], [-79.5, -5.4, 0.10, 0.24, true], [-72.0, -5.4, 0.10, 0.23, false],
      [-64.5, -5.4, 0.10, 0.28, true], [-57.0, -5.4, 0.10, 0.24, false], [-49.5, -5.4, 0.10, 0.25, true],
      [-42.0, -5.4, 0.10, 0.23, false], [-34.5, -5.4, 0.10, 0.24, true], [-27.5, -5.4, 0.10, 0.23, false],
      [-97.6, 2.0, 0.10, 0.28, true], [-97.6, 12.5, 0.10, 0.30, true], [-97.6, 23.0, 0.10, 0.28, false],
      [-97.6, 33.5, 0.10, 0.29, true], [-97.6, 43.0, 0.10, 0.27, false],
      // Central Avenue & Playground
      [11.5, 61.2, 0.10, 0.26, true], [10.4, 70.5, 0.10, 0.27, false], [10.4, 81.0, 0.10, 0.27, true],
      [-14.5, 61.2, 0.10, 0.26, true], [-3.2, 61.2, 0.10, 0.27, false], [-2.9, 74.5, 0.10, 0.26, true],
      [-71.8, 77.8, 0.14, 0.32, true], [-94.2, 89.8, 0.16, 0.30, true],
      // Sports Courts North & Rim
      [-35.8, -38.8, 0.12, 0.22, true], [-45.0, -38.8, 0.12, 0.26, true], [-52.2, -38.8, 0.12, 0.21, false],
      [-60.2, -38.8, 0.12, 0.27, true], [-68.2, -38.6, 0.12, 0.22, false],
      [34.5, -38.8, 0.12, 0.21, true], [64.0, -39.0, 0.12, 0.23, false],
      [84.5, -35.5, 0.12, 0.27, false], [85.5, -24.0, 0.12, 0.28, false], [85.2, -48.0, 0.12, 0.27, false],
      [-49.5, -131.5, 0.12, 0.28, false], [-35.0, -132.5, 0.12, 0.27, false], [-20.5, -132.5, 0.12, 0.26, false],
      // Dongpo Lake Ancient Banyans, Grove & South Promenade
      [-149.4, 72.1, 0.20, 0.68, true], [-159.8, 72.1, 0.20, 0.66, true], [-103.5, -33.0, 0.10, 0.62, true],
      [-127.0, 103.8, 0.16, 0.26, true], [-116.0, 102.2, 0.16, 0.27, true], [-104.5, 100.8, 0.16, 0.26, true],
      [-113.4, 25.4, 0.10, 0.26, true], [-109.5, 36.5, 0.10, 0.26, false], [-105.0, 52.0, 0.10, 0.26, false],
      [-100.8, 62.0, 0.10, 0.28, true], [-99.5, 74.5, 0.10, 0.26, false],
      // Zhongshan Library North Bank & West Shore (clean trunk wraps, zero off-canopy charms!)
      [-166.5, -34.5, 0.10, 0.30, false], [-158.0, -38.0, 0.10, 0.28, false], [-148.5, -41.5, 0.10, 0.27, false],
      [-138.5, -45.0, 0.10, 0.28, false], [-201.5, -26.5, 0.10, 0.27, false],
      // South Avenue, Dorms, Courts, Playground, Northeast & West Campus Trees
      [26.0, 90.2, 0.14, 0.27, false], [37.5, 90.2, 0.14, 0.28, true], [49.0, 90.2, 0.14, 0.27, false],
      [60.5, 90.2, 0.14, 0.28, true], [72.0, 90.2, 0.14, 0.27, false], [83.5, 90.2, 0.14, 0.28, true],
      [34.0, 99.6, 0.14, 0.26, true], [48.0, 99.6, 0.14, 0.27, false], [62.5, 99.6, 0.14, 0.27, true], [76.0, 99.6, 0.14, 0.28, false],
      [22.8, 9.2, 0.10, 0.25, true], [37.8, 35.8, 0.10, 0.25, true], [24.0, 52.8, 0.10, 0.25, false],
      [27.6, 54.4, 0.10, 0.25, true], [20.8, 60.8, 0.10, 0.25, false], [28.0, 61.3, 0.10, 0.26, true],
      [42.0, 61.4, 0.10, 0.28, true], [54.0, 61.4, 0.10, 0.28, false], [66.0, 61.4, 0.10, 0.28, true],
      [83.2, -41.5, 0.12, 0.28, true], [83.6, -35.8, 0.12, 0.29, false], [83.0, -29.8, 0.12, 0.28, true],
      [83.8, -23.5, 0.12, 0.29, false], [83.2, -17.5, 0.12, 0.28, true], [86.2, 62.5, 0.12, 0.28, true], [87.0, 85.8, 0.12, 0.28, true],
      // Badminton Courts & Children's Playground Trees
      [-46.6, 72.5, 0.12, 0.24, true], [-46.6, 82.0, 0.12, 0.24, false],
      [-34.5, 62.9, 0.12, 0.25, true], [-25.6, 62.9, 0.12, 0.25, false],
      [-55.2, 83.2, 0.14, 0.26, true], [-89.2, 83.8, 0.14, 0.26, true],
      // East Grove & South Cultural Lawn Trees
      [-102.5, 112.0, 0.08, 0.27, true], [-88.0, 114.5, 0.08, 0.27, false], [-72.0, 115.0, 0.08, 0.27, true],
      [-175.4, 86.2, 0.08, 0.26, true], [-171.0, 78.2, 0.08, 0.26, false],
      // Northeast Track & Art Plaza Trees
      [-60.0, -131.0, 0.12, 0.28, true], [-10.0, -132.0, 0.12, 0.27, false], [28.0, -132.0, 0.12, 0.27, true],
      [52.0, -128.0, 0.12, 0.27, true], [84.0, -126.0, 0.12, 0.27, true],
    ];

    const charmGrp = new THREE.Group();
    charmGrp.name = "winter-tree-hanging-charms";
    const glassGlobes = [], velvetBows = [], miniLanterns = [], cords = [], pineCones = [];

    for (let i = 0; i < trees.length; i++) {
      const [tx, tz, ty0, r, heroCharms] = trees[i];
      // Lower trunk dense warm-gold fairy wrap ONLY up to the primary branch fork (y = 0.45..3.5m)!
      const turns = 7;
      const steps = 32;
      const rad = r + 0.08;
      for (let s = 0; s <= steps; s++) {
        const f = s / steps;
        const a = f * turns * Math.PI * 2 + i * 1.1;
        // Slight outward flare at the top fork
        const rHere = rad * (1.0 + Math.pow(f, 2.2) * 0.55);
        const lx = tx + Math.cos(a) * rHere;
        const lz = tz + Math.sin(a) * rHere;
        const ly = ty0 + 0.45 + f * 3.15;
        fairy.addLight(lx, ly, lz, [3.75, 2.18, 0.78], 0.14, i * 0.6 + s * 0.3, 2.4 + (s % 4) * 0.4);
      }

      // Hero plaza & lakeside trees: hung cleanly INSIDE the real canopy footprint so ZERO charms float off in empty air!
      if (heroCharms) {
        const nCharms = 5;
        for (let c = 0; c < nCharms; c++) {
          const ang = (c / nCharms) * Math.PI * 2 + rng() * 0.5;
          const dist = 0.72 + rng() * 0.72;
          const cx = tx + Math.cos(ang) * dist;
          const cz = tz + Math.sin(ang) * dist;
          const topY = ty0 + 4.7 + rng() * 0.85;
          const drop = 0.48 + rng() * 0.40;
          const botY = topY - drop;
          cords.push(G.tx(G.cylinder(0.008, 0.008, drop, 4), cx, (topY + botY) * 0.5, cz));
          const kind = (i + c) % 4;
          if (kind === 0) {
            // Translucent glass snowball ornament with inner tiny glow speck
            glassGlobes.push(G.tx(G.sphere(0.14, 8, 6), cx, botY, cz));
            fairy.addLight(cx, botY, cz, [3.6, 2.4, 1.1], 0.16, i + c, 3.0);
          } else if (kind === 1) {
            // Burgundy velvet hanging bow
            velvetBows.push(G.tx(G.velvetBow(0.38, 0.16), cx, botY + 0.08, cz, 0, ang + Math.PI * 0.5, 0));
          } else if (kind === 2) {
            // Mini glowing warm teardrop lantern!
            miniLanterns.push(G.tx(G.sphere(0.11, 7, 6), cx, botY, cz, 0, 0, 0, 0.9, 1.35, 0.9));
            fairy.addLight(cx, botY, cz, [4.2, 2.35, 0.82], 0.28, i * 1.3 + c, 2.5);
          } else {
            // Pinecone cluster tassel
            pineCones.push(G.tx(G.cone(0.085, 0.22, 6), cx, botY, cz, Math.PI, 0, 0));
          }
        }
      }
    }

    if (cords.length) charmGrp.add(new THREE.Mesh(G.merge(cords), M.darkIron));
    if (glassGlobes.length) charmGrp.add(new THREE.Mesh(G.merge(glassGlobes), M.glassClear));
    if (velvetBows.length) charmGrp.add(new THREE.Mesh(G.merge(velvetBows), M.burgundyVelvet));
    if (miniLanterns.length) charmGrp.add(new THREE.Mesh(G.merge(miniLanterns), M.hdrBrightGold));
    if (pineCones.length) charmGrp.add(new THREE.Mesh(G.merge(pineCones), M.logTimber));
    root.add(charmGrp);

    // Subtle cold-gust micro-sway of hanging tree ornaments!
    addAnim((dt, t) => {
      charmGrp.position.x = Math.sin(t * 2.1) * 0.04;
      charmGrp.position.z = Math.cos(t * 1.8) * 0.03;
    });
  }

  // =========================================================================
  // 3. Round Shrubs with "Whipped-Cream Snow Caps" & Firefly Fairy Net Lights
  // =========================================================================
  function buildShrubSnowAndNets(ctx) {
    const { THREE, root, G, M, fairy, makeRng } = ctx;
    const rng = makeRng(3303);
    const shrubs = [];
    // East Avenue inter-palm round shrubs
    for (let z = -45.2; z <= 75.5; z += 6.6) shrubs.push([102.25, 0.14, z, 0.76]);
    for (let z = -46.7; z <= 79.0; z += 6.6) {
      if ((z > -13 && z < 1) || (z > 57 && z < 66)) continue;
      shrubs.push([92.2, 0.14, z, 0.76]);
    }
    // East Gate square planters & sw bushes
    shrubs.push([95.0, 0.14, -68.2, 1.02], [114.8, 0.34, -82.6, 0.92], [122.2, 0.34, -82.6, 0.92],
      [137.0, 0.34, -82.6, 0.92], [142.2, 0.34, -82.6, 0.92]);
    // Office lawn, Teaching 1/2 courtyard, Comprehensive, Dorms & Canteen ornamental bushes
    shrubs.push(
      [-10.0, 0.10, 6.2, 0.85], [11.5, 0.10, 6.2, 0.85], [-26.6, 0.10, 24.8, 0.85], [-33.2, 0.10, 38.2, 0.95],
      [-74.0, 0.12, 26.5, 0.82], [-66.0, 0.12, 26.5, 0.82], [-48.0, 0.12, 39.5, 0.84], [-68.0, 0.12, 39.5, 0.84],
      [42.0, 0.10, 39.8, 0.82], [60.0, 0.10, 39.8, 0.82], [78.0, 0.10, 39.8, 0.82],
      [-18.0, 0.12, 125.0, 0.85], [-34.0, 0.12, 125.0, 0.85], [14.0, 0.12, 122.0, 0.82],
      [92.0, 0.12, -112.0, 0.86], [92.0, 0.12, -130.0, 0.86], [68.0, 0.12, -134.0, 0.84],
      [-216.0, 0.12, 62.0, 0.80], [-216.0, 0.12, 74.0, 0.80], [-238.0, 0.12, 64.0, 0.82],
    );
    // Zhongshan Library garden shrubs
    shrubs.push([-174.5, 0.14, -13.0, 0.72], [-186.5, 0.14, -13.5, 0.72], [-173.5, 0.14, -19.0, 0.72]);

    const capGeos = [];
    for (let i = 0; i < shrubs.length; i++) {
      const [sx, sy, sz, sr] = shrubs[i];
      // Plump rounded "whipped-cream snow cap" sitting right atop each round shrub!
      capGeos.push(G.tx(G.snowBlob(sr * 0.88, sr * 0.34, sr * 0.88, 3400 + i, 9, 6), sx, sy + sr * 0.86, sz));
      // Warm-gold starlight firefly net lights draped over the bush!
      const dots = 12;
      for (let d = 0; d < dots; d++) {
        const a = (d / dots) * Math.PI * 2 + rng() * 0.4;
        const elev = 0.25 + rng() * 0.65;
        const rHere = sr * Math.cos(elev * 1.1) + 0.08;
        fairy.addLight(
          sx + Math.cos(a) * rHere,
          sy + sr * (0.45 + Math.sin(elev) * 0.65),
          sz + Math.sin(a) * rHere,
          [3.6, 2.25, 0.86],
          0.13,
          i * 0.9 + d * 0.7,
          3.2 + (d % 3) * 0.6
        );
      }
    }
    if (capGeos.length) root.add(new THREE.Mesh(G.merge(capGeos), M.snow));
  }

  // =========================================================================
  // 4. Every Campus Lamppost Dressed for Christmas
  //    (Snow caps + burgundy velvet bows + glowing wrought-iron snowflake sconces + volumetric warm light cones!)
  // =========================================================================
  function buildDressedLampposts(ctx) {
    const { THREE, root, G, M, fairy, kit, lakeEastY } = ctx;
    const lamps = [];

    // A. East Gate 9-Globe Royal Courtyard Lamps (existing poles)
    for (const [lx, lz] of [[127.8, -83.2], [138.5, -82.8], [144.2, -82.8]]) {
      lamps.push({ x: lx, y0: 0.12, z: lz, h: 7.4, bowH: 4.5, sconceH: 5.5, coneR: 4.4, coneH: 6.8, capR: 0.34, glowH: 7.6, buildPole: false });
    }
    // B. Central Main Avenue Single & Triple Globe Lamps (existing poles)
    for (const [lx, lz] of [[-94.8, 91.2], [-78.0, 91.2], [-62.0, 91.2], [-46.0, 91.2], [-31.0, 91.2], [-16.0, 91.2], [-4.2, 91.2], [10.4, 88.5]]) {
      lamps.push({ x: lx, y0: 0.16, z: lz, h: 4.15, bowH: 2.8, sconceH: 3.3, coneR: 2.9, coneH: 4.0, capR: 0.25, glowH: 4.2, buildPole: false });
    }
    // C. Dongpo East Shore Antique Lakeside Lanterns (existing poles)
    const eastShoreLampPts = [
      [-131.6, -24.5], [-128.0, -7.5], [-122.4, 9.5], [-118.2, 26.5],
      [-112.0, 44.0], [-106.2, 61.5], [-102.6, 78.5],
    ];
    for (const [lx, lz] of eastShoreLampPts) {
      const y0 = lakeEastY(lz);
      lamps.push({ x: lx, y0, z: lz, h: 3.55, bowH: 2.25, sconceH: 2.65, coneR: 2.6, coneH: 3.3, capR: 0.26, glowH: 3.25, buildPole: false });
    }
    // D. Dongpo West Shore Antique Lakeside Lanterns (existing poles)
    for (const [lx, lz] of [[-194.8, 56.5], [-194.4, 70.0], [-194.5, 83.5], [-194.8, 97.5], [-195.2, 108.8]]) {
      lamps.push({ x: lx, y0: 0.10, z: lz, h: 3.60, bowH: 2.30, sconceH: 2.75, coneR: 2.6, coneH: 3.3, capR: 0.25, glowH: 3.36, buildPole: false });
    }
    // E. Sports Plaza & Stage Floodlight Poles (existing poles)
    for (const [lx, lz] of [[-5.8, -38.1], [15.2, -38.1], [-40.5, -39.4], [46.8, -39.4]]) {
      lamps.push({ x: lx, y0: 0.12, z: lz, h: 9.0, bowH: 5.2, sconceH: 6.4, coneR: 5.2, coneH: 8.4, capR: 0.42, glowH: 8.95, buildPole: false });
    }

    // F. 60 NEW Sculpted Retro Cast-Iron Warm Christmas Streetlamps lighting EVERY previously dark campus street, courtyard & plaza!
    const newLampCoords = [
      // Teaching 1 & Teaching 2 Courtyard + Teaching 2 North Red-Brick Walk (10)
      [-82.0, 26.5], [-66.0, 26.5], [-49.5, 26.5], [-33.0, 26.5],
      [-76.0, 39.0], [-40.0, 39.0],
      [-80.0, -7.2], [-62.0, -7.2], [-44.0, -7.2], [-26.0, -7.2],
      // East Boulevard Twin Palm Promenade (8)
      [97.2, -48.0], [97.2, -28.0], [97.2, -8.0], [97.2, 12.0],
      [97.2, 32.0], [97.2, 52.0], [97.2, 72.0], [97.2, 92.0],
      // Dormitories 1-2-3 Courtyards & Dorm 5 South Boulevard (11)
      [42.0, 39.0], [61.5, 39.0], [82.0, 39.0],
      [44.0, 18.2], [76.0, 18.2],
      [24.0, 95.5], [40.0, 95.5], [56.0, 95.5], [72.0, 95.5], [88.0, 95.5], [52.0, 60.2],
      // Comprehensive Rotunda, Fuzhong Plaza & South Dorm 4 Path (9)
      [-46.0, 122.0], [-30.0, 122.0], [-14.0, 122.0], [2.0, 122.0],
      [4.5, 142.0], [4.5, 158.0], [-10.0, 171.5], [7.0, 171.5], [22.0, 171.5],
      // Training Building, Art Building & Sports North Track Walk (9)
      [105.0, -96.0], [105.0, -116.0], [105.0, -138.0],
      [84.0, -134.0], [64.0, -130.0], [42.0, -126.0],
      [18.0, -124.0], [-12.0, -124.0], [-44.0, -124.0],
      // West Canteen Courtyard, Pergola & West Gate Approach (7)
      [-244.0, 62.0], [-222.0, 62.0], [-244.0, 76.0], [-222.0, 76.0],
      [-208.0, 92.0], [-208.0, 114.0], [-234.0, 124.0],
      // Central Promenade, Sports Courts & Children's Playground (10)
      [-14.0, 56.0], [18.0, 56.0], [-38.0, 58.0], [-74.0, 58.0],
      [-64.0, 74.0], [-82.0, 74.0], [-4.0, 72.0], [12.0, 72.0],
      [-34.0, -54.0], [42.0, -54.0],
    ];
    for (let k = 0; k < newLampCoords.length; k++) {
      const [lx, lz] = newLampCoords[k];
      lamps.push({
        x: lx, y0: 0.12, z: lz, h: 4.35, bowH: 2.85, sconceH: 3.45,
        coneR: 3.1, coneH: 4.2, capR: 0.28, glowH: 4.38, buildPole: true, banner: (k % 4 === 0),
      });
    }

    const poleIron = [], globeHdr = [], capGeos = [], bowGeos = [], swagGeos = [], sconceIron = [], sconceGlow = [], coneGeos = [];

    for (let i = 0; i < lamps.length; i++) {
      const lp = lamps[i];
      if (lp.buildPole) {
        // Complete vintage fluted cast-iron streetlamp pole + finial + glowing frosted amber globe!
        poleIron.push(G.tx(G.cylinder(0.14, 0.22, 0.55, 8), lp.x, lp.y0 + 0.28, lp.z));
        poleIron.push(G.tx(G.cylinder(0.065, 0.095, lp.h - 0.55, 8), lp.x, lp.y0 + 0.55 + (lp.h - 0.55) * 0.5, lp.z));
        poleIron.push(G.tx(G.cone(0.32, 0.22, 8), lp.x, lp.y0 + lp.h + 0.24, lp.z));
        globeHdr.push(G.tx(G.sphere(0.24, 10, 8), lp.x, lp.y0 + lp.h - 0.04, lp.z));
        if (lp.banner) {
          const bYaw = (i % 2 === 0 ? 0 : Math.PI * 0.5);
          kit.addHolidayBanner(lp.x - Math.cos(bYaw) * 0.44, lp.y0 + 2.35, lp.z + Math.sin(bYaw) * 0.44, bYaw, { w: 0.58, h: 1.38, variant: i % 4 });
        }
      }
      // 1. Fluffy snow hat perched atop every lamp cap/globe!
      capGeos.push(G.tx(G.snowBlob(lp.capR, lp.capR * 0.42, lp.capR, 5100 + i, 8, 6), lp.x, lp.y0 + lp.h + (lp.buildPole ? 0.34 : 0.14), lp.z));
      // 2. Plush Burgundy Velvet Big Bow + hanging pine-berry swag tied onto upper pole!
      const yaw = (i % 2 === 0 ? 0 : Math.PI * 0.5);
      bowGeos.push(G.tx(G.velvetBow(0.46, 0.14), lp.x + Math.sin(yaw) * 0.14, lp.y0 + lp.bowH, lp.z + Math.cos(yaw) * 0.14, 0, yaw, 0));
      swagGeos.push(G.tx(G.torus(0.16, 0.075, 6, 12), lp.x, lp.y0 + lp.bowH + 0.06, lp.z, Math.PI * 0.5, 0, 0));
      // 3. Glowing Wrought-Iron Snowflake Pole Sconce (classic European winter street decoration!)
      const sx = lp.x + Math.cos(yaw) * 0.52, sy = lp.y0 + lp.sconceH, sz = lp.z - Math.sin(yaw) * 0.52;
      sconceIron.push(G.tx(G.box(0.46, 0.05, 0.05), lp.x + Math.cos(yaw) * 0.24, sy, lp.z - Math.sin(yaw) * 0.24, 0, yaw, 0));
      sconceGlow.push(G.tx(G.star3D(0.36, 0.14, 0.05, 6), sx, sy, sz, 0, yaw, 0));
      // 4. HDR Fuzzy Glowing Halo around every lamp globe + sconce
      fairy.addLight(lp.x, lp.y0 + lp.glowH, lp.z, [4.4, 2.55, 0.88], lp.h > 6 ? 1.08 : 0.65, i * 0.8, 1.8);
      fairy.addLight(sx, sy, sz, [3.8, 2.55, 1.15], 0.32, i * 1.1 + 2.0, 2.8);
      // 5. Soft Volumetric Amber Light Cone spilling down through falling snow!
      coneGeos.push(G.tx(G.cylinder(0.22, lp.coneR, lp.coneH, 12, true), lp.x, lp.y0 + lp.coneH * 0.5 + 0.08, lp.z));
    }

    if (poleIron.length) root.add(new THREE.Mesh(G.merge(poleIron), M.darkIron));
    if (globeHdr.length) root.add(new THREE.Mesh(G.merge(globeHdr), M.hdrBrightGold));
    root.add(new THREE.Mesh(G.merge(capGeos), M.snow));
    root.add(new THREE.Mesh(G.merge(bowGeos), M.burgundyVelvet));
    root.add(new THREE.Mesh(G.merge(swagGeos), M.pineDeep));
    root.add(new THREE.Mesh(G.merge(sconceIron), M.darkIron));
    root.add(new THREE.Mesh(G.merge(sconceGlow), M.hdrBrightGold));
    const volCones = new THREE.Mesh(G.merge(coneGeos), M.volConeMat);
    volCones.renderOrder = 14;
    root.add(volCones);
  }

  // =========================================================================
  // 5. Lived-In Snow-Topped Benches with Human Stories
  //    (Full snowy pillows, OR brushed-off wet wood half-seat + forgotten tartan scarf / steaming cocoa cup!)
  // =========================================================================
  function buildLivedInBenches(ctx) {
    const { THREE, root, G, M, steam, makeRng } = ctx;
    const rng = makeRng(6606);

    // Existing campus benches (exact coords from grove-dongpo-lake & sports-complex)
    const existingBenches = [
      { x: -121.0, y: 0.10, z: -39.5, rot: 1.2,  back: true,  story: "scarf" },
      { x: -118.5, y: 0.10, z: -43.0, rot: -0.6, back: true,  story: "full" },
      { x: -112.5, y: 0.10, z: -40.5, rot: 1.6,  back: true,  story: "cup" },
      { x: -122.2, y: 0.10, z: -22.5, rot: 1.4,  back: true,  story: "full" },
      { x: -104.2, y: 0.10, z: -16.0, rot: -1.5, back: true,  story: "scarf" },
      { x: -118.0, y: 0.10, z:   6.5, rot: 1.3,  back: true,  story: "cup" },
      { x: -126.5, y: 0.15, z:  95.3, rot: 0.14, back: false, story: "cup" },
      { x: -118.5, y: 0.15, z:  94.1, rot: 0.14, back: false, story: "scarf" },
      { x: -114.2, y: 0.15, z:  93.5, rot: 0.14, back: false, story: "full" },
      { x:  -69.8, y: 0.10, z: -46.8, rot: -0.52, back: false, story: "full" },
      { x:  -73.2, y: 0.10, z: -50.6, rot: -0.68, back: false, story: "cup" },
      { x:  -76.8, y: 0.10, z: -55.4, rot: -0.85, back: false, story: "scarf" },
      { x:  -80.2, y: 0.10, z: -61.0, rot: -1.04, back: false, story: "full" },
    ];

    // Plus 32 charming dark-wood slatted winter park benches placed across EVERY campus courtyard, plaza & promenade!
    const newWoodBenches = [
      // Sports Field Plaza
      { x:  -6.5,  y: 0.17, z: -67.0, rot: 0.42,  story: "cup" },
      { x:  13.5,  y: 0.17, z: -67.0, rot: -0.42, story: "scarf" },
      { x:  -1.5,  y: 0.17, z: -98.5, rot: 3.14,  story: "full" },
      { x: -24.0,  y: 0.17, z: -72.0, rot: 0.85,  story: "cup" },
      { x:  31.0,  y: 0.17, z: -72.0, rot: -0.85, story: "scarf" },
      // Zhongshan Library & Office & East Gate
      { x: -166.5, y: 0.12, z: -30.5, rot: -0.35, story: "cup" },
      { x: -155.5, y: 0.12, z: -34.8, rot: -0.38, story: "scarf" },
      { x:  -1.0,  y: 0.10, z:  10.8, rot: 0.0,   story: "cup" },
      { x:  11.5,  y: 0.10, z:  10.8, rot: 0.0,   story: "scarf" },
      { x: 118.0,  y: 0.14, z: -73.8, rot: 3.14,  story: "cup" },
      // Teaching 1 & 2 Courtyard (previously empty!)
      { x: -68.0,  y: 0.12, z:  28.0, rot: 0.22,  story: "cup" },
      { x: -51.5,  y: 0.12, z:  28.0, rot: -0.22, story: "scarf" },
      { x: -64.5,  y: 0.12, z:  37.5, rot: 2.90,  story: "full" },
      { x: -49.0,  y: 0.12, z:  37.5, rot: -2.90, story: "cup" },
      { x: -72.0,  y: 0.12, z:  -6.5, rot: 3.14,  story: "scarf" },
      // Dormitories 1-2-3 Courtyard & Dorm 5 Shops
      { x:  44.5,  y: 0.10, z:  36.2, rot: 0.35,  story: "cup" },
      { x:  58.5,  y: 0.10, z:  36.2, rot: -0.35, story: "scarf" },
      { x:  66.5,  y: 0.10, z:  42.2, rot: 3.14,  story: "full" },
      { x:  58.0,  y: 0.12, z:  99.0, rot: 3.14,  story: "cup" },
      { x:  78.0,  y: 0.12, z:  99.0, rot: 3.14,  story: "scarf" },
      // Comprehensive Plaza, Fuzhong & South Dorm 4
      { x: -20.5,  y: 0.12, z: 124.8, rot: 0.30,  story: "cup" },
      { x:  -6.5,  y: 0.12, z: 120.5, rot: -0.35, story: "scarf" },
      { x:   5.5,  y: 0.12, z: 148.0, rot: -1.57, story: "full" },
      { x:   2.5,  y: 0.12, z: 171.2, rot: 0.0,   story: "cup" },
      // Training & Art Northeast Plaza
      { x:  92.0,  y: 0.12, z: -116.5, rot: 0.45, story: "cup" },
      { x: 101.5,  y: 0.12, z: -129.0, rot: -0.8, story: "scarf" },
      { x:  68.5,  y: 0.12, z: -133.5, rot: 0.26, story: "full" },
      // West Canteen Courtyard & Pergola Promenade
      { x: -234.0, y: 0.12, z:  64.5, rot: 0.15,  story: "cup" },
      { x: -219.5, y: 0.12, z:  72.5, rot: -0.75, story: "scarf" },
      { x: -206.0, y: 0.12, z:  84.0, rot: 1.57,  story: "cup" },
      // Children's Playground & Central Courts
      { x: -66.0,  y: 0.12, z:  70.5, rot: 0.25,  story: "scarf" },
      { x:   6.5,  y: 0.12, z:  68.5, rot: -1.57, story: "cup" },
    ];

    const woodGeos = [], ironGeos = [], snowGeos = [], scarfGeos = [], cupGeos = [];

    function dressBench(b, buildStructure) {
      const cosR = Math.cos(b.rot), sinR = Math.sin(b.rot);
      const toW = (lx, ly, lz) => [b.x + lx * cosR + lz * sinR, b.y + ly, b.z - lx * sinR + lz * cosR];

      if (buildStructure) {
        // Slatted wet dark walnut park bench with cast-iron scrolled armrests & legs!
        for (const sz of [-0.15, 0.0, 0.15]) {
          woodGeos.push(G.tx(G.box(1.56, 0.055, 0.11), ...toW(0, 0.46, sz), 0, b.rot, 0));
        }
        for (const by of [0.68, 0.84]) {
          woodGeos.push(G.tx(G.box(1.56, 0.11, 0.05), ...toW(0, by, -0.22), -0.14, b.rot, 0));
        }
        for (const lx of [-0.66, 0.66]) {
          ironGeos.push(G.tx(G.box(0.07, 0.46, 0.44), ...toW(lx, 0.23, 0), 0, b.rot, 0));
          ironGeos.push(G.tx(G.box(0.07, 0.22, 0.42), ...toW(lx, 0.56, -0.02), 0, b.rot, 0));
          ironGeos.push(G.tx(G.box(0.07, 0.42, 0.07), ...toW(lx, 0.68, -0.22), -0.14, b.rot, 0));
        }
      }

      if (b.story === "full") {
        // Plump undisturbed snow cushion across entire seat & backrest
        snowGeos.push(G.tx(G.snowBlob(0.72, 0.11, 0.24, Math.floor((b.x + 300) * 13), 9, 6), ...toW(0, 0.55, 0.02), 0, b.rot, 0));
        if (buildStructure || b.back) {
          snowGeos.push(G.tx(G.snowBlob(0.70, 0.09, 0.10, Math.floor((b.z + 300) * 17), 8, 5), ...toW(0, 0.96, -0.22), 0, b.rot, 0));
        }
      } else {
        // Half brushed off by a student! Thick snow only remains on left half (-0.36); right half exposes wet dark wood/stone!
        snowGeos.push(G.tx(G.snowBlob(0.36, 0.10, 0.22, Math.floor((b.x + 200) * 19), 8, 5), ...toW(-0.34, 0.54, 0.02), 0, b.rot, 0));
        if (buildStructure || b.back) {
          snowGeos.push(G.tx(G.snowBlob(0.38, 0.08, 0.09, Math.floor((b.z + 200) * 23), 7, 5), ...toW(-0.32, 0.95, -0.22), 0, b.rot, 0));
        }
        if (b.story === "scarf") {
          // Forgotten Scottish red-green tartan plaid scarf draped lovingly across the armrest / backrest edge!
          const pts = [
            new THREE.Vector3(...toW(0.56, 0.34, 0.26)),
            new THREE.Vector3(...toW(0.64, 0.56, 0.14)),
            new THREE.Vector3(...toW(0.62, 0.68, -0.02)),
            new THREE.Vector3(...toW(0.54, 0.55, -0.18)),
            new THREE.Vector3(...toW(0.46, 0.32, -0.26)),
          ];
          scarfGeos.push(G.tube(pts, 0.075, 7));
        } else if (b.story === "cup") {
          // Steaming snowflake Christmas paper hot-cocoa cup left on the brushed corner!
          const [cx, cy, cz] = toW(0.42, 0.56, 0.08);
          cupGeos.push(G.tx(G.cylinder(0.052, 0.038, 0.15, 10), cx, cy, cz));
          // White domed coffee lid
          snowGeos.push(G.tx(G.cylinder(0.054, 0.056, 0.024, 10), cx, cy + 0.082, cz));
          // Delicate curling white vapor puff rising from the cup lid!
          steam.addEmitter(cx, cy + 0.11, cz, { count: 9, scale: 0.24, height: 1.15, speed: 0.44, warmth: 0.9 });
        }
      }
    }

    existingBenches.forEach((b) => dressBench(b, false));
    newWoodBenches.forEach((b) => dressBench(b, true));

    if (woodGeos.length) root.add(new THREE.Mesh(G.merge(woodGeos), M.darkWalnut));
    if (ironGeos.length) root.add(new THREE.Mesh(G.merge(ironGeos), M.darkIron));
    if (snowGeos.length) root.add(new THREE.Mesh(G.merge(snowGeos), M.snow));
    if (scarfGeos.length) root.add(new THREE.Mesh(G.merge(scarfGeos), M.tartanMat));
    if (cupGeos.length) root.add(new THREE.Mesh(G.merge(cupGeos), M.cupMat));
  }

  // =========================================================================
  // 6. Lakeside Railings, Red-Capped Walls, Wavy Festoon Lights & Shore Ice Collars
  // =========================================================================
  function buildLakefrontAndShoreIce(ctx) {
    const { THREE, root, G, M, fairy, LAKE_Y, ROAD_LOW_Y, lakeEastY, makeRng } = ctx;
    const rng = makeRng(7707);

    const snowRidgeGeos = [], cordGeos = [], knotPineGeos = [], knotBerryGeos = [], iceSheetGeos = [];

    function decorateRailingPolyline(pts, getY, railH, opts = {}) {
      const { step = 2.6, festoon = true, knots = true, snowW = 0.26, skipFn = null } = opts;
      const sampled = samplePolyline(pts, step);
      for (let i = 0; i < sampled.length - 1; i++) {
        const [x0, z0] = sampled[i], [x1, z1] = sampled[i + 1];
        const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
        if (skipFn && skipFn(mx, mz)) continue;
        const y0 = getY(x0, z0) + railH, y1 = getY(x1, z1) + railH;
        const len = Math.hypot(x1 - x0, z1 - z0);
        if (len < 0.2) continue;
        const yaw = Math.atan2(x1 - x0, z1 - z0);
        // Uniform crisp sculpted snow ridge capping the railing top!
        snowRidgeGeos.push(G.tx(G.snowBlob(snowW * 0.55, 0.085, len * 0.54, 7800 + i * 7, 7, 5), mx, (y0 + y1) * 0.5 + 0.05, mz, 0, yaw, 0));

        // Wavy draped warm-gold festoon string light slung just beneath the top rail!
        if (festoon) {
          const catPts = [];
          const segs = 6;
          for (let s = 0; s <= segs; s++) {
            const u = s / segs;
            const fx = x0 + (x1 - x0) * u;
            const fz = z0 + (z1 - z0) * u;
            const fy = y0 + (y1 - y0) * u - 0.14 - Math.sin(u * Math.PI) * 0.30;
            catPts.push(new THREE.Vector3(fx, fy, fz));
            if (s > 0 && s < segs) {
              fairy.addLight(fx, fy - 0.03, fz, [4.2, 2.45, 0.85], 0.21, i * 0.9 + s * 0.4, 2.5);
            }
          }
          cordGeos.push(G.tube(catPts, 0.015, 4));
        }

        // Mini evergreen pine & red-berry knot tied at every 2nd pier post!
        if (knots && i % 2 === 0) {
          knotPineGeos.push(G.tx(G.torus(0.14, 0.065, 5, 10), x0, y0 - 0.10, z0, 0, yaw, 0));
          knotBerryGeos.push(G.tx(G.sphere(0.05, 5, 4), x0, y0 - 0.12, z0));
        }
      }
    }

    // A. Dongpo East Shore Red-White Balustrade (exact spline & slope!)
    const eastRailPts = [
      [-128.9, -42.0], [-131.9, -25.7], [-131.9, -12.1], [-125.6, 4.3],
      [-122.6, 16.5], [-121.3, 22.0], [-118.7, 31.6], [-112.7, 45.7],
      [-107.5, 57.7], [-103.9, 74.0], [-101.3, 86.2], [-100.3, 91.2],
    ];
    decorateRailingPolyline(eastRailPts, (x, z) => lakeEastY(z), 0.78, {
      step: 2.8, skipFn: (x, z) => z > 22.0 && z < 25.8,
    });

    // B. Pond Neck Approach Bridges to Hefeng Island Pavilion
    decorateRailingPolyline([[-121.0, 23.2], [-127.4, 26.0], [-134.8, 29.0]], () => ROAD_LOW_Y + 0.02, 0.78, { step: 2.2 });
    decorateRailingPolyline([[-120.2, 25.4], [-126.8, 28.2], [-134.4, 31.3]], () => ROAD_LOW_Y + 0.02, 0.78, { step: 2.2 });

    // C. Zhongshan Library Stepped White Balustrade & NE Shore White Balustrade
    decorateRailingPolyline([[-172.0, -21.8], [-172.0, -15.0], [-175.0, -15.0], [-175.0, -10.0], [-177.2, -10.0], [-177.2, -6.0]], () => 0.14, 0.90, { step: 2.2 });
    decorateRailingPolyline([[-180.5, -6.0], [-182.5, -6.0], [-186.0, -10.4], [-189.0, -10.4], [-189.0, -21.8]], () => 0.14, 0.90, { step: 2.2 });
    decorateRailingPolyline([[-172.0, -26.6], [-150.0, -35.8], [-129.0, -44.4]], () => 0.10, 0.96, { step: 2.6 });

    // D. West Shore Canteen Promenade Railing
    const westShorePts = [
      [-218.0, 36.2], [-209.0, 36.8], [-203.8, 42.8], [-194.4, 53.7],
      [-193.9, 74.5], [-194.2, 89.0], [-194.9, 113.5], [-189.0, 114.2],
    ];
    decorateRailingPolyline(westShorePts, () => 0.10, 0.96, { step: 2.8 });

    // E. South Cultural Red-Capped Low Wall & Lotus Pond South Wall
    decorateRailingPolyline([[-173.6, 117.0], [-166.0, 114.8], [-138.0, 106.8], [-131.5, 105.6]], () => 0.08, 0.98, { step: 2.8, snowW: 0.42 });
    decorateRailingPolyline([[-141.2, 96.4], [-126.0, 94.4], [-112.0, 92.6], [-100.5, 91.6]], () => 0.08, 0.85, { step: 2.8, snowW: 0.36 });

    // F. Thin Translucent Shore Ice Collars & Snow-Dusted Ice Shelves hugging the shallow banks of Dongpo Lake!
    function buildIceStrip(pts, width, invert = false) {
      const sp = samplePolyline(pts, 3.2);
      const pos = [], nrm = [], uv = [], idx = [];
      for (let i = 0; i < sp.length; i++) {
        const [px, pz] = sp[i];
        const prev = sp[Math.max(0, i - 1)], next = sp[Math.min(sp.length - 1, i + 1)];
        const dx = next[0] - prev[0], dz = next[1] - prev[1];
        const l = Math.hypot(dx, dz) || 1;
        // Normal pointing into water
        const sgn = invert ? -1 : 1;
        const nx = (dz / l) * sgn, nz = (-dx / l) * sgn;
        const wHere = width * (0.65 + 0.55 * Math.sin(i * 1.7 + px * 0.1));
        pos.push(px, LAKE_Y + 0.035, pz);
        nrm.push(0, 1, 0); uv.push(i / sp.length, 0);
        pos.push(px + nx * wHere, LAKE_Y + 0.035, pz + nz * wHere);
        nrm.push(0, 1, 0); uv.push(i / sp.length, 1);
      }
      for (let i = 0; i < sp.length - 1; i++) {
        const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
        idx.push(a, b, c, b, d, c);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(nrm), 3));
      g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uv), 2));
      g.setIndex(idx);
      return g;
    }

    // Ice collars along east shore, west shore, NE library shore, and around Hefeng Island!
    iceSheetGeos.push(buildIceStrip(eastRailPts, 3.4, true));
    iceSheetGeos.push(buildIceStrip(westShorePts, 3.2, false));
    iceSheetGeos.push(buildIceStrip([[-172.0, -25.8], [-150.0, -34.8], [-129.5, -43.0]], 3.6, true));
    // Ring of thin ice around Hefeng Island (-144.5, 30.6)
    const islandRim = [];
    for (let k = 0; k <= 20; k++) {
      const a = (k / 20) * Math.PI * 2;
      islandRim.push([-144.5 + Math.cos(a) * 6.2, 30.6 + Math.sin(a) * 5.2]);
    }
    iceSheetGeos.push(buildIceStrip(islandRim, 2.8, false));

    if (snowRidgeGeos.length) root.add(new THREE.Mesh(G.merge(snowRidgeGeos), M.snow));
    if (cordGeos.length) root.add(new THREE.Mesh(G.merge(cordGeos), M.darkIron));
    if (knotPineGeos.length) root.add(new THREE.Mesh(G.merge(knotPineGeos), M.pineDeep));
    if (knotBerryGeos.length) root.add(new THREE.Mesh(G.merge(knotBerryGeos), M.berryRed));
    if (iceSheetGeos.length) {
      const iceMesh = new THREE.Mesh(G.merge(iceSheetGeos), M.shoreIce);
      iceMesh.renderOrder = 8;
      root.add(iceMesh);
    }
  }

  W.registerBuilder((ctx) => {
    buildPalmFairyLights(ctx);
    buildBroadleafDecor(ctx);
    buildShrubSnowAndNets(ctx);
    buildDressedLampposts(ctx);
    buildLivedInBenches(ctx);
    buildLakefrontAndShoreIce(ctx);
  });
})();
