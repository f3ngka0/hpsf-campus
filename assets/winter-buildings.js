(function () {
  "use strict";

  const W = window.__HEPU_WINTER__;
  if (!W) return;

  // =========================================================================
  // Full-Campus Architectural Christmas Dressing (ALL 13 Campus Regions!)
  // Every teaching building, dorm, office, comprehensive rotunda, stage, gym,
  // training/art/apartments, canteen, 44m pergola, west paifang, north dorms,
  // Zhongshan Library & ancient pavilions gets bespoke holiday architecture!
  // =========================================================================

  function dressRotatedFacade(kit, cx, cz, len, dep, rot, yLevels, opts = {}) {
    const { side = 1, bows = false, lanterns = false, icicles = true, seed = 100 } = opts;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    // Local +Z is south-facing normal -> world normal (sinR, cosR) for Three Y-rotation
    const toW = (lx, lz) => [cx + lx * cosR + lz * sinR, cz - lx * sinR + lz * cosR];
    const fz = side * (dep * 0.5 + 0.14);
    const [x0, z0] = toW(-len * 0.48, fz);
    const [x1, z1] = toW( len * 0.48, fz);
    const fn = [side * sinR, side * cosR];

    yLevels.forEach((lvl, idx) => {
      if (lvl.garland) {
        kit.addBalconyGarland(x0, z0, x1, z1, lvl.y, fn, {
          bays: Math.max(3, Math.round(len / 4.8)),
          sag: lvl.sag ?? 0.30,
          pineRadius: lvl.pineRadius ?? 0.12,
          bows: lvl.bows ?? bows,
          curtain: lvl.curtain ?? true,
          lanterns: lvl.lanterns ?? lanterns,
          stars: lvl.stars ?? false,
          seed: seed + idx * 41,
        });
      } else {
        kit.addIcicleCurtain(x0, lvl.y, z0, x1, lvl.y, z1, {
          spacing: lvl.spacing ?? 1.15,
          dropMin: 0.28,
          dropMax: 0.88,
          lightsPerDrop: 3,
          seed: seed + idx * 53,
        });
      }
      if (lvl.icicles && icicles) {
        kit.addCrystalIcicles(x0, lvl.y - 0.04, z0, x1, z1, { spacing: 0.88, minL: 0.24, maxL: 0.62, seed: seed + idx * 71 });
      }
    });
  }

  function addPottedPair(kit, cx, cy, cz, span, rotY = 0, height = 2.35) {
    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    for (const s of [-1, 1]) {
      const px = cx + s * span * 0.5 * cosR;
      const pz = cz - s * span * 0.5 * sinR;
      kit.addSpruce(px, cy, pz, { height, radius: height * 0.36, potted: true, star: true, gifts: 2 });
    }
  }

  // A real dimensional pine wreath: layered foliage, berries, velvet bow,
  // snow cap and a warm LED halo. Unlike a printed wall banner it reads from
  // both sides and casts its own small pool of light.
  function addEntranceWreath(ctx, x, y, z, rotY = 0, radius = 0.62, seed = 900) {
    const { THREE, root, G, M, fairy } = ctx;
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    grp.rotation.y = rotY;
    grp.name = "three-dimensional-foyer-wreath";

    grp.add(new THREE.Mesh(G.pineWreath(radius, radius * 0.30, seed), M.pineDeep));
    const berryGeos = [];
    const bulbGeos = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const r = radius * (i % 3 === 0 ? 0.67 : 0.86);
      berryGeos.push(G.tx(G.sphere(0.052, 6, 5), Math.cos(a) * r, Math.sin(a) * r, radius * 0.12));
      bulbGeos.push(G.tx(G.sphere(0.025, 5, 4), Math.cos(a + 0.12) * radius * 0.62, Math.sin(a + 0.12) * radius * 0.62, radius * 0.17));
    }
    grp.add(new THREE.Mesh(G.merge(berryGeos), M.berryRed));
    grp.add(new THREE.Mesh(G.merge(bulbGeos), M.hdrBrightGold));
    grp.add(new THREE.Mesh(G.tx(G.velvetBow(radius * 0.92, radius * 0.17), 0, radius * 0.70, radius * 0.20), M.burgundyVelvet));
    grp.add(new THREE.Mesh(G.tx(G.snowBlob(radius * 0.46, radius * 0.10, radius * 0.17, seed + 1, 7, 5), 0, radius * 0.92, radius * 0.08), M.snow));

    const cosR = Math.cos(rotY), sinR = Math.sin(rotY);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const lx = Math.cos(a) * radius * 0.93;
      const ly = Math.sin(a) * radius * 0.93;
      fairy.addLight(
        x + lx * cosR + radius * 0.18 * sinR,
        y + ly,
        z - lx * sinR + radius * 0.18 * cosR,
        [4.5, 2.65, 0.95], 0.18, seed + i * 0.7, 2.4
      );
    }
    root.add(grp);
  }

  // -------------------------------------------------------------------------
  // 1. Teaching Building 1, Teaching Building 2 & Office Building (Central Academic)
  // -------------------------------------------------------------------------
  function dressCentralAcademic(ctx) {
    const { kit, fairy } = ctx;

    // === A. Teaching Building 1 (East 4F x∈[-68,-24.1] H=14.4 + West 5F x∈[-92.9,-68] H=18.2, z∈[44.2,54.4]) ===
    // South Exterior Corridors (4 floors!)
    kit.addBalconyGarland(-67.6, 54.42, -24.5, 54.42, 4.45, [0, 1], { bays: 10, bows: true, curtain: true, lanterns: true, seed: 1011 });
    kit.addBalconyGarland(-67.6, 54.42, -24.5, 54.42, 7.95, [0, 1], { bays: 10, bows: false, curtain: true, stars: true, seed: 1012 });
    kit.addBalconyGarland(-67.6, 54.42, -24.5, 54.42, 11.45, [0, 1], { bays: 10, bows: true, curtain: true, seed: 1013 });
    kit.addIcicleCurtain(-68.0, 14.48, 54.55, -24.1, 14.48, 54.55, { spacing: 0.95, dropMin: 0.32, dropMax: 0.95, seed: 1014 });
    // North Courtyard Facade (z=44.2) — East 4F Wing
    kit.addBalconyGarland(-67.6, 44.18, -24.5, 44.18, 4.35, [0, -1], { bays: 9, bows: true, curtain: true, lanterns: true, seed: 1015 });
    kit.addIcicleCurtain(-68.0, 14.48, 44.05, -24.1, 14.48, 44.05, { spacing: 0.95, dropMin: 0.34, dropMax: 0.96, seed: 1016 });
    kit.addCrystalIcicles(-68.0, 14.42, 44.05, -24.1, 44.05, { spacing: 0.80, seed: 1017 });
    // West 5F Blue-Band Annex (x∈[-92.9,-68.0], H=18.2)
    kit.addBalconyGarland(-92.5, 54.42, -68.4, 54.42, 4.45, [0, 1], { bays: 6, bows: true, curtain: true, seed: 1021 });
    kit.addBalconyGarland(-92.5, 54.42, -68.4, 54.42, 11.45, [0, 1], { bays: 6, bows: false, curtain: true, seed: 1022 });
    kit.addIcicleCurtain(-92.9, 18.18, 54.52, -68.0, 18.18, 54.52, { spacing: 0.95, dropMin: 0.34, dropMax: 0.98, seed: 1023 });
    kit.addCrystalIcicles(-92.9, 18.12, 54.52, -68.0, 54.52, { spacing: 0.85, seed: 1024 });
    kit.addBalconyGarland(-92.5, 44.18, -68.4, 44.18, 4.45, [0, -1], { bays: 6, bows: true, curtain: true, seed: 1025 });
    kit.addIcicleCurtain(-92.9, 18.18, 44.08, -68.0, 18.18, 44.08, { spacing: 0.95, dropMin: 0.34, dropMax: 0.98, seed: 1026 });
    kit.addCrystalIcicles(-92.9, 18.12, 44.08, -68.0, 44.08, { spacing: 0.85, seed: 1027 });
    // East Gable (「第一教学楼」) + West Gable Festive Banners + Flanking Potted Spruces
    kit.addBalconyGarland(-24.05, 44.4, -24.05, 51.6, 3.85, [1, 0], { bays: 2, bows: true, curtain: true, seed: 1028 });
    addEntranceWreath(ctx, -57.2, 7.6, 43.92, Math.PI, 0.62, 1011);
    addEntranceWreath(ctx, -37.8, 7.6, 43.92, Math.PI, 0.62, 1012);
    addPottedPair(kit, -58.5, 0.14, 55.6, 5.2, 0, 2.35);
    addPottedPair(kit, -57.2, 0.14, 43.0, 4.6, Math.PI, 2.25);
    addPottedPair(kit, -37.8, 0.14, 43.0, 4.6, Math.PI, 2.25);
    addPottedPair(kit, -23.0, 0.14, 48.0, 5.4, Math.PI * 0.5, 2.30);

    // === B. Teaching Building 2 (x∈[-91.6,-24.4], zN=-2.2, H=18.40) ===
    // Central South Corridor facing Courtyard (x∈[-71.6,-32.2], z=10.2) — frames 校训/校风 cleanly!
    kit.addBalconyGarland(-71.2, 10.22, -32.6, 10.22, 4.55, [0, 1], { bays: 9, bows: true, curtain: true, stars: true, seed: 1031 });
    kit.addIcicleCurtain(-71.2, 8.15, 10.35, -32.6, 8.15, 10.35, { spacing: 1.15, dropMin: 0.24, dropMax: 0.62, lightsPerDrop: 2, seed: 1032 });
    kit.addIcicleCurtain(-71.2, 11.70, 10.35, -32.6, 11.70, 10.35, { spacing: 1.15, dropMin: 0.24, dropMax: 0.62, lightsPerDrop: 2, seed: 1033 });
    kit.addBalconyGarland(-71.2, 10.22, -32.6, 10.22, 15.25, [0, 1], { bays: 9, bows: true, curtain: true, seed: 1034 });
    kit.addIcicleCurtain(-71.6, 18.38, 10.35, -32.2, 18.38, 10.35, { spacing: 0.90, dropMin: 0.34, dropMax: 0.98, seed: 1035 });
    kit.addCrystalIcicles(-71.6, 18.32, 10.35, -32.2, 10.35, { spacing: 0.85, seed: 1036 });
    // West Wing South (x∈[-91.6,-71.6], z=20.3) & Inner East Face (x=-71.6, z∈[10.2,20.3])
    kit.addBalconyGarland(-91.2, 20.32, -74.2, 20.32, 4.55, [0, 1], { bays: 4, bows: true, curtain: true, lanterns: true, seed: 1041 });
    kit.addBalconyGarland(-91.2, 20.32, -74.2, 20.32, 11.65, [0, 1], { bays: 4, bows: false, curtain: true, seed: 1042 });
    kit.addIcicleCurtain(-91.6, 18.38, 20.42, -71.6, 18.38, 20.42, { spacing: 0.95, dropMin: 0.34, dropMax: 0.98, seed: 1043 });
    kit.addCrystalIcicles(-91.6, 18.32, 20.42, -71.6, 20.42, { spacing: 0.82, seed: 1044 });
    kit.addBalconyGarland(-71.58, 10.4, -71.58, 17.6, 4.55, [1, 0], { bays: 2, bows: true, curtain: true, seed: 1045 });
    // Iconic SE Corner Loggia vertical twinkling fairy strands (all 5 floors!)
    for (let fl = 0; fl < 5; fl++) {
      const ly = 1.1 + fl * 3.55;
      for (let k = 0; k < 5; k++) {
        fairy.addLight(-74.0 + k * 0.55, ly, 20.35, [4.3, 2.55, 0.92], 0.17, fl * 2.1 + k, 2.6);
        fairy.addLight(-71.55, ly, 17.9 + k * 0.55, [4.3, 2.55, 0.92], 0.17, fl * 2.1 + k + 3, 2.6);
      }
    }
    // East Wing South (x∈[-32.2,-24.4], z=15.7) & Inner West Face (x=-32.2, z∈[10.2,15.7])
    kit.addBalconyGarland(-32.0, 15.72, -24.6, 15.72, 4.55, [0, 1], { bays: 2, bows: true, curtain: true, lanterns: true, seed: 1046 });
    kit.addBalconyGarland(-32.0, 15.72, -24.6, 15.72, 11.65, [0, 1], { bays: 2, bows: true, curtain: true, seed: 1047 });
    kit.addIcicleCurtain(-32.2, 18.38, 15.82, -24.4, 18.38, 15.82, { spacing: 0.90, dropMin: 0.34, dropMax: 0.95, seed: 1048 });
    kit.addBalconyGarland(-32.22, 10.4, -32.22, 15.5, 4.55, [-1, 0], { bays: 2, bows: false, curtain: true, seed: 1049 });
    // Full North Facade facing Sports Courts (z=-2.2, x∈[-91.6,-24.4])
    kit.addBalconyGarland(-91.2, -2.22, -24.8, -2.22, 4.55, [0, -1], { bays: 14, bows: true, curtain: true, lanterns: true, seed: 1051 });
    kit.addIcicleCurtain(-91.6, 18.38, -2.32, -24.4, 18.38, -2.32, { spacing: 0.95, dropMin: 0.34, dropMax: 1.0, seed: 1052 });
    kit.addCrystalIcicles(-91.6, 18.32, -2.32, -24.4, -2.32, { spacing: 0.85, seed: 1053 });
    // Teaching 2 Festive Vertical Banners + Flanking Potted Spruces
    addEntranceWreath(ctx, -82.0, 8.2, 20.55, 0, 0.64, 1021);
    addEntranceWreath(ctx, -78.0, 8.2, -2.48, Math.PI, 0.66, 1022);
    addEntranceWreath(ctx, -38.0, 8.2, -2.48, Math.PI, 0.66, 1023);
    addPottedPair(kit, -64.5, 0.14, 11.4, 5.2, 0, 2.45);
    addPottedPair(kit, -58.0, 0.14, -3.2, 5.0, Math.PI, 2.40);
    addPottedPair(kit, -82.0, 0.14, 21.4, 6.2, 0, 2.35);

    // === C. Office Building (x∈[-17.4,24.4], z∈[28.3,47.5], mainH=14.7, H=18.15) ===
    // North Front Facade (z=28.3, facing Office Lawn & Gym) — continuous festive sweep across ALL 42m!
    kit.addBalconyGarland(-17.0, 28.26, 24.0, 28.26, 4.45, [0, -1], { bays: 10, bows: true, curtain: true, lanterns: true, seed: 1061 });
    kit.addBalconyGarland(-17.0, 28.26, -3.8, 28.26, 8.00, [0, -1], { bays: 4, bows: false, curtain: true, seed: 1063 });
    kit.addBalconyGarland( 10.8, 28.26, 24.0, 28.26, 8.00, [0, -1], { bays: 4, bows: false, curtain: true, seed: 1064 });
    kit.addBalconyGarland(-17.0, 28.26, 24.0, 28.26, 11.55, [0, -1], { bays: 9, bows: true, curtain: true, seed: 1065 });
    kit.addIcicleCurtain(-17.4, 14.72, 28.18, 24.4, 14.72, 28.18, { spacing: 0.90, dropMin: 0.34, dropMax: 0.98, seed: 1066 });
    kit.addCrystalIcicles(-17.4, 14.66, 28.18, 24.4, 28.18, { spacing: 0.80, seed: 1067 });
    // 5F Panoramic Glass Penthouse Crown Perimeter Lights (y=18.15)
    kit.addIcicleCurtain(-17.4, 18.18, 28.2, 24.4, 18.18, 28.2, { spacing: 1.0, dropMin: 0.28, dropMax: 0.78, seed: 1068 });
    kit.addIcicleCurtain(-17.4, 18.18, 47.6, 24.4, 18.18, 47.6, { spacing: 1.0, dropMin: 0.28, dropMax: 0.78, seed: 1069 });
    // Center Portico Hanging Stars + Festive Vertical Banners + Grand Twin 2.7m Potted Spruces
    for (const sx of [-1.2, 3.5, 8.2]) {
      kit.addStarPendant(sx, 3.45, 28.8, { radius: 0.28, cordLen: 0.55 });
    }
    addEntranceWreath(ctx, 3.5, 7.8, 28.05, Math.PI, 0.68, 1031);
    addPottedPair(kit, 3.5, 0.14, 27.1, 6.6, Math.PI, 2.70);
    // South Facade facing Courts (z=47.5)
    kit.addBalconyGarland(-17.0, 47.54, 24.0, 47.54, 4.45, [0, 1], { bays: 9, bows: true, curtain: true, lanterns: true, seed: 1071 });
    kit.addBalconyGarland(-17.0, 47.54, 24.0, 47.54, 11.55, [0, 1], { bays: 9, bows: false, curtain: true, seed: 1072 });
    kit.addIcicleCurtain(-17.4, 14.72, 47.62, 24.4, 14.72, 47.62, { spacing: 0.95, dropMin: 0.34, dropMax: 0.95, seed: 1073 });
    addPottedPair(kit, 3.5, 0.14, 48.6, 5.8, 0, 2.35);
  }

  // -------------------------------------------------------------------------
  // 2. Comprehensive Building Rotunda, Fuzhong Teaching & South Dorms 4/5
  // -------------------------------------------------------------------------
  function dressSouthComplex(ctx) {
    const { THREE, kit, fairy, G } = ctx;

    // === A. Comprehensive Building 5-Story Glass Rotunda (-9.2, 132.5, R=6.2, flH=3.75, H=19.6) ===
    const rotX = -9.2, rotZ = 132.5;
    // 1F Circular Canopy Rim (R=7.65, y=3.88) — lush 360° feathered evergreen pine garland + velvet bows + hanging glowing stars!
    const canopySegs = 20;
    for (let i = 0; i < canopySegs; i++) {
      const a0 = (i / canopySegs) * Math.PI * 2;
      const a1 = ((i + 1) / canopySegs) * Math.PI * 2;
      const ax = rotX + Math.cos(a0) * 7.64, az = rotZ + Math.sin(a0) * 7.64;
      const bx = rotX + Math.cos(a1) * 7.64, bz = rotZ + Math.sin(a1) * 7.64;
      if (ax < -13.2 && az > 134.0) continue;
      const midA = (a0 + a1) * 0.5;
      kit.addBalconyGarland(ax, az, bx, bz, 3.92, [Math.cos(midA), Math.sin(midA)], {
        bays: 1, sag: 0.22, pineRadius: 0.13, bows: (i % 2 === 0), curtain: true, seed: 2010 + i,
      });
      if (i % 3 === 0) {
        kit.addStarPendant(rotX + Math.cos(a0) * 6.9, 2.85, rotZ + Math.sin(a0) * 6.9, { radius: 0.25, cordLen: 0.55 });
      }
    }
    // 2F–5F Circular Ring-Beam Twinkling Warm Fairy Halos (y = 7.4, 11.15, 14.9, 19.6)!
    for (const [ry, rad] of [[7.35, 6.45], [11.10, 6.45], [14.85, 6.45], [19.58, 6.38]]) {
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * Math.PI * 2;
        const px = rotX + Math.cos(a) * rad, pz = rotZ + Math.sin(a) * rad;
        if (px < -13.4 && pz > 134.8) continue;
        fairy.addLight(px, ry, pz, [4.3, 2.55, 0.92], 0.20, ry + i * 0.4, 2.4);
      }
    }
    // Flanking 2.6m Potted Spruces outside the Rotunda Grand Steps
    kit.addSpruce(-2.2, 0.14, 126.8, { height: 2.65, radius: 0.95, potted: true, gifts: 3 });
    kit.addSpruce(-13.8, 0.14, 125.0, { height: 2.65, radius: 0.95, potted: true, gifts: 3 });

    // East Wing (x∈[-15.0,-3.2], z∈[136.0,172.5], H=19.6)
    kit.addBalconyGarland(-3.16, 136.5, -3.16, 172.2, 4.05, [1, 0], { bays: 7, bows: true, curtain: true, lanterns: true, seed: 2021 });
    kit.addBalconyGarland(-3.16, 136.5, -3.16, 172.2, 11.45, [1, 0], { bays: 7, bows: false, curtain: true, seed: 2022 });
    kit.addIcicleCurtain(-3.12, 19.58, 136.0, -3.12, 19.58, 172.5, { spacing: 0.95, dropMin: 0.35, dropMax: 1.0, seed: 2023 });
    kit.addCrystalIcicles(-3.12, 19.50, 136.0, -3.12, 172.5, { spacing: 0.85, seed: 2024 });
    addEntranceWreath(ctx, -2.95, 8.4, 146.5, Math.PI * 0.5, 0.66, 2011);
    addEntranceWreath(ctx, -2.95, 8.4, 162.5, Math.PI * 0.5, 0.66, 2012);
    addPottedPair(kit, -1.6, 0.14, 138.6, 4.6, Math.PI * 0.5, 2.25);

    // North Wing (x∈[-45.5,-13.5], z∈[129.0,141.0], H=19.6)
    kit.addBalconyGarland(-45.0, 128.96, -14.2, 128.96, 4.05, [0, -1], { bays: 7, bows: true, curtain: true, lanterns: true, seed: 2025 });
    kit.addBalconyGarland(-45.0, 128.96, -14.2, 128.96, 11.45, [0, -1], { bays: 7, bows: false, curtain: true, seed: 2026 });
    kit.addIcicleCurtain(-45.5, 19.58, 128.92, -13.5, 19.58, 128.92, { spacing: 0.95, dropMin: 0.35, dropMax: 1.0, seed: 2027 });
    kit.addCrystalIcicles(-45.5, 19.50, 128.92, -13.5, 128.92, { spacing: 0.85, seed: 2028 });
    addEntranceWreath(ctx, -36.0, 8.4, 128.72, Math.PI, 0.66, 2013);

    // === B. Fuzhong Teaching Building (x∈[-55.5,-4.2], z∈[102.4,116.4], H=11.2) ===
    kit.addBalconyGarland(-55.0, 102.36, -4.6, 102.36, 4.35, [0, -1], { bays: 10, bows: true, curtain: true, lanterns: true, seed: 2031 });
    kit.addIcicleCurtain(-55.5, 11.22, 102.32, -4.2, 11.22, 102.32, { spacing: 0.92, dropMin: 0.32, dropMax: 0.92, seed: 2032 });
    kit.addCrystalIcicles(-55.5, 11.16, 102.32, -4.2, 102.32, { spacing: 0.82, seed: 2033 });
    kit.addBalconyGarland(-55.0, 116.44, -4.6, 116.44, 4.35, [0, 1], { bays: 10, bows: true, curtain: true, stars: true, seed: 2034 });
    kit.addIcicleCurtain(-55.5, 11.22, 116.48, -4.2, 11.22, 116.48, { spacing: 0.95, dropMin: 0.32, dropMax: 0.92, seed: 2035 });
    addEntranceWreath(ctx, -28.0, 7.4, 102.12, Math.PI, 0.62, 2021);
    addPottedPair(kit, -15.5, 0.14, 101.2, 5.6, Math.PI, 2.35);
    addPottedPair(kit, -15.5, 0.14, 117.6, 5.6, 0, 2.35);

    // === C. Dorm 5 & 42m Ground-Floor Campus Shop (x∈[13.5,93.5], z∈[103.0,115.0], H=11.2) ===
    kit.addBalconyGarland(14.0, 102.96, 51.0, 102.96, 4.05, [0, -1], { bays: 8, bows: true, curtain: true, seed: 2041 });
    // Festive Glowing Christmas High-Street Shopfront across the entire east ground floor!
    kit.addBalconyGarland(51.2, 102.92, 93.0, 102.92, 3.65, [0, -1], { bays: 9, bows: true, curtain: true, lanterns: true, seed: 2042 });
    kit.addIcicleCurtain(13.5, 11.22, 102.92, 93.5, 11.22, 102.92, { spacing: 1.0, dropMin: 0.32, dropMax: 0.92, seed: 2043 });
    kit.addCrystalIcicles(13.5, 11.16, 102.92, 93.5, 102.92, { spacing: 0.88, seed: 2044 });
    addPottedPair(kit, 72.0, 0.14, 101.6, 8.0, Math.PI, 2.20);
    addPottedPair(kit, 56.0, 0.14, 101.6, 6.0, Math.PI, 2.10);

    // === D. Student Dormitory 4 (x∈[-21.0,29.0], z∈[175.4,187.8], H=14.2) & South Unmarked A/B ===
    kit.addBalconyGarland(-20.4, 175.36, 28.4, 175.36, 4.15, [0, -1], { bays: 10, bows: true, curtain: true, lanterns: true, seed: 2051 });
    kit.addBalconyGarland(-20.4, 175.36, 28.4, 175.36, 10.65, [0, -1], { bays: 10, bows: false, curtain: true, seed: 2052 });
    kit.addIcicleCurtain(-21.0, 14.22, 175.32, 29.0, 14.22, 175.32, { spacing: 1.0, dropMin: 0.32, dropMax: 0.92, seed: 2053 });
    addPottedPair(kit, 7.1, 0.14, 174.1, 5.4, Math.PI, 2.25);

    // South Unmarked Residences A & B facing north courtyard
    kit.addBalconyGarland(10.0, 130.68, 49.0, 130.68, 4.2, [0, -1], { bays: 8, bows: false, curtain: true, lanterns: true, seed: 2054 });
    kit.addIcicleCurtain(9.5, 19.6, 130.65, 49.3, 19.6, 130.65, { spacing: 1.1, dropMin: 0.32, dropMax: 0.90, seed: 2055 });
    kit.addBalconyGarland(49.8, 130.68, 83.0, 130.68, 4.2, [0, -1], { bays: 7, bows: false, curtain: true, seed: 2056 });
    kit.addIcicleCurtain(49.3, 25.4, 130.65, 83.4, 25.4, 130.65, { spacing: 1.1, dropMin: 0.32, dropMax: 0.90, seed: 2057 });
  }

  // -------------------------------------------------------------------------
  // 3. Student Dormitories 1, 2 & 3 (East Dormitory Quarter)
  // -------------------------------------------------------------------------
  function dressEastDorms(ctx) {
    const { kit } = ctx;

    // Dorm 3: x∈[33.5,89.5], z∈[-1.6,15.8], H=16.85
    kit.addBalconyGarland(34.0, -1.64, 89.0, -1.64, 4.05, [0, -1], { bays: 11, bows: true, curtain: true, lanterns: true, seed: 3011 });
    kit.addBalconyGarland(34.0, -1.64, 89.0, -1.64, 10.55, [0, -1], { bays: 11, bows: false, curtain: true, seed: 3012 });
    kit.addIcicleCurtain(33.5, 16.86, -1.68, 89.5, 16.86, -1.68, { spacing: 1.0, dropMin: 0.34, dropMax: 0.95, seed: 3013 });
    kit.addCrystalIcicles(33.5, 16.80, -1.68, 89.5, -1.68, { spacing: 0.90, seed: 3014 });
    kit.addBalconyGarland(34.0, 15.84, 89.0, 15.84, 4.05, [0, 1], { bays: 11, bows: true, curtain: true, seed: 3015 });
    kit.addIcicleCurtain(33.5, 16.86, 15.88, 89.5, 16.86, 15.88, { spacing: 1.05, dropMin: 0.32, dropMax: 0.92, seed: 3016 });
    addPottedPair(kit, 61.5, 0.14, -2.8, 5.2, Math.PI, 2.25);

    // Dorm 2: x∈[31.8,89.5], z∈[20.5,30.7], H=10.6
    kit.addBalconyGarland(32.4, 20.46, 89.0, 20.46, 4.05, [0, -1], { bays: 11, bows: false, curtain: true, seed: 3021 });
    kit.addBalconyGarland(32.4, 30.74, 89.0, 30.74, 4.05, [0, 1], { bays: 11, bows: true, curtain: true, lanterns: true, seed: 3022 });
    kit.addBalconyGarland(32.4, 30.74, 89.0, 30.74, 7.35, [0, 1], { bays: 11, bows: true, curtain: true, stars: true, seed: 3023 });
    kit.addIcicleCurtain(31.8, 10.62, 30.78, 89.5, 10.62, 30.78, { spacing: 0.95, dropMin: 0.32, dropMax: 0.92, seed: 3024 });
    kit.addCrystalIcicles(31.8, 10.56, 30.78, 89.5, 30.78, { spacing: 0.85, seed: 3025 });
    addPottedPair(kit, 60.8, 0.14, 32.0, 4.8, 0, 2.20);

    // Dorm 1: x∈[34.4,90.5], z∈[45.8,57.0], H=13.85
    kit.addBalconyGarland(34.8, 45.76, 90.0, 45.76, 4.05, [0, -1], { bays: 11, bows: true, curtain: true, lanterns: true, seed: 3031 });
    kit.addBalconyGarland(34.8, 45.76, 90.0, 45.76, 7.35, [0, -1], { bays: 11, bows: false, curtain: true, stars: true, seed: 3032 });
    kit.addIcicleCurtain(34.4, 13.86, 45.72, 90.5, 13.86, 45.72, { spacing: 0.95, dropMin: 0.32, dropMax: 0.94, seed: 3033 });
    kit.addCrystalIcicles(34.4, 13.80, 45.72, 90.5, 45.72, { spacing: 0.85, seed: 3034 });
    kit.addBalconyGarland(34.8, 57.04, 90.0, 57.04, 4.05, [0, 1], { bays: 11, bows: true, curtain: true, seed: 3035 });
    kit.addIcicleCurtain(34.4, 13.86, 57.08, 90.5, 13.86, 57.08, { spacing: 1.05, dropMin: 0.32, dropMax: 0.92, seed: 3036 });
    addPottedPair(kit, 61.8, 0.14, 44.5, 4.8, Math.PI, 2.20);
  }

  // -------------------------------------------------------------------------
  // 4. Outdoor Christmas Festival Stage & Gymnasium (Facing Giant 24m Tree!)
  // -------------------------------------------------------------------------
  function dressStageAndGym(ctx) {
    const { kit, fairy } = ctx;

    // === A. Outdoor Stage (x∈[-5.3,14.7], zN=-37.6, H=9.70, opening y=1.05..7.15) ===
    // A single large dimensional wreath replaces the former printed header.
    addEntranceWreath(ctx, 4.7, 8.1, -37.76, Math.PI, 1.08, 4010);
    // Lush Pine-Berry & Warm Bulb Proscenium Arch Garland across the 15.7m stage opening!
    kit.addBalconyGarland(-3.2, -37.68, 12.6, -37.68, 7.12, [0, -1], { bays: 5, sag: 0.42, pineRadius: 0.19, bows: true, curtain: true, stars: true, seed: 4011 });
    kit.addIcicleCurtain(-5.4, 9.72, -37.70, 14.8, 9.72, -37.70, { spacing: 0.78, dropMin: 0.34, dropMax: 0.98, seed: 4012 });
    kit.addCrystalIcicles(-5.4, 9.64, -37.70, 14.8, -37.70, { spacing: 0.70, seed: 4013 });
    // Stage Footlights glittering warmly along the raised stage lip (y=1.18)
    for (let i = 0; i <= 14; i++) {
      const fx = -3.0 + (i / 14) * 15.4;
      fairy.addLight(fx, 1.24, -37.55, [4.8, 2.85, 1.05], 0.32, i * 0.6, 2.2);
    }
    // Flanking 3.6m Decorated Snowy Christmas Spruces at both corners of the Stage!
    kit.addSpruce(-4.2, 0.14, -39.2, { height: 3.6, radius: 1.28, potted: true, gifts: 5, seed: 4015 });
    kit.addSpruce(13.6, 0.14, -39.2, { height: 3.6, radius: 1.28, potted: true, gifts: 5, seed: 4016 });
    // Side Annexes Warm Eave Lights
    kit.addIcicleCurtain(14.8, 4.30, -33.65, 23.6, 4.30, -33.65, { spacing: 0.90, dropMin: 0.28, dropMax: 0.72, seed: 4017 });

    // === B. Gymnasium (x∈[-17.4,26.8], z∈[-25.4,-1.6], H=10.6) ===
    kit.addBalconyGarland(-17.0, -25.44, 26.4, -25.44, 4.65, [0, -1], { bays: 9, bows: true, curtain: true, lanterns: true, seed: 4021 });
    kit.addIcicleCurtain(-17.4, 10.62, -25.48, 26.8, 10.62, -25.48, { spacing: 0.95, dropMin: 0.34, dropMax: 0.98, seed: 4022 });
    kit.addBalconyGarland(-17.0, -1.56, 26.4, -1.56, 4.65, [0, 1], { bays: 9, bows: true, curtain: true, stars: true, seed: 4023 });
    kit.addIcicleCurtain(-17.4, 10.62, -1.52, 26.8, 10.62, -1.52, { spacing: 0.95, dropMin: 0.34, dropMax: 0.98, seed: 4024 });
    kit.addCrystalIcicles(-17.4, 10.56, -1.52, 26.8, -1.52, { spacing: 0.85, seed: 4025 });
    addEntranceWreath(ctx, 4.7, 7.6, -1.35, 0, 0.68, 4021);
    addPottedPair(kit, 4.7, 0.14, -0.4, 7.6, 0, 2.50);
  }

  // -------------------------------------------------------------------------
  // 5. Training Building, Art Building, Teacher-East 9F & Apartments 12F
  // -------------------------------------------------------------------------
  function dressNortheastDistrict(ctx) {
    const { kit, fairy } = ctx;

    // === A. Training Building (x∈[109.3,136.3], z∈[-146.9,-97.9], H=21.0/24.5) ===
    // South Grand Portico (z=-97.9) facing East Gate Plaza!
    kit.addBalconyGarland(109.8, -97.86, 135.8, -97.86, 5.15, [0, 1], { bays: 6, bows: true, curtain: true, stars: true, seed: 5011 });
    kit.addBalconyGarland(109.8, -97.86, 135.8, -97.86, 13.05, [0, 1], { bays: 6, bows: false, curtain: true, seed: 5012 });
    kit.addIcicleCurtain(109.3, 21.04, -97.82, 136.3, 21.04, -97.82, { spacing: 0.95, dropMin: 0.36, dropMax: 1.0, seed: 5013 });
    kit.addCrystalIcicles(109.3, 20.96, -97.82, 136.3, -97.82, { spacing: 0.85, seed: 5014 });
    addEntranceWreath(ctx, 122.8, 9.2, -97.62, 0, 0.72, 5011);
    addPottedPair(kit, 122.8, 0.14, -96.2, 8.0, 0, 2.65);

    // West Facade (x=109.3) facing Sports Field & Plaza!
    kit.addBalconyGarland(109.26, -146.2, 109.26, -98.6, 5.15, [-1, 0], { bays: 10, bows: true, curtain: true, lanterns: true, seed: 5015 });
    kit.addIcicleCurtain(109.22, 21.04, -146.9, 109.22, 21.04, -97.9, { spacing: 1.0, dropMin: 0.36, dropMax: 1.0, seed: 5016 });
    kit.addCrystalIcicles(109.22, 20.96, -146.9, 109.22, -97.9, { spacing: 0.88, seed: 5017 });
    addPottedPair(kit, 107.8, 0.14, -122.0, 6.2, -Math.PI * 0.5, 2.60);

    // === B. Art Building (cx=75.0, cz=-148.0, main porch canopy z=-137.4, west wing x≈48, east hall x≈88) ===
    kit.addBalconyGarland(71.4, -137.4, 80.6, -137.4, 4.35, [0, 1], { bays: 3, bows: true, curtain: true, stars: true, seed: 5021 });
    kit.addIcicleCurtain(68.6, 18.68, -138.8, 81.4, 18.68, -138.8, { spacing: 0.90, dropMin: 0.34, dropMax: 0.95, seed: 5022 });
    // Art Building West & East Wings (along artRot=0.268)
    dressRotatedFacade(kit, 53.5, -145.0, 32.0, 13.5, 0.268, [
      { y: 4.5, garland: true, bows: true, lanterns: true },
      { y: 14.8, garland: false, icicles: true },
    ], { side: 1, seed: 5024 });
    dressRotatedFacade(kit, 86.5, -149.0, 18.0, 15.0, 0.268, [
      { y: 4.5, garland: true, bows: true, stars: true },
      { y: 12.6, garland: false, icicles: true },
    ], { side: 1, seed: 5028 });
    addEntranceWreath(ctx, 75.8, 8.2, -138.65, 0, 0.64, 5021);
    addPottedPair(kit, 76.0, 0.14, -135.8, 6.4, 0, 2.55);
    // Art Building East Hall iconic golden 「艺术楼」 gable wall warm pine base & potted spruces!
    addPottedPair(kit, 85.2, 0.14, -139.6, 5.4, 0.268, 2.35);
    kit.addBalconyGarland(80.6, -139.0, 91.2, -141.9, 11.4, [0.265, 0.964], { bays: 3, sag: 0.25, bows: true, curtain: true, seed: 5029 });

    // === C. Sports North 9F Teacher Dorm (teacher-east: cx=13.6, cz=-138.2, len=32.8, dep=11.4, rot=0.305, H=27.05) ===
    // Dress its iconic ground-floor open colonnade & rooftop frame visible right behind the 24m Christmas Tree!
    dressRotatedFacade(kit, 13.6, -138.2, 32.8, 11.4, 0.305, [
      { y: 3.55, garland: true, bows: true, lanterns: true, sag: 0.32 },
      { y: 12.4, garland: false, spacing: 1.35 },
      { y: 27.15, garland: false, icicles: true, spacing: 1.05 },
    ], { side: 1, seed: 5031 });
    addPottedPair(kit, 15.4, 0.14, -131.6, 8.0, 0.305, 2.35);

    // === D. 12F Teacher Apartments Skyline Crown (111.5, -190.5, H=36.2, sky-frame y=38.5) ===
    const aptRot = -0.04;
    const cosA = Math.cos(aptRot), sinA = Math.sin(aptRot);
    const toA = (lx, lz) => [111.5 + lx * cosA + lz * sinA, -190.5 - lx * sinA + lz * cosA];
    const [ax0, az0] = toA(-19.5, 7.0), [ax1, az1] = toA(19.5, 7.0);
    kit.addIcicleCurtain(ax0, 38.6, az0, ax1, 38.6, az1, { spacing: 1.25, dropMin: 0.45, dropMax: 1.25, seed: 5041 });
    const [bx0, bz0] = toA(-19.5, 7.2), [bx1, bz1] = toA(19.5, 7.2);
    kit.addIcicleCurtain(bx0, 6.0, bz0, bx1, 6.0, bz1, { spacing: 1.15, dropMin: 0.32, dropMax: 0.85, seed: 5042 });
  }

  // -------------------------------------------------------------------------
  // 6. West Canteen, 44m Lakeside Blue-White Pergola, Old Hall & West Gate Paifang
  // -------------------------------------------------------------------------
  function dressWestCanteenAndPergola(ctx) {
    const { kit, fairy } = ctx;

    // === A. Student Canteen (x∈[-254,-214], z∈[39.0,56.5], H=10.6) ===
    kit.addBalconyGarland(-253.5, 56.54, -214.5, 56.54, 4.05, [0, 1], { bays: 9, bows: true, curtain: true, lanterns: true, seed: 6011 });
    kit.addBalconyGarland(-253.5, 56.54, -214.5, 56.54, 7.35, [0, 1], { bays: 9, bows: false, curtain: true, seed: 6012 });
    kit.addIcicleCurtain(-254.0, 10.64, 56.58, -214.0, 10.64, 56.58, { spacing: 0.95, dropMin: 0.32, dropMax: 0.94, seed: 6013 });
    kit.addCrystalIcicles(-254.0, 10.58, 56.58, -214.0, 56.58, { spacing: 0.85, seed: 6014 });
    // Canteen East Facade facing Dongpo Lake!
    kit.addBalconyGarland(-213.96, 39.5, -213.96, 56.0, 4.05, [1, 0], { bays: 4, bows: true, curtain: true, lanterns: true, seed: 6015 });
    kit.addIcicleCurtain(-213.92, 10.64, 39.0, -213.92, 10.64, 56.5, { spacing: 0.95, dropMin: 0.34, dropMax: 0.96, seed: 6016 });
    addEntranceWreath(ctx, -234.0, 6.2, 56.78, 0, 0.62, 6011);
    addPottedPair(kit, -234.0, 0.14, 57.8, 6.2, 0, 2.35);

    // === B. SHOWSTOPPER: 44m Lakeside Blue-White Vine Pergola ([-200.4,60.8] -> [-199.6,104.2], 13 bays, H=3.34) ===
    const pN = [-200.4, 60.8], pS = [-199.6, 104.2];
    const pBays = 13;
    const pEaveY = 3.30;
    // East & West pergola eaves: wavy warm fairy lights + pine swags + crystal icicles!
    kit.addBalconyGarland(pN[0] + 1.98, pN[1], pS[0] + 1.98, pS[1], pEaveY, [1, 0], { bays: 13, sag: 0.26, pineRadius: 0.11, bows: true, curtain: true, seed: 6021 });
    kit.addBalconyGarland(pN[0] - 1.98, pN[1], pS[0] - 1.98, pS[1], pEaveY, [-1, 0], { bays: 13, sag: 0.26, pineRadius: 0.11, bows: false, curtain: true, seed: 6022 });
    kit.addCrystalIcicles(pN[0] + 2.15, pEaveY - 0.04, pN[1], pS[0] + 2.15, pS[1], { spacing: 0.72, minL: 0.20, maxL: 0.56, seed: 6023 });
    kit.addCrystalIcicles(pN[0] - 2.15, pEaveY - 0.04, pN[1], pS[0] - 2.15, pS[1], { spacing: 0.78, minL: 0.20, maxL: 0.54, seed: 6024 });
    // Every single one of the 13 bays gets a warm glowing crimson silk lantern OR golden Bethlehem star hanging right down the center aisle!
    for (let i = 0; i < pBays; i++) {
      const f = (i + 0.5) / pBays;
      const bx = pN[0] + (pS[0] - pN[0]) * f;
      const bz = pN[1] + (pS[1] - pN[1]) * f;
      if (i % 2 === 0) {
        kit.addRedLantern(bx, 2.58, bz, { radius: 0.22, height: 0.36, cordLen: 0.45, phase: 6030 + i });
      } else {
        kit.addStarPendant(bx, 2.62, bz, { radius: 0.25, cordLen: 0.44, phase: 6040 + i });
      }
    }
    // Flanking potted snowy spruces at north & south entries of the 44m pergola!
    addPottedPair(kit, pN[0], 0.14, pN[1] - 1.2, 4.4, Math.PI, 2.20);
    addPottedPair(kit, pS[0], 0.14, pS[1] + 1.2, 4.4, 0, 2.20);

    // === C. Canteen Annex, North Hall & Old Auditorium (x = -214.0 East Fronts facing Pergola!) ===
    kit.addBalconyGarland(-214.0, 80.2, -214.0, 87.0, 3.35, [1, 0], { bays: 2, bows: true, curtain: true, lanterns: true, seed: 6051 });
    kit.addBalconyGarland(-214.6, 88.8, -214.6, 101.6, 4.95, [1, 0], { bays: 3, bows: true, curtain: true, lanterns: true, seed: 6052 });
    kit.addBalconyGarland(-213.9, 102.5, -213.9, 117.3, 5.95, [1, 0], { bays: 4, bows: true, curtain: true, stars: true, seed: 6053 });
    kit.addCrystalIcicles(-213.8, 5.90, 102.5, -213.8, 117.3, { spacing: 0.78, seed: 6054 });
    addPottedPair(kit, -212.4, 0.14, 109.9, 5.6, Math.PI * 0.5, 2.35);

    // === D. West Gate Traditional Paifang (「合浦县东坡亭景区」, x=-247.3, z=126.8) ===
    const gx = -247.3, gz = 126.8;
    // 4 Glowing Crimson Silk Festival Lanterns flanking the plaque cleanly (keeping calligraphy 100% legible!)
    for (const [dz, ly] of [[-4.1, 3.85], [-1.75, 5.25], [1.75, 5.25], [4.1, 3.85]]) {
      kit.addRedLantern(gx + 0.15, ly, gz + dz, { radius: 0.23, height: 0.36, cordLen: 0.34, phase: 6060 + dz });
    }
    kit.addBalconyGarland(gx + 0.35, gz - 2.6, gx + 0.35, gz + 2.6, 4.10, [1, 0], { bays: 2, bows: true, curtain: false, seed: 6061 });
    kit.addCrystalIcicles(gx + 0.65, 6.45, gz - 3.2, gx + 0.65, gz + 3.2, { spacing: 0.60, seed: 6062 });
    addPottedPair(kit, gx + 1.4, 0.14, gz, 6.4, Math.PI * 0.5, 2.35);
  }

  // -------------------------------------------------------------------------
  // 7. North 7 Teacher Dorms (Background of Lake & Library) + Heritage Pavilions & Library
  // -------------------------------------------------------------------------
  function dressNorthDormsAndHeritage(ctx) {
    const { kit, fairy, ROAD_LOW_Y } = ctx;

    // === A. All 7 North Teacher Dorms (exact specs from north-teacher-dorms.mjs!) ===
    const northDorms = [
      { cx: -255.72, cz: -46.57, len: 24.0, dep: 10.8, rot: 0.302, floors: 7 },
      { cx: -231.85, cz: -54.11, len: 22.1, dep: 11.1, rot: 0.302, floors: 7 },
      { cx: -209.29, cz: -61.53, len: 19.9, dep: 10.1, rot: 0.319, floors: 6 },
      { cx: -179.50, cz: -72.85, len: 37.5, dep: 9.6,  rot: 0.332, floors: 4 },
      { cx: -147.04, cz: -84.32, len: 23.2, dep: 11.2, rot: 0.318, floors: 6 },
      { cx: -120.70, cz: -94.86, len: 25.0, dep: 9.4,  rot: 0.361, floors: 4 },
      { cx:  -96.40, cz: -104.35, len: 20.6, dep: 12.6, rot: 0.375, floors: 6 },
    ];
    northDorms.forEach((d, i) => {
      const roofY = d.floors * 3.05 + 0.45;
      dressRotatedFacade(kit, d.cx, d.cz, d.len, d.dep, d.rot, [
        { y: 3.45, garland: true, bows: i % 2 === 0, lanterns: true, sag: 0.28 },
        { y: roofY, garland: false, icicles: true, spacing: 1.15 },
      ], { side: 1, seed: 7010 + i * 25 });
    });

    // === B. Zhongshan Library Heritage Balustrades (cx=-181.96, cz=-28.0, W=18.0, D=10.6, H=8.2) ===
    const lx0 = -191.0, lx1 = -172.9, lzN = -33.3, lzS = -22.7;
    // Main roof balustrade perimeter (y=8.55) + 2F horizontal belt (y=4.35) + clerestory top (y=10.85)!
    kit.addBalconyGarland(lx0, lzS, lx1, lzS, 4.35, [0, 1], { bays: 5, bows: true, curtain: true, stars: true, seed: 7101 });
    kit.addBalconyGarland(lx0, lzN, lx1, lzN, 4.35, [0, -1], { bays: 5, bows: true, curtain: true, seed: 7102 });
    kit.addIcicleCurtain(lx0, 8.58, lzS + 0.15, lx1, 8.58, lzS + 0.15, { spacing: 0.85, dropMin: 0.30, dropMax: 0.85, seed: 7103 });
    kit.addIcicleCurtain(lx0, 8.58, lzN - 0.15, lx1, 8.58, lzN - 0.15, { spacing: 0.85, dropMin: 0.30, dropMax: 0.85, seed: 7104 });
    kit.addIcicleCurtain(lx0 - 0.15, 8.58, lzN, lx0 - 0.15, 8.58, lzS, { spacing: 0.85, dropMin: 0.30, dropMax: 0.80, seed: 7105 });
    kit.addIcicleCurtain(lx1 + 0.15, 8.58, lzN, lx1 + 0.15, 8.58, lzS, { spacing: 0.85, dropMin: 0.30, dropMax: 0.80, seed: 7106 });
    kit.addIcicleCurtain(-187.5, 10.82, -25.6, -176.4, 10.82, -25.6, { spacing: 0.82, dropMin: 0.24, dropMax: 0.62, seed: 7107 });
    addPottedPair(kit, -181.96, 0.14, -18.5, 4.8, 0, 2.30);

    // === C. Ancient Pavilions & Dongpo Well (Classical Upturned Eave Red Silk Lanterns + Warm Eave Lights!) ===
    // Dongpo Pavilion (-155.0, 83.2) — 8 corner & ridge glowing crimson silk lanterns + warm eave fairy outline!
    for (const [px, py, pz] of [
      [-163.0, 3.82, 77.7], [-147.0, 3.82, 77.7], [-163.0, 3.82, 88.7], [-147.0, 3.82, 88.7],
      [-158.6, 3.55, 92.2], [-151.4, 3.55, 92.2],
      [-160.2, 6.45, 80.0], [-149.8, 6.45, 80.0], [-160.2, 6.45, 86.4], [-149.8, 6.45, 86.4],
    ]) {
      kit.addRedLantern(px, py, pz, { radius: 0.23, height: 0.38, cordLen: 0.42 });
    }
    kit.addIcicleCurtain(-163.0, 4.38, 88.8, -147.0, 4.38, 88.8, { spacing: 0.82, dropMin: 0.22, dropMax: 0.56, lightsPerDrop: 2, seed: 7201 });
    kit.addIcicleCurtain(-163.0, 4.38, 77.6, -147.0, 4.38, 77.6, { spacing: 0.82, dropMin: 0.22, dropMax: 0.56, lightsPerDrop: 2, seed: 7202 });
    addPottedPair(kit, -155.0, 0.52, 92.8, 4.8, 0, 2.15);

    // Bianzhou Pavilion (-168.8, 93.8)
    for (const [px, pz] of [[-173.6, 87.4], [-164.0, 87.4], [-173.6, 100.2], [-164.0, 100.2]]) {
      kit.addRedLantern(px, 3.58, pz, { radius: 0.22, height: 0.36, cordLen: 0.40 });
    }
    // Hefeng Island Hex Pavilion (-144.5, 30.6), Tianhan Hex Pavilion (-113.4, -6.7), Music Round Pavilion (-117.4, -26.6)
    const hexPavilions = [
      { cx: -144.5, y: ROAD_LOW_Y + 3.22, cz: 30.6, rad: 3.15, sides: 6 },
      { cx: -113.4, y: 4.02, cz: -6.7, rad: 3.50, sides: 6 },
      { cx: -117.4, y: 3.78, cz: -26.6, rad: 3.10, sides: 6 },
    ];
    for (const hp of hexPavilions) {
      for (let k = 0; k < hp.sides; k++) {
        const a = (k / hp.sides) * Math.PI * 2;
        const lx = hp.cx + Math.cos(a) * hp.rad, lz = hp.cz + Math.sin(a) * hp.rad;
        kit.addRedLantern(lx, hp.y - 0.52, lz, { radius: 0.19, height: 0.32, cordLen: 0.34 });
        fairy.addLight(lx, hp.y + 0.05, lz, [4.3, 2.5, 0.90], 0.22, k * 1.1, 2.2);
      }
    }
    // Dongpo Well Pavilion (-25.6, 89.1)
    for (const [wx, wz] of [[-28.0, 87.4], [-23.2, 87.4], [-28.0, 90.8], [-23.2, 90.8]]) {
      kit.addRedLantern(wx, 3.10, wz, { radius: 0.18, height: 0.30, cordLen: 0.32 });
    }
    addPottedPair(kit, -25.6, 0.14, 91.6, 4.4, 0, 1.90);

    // === D. East Bulletin Corridor Gallery, Sports Equipment Room & Children's Playground Fence ===
    kit.addBalconyGarland(103.5, -70.0, 144.0, -70.0, 3.25, [0, -1], { bays: 9, bows: true, curtain: true, lanterns: true, seed: 7301 });
    kit.addBalconyGarland(74.8, 63.8, 74.8, 83.6, 3.65, [-1, 0], { bays: 5, bows: true, curtain: true, seed: 7302 });
    // Children's Playground perimeter festive pine garlands & warm fairy lights!
    kit.addBalconyGarland(-52.8, 62.4, -52.8, 74.8, 1.95, [1, 0], { bays: 3, sag: 0.24, bows: true, curtain: false, lanterns: true, seed: 7303 });
    kit.addBalconyGarland(-52.8, 80.4, -52.8, 88.2, 1.95, [1, 0], { bays: 2, sag: 0.24, bows: true, curtain: false, seed: 7304 });
    kit.addBalconyGarland(-92.0, 62.2, -53.2, 62.2, 1.95, [0, -1], { bays: 8, sag: 0.26, bows: false, curtain: false, stars: true, seed: 7305 });
  }

  W.registerBuilder((ctx) => {
    dressCentralAcademic(ctx);
    dressSouthComplex(ctx);
    dressEastDorms(ctx);
    dressStageAndGym(ctx);
    dressNortheastDistrict(ctx);
    dressWestCanteenAndPergola(ctx);
    dressNorthDormsAndHeritage(ctx);
  });
})();
