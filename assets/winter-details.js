(function () {
  "use strict";

  const W = window.__HEPU_WINTER__;
  if (!W) return;

  // =========================================================================
  // 1. Crystal Fresnel Eave Icicles (cold translucent ice catching warm amber edge highlights!)
  // =========================================================================
  function buildCampusIcicles(ctx) {
    const { THREE, root, G, M, makeRng, ROAD_LOW_Y } = ctx;
    const rng = makeRng(8101);
    const icicles = [];

    function addIcicleRow(x0, y, z0, x1, z1, spacing = 0.42, minL = 0.18, maxL = 0.56) {
      const len = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(2, Math.floor(len / spacing));
      for (let i = 0; i <= n; i++) {
        // Organic gaps and clustered variations (never mechanical uniform picket-fence spikes!)
        if (rng() < 0.18) continue;
        const f = i / n;
        const ix = x0 + (x1 - x0) * f + (rng() - 0.5) * spacing * 0.45;
        const iz = z0 + (z1 - z0) * f + (rng() - 0.5) * spacing * 0.45;
        const il = minL + Math.pow(rng(), 1.5) * (maxL - minL);
        const ir = 0.014 + il * 0.036;
        icicles.push(G.tx(G.cone(ir, il, 5), ix, y - il * 0.5, iz, Math.PI, 0, 0));
      }
    }

    function addIcicleRing(cx, y, cz, rad, sides = 6, perSide = 6, minL = 0.24, maxL = 0.62) {
      for (let s = 0; s < sides; s++) {
        const a0 = (s / sides) * Math.PI * 2;
        const a1 = ((s + 1) / sides) * Math.PI * 2;
        addIcicleRow(
          cx + Math.cos(a0) * rad, y, cz + Math.sin(a0) * rad,
          cx + Math.cos(a1) * rad, cz + Math.sin(a1) * rad,
          (2 * Math.PI * rad / sides) / perSide, minL, maxL
        );
      }
    }

    // Ancient Pavilions Upturned Eaves!
    // Dongpo Pavilion main roof eaves (-155.0, 83.2, y ≈ 4.35 & upper 6.95)
    addIcicleRow(-163.2, 4.35, 77.6, -146.8, 77.6, 0.48, 0.28, 0.72);
    addIcicleRow(-163.2, 4.35, 88.8, -146.8, 88.8, 0.48, 0.28, 0.72);
    addIcicleRow(-163.2, 4.35, 77.6, -163.2, 88.8, 0.48, 0.26, 0.68);
    addIcicleRow(-146.8, 4.35, 77.6, -146.8, 88.8, 0.48, 0.26, 0.68);
    // Bianzhou Pavilion (-168.8, 93.8)
    addIcicleRow(-173.8, 4.10, 87.2, -163.8, 87.2, 0.52, 0.26, 0.64);
    addIcicleRow(-173.8, 4.10, 100.4, -163.8, 100.4, 0.52, 0.26, 0.64);
    // Hefeng Island Hex Pavilion (-144.5, 30.6, base = ROAD_LOW_Y+0.04 = -0.91, eave +3.24 = 2.33)
    addIcicleRing(-144.5, ROAD_LOW_Y + 3.26, 30.6, 3.05, 6, 6, 0.24, 0.58);
    // Tianhan Hex Pavilion (-113.4, -6.7, eave y = 4.10)
    addIcicleRing(-113.4, 4.10, -6.7, 3.45, 6, 6, 0.26, 0.62);
    // Music Round Pavilion (-117.4, -26.6, eave y = 3.86)
    addIcicleRing(-117.4, 3.86, -26.6, 3.05, 12, 3, 0.22, 0.54);

    // Zhongshan Library Roof & Porch Eaves (-181.96, -28.0)
    addIcicleRow(-191.2, 7.65, -22.5, -172.8, -22.5, 0.55, 0.26, 0.66);
    addIcicleRow(-191.2, 7.65, -33.5, -172.8, -33.5, 0.55, 0.26, 0.66);
    addIcicleRow(-191.2, 7.65, -22.5, -191.2, -33.5, 0.55, 0.24, 0.60);
    addIcicleRow(-172.8, 7.65, -22.5, -172.8, -33.5, 0.55, 0.24, 0.60);

    // East Gate Archway & Cornice (x = 153.2, z ∈ [-86, -69])
    addIcicleRow(153.5, 11.45, -86.5, 153.5, -68.5, 0.52, 0.30, 0.78);
    // Archway underside icicles following curve
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const iz = -81.0 + f * 7.0;
      const arc = Math.sin(f * Math.PI) * 0.92;
      const il = 0.22 + rng() * 0.42;
      icicles.push(G.tx(G.cone(0.035, il, 5), 153.4, 7.95 + arc - il * 0.5, iz, Math.PI, 0, 0));
    }

    // Teaching 1/2, Office, Gym & Comprehensive eaves are now dressed with exact wall-flush crystal icicles in winter-buildings.js!
    addIcicleRow(-8.6,  4.1, 132.0, -8.6, 165.0, 0.62, 0.25, 0.62);
    addIcicleRow(-34.5, 4.1, 129.0, -13.0, 129.0, 0.62, 0.25, 0.62);

    if (icicles.length) {
      const m = new THREE.Mesh(G.merge(icicles), M.iceCrystal);
      m.renderOrder = 12;
      root.add(m);
    }
  }

  // =========================================================================
  // 2. Festive Building Entrances, Doorway Garlands/Wreaths, Umbrella Stands
  //    & Retro Arcade Hanging Pendant Lanterns
  // =========================================================================
  function buildEntrancesAndArcades(ctx) {
    const { THREE, root, G, M, fairy, makeRng } = ctx;
    const rng = makeRng(8202);

    const pineGeos = [], berryGeos = [], bowGeos = [], matGeos = [], ironGeos = [], lanternGlass = [], umbrellaCloth = [];

    function addDoorGarland(cx, cy, cz, w, h, rotY = 0, opts = {}) {
      const { hasMat = true, hasUmbrella = false, wreathScale = 0.58 } = opts;
      const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
      const toW = (lx, ly, lz) => [cx + lx * cosR + lz * sinR, cy + ly, cz - lx * sinR + lz * cosR];

      // Thick feathery evergreen pine garland framing left jamb, top lintel & right jamb!
      const framePts = [
        new THREE.Vector3(...toW(-w * 0.5, 0.15, 0.14)),
        new THREE.Vector3(...toW(-w * 0.5, h * 0.52, 0.14)),
        new THREE.Vector3(...toW(-w * 0.5, h, 0.14)),
        new THREE.Vector3(...toW(0, h + 0.12, 0.16)),
        new THREE.Vector3(...toW(w * 0.5, h, 0.14)),
        new THREE.Vector3(...toW(w * 0.5, h * 0.52, 0.14)),
        new THREE.Vector3(...toW(w * 0.5, 0.15, 0.14)),
      ];
      pineGeos.push(G.pineGarland(framePts, 0.15, Math.abs(Math.floor(cx * 31 + cz * 17))));

      // Warm vine lights & bright red berries woven all around the doorway garland!
      for (let i = 0; i < framePts.length - 1; i++) {
        const a = framePts[i], b = framePts[i + 1];
        for (let s = 1; s <= 4; s++) {
          const u = s / 5;
          const px = a.x + (b.x - a.x) * u;
          const py = a.y + (b.y - a.y) * u;
          const pz = a.z + (b.z - a.z) * u;
          fairy.addLight(px, py, pz, [4.2, 2.45, 0.85], 0.22, i * 1.1 + s * 0.7, 2.4);
          if (s % 2 === 0) berryGeos.push(G.tx(G.sphere(0.055, 5, 4), px, py, pz));
        }
      }

      // Centered Lush Feathered Christmas Door Wreath with oversized Burgundy Velvet Bow!
      const [wx, wy, wz] = toW(0, h * 0.62, 0.16);
      const wRad = 0.44 * wreathScale / 0.58;
      pineGeos.push(G.tx(G.pineWreath(wRad, 0.13 * wreathScale / 0.58, Math.abs(Math.floor(cx * 19 + cz * 29))), wx, wy, wz, 0, rotY, 0));
      bowGeos.push(G.tx(G.velvetBow(wreathScale, 0.10), ...toW(0, h * 0.62 - 0.36 * (wreathScale / 0.58), 0.28), 0, rotY, 0));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const r = 0.45 * wreathScale / 0.58;
        const [bx, by, bz] = toW(Math.cos(a) * r, h * 0.62 + Math.sin(a) * r, 0.22);
        berryGeos.push(G.tx(G.sphere(0.048, 5, 4), bx, by, bz));
        fairy.addLight(bx, by, bz, [4.0, 2.4, 0.88], 0.16, k * 0.8, 2.8);
      }

      // Wet crimson anti-slip entry mat!
      if (hasMat) {
        matGeos.push(G.tx(G.box(w * 0.86, 0.035, 1.35), ...toW(0, 0.03, 0.85), 0, rotY, 0));
      }

      // Entry Umbrella Bucket holding snow-dusted dark umbrellas!
      if (hasUmbrella) {
        const [ux, uy, uz] = toW(w * 0.5 + 0.48, 0.30, 0.42);
        ironGeos.push(G.tx(G.cylinder(0.18, 0.15, 0.58, 10), ux, uy, uz));
        for (let u = 0; u < 3; u++) {
          const tiltX = (u - 1) * 0.18, tiltZ = (u % 2 ? 0.14 : -0.14);
          umbrellaCloth.push(G.tx(G.cone(0.075, 0.72, 7), ux + (u - 1) * 0.05, uy + 0.38, uz + (u % 2 ? 0.04 : -0.04), tiltX, 0, tiltZ));
          ironGeos.push(G.tx(G.cylinder(0.014, 0.014, 0.26, 5), ux + (u - 1) * 0.08, uy + 0.76, uz, tiltX, 0, tiltZ));
        }
      }
    }

    // A. East Gate GRAND Segmental Arch Feathered Pine Garland + Tasteful Center Wreath cleanly BELOW calligraphy!
    const archPts = [];
    for (let i = 0; i <= 16; i++) {
      const f = i / 16;
      const az = -81.0 + f * 7.0;
      const ay = 7.95 + Math.sin(f * Math.PI) * 0.92;
      archPts.push(new THREE.Vector3(153.62, ay, az));
      if (i > 0 && i < 16) {
        fairy.addLight(153.85, ay - 0.06, az, [4.5, 2.6, 0.92], 0.30, i * 0.5, 2.2);
        if (i % 2 === 0) berryGeos.push(G.tx(G.sphere(0.075, 6, 5), 153.78, ay, az));
      }
    }
    pineGeos.push(G.pineGarland(archPts, 0.22, 8250));
    // Tasteful feathered evergreen wreath & plush velvet bow positioned cleanly at arch keystone (y=8.48, ZERO calligraphy overlap!)
    pineGeos.push(G.tx(G.pineWreath(0.56, 0.16, 8260), 153.86, 8.48, -77.5, 0, Math.PI * 0.5, 0));
    bowGeos.push(G.tx(G.velvetBow(0.78, 0.12), 154.08, 7.96, -77.5, 0, Math.PI * 0.5, 0));
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      berryGeos.push(G.tx(G.sphere(0.06, 5, 4), 154.02, 8.48 + Math.sin(a) * 0.56, -77.5 + Math.cos(a) * 0.56));
      fairy.addLight(154.06, 8.48 + Math.sin(a) * 0.56, -77.5 + Math.cos(a) * 0.56, [4.6, 2.75, 1.0], 0.24, k * 0.6, 2.6);
    }

    // B. 26 Major Campus Building Entrances (seated flush against real wall faces, ZERO floating frames!)
    const entrances = [
      // Zhongshan Library South & North Doors
      [-181.9, 0.14, -22.5, 2.8, 3.1, 0, { hasUmbrella: true, wreathScale: 0.65 }],
      [-181.9, 0.14, -33.4, 2.8, 3.1, Math.PI, { hasUmbrella: false, wreathScale: 0.62 }],
      // Dongpo Pavilion Front South Hall Entry
      [-155.0, 0.50, 91.6, 3.6, 3.4, 0, { hasUmbrella: false, wreathScale: 0.72 }],
      // Teaching 2 South Corridor Main Entry, West Wing Door & North Arch (flush on walls!)
      [-51.8,  0.14, 10.22, 4.2, 3.5, 0, { hasUmbrella: true, wreathScale: 0.70 }],
      [-82.0,  0.14, 20.32, 3.6, 3.4, 0, { hasUmbrella: true, wreathScale: 0.64 }],
      [-58.0,  0.14, -2.22, 3.6, 3.4, Math.PI, { hasUmbrella: true, wreathScale: 0.64 }],
      // Teaching 1 South & North Main Entrances
      [-58.5,  0.14, 54.42, 3.8, 3.4, 0, { hasUmbrella: true, wreathScale: 0.65 }],
      [-47.5,  0.14, 44.18, 3.4, 3.3, Math.PI, { hasUmbrella: true, wreathScale: 0.62 }],
      // Office Building Recessed North Lobby Door (flush at z=30.72!) & South Entry (z=47.52!)
      [3.5,    0.14, 30.72, 4.4, 3.6, Math.PI, { hasUmbrella: true, wreathScale: 0.75 }],
      [3.5,    0.14, 47.52, 3.8, 3.4, 0, { hasUmbrella: false, wreathScale: 0.65 }],
      // Gymnasium North & South Main Entrances
      [4.7,    0.14, -25.44, 4.8, 4.0, Math.PI, { hasUmbrella: false, wreathScale: 0.82 }],
      [4.7,    0.14, -1.56, 4.2, 3.6, 0, { hasUmbrella: true, wreathScale: 0.70 }],
      // Comprehensive Building Northeast Rotunda & North Courtyard Entries
      [-11.2,  0.48, 134.0, 3.4, 3.4, Math.PI * 0.5, { hasUmbrella: true, wreathScale: 0.68 }],
      [-26.0,  0.48, 131.3, 3.4, 3.4, Math.PI, { hasUmbrella: true, wreathScale: 0.64 }],
      // Fuzhong Teaching Building North & South Portals
      [-15.5,  0.14, 102.36, 4.4, 3.4, Math.PI, { hasUmbrella: true, wreathScale: 0.68 }],
      [-15.5,  0.14, 116.44, 4.4, 3.4, 0, { hasUmbrella: false, wreathScale: 0.65 }],
      // Dorms 3, 2, 1, 4 & 5 Main Entries
      [61.5,   0.14, -1.64, 3.2, 3.1, Math.PI, { hasUmbrella: false, wreathScale: 0.58 }],
      [60.8,   0.14, 30.74, 3.2, 3.1, 0, { hasUmbrella: true, wreathScale: 0.58 }],
      [61.8,   0.14, 45.76, 3.2, 3.1, Math.PI, { hasUmbrella: false, wreathScale: 0.58 }],
      [7.1,    0.14, 175.36, 4.4, 3.5, Math.PI, { hasUmbrella: true, wreathScale: 0.66 }],
      [72.0,   0.14, 102.94, 3.8, 3.2, Math.PI, { hasUmbrella: false, wreathScale: 0.62 }],
      // Training Building West & South Grand Entries, Art Building, Canteen & Old Hall
      [109.26, 0.14, -122.0, 4.0, 3.6, -Math.PI * 0.5, { hasUmbrella: true, wreathScale: 0.72 }],
      [122.8,  0.14, -97.86, 4.8, 3.8, 0, { hasUmbrella: true, wreathScale: 0.78 }],
      [76.0,   0.14, -138.8, 4.4, 3.6, 0, { hasUmbrella: true, wreathScale: 0.72 }],
      [-234.0, 0.14, 56.54, 4.2, 3.6, 0, { hasUmbrella: true, wreathScale: 0.70 }],
      [-213.9, 0.14, 109.9, 4.2, 3.6, Math.PI * 0.5, { hasUmbrella: false, wreathScale: 0.68 }],
    ];
    for (const [ex, ey, ez, ew, eh, erot, eopts] of entrances) {
      addDoorGarland(ex, ey, ez, ew, eh, erot, eopts);
    }

    // C. Retro Arcade Hanging Warm Vintage Pendant Lanterns & Pine Wreaths!
    // Comprehensive Building East & North Colonnade Arches + Teaching 1/2 Walkways + Canteen Pergola
    const arcadeBays = [];
    for (let z = 133.5; z <= 162.0; z += 4.6) arcadeBays.push([-10.2, 3.85, z, Math.PI * 0.5]);
    for (let x = -32.0; x <= -15.5; x += 4.2) arcadeBays.push([x, 3.85, 130.0, 0]);
    for (let x = -84.0; x <= -32.0; x += 8.5) arcadeBays.push([x, 3.65, 53.6, 0]);
    for (let x = -82.0; x <= -34.0; x += 8.5) arcadeBays.push([x, 3.65, 21.6, 0]);
    // Dongpo Pavilion, Bianzhou, Hefeng, Tianhan, Music Pavilion under-eave warm lanterns!
    arcadeBays.push(
      [-159.5, 3.95, 88.2, 0], [-155.0, 3.95, 88.2, 0], [-150.5, 3.95, 88.2, 0],
      [-159.5, 3.95, 78.2, 0], [-150.5, 3.95, 78.2, 0],
      [-144.5, 2.05, 30.6, 0], [-113.4, 3.65, -6.7, 0], [-117.4, 3.45, -26.6, 0],
      [-168.8, 3.75, 93.8, 0]
    );
    for (let i = 0; i < arcadeBays.length; i++) {
      const [ax, ay, az, arot] = arcadeBays[i];
      // Suspended black-iron chain + vintage hexagonal warm lantern + pine wreath collar!
      ironGeos.push(G.tx(G.cylinder(0.016, 0.016, 0.55, 5), ax, ay - 0.28, az));
      ironGeos.push(G.tx(G.cone(0.24, 0.16, 6), ax, ay - 0.56, az));
      lanternGlass.push(G.tx(G.cylinder(0.16, 0.13, 0.32, 6), ax, ay - 0.78, az));
      pineGeos.push(G.tx(G.torus(0.24, 0.07, 5, 12), ax, ay - 0.50, az, Math.PI * 0.5, 0, 0));
      fairy.addLight(ax, ay - 0.78, az, [4.6, 2.55, 0.85], 0.55, i * 0.65, 1.9);
    }

    if (pineGeos.length) root.add(new THREE.Mesh(G.merge(pineGeos), M.pineDeep));
    if (berryGeos.length) root.add(new THREE.Mesh(G.merge(berryGeos), M.berryRed));
    if (bowGeos.length) root.add(new THREE.Mesh(G.merge(bowGeos), M.burgundyVelvet));
    if (matGeos.length) root.add(new THREE.Mesh(G.merge(matGeos), M.wetMat));
    if (ironGeos.length) root.add(new THREE.Mesh(G.merge(ironGeos), M.darkIron));
    if (lanternGlass.length) root.add(new THREE.Mesh(G.merge(lanternGlass), M.hdrBrightGold));
    if (umbrellaCloth.length) root.add(new THREE.Mesh(G.merge(umbrellaCloth), M.coalBlack));
  }

  // =========================================================================
  // 3. Culture Wall Garlands, Snow-Topped Bicycles & Playing-Field Snow Detail
  // =========================================================================
  function buildCampusFurnitureAndPosters(ctx) {
    const { THREE, root, G, T, M, fairy, makeRng } = ctx;
    const rng = makeRng(8303);
    const tireTrackMat = new THREE.MeshStandardMaterial({
      color: "#4b5a53", roughness: 0.92, metalness: 0.0,
      transparent: true, opacity: 0.58, depthWrite: false,
    });

    // A. Culture Wall & Motto Stone Pine-Berry Base Garlands + Warm Uplights!
    const wallGarlands = [
      // 「珠乡园丁的摇篮」 East Gate monument wall (90.5, -78.0, facing East)
      [[91.2, 0.28, -83.5], [91.2, 0.28, -72.5]],
      // Dongpo South Cultural Wall
      [[-131.5, 0.28, 105.0], [-100.0, 0.28, 102.0]],
      // Dongpo Well Stone Perimeter
      [[-28.2, 0.25, 87.2], [-23.0, 0.25, 87.2]],
      [[-28.2, 0.25, 91.0], [-23.0, 0.25, 91.0]],
    ];
    const wgPine = [], wgBerry = [];
    for (const [p0, p1] of wallGarlands) {
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const u = s / 10;
        const x = p0[0] + (p1[0] - p0[0]) * u;
        const y = p0[1] + Math.sin(u * Math.PI * 4) * 0.05;
        const z = p0[2] + (p1[2] - p0[2]) * u;
        pts.push(new THREE.Vector3(x, y, z));
        if (s % 2 === 1) {
          wgBerry.push(G.tx(G.sphere(0.06, 5, 4), x, y + 0.06, z));
          fairy.addLight(x, y + 0.14, z, [4.3, 2.45, 0.85], 0.34, s * 0.7, 2.1);
        }
      }
      wgPine.push(G.tube(pts, 0.14, 6));
    }
    root.add(new THREE.Mesh(G.merge(wgPine), M.pineDeep));
    root.add(new THREE.Mesh(G.merge(wgBerry), M.berryRed));

    // B. 26 parked snow-topped bicycles at existing rack edges.
    const bikeClusters = [
      // Dorm 3 / Office Bike Area
      { x: 22.5, y: 0.12, z: 16.5, rot: 1.55, gift: false },
      { x: 22.5, y: 0.12, z: 17.4, rot: 1.48, gift: true },
      { x: 22.5, y: 0.12, z: 18.3, rot: 1.62, gift: false },
      { x: 22.5, y: 0.12, z: 19.2, rot: 1.50, gift: false },
      // Teaching 1/2 Courtyard East & West Bike Rows
      { x: -30.5, y: 0.12, z: 24.0, rot: 0.25, gift: true },
      { x: -29.6, y: 0.12, z: 24.2, rot: 0.18, gift: false },
      { x: -28.7, y: 0.12, z: 24.1, rot: 0.30, gift: false },
      // Dorms 1-2 Courtyard Bikes
      { x: 42.5, y: 0.10, z: 44.2, rot: 0.10, gift: false },
      { x: 43.4, y: 0.10, z: 44.1, rot: 0.16, gift: true },
      { x: 44.3, y: 0.10, z: 44.3, rot: 0.05, gift: false },
      // Training & Art Plaza Bikes
      { x: 106.5, y: 0.12, z: -102.0, rot: -1.50, gift: false },
      { x: 106.5, y: 0.12, z: -103.0, rot: -1.62, gift: true },
      { x: 106.5, y: 0.12, z: -104.0, rot: -1.48, gift: false },
      { x: 70.5,  y: 0.12, z: -135.5, rot: 0.26, gift: true },
      { x: 71.4,  y: 0.12, z: -135.7, rot: 0.34, gift: false },
    ];
    const bkIron = [], bkSnow = [], bkGifts = [], bkRibbon = [], tireTrack = [];
    for (let i = 0; i < bikeClusters.length; i++) {
      const bk = bikeClusters[i];
      const cosR = Math.cos(bk.rot), sinR = Math.sin(bk.rot);
      const toW = (lx, ly, lz) => [bk.x + lx * cosR + lz * sinR, bk.y + ly, bk.z - lx * sinR + lz * cosR];
      // Wheels (rear z=-0.52, front z=+0.52)
      bkIron.push(G.tx(G.torus(0.32, 0.032, 6, 14), ...toW(0, 0.34, -0.52), 0, bk.rot + Math.PI * 0.5, 0));
      bkIron.push(G.tx(G.torus(0.32, 0.032, 6, 14), ...toW(0, 0.34,  0.52), 0, bk.rot + Math.PI * 0.5, 0));
      // Diamond frame + handlebar + front basket + saddle
      bkIron.push(G.tx(G.cylinder(0.022, 0.022, 0.96, 6), ...toW(0, 0.62, 0), Math.PI * 0.44, bk.rot, 0));
      bkIron.push(G.tx(G.cylinder(0.022, 0.022, 0.72, 6), ...toW(0, 0.66, -0.18), -0.25, bk.rot, 0));
      bkIron.push(G.tx(G.cylinder(0.022, 0.022, 0.82, 6), ...toW(0, 0.72, 0.44), -0.22, bk.rot, 0));
      bkIron.push(G.tx(G.box(0.56, 0.04, 0.04), ...toW(0, 1.06, 0.36), 0, bk.rot, 0)); // Handlebar
      bkIron.push(G.tx(G.box(0.34, 0.24, 0.28), ...toW(0, 0.88, 0.54), 0, bk.rot, 0)); // Front basket
      bkIron.push(G.tx(G.box(0.18, 0.07, 0.28), ...toW(0, 0.92, -0.24), 0, bk.rot, 0)); // Saddle
      // Plump fluffy snow mounds piled on saddle, handlebars & front basket!
      bkSnow.push(G.tx(G.snowBlob(0.14, 0.08, 0.18, 8500 + i, 7, 5), ...toW(0, 0.99, -0.24), 0, bk.rot, 0));
      bkSnow.push(G.tx(G.snowBlob(0.28, 0.06, 0.07, 8550 + i, 7, 5), ...toW(0, 1.11, 0.36), 0, bk.rot, 0));
      bkSnow.push(G.tx(G.snowBlob(0.18, 0.09, 0.16, 8600 + i, 7, 5), ...toW(0, 1.02, 0.54), 0, bk.rot, 0));
      if (bk.gift) {
        // Corner of red-and-white Christmas gift wrap peeking cheerfully out of the snow-filled basket!
        bkGifts.push(G.tx(G.box(0.24, 0.22, 0.22), ...toW(0.04, 1.04, 0.55), 0.22, bk.rot + 0.45, 0.28));
        bkRibbon.push(G.tx(G.box(0.26, 0.05, 0.24), ...toW(0.04, 1.04, 0.55), 0.22, bk.rot + 0.45, 0.28));
      }
    }
    // Wobbly dark bike tire track pressed into snow near Dorm 3 bike row
    const trackPts = [];
    for (let s = 0; s <= 16; s++) {
      const f = s / 16;
      trackPts.push(new THREE.Vector3(22.0 - f * 8.5, 0.14, 19.6 + Math.sin(f * 5.2) * 0.85 + f * 3.5));
    }
    tireTrack.push(G.tube(trackPts, 0.07, 4));
    root.add(new THREE.Mesh(G.merge(bkIron), M.darkIron));
    root.add(new THREE.Mesh(G.merge(bkSnow), M.snow));
    if (bkGifts.length) root.add(new THREE.Mesh(G.merge(bkGifts), M.giftMats[3])); // candy-stripe wrap!
    if (bkRibbon.length) root.add(new THREE.Mesh(G.merge(bkRibbon), M.brassGold));
    root.add(new THREE.Mesh(G.merge(tireTrack), tireTrackMat));

  }

  // =========================================================================
  // 4. Heartwarming "Lived-In" Winter Easter Eggs!
  //    (A) 6 Imperfect Student-Built Quirky Snowmen with Snowball-Rolling Grass Trails!
  //    (B) 3 Fairytale Glowing Wrought-Iron Reindeer & Santa Sleigh Sculptures!
  //    (C) 4 Curled-Up Fluffy Campus Stray Cats Sheltering from the Snow!
  // =========================================================================
  function buildSnowmen(ctx) {
    const { THREE, root, G, M, makeRng } = ctx;
    const rng = makeRng(9101);
    const snowScuffMat = new THREE.MeshStandardMaterial({
      color: "#46554d", roughness: 0.92, metalness: 0.0,
      transparent: true, opacity: 0.62, depthWrite: false,
    });

    const spots = [
      { x:   -8.2, y: 0.17, z:  -64.5, rot:  0.45, hat: "beanie", scale: 1.15 }, // Sports Field West!
      { x:   21.5, y: 0.17, z:  -92.0, rot: -0.75, hat: "scarf",  scale: 1.08 }, // Sports Field NE!
      { x: -162.5, y: 0.12, z:   74.5, rot:  0.22, hat: "scarf",  scale: 1.05 }, // Dongpo Lakeside Lawn!
      { x:  -46.0, y: 0.12, z:   29.5, rot: -0.35, hat: "beanie", scale: 1.02 }, // Teaching 1/2 Courtyard East!
      { x:  -71.5, y: 0.12, z:   33.0, rot:  0.55, hat: "scarf",  scale: 0.96 }, // Teaching 1/2 Courtyard West!
      { x:   10.5, y: 0.10, z:   14.2, rot:  0.15, hat: "scarf",  scale: 1.10 }, // Office Front Lawn!
      { x: -174.5, y: 0.14, z:  -14.2, rot:  0.80, hat: "beanie", scale: 0.95 }, // Zhongshan Library Garden!
      { x:   46.5, y: 0.10, z:   39.2, rot: -0.60, hat: "scarf",  scale: 1.04 }, // Dorms 1-2 Courtyard!
      { x:   68.0, y: 0.10, z:   18.2, rot:  0.20, hat: "beanie", scale: 0.92 }, // Dorms 2-3 Alley!
      { x:  -18.5, y: 0.12, z:  124.2, rot:  0.40, hat: "beanie", scale: 1.10 }, // Comprehensive Plaza!
      { x:  -66.5, y: 0.12, z:   75.5, rot:  0.65, hat: "beanie", scale: 1.05 }, // Children's Playground!
      { x:  -22.0, y: 0.12, z:   74.0, rot: -0.45, hat: "scarf",  scale: 0.95 }, // Badminton / Volleyball Courts!
      { x:   91.5, y: 0.12, z: -124.0, rot:  0.85, hat: "beanie", scale: 1.12 }, // Training & Art Plaza!
      { x:  128.0, y: 0.14, z:  -68.0, rot: -0.50, hat: "scarf",  scale: 1.02 }, // East Gate South Lawn!
    ];

    const snowGeos = [], scarfGeos = [], beanieGeos = [], twigGeos = [], carrotGeos = [], coalGeos = [], scuffGeos = [];

    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const sc = s.scale;
      const cosR = Math.cos(s.rot), sinR = Math.sin(s.rot);
      const toW = (lx, ly, lz) => [s.x + lx * cosR + lz * sinR, s.y + ly * sc, s.z - lx * sinR + lz * cosR];
      const headTilt = (i % 2 === 0 ? 1 : -1) * 0.16; // Charming crooked tilted head!

      // Lumpy hand-packed bottom, middle & crooked top snow spheres!
      snowGeos.push(G.tx(G.snowBlob(0.56 * sc, 0.50 * sc, 0.55 * sc, 9200 + i, 12, 9), ...toW(0, 0.44, 0)));
      snowGeos.push(G.tx(G.snowBlob(0.41 * sc, 0.39 * sc, 0.40 * sc, 9300 + i, 12, 9), ...toW(0.03, 1.12, 0.01)));
      snowGeos.push(G.tx(G.snowBlob(0.28 * sc, 0.27 * sc, 0.27 * sc, 9400 + i, 10, 8), ...toW(0.06 + headTilt * 0.15, 1.66, 0.02), 0, s.rot, headTilt));

      // Red-and-white candy-stripe knit scarf wrapped around neck with flapping tail!
      scarfGeos.push(G.tx(G.torus(0.27 * sc, 0.075 * sc, 7, 14), ...toW(0.04, 1.40, 0.01), Math.PI * 0.5, s.rot, 0));
      const tailPts = [
        new THREE.Vector3(...toW(0.24, 1.38, 0.16)),
        new THREE.Vector3(...toW(0.32, 1.14, 0.24)),
        new THREE.Vector3(...toW(0.38, 0.90, 0.20)),
      ];
      scarfGeos.push(G.tube(tailPts, 0.055 * sc, 6));

      // Cozy Burgundy Knit Beanie Cap with white snow-pom!
      if (s.hat === "beanie") {
        beanieGeos.push(G.tx(G.sphere(0.27 * sc, 10, 8), ...toW(0.06 + headTilt * 0.24, 1.82, 0.02), 0, s.rot, headTilt, 1.02, 0.85, 1.02));
        beanieGeos.push(G.tx(G.torus(0.26 * sc, 0.055 * sc, 6, 14), ...toW(0.06 + headTilt * 0.20, 1.76, 0.02), Math.PI * 0.5, s.rot, headTilt));
        snowGeos.push(G.tx(G.sphere(0.08 * sc, 7, 6), ...toW(0.06 + headTilt * 0.34, 2.06, 0.02)));
      }

      // Bright Orange Carrot Nose!
      carrotGeos.push(G.tx(G.cone(0.045 * sc, 0.28 * sc, 7), ...toW(0.06 + headTilt * 0.15, 1.66, 0.35), Math.PI * 0.52, s.rot, 0));

      // Coal Eyes, crooked smile & Pinecone Buttons!
      for (const ex of [-0.09, 0.09]) {
        coalGeos.push(G.tx(G.sphere(0.032 * sc, 6, 5), ...toW(0.06 + headTilt * 0.15 + ex, 1.74, 0.24)));
      }
      for (let m = -2; m <= 2; m++) {
        coalGeos.push(G.tx(G.sphere(0.022 * sc, 5, 4), ...toW(0.06 + headTilt * 0.15 + m * 0.05, 1.57 + Math.abs(m) * 0.015, 0.24)));
      }
      for (const by of [0.96, 1.12, 1.26]) {
        twigGeos.push(G.tx(G.sphere(0.042 * sc, 6, 5), ...toW(0.03, by, 0.39))); // Pinecone buttons!
      }

      // Crooked Forked Dry Twig Arms!
      for (const side of [-1, 1]) {
        const armPts = [
          new THREE.Vector3(...toW(side * 0.36, 1.18, 0.02)),
          new THREE.Vector3(...toW(side * 0.72, 1.32 + side * 0.08, 0.08)),
          new THREE.Vector3(...toW(side * 0.96, 1.50 + side * 0.14, 0.04)),
        ];
        twigGeos.push(G.tube(armPts, 0.025 * sc, 5));
        const forkPts = [
          armPts[1],
          new THREE.Vector3(...toW(side * 0.88, 1.18 + side * 0.08, 0.16)),
        ];
        twigGeos.push(G.tube(forkPts, 0.018 * sc, 4));
      }

      // Curved Scuffed Bare-Grass Trail rubbed into the snow where students rolled the big snowball!
      const arcPts = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 10;
        const ang = u * 1.45;
        const rx = 1.65 * Math.sin(ang) + 0.8;
        const rz = 1.65 * (1 - Math.cos(ang)) - 0.5;
        arcPts.push(new THREE.Vector3(...toW(rx, 0.03, rz)));
      }
      scuffGeos.push(G.tube(arcPts, (u) => (0.14 + u * 0.24) * sc, 4));
    }

    root.add(new THREE.Mesh(G.merge(snowGeos), M.snow));
    root.add(new THREE.Mesh(G.merge(scarfGeos), M.giftMats[3]));
    if (beanieGeos.length) root.add(new THREE.Mesh(G.merge(beanieGeos), M.burgundyVelvet));
    root.add(new THREE.Mesh(G.merge(twigGeos), M.logTimber));
    root.add(new THREE.Mesh(G.merge(carrotGeos), M.carrotOrange));
    root.add(new THREE.Mesh(G.merge(coalGeos), M.coalBlack));
    root.add(new THREE.Mesh(G.merge(scuffGeos), snowScuffMat));
  }

  function buildGlowingReindeerAndSleighs(ctx) {
    const { THREE, root, G, M, fairy } = ctx;
    const wireGeos = [], snowGeos = [], sleighVelvet = [];

    function addReindeer(x, y, z, rotY = 0, scale = 1.0, leaping = true) {
      const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
      const toW = (lx, ly, lz) => new THREE.Vector3(x + lx * cosR + lz * sinR, y + ly * scale, z - lx * sinR + lz * cosR);

      // Graceful sculpted wireframe ribcage/torso rings + spine + neck + head + legs + majestic branching antlers!
      const spine = [toW(0, 1.15, -0.78), toW(0, 1.24, -0.25), toW(0, 1.28, 0.35), toW(0, 1.62, 0.72), toW(0, 2.02, 0.88), toW(0, 2.08, 1.18)];
      wireGeos.push(G.tube(spine, 0.042 * scale, 6));
      // Belly contour + 4 elliptical wireframe body ribs
      const belly = [toW(0, 0.92, -0.72), toW(0, 0.86, 0.0), toW(0, 0.96, 0.56), toW(0, 1.48, 0.82)];
      wireGeos.push(G.tube(belly, 0.036 * scale, 6));
      for (const rz of [-0.52, -0.15, 0.22, 0.50]) {
        const rr = rz === -0.15 || rz === 0.22 ? 0.28 : 0.22;
        const rib = G.torus(rr * scale, 0.028 * scale, 5, 14);
        G.tx(rib, x + rz * sinR * scale, y + 1.08 * scale, z + rz * cosR * scale, 0, rotY, 0, 0.78, 1.05, 1.0);
        wireGeos.push(rib);
      }
      // 4 Graceful Legs (leaping stride if front!)
      const lLift = leaping ? 0.35 : 0.0;
      wireGeos.push(G.tube([toW(-0.14, 1.02, 0.44), toW(-0.15, 0.58 + lLift, 0.72), toW(-0.15, 0.04 + lLift * 0.9, 0.92)], 0.028 * scale, 5));
      wireGeos.push(G.tube([toW( 0.14, 1.02, 0.44), toW( 0.15, 0.52 + lLift * 0.4, 0.60), toW( 0.15, 0.02, 0.68)], 0.028 * scale, 5));
      wireGeos.push(G.tube([toW(-0.14, 1.04, -0.58), toW(-0.15, 0.54, -0.74), toW(-0.15, 0.02, -0.84)], 0.028 * scale, 5));
      wireGeos.push(G.tube([toW( 0.14, 1.04, -0.58), toW( 0.15, 0.56, -0.66), toW( 0.15, 0.02, -0.70)], 0.028 * scale, 5));
      // Majestic Multi-Tined Luminous Antlers!
      for (const side of [-1, 1]) {
        const mainAnt = [toW(side * 0.06, 2.15, 0.88), toW(side * 0.24, 2.52, 0.74), toW(side * 0.42, 2.84, 0.58)];
        wireGeos.push(G.tube(mainAnt, 0.024 * scale, 5));
        wireGeos.push(G.tube([mainAnt[1], toW(side * 0.34, 2.74, 0.92)], 0.018 * scale, 4));
        wireGeos.push(G.tube([mainAnt[1], toW(side * 0.18, 2.86, 0.68)], 0.018 * scale, 4));
        fairy.addLight(mainAnt[2].x, mainAnt[2].y, mainAnt[2].z, [4.6, 2.95, 1.2], 0.28, x + side, 2.6);
      }
      // Subtle snow dusting along back & antlers
      snowGeos.push(G.tx(G.snowBlob(0.18 * scale, 0.06 * scale, 0.46 * scale, Math.abs(Math.floor(x * 17)), 7, 5), x, y + 1.32 * scale, z, 0, rotY, 0));
      // Fairy micro-lights tracing silhouette so reindeer glows like a fairytale vision in blizzard fog!
      for (const p of [...spine, ...belly]) {
        fairy.addLight(p.x, p.y, p.z, [4.2, 2.55, 0.95], 0.24, p.x * 0.7 + p.z * 0.5, 2.8);
      }
    }

    function addSleigh(x, y, z, rotY = 0, scale = 1.0) {
      const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
      const toW = (lx, ly, lz) => new THREE.Vector3(x + lx * cosR + lz * sinR, y + ly * scale, z - lx * sinR + lz * cosR);
      // Ornate curled golden sleigh runners + scroll sides!
      for (const side of [-1, 1]) {
        const runner = [
          toW(side * 0.62, 0.06, -1.25), toW(side * 0.62, 0.06, 0.95),
          toW(side * 0.62, 0.32, 1.38), toW(side * 0.62, 0.66, 1.46), toW(side * 0.62, 0.74, 1.26),
        ];
        wireGeos.push(G.tube(runner, 0.036 * scale, 6));
        const upperScroll = [
          toW(side * 0.62, 1.18, -1.18), toW(side * 0.62, 0.86, -0.35),
          toW(side * 0.62, 0.78, 0.55), toW(side * 0.62, 1.08, 1.05),
        ];
        wireGeos.push(G.tube(upperScroll, 0.038 * scale, 6));
        for (const p of [...runner, ...upperScroll]) {
          fairy.addLight(p.x, p.y, p.z, [4.2, 2.55, 0.92], 0.22, p.z * 0.9, 2.5);
        }
      }
      // Deep crimson velvet seat cushion inside sleigh + snow dusting!
      sleighVelvet.push(G.tx(G.box(1.15 * scale, 0.42 * scale, 1.85 * scale), x, y + 0.58 * scale, z, 0, rotY, 0));
      snowGeos.push(G.tx(G.snowBlob(0.54 * scale, 0.10 * scale, 0.72 * scale, 9600 + Math.abs(Math.floor(x)), 8, 5), x, y + 0.84 * scale, z, 0, rotY, 0));
    }

    // Cluster 1: Sports Tree Plaza (Pair of leaping stags pulling golden sleigh!)
    addReindeer(16.0, 0.17, -71.5, -2.55, 1.18, true);
    addReindeer(18.2, 0.17, -73.0, -2.50, 1.08, false);
    addSleigh(19.6, 0.17, -69.2, -2.55, 1.15);

    root.add(new THREE.Mesh(G.merge(wireGeos), M.hdrReindeer));
    root.add(new THREE.Mesh(G.merge(sleighVelvet), M.burgundyVelvet));
    root.add(new THREE.Mesh(G.merge(snowGeos), M.snow));
  }

  function buildCampusStrayCats(ctx) {
    const { THREE, root, G, M, steam } = ctx;
    // 10 Cozy Curled-Up Fluffy Campus Stray Cats Sheltering from the Blizzard across ALL regions!
    const catSpecs = [
      { x:  -14.3, y: 0.24, z:  -55.4, rot:  0.6, col: "#d88a3c", ear: "#b56926" }, // Orange tabby by Sports Market Chalet!
      { x:  -52.0, y: 0.20, z:   44.3, rot: -0.4, col: "#24272d", ear: "#f0ece4" }, // Tuxedo cat tucked by Teaching 1 vent!
      { x: -151.6, y: 0.52, z:   88.0, rot:  1.2, col: "#e2d4be", ear: "#c47435" }, // Calico cat on Dongpo Pavilion step!
      { x: -179.4, y: 0.22, z:  -22.8, rot: -1.1, col: "#cf7d36", ear: "#a85d22" }, // Ginger cat under Zhongshan Library porch!
      { x:  -60.0, y: 0.20, z:   10.6, rot:  0.3, col: "#d6924a", ear: "#b26e2a" }, // Marmalade cat by Teaching 2 corridor!
      { x:   58.2, y: 0.20, z:   31.0, rot: -0.8, col: "#e8e2d8", ear: "#36383e" }, // Spotted cat on Dorm 2 dry threshold!
      { x:  -10.5, y: 0.50, z:  130.5, rot:  0.9, col: "#42464f", ear: "#2e3138" }, // Grey shorthair in Comprehensive arcade!
      { x: -231.0, y: 0.22, z:   56.9, rot: -0.2, col: "#d47c32", ear: "#f2ece4" }, // Chubby ginger cat by warm Canteen door!
      { x: -199.2, y: 0.62, z:   78.0, rot:  1.5, col: "#dcd0bc", ear: "#8a5a32" }, // Snoozing cat curled on 44m Pergola bench!
      { x:  118.5, y: 0.22, z:  -97.4, rot: -0.6, col: "#2a2d34", ear: "#dcd6cc" }, // Tuxedo cat under Training Building portico!
    ];
    for (let i = 0; i < catSpecs.length; i++) {
      const c = catSpecs[i];
      const furMat = new THREE.MeshStandardMaterial({ color: c.col, roughness: 0.92, metalness: 0.0 });
      const earMat = new THREE.MeshStandardMaterial({ color: c.ear, roughness: 0.90, metalness: 0.0 });
      const catG = new THREE.Group();
      catG.position.set(c.x, c.y, c.z);
      catG.rotation.y = c.rot;
      // Snug curled fluffy sleeping loaf body
      const body = G.tx(G.snowBlob(0.24, 0.15, 0.20, 9800 + i, 10, 8), 0, 0.12, 0);
      // Tucked sleepy head resting on paws
      const head = G.tx(G.sphere(0.115, 10, 8), 0.18, 0.16, 0.07);
      // Cozy curved tail wrapped right around the body!
      const tailPts = [
        new THREE.Vector3(-0.20, 0.08, -0.05),
        new THREE.Vector3(-0.18, 0.06,  0.18),
        new THREE.Vector3( 0.02, 0.06,  0.22),
        new THREE.Vector3( 0.20, 0.07,  0.16),
      ];
      const tail = G.tube(tailPts, 0.038, 6);
      catG.add(new THREE.Mesh(G.merge([body, head, tail]), furMat));
      // Two cute perked triangular ears!
      const ears = G.merge([
        G.tx(G.cone(0.036, 0.085, 5), 0.15, 0.28, 0.01, 0, 0, 0.22),
        G.tx(G.cone(0.036, 0.085, 5), 0.18, 0.28, 0.12, 0, 0, -0.18),
      ]);
      catG.add(new THREE.Mesh(ears, earMat));
      root.add(catG);
      // Tiny warm breathing mist puff from the snoozing cat!
      steam.addEmitter(c.x + Math.cos(c.rot) * 0.24, c.y + 0.18, c.z - Math.sin(c.rot) * 0.24, {
        count: 5, scale: 0.12, height: 0.42, speed: 0.35, warmth: 0.75,
      });
    }
  }

  // =========================================================================
  // 5. Real-World Blizzard Physics Extras!
  //    - Shoveled Snowbanks piled along curbs & building wall bases + leaning snow shovels!
  //    - Yellow "小心地滑 · 注意积雪" A-Frame wet-floor caution signs at entrances!
  //    - Lakeside "冰面危险 · 切勿踏冰" wooden safety warning signs by frozen Dongpo Lake!
  //    - Snow-caked East Gate overhead utility cables with hanging crystal icicles!
  //    - Building heating & canteen kitchen exhaust white steam plumes!
  //    - Scattered snow-snapped winter twigs under trees!
  // =========================================================================
  function buildRealWinterPhysicsProps(ctx) {
    const { THREE, root, G, T, M, steam, makeRng } = ctx;
    const rng = makeRng(9909);

    // Shoveled snowbanks, loose shovels and standing A-frame/ice signs were
    // removed so paths, plazas and lake edges stay unobstructed.

    // F. Sub-Zero Campus Heating & Canteen Kitchen Exhaust White Steam Plumes!
    //    (Screams freezing outdoor air vs. roaring warm indoor kitchens & dorm hot-water boilers!)
    const exhaustVents = [
      // Student Canteen kitchen roof exhaust chimneys (-234, 11.4, 47.8)
      [-231.0, 11.4, 45.5, 1.35, 5.5], [-237.5, 11.4, 49.5, 1.25, 5.0],
      // Dormitory 1, 2, 3 hot-water boiler roof vents
      [62.0, 16.5, 7.2, 1.05, 4.4], [60.5, 11.8, 29.2, 1.00, 4.2], [62.0, 14.2, 54.4, 1.05, 4.4],
      // Teaching 2 & Office & Gym warm exhaust vents
      [-56.0, 17.8, 10.5, 0.95, 4.0], [5.0, 10.8, -13.5, 1.15, 4.6],
    ];
    for (const [vx, vy, vz, sc, vh] of exhaustVents) {
      steam.addEmitter(vx, vy, vz, { count: 28, scale: sc, height: vh, speed: 0.26, warmth: 0.32 });
    }

    // G. Scattered Snow-Snapped Winter Twigs lying naturally on snowy lawns under trees!
    const twigGeos = [];
    const twigAreas = [[-60, 26], [8, 12], [-115, -18], [-152, 74], [-40, -40], [96, -74]];
    for (const [ax, az] of twigAreas) {
      for (let k = 0; k < 6; k++) {
        const tx = ax + (rng() - 0.5) * 14, tz = az + (rng() - 0.5) * 14;
        twigGeos.push(G.tx(G.cylinder(0.012, 0.022, 0.45 + rng() * 0.55, 5), tx, 0.14, tz, Math.PI * 0.48, rng() * 6.28, 0));
      }
    }
    root.add(new THREE.Mesh(G.merge(twigGeos), M.logTimber));
  }

  W.registerBuilder((ctx) => {
    buildCampusIcicles(ctx);
    buildEntrancesAndArcades(ctx);
    buildCampusFurnitureAndPosters(ctx);
    buildSnowmen(ctx);
    buildGlowingReindeerAndSleighs(ctx);
    buildCampusStrayCats(ctx);
    buildRealWinterPhysicsProps(ctx);
  });
})();
