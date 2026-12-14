(function () {
  "use strict";

  const WIND_DIR = { x: -0.82, y: 0, z: 0.57 };
  const LAKE_Y = -1.85;
  const HIGH_Y = 0.10;
  const ROAD_LOW_Y = -0.95;

  function smoothstep01(t) {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  }

  function lakeEastY(z) {
    if (z < -64) return 0.08;
    if (z < -38) return 0.08 + (ROAD_LOW_Y - 0.08) * smoothstep01((z + 64) / 26);
    if (z <= 60) return ROAD_LOW_Y;
    if (z < 91.5) return ROAD_LOW_Y + (0.08 - ROAD_LOW_Y) * smoothstep01((z - 60) / 31.5);
    return 0.08;
  }

  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // =========================================================================
  // Procedural Geometry Builders (zero external Three geometry deps needed!)
  // =========================================================================
  function createGeoKit(THREE) {
    function makeGeo(positions, normals, uvs, indices) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
      if (normals) g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(normals), 3));
      if (uvs) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(uvs), 2));
      if (indices) g.setIndex(indices);
      if (!normals) g.computeVertexNormals();
      return g;
    }

    function cylinder(rTop, rBot, height, segs = 12, openEnded = false) {
      const pos = [], nrm = [], uv = [], idx = [];
      const half = height * 0.5;
      const slope = (rBot - rTop) / height;
      for (let y = 0; y <= 1; y++) {
        const v = y;
        const r = y === 0 ? rTop : rBot;
        const py = y === 0 ? half : -half;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const a = u * Math.PI * 2;
          const s = Math.sin(a), c = Math.cos(a);
          pos.push(r * s, py, r * c);
          const nl = Math.hypot(s, slope, c) || 1;
          nrm.push(s / nl, slope / nl, c / nl);
          uv.push(u, 1 - v);
        }
      }
      const row = segs + 1;
      for (let i = 0; i < segs; i++) {
        const a = i, b = i + row, c = i + 1 + row, d = i + 1;
        idx.push(a, b, d, b, c, d);
      }
      if (!openEnded) {
        if (rTop > 1e-4) {
          const ci = pos.length / 3;
          pos.push(0, half, 0); nrm.push(0, 1, 0); uv.push(0.5, 0.5);
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            pos.push(rTop * Math.sin(a), half, rTop * Math.cos(a));
            nrm.push(0, 1, 0);
            uv.push(0.5 + 0.5 * Math.sin(a), 0.5 + 0.5 * Math.cos(a));
          }
          for (let i = 0; i < segs; i++) idx.push(ci, ci + 1 + i, ci + 2 + i);
        }
        if (rBot > 1e-4) {
          const ci = pos.length / 3;
          pos.push(0, -half, 0); nrm.push(0, -1, 0); uv.push(0.5, 0.5);
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2;
            pos.push(rBot * Math.sin(a), -half, rBot * Math.cos(a));
            nrm.push(0, -1, 0);
            uv.push(0.5 + 0.5 * Math.sin(a), 0.5 + 0.5 * Math.cos(a));
          }
          for (let i = 0; i < segs; i++) idx.push(ci, ci + 2 + i, ci + 1 + i);
        }
      }
      return makeGeo(pos, nrm, uv, idx);
    }

    function cone(r, h, segs = 12, openEnded = false) {
      return cylinder(0.001, r, h, segs, openEnded);
    }

    function sphere(r, wSegs = 14, hSegs = 10, deformFn = null) {
      const pos = [], nrm = [], uv = [], idx = [];
      for (let iy = 0; iy <= hSegs; iy++) {
        const v = iy / hSegs;
        const phi = v * Math.PI;
        for (let ix = 0; ix <= wSegs; ix++) {
          const u = ix / wSegs;
          const theta = u * Math.PI * 2;
          let nx = -Math.cos(theta) * Math.sin(phi);
          let ny = Math.cos(phi);
          let nz = Math.sin(theta) * Math.sin(phi);
          let rad = r;
          if (deformFn) rad = deformFn(nx, ny, nz, r);
          pos.push(nx * rad, ny * rad, nz * rad);
          nrm.push(nx, ny, nz);
          uv.push(u, 1 - v);
        }
      }
      const row = wSegs + 1;
      for (let iy = 0; iy < hSegs; iy++) {
        for (let ix = 0; ix < wSegs; ix++) {
          const a = iy * row + ix;
          const b = a + 1;
          const c = (iy + 1) * row + ix;
          const d = c + 1;
          if (iy !== 0) idx.push(a, c, b);
          if (iy !== hSegs - 1) idx.push(b, c, d);
        }
      }
      const g = makeGeo(pos, deformFn ? null : nrm, uv, idx);
      return g;
    }

    function snowBlob(rx, ry, rz, seed = 1, wSegs = 12, hSegs = 8) {
      const rng = makeRng(seed);
      const p1 = rng() * 6.28, p2 = rng() * 6.28, p3 = rng() * 6.28;
      const g = sphere(1.0, wSegs, hSegs, (nx, ny, nz) => {
        const lump = 1.0 + 0.14 * Math.sin(nx * 3.1 + p1) * Math.cos(nz * 2.8 + p2)
          + 0.08 * Math.sin(ny * 4.2 + nx * 2.5 + p3);
        return lump;
      });
      g.scale(rx, ry, rz);
      g.computeVertexNormals();
      return g;
    }

    function torus(R, r, radSegs = 8, tubSegs = 20, arc = Math.PI * 2) {
      const pos = [], nrm = [], uv = [], idx = [];
      for (let j = 0; j <= radSegs; j++) {
        const v = (j / radSegs) * Math.PI * 2;
        const cv = Math.cos(v), sv = Math.sin(v);
        for (let i = 0; i <= tubSegs; i++) {
          const u = (i / tubSegs) * arc;
          const cu = Math.cos(u), su = Math.sin(u);
          const x = (R + r * cv) * cu;
          const y = (R + r * cv) * su;
          const z = r * sv;
          pos.push(x, y, z);
          nrm.push(cv * cu, cv * su, sv);
          uv.push(i / tubSegs, j / radSegs);
        }
      }
      const row = tubSegs + 1;
      for (let j = 1; j <= radSegs; j++) {
        for (let i = 1; i <= tubSegs; i++) {
          const a = row * j + i - 1;
          const b = row * (j - 1) + i - 1;
          const c = row * (j - 1) + i;
          const d = row * j + i;
          idx.push(a, b, d, b, c, d);
        }
      }
      return makeGeo(pos, nrm, uv, idx);
    }

    function tube(points, radius = 0.05, radSegs = 6, closed = false) {
      if (points.length < 2) return new THREE.BoxGeometry(0.01, 0.01, 0.01);
      const pos = [], nrm = [], uv = [], idx = [];
      const n = points.length;
      const upRef = new THREE.Vector3(0, 1, 0);
      const altRef = new THREE.Vector3(1, 0, 0);
      const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
      const prevN = new THREE.Vector3();

      for (let i = 0; i < n; i++) {
        const p = points[i];
        const pPrev = points[Math.max(0, i - 1)];
        const pNext = points[Math.min(n - 1, i + 1)];
        T.subVectors(pNext, pPrev).normalize();
        if (i === 0) {
          const ref = Math.abs(T.y) > 0.92 ? altRef : upRef;
          N.crossVectors(T, ref).normalize();
        } else {
          N.copy(prevN).addScaledVector(T, -prevN.dot(T));
          if (N.lengthSq() < 1e-6) {
            const ref = Math.abs(T.y) > 0.92 ? altRef : upRef;
            N.crossVectors(T, ref).normalize();
          } else N.normalize();
        }
        prevN.copy(N);
        B.crossVectors(T, N).normalize();
        const rHere = typeof radius === "function" ? radius(i / (n - 1)) : radius;
        for (let j = 0; j <= radSegs; j++) {
          const a = (j / radSegs) * Math.PI * 2;
          const ca = Math.cos(a), sa = Math.sin(a);
          const nx = N.x * ca + B.x * sa;
          const ny = N.y * ca + B.y * sa;
          const nz = N.z * ca + B.z * sa;
          pos.push(p.x + nx * rHere, p.y + ny * rHere, p.z + nz * rHere);
          nrm.push(nx, ny, nz);
          uv.push(i / (n - 1), j / radSegs);
        }
      }
      const row = radSegs + 1;
      for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < radSegs; j++) {
          const a = i * row + j;
          const b = (i + 1) * row + j;
          const c = (i + 1) * row + j + 1;
          const d = i * row + j + 1;
          idx.push(a, b, d, b, c, d);
        }
      }
      return makeGeo(pos, nrm, uv, idx);
    }

    function star3D(outerR = 1.0, innerR = 0.42, depth = 0.28, pts = 5) {
      const pos = [], uv = [], idx = [];
      const verts = [];
      verts.push([0, 0, depth]);   // 0: front center
      verts.push([0, 0, -depth]);  // 1: back center
      const total = pts * 2;
      for (let i = 0; i < total; i++) {
        const a = (i / total) * Math.PI * 2 + Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        verts.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
      }
      function pushTri(a, b, c) {
        const base = pos.length / 3;
        for (const v of [verts[a], verts[b], verts[c]]) {
          pos.push(v[0], v[1], v[2]);
          uv.push(0.5 + v[0] / (outerR * 2), 0.5 + v[1] / (outerR * 2));
        }
        idx.push(base, base + 1, base + 2);
      }
      for (let i = 0; i < total; i++) {
        const cur = 2 + i;
        const nxt = 2 + ((i + 1) % total);
        pushTri(0, cur, nxt);
        pushTri(1, nxt, cur);
      }
      return makeGeo(pos, null, uv, idx);
    }

    function box(w, h, d) {
      return new THREE.BoxGeometry(w, h, d);
    }

    function tx(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      const m = new THREE.Matrix4();
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ"));
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
      geo.applyMatrix4(m);
      return geo;
    }

    // Lush 3D solid pleated velvet ribbon bow with full loops, knot & flared tails!
    function velvetBow(scale = 1.0, windTilt = 0.16) {
      const parts = [];
      // Plump center velvet knot
      parts.push(tx(sphere(0.14 * scale, 9, 7), 0, 0, 0.05 * scale, 0, 0, 0, 1.05, 0.92, 0.78));
      for (const side of [-1, 1]) {
        // Full solid sculpted velvet ribbon loop (flattened teardrop lobe — never a skinny hollow ring!)
        const lobe1 = sphere(0.22 * scale, 10, 7);
        tx(lobe1, side * 0.25 * scale, 0.05 * scale, 0.02 * scale, 0.12, side * 0.25, side * -0.22, 1.48, 0.88, 0.42);
        parts.push(lobe1);
        const lobe2 = sphere(0.16 * scale, 8, 6);
        tx(lobe2, side * 0.19 * scale, -0.02 * scale, 0.06 * scale, -0.08, side * 0.18, side * 0.14, 1.25, 0.72, 0.36);
        parts.push(lobe2);
        // Wide flat draped ribbon tail gently swept by wind
        const tail1 = box(0.15 * scale, 0.42 * scale, 0.032 * scale);
        tx(tail1, side * 0.14 * scale + windTilt * 0.08 * scale, -0.24 * scale, 0.04 * scale, 0.08, 0, side * 0.28 + windTilt * 0.35);
        parts.push(tail1);
        const tail2 = box(0.17 * scale, 0.34 * scale, 0.028 * scale);
        tx(tail2, side * 0.25 * scale + windTilt * 0.24 * scale, -0.54 * scale, 0.05 * scale, 0.12, 0, side * 0.36 + windTilt * 0.55);
        parts.push(tail2);
      }
      return merge(parts);
    }

    // Feathered bushy evergreen pine garland along any 3D polyline (layered spiky tufts, never a plain smooth pipe!)
    function pineGarland(points, radius = 0.15, seed = 101) {
      const rng = makeRng(seed);
      const parts = [tube(points, radius * 0.55, 6)];
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i], b = points[i + 1];
        const segLen = a.distanceTo(b);
        const steps = Math.max(2, Math.ceil(segLen / (radius * 1.45)));
        for (let s = 0; s < steps; s++) {
          const u = (s + 0.5) / steps;
          const px = a.x + (b.x - a.x) * u;
          const py = a.y + (b.y - a.y) * u;
          const pz = a.z + (b.z - a.z) * u;
          for (let k = 0; k < 3; k++) {
            const ang = (s * 2.1 + k * 2.09) + rng() * 0.4;
            const tuft = cone(radius * 0.95, radius * 2.2, 6);
            tx(tuft, px + Math.cos(ang) * radius * 0.38, py + Math.sin(ang) * radius * 0.38, pz + (rng() - 0.5) * radius * 0.3,
               (rng() - 0.5) * 1.2, ang, (rng() - 0.5) * 1.2);
            parts.push(tuft);
          }
        }
      }
      return merge(parts);
    }

    // Bushy feathered evergreen Christmas wreath ring!
    function pineWreath(R = 0.48, thickness = 0.14, seed = 202) {
      const rng = makeRng(seed);
      const parts = [torus(R, thickness * 0.62, 7, 18)];
      const n = Math.max(14, Math.round(R * 36));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const cx = Math.cos(a) * R, cy = Math.sin(a) * R;
        const tuft = cone(thickness * 0.95, thickness * 2.4, 6);
        tx(tuft, cx, cy, (rng() - 0.5) * thickness * 0.45, (rng() - 0.5) * 0.4, 0, a + 0.45 + (rng() - 0.5) * 0.3);
        parts.push(tuft);
      }
      return merge(parts);
    }

    function merge(geos) {
      const valid = geos.filter(Boolean);
      if (!valid.length) return null;
      // Ensure non-indexed & consistent attributes (position, normal, uv)
      const normd = valid.map((g) => {
        const c = g.index ? g.toNonIndexed() : g.clone();
        if (!c.attributes.normal) c.computeVertexNormals();
        if (!c.attributes.uv) {
          const cnt = c.attributes.position.count;
          c.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(cnt * 2), 2));
        }
        // Strip extra attributes to guarantee clean merge
        for (const k of Object.keys(c.attributes)) {
          if (k !== "position" && k !== "normal" && k !== "uv") c.deleteAttribute(k);
        }
        return c;
      });
      const merged = THREE.mergeGeometries(normd, false);
      normd.forEach((g) => g.dispose());
      return merged;
    }

    return { cylinder, cone, sphere, snowBlob, torus, tube, star3D, box, tx, velvetBow, pineGarland, pineWreath, merge };
  }

  // =========================================================================
  // High-Craft Procedural Canvas Textures
  // =========================================================================
  function createTexKit(THREE) {
    const cache = {};
    function makeCanvasTex(key, w, h, drawFn, repeat = null, srgb = true) {
      if (cache[key]) return cache[key];
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      const ctx = cv.getContext("2d");
      drawFn(ctx, w, h);
      const tx = new THREE.CanvasTexture(cv);
      if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
      if (repeat) {
        tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
        tx.repeat.set(repeat[0], repeat[1]);
      }
      tx.needsUpdate = true;
      cache[key] = tx;
      return tx;
    }

    function walnutPlanks() {
      return makeCanvasTex("walnut", 256, 256, (ctx, w, h) => {
        const rng = makeRng(881);
        ctx.fillStyle = "#3a2316";
        ctx.fillRect(0, 0, w, h);
        const planks = 8, ph = h / planks;
        for (let p = 0; p < planks; p++) {
          const y0 = p * ph;
          const shade = 44 + Math.floor(rng() * 24);
          ctx.fillStyle = `rgb(${shade + 18}, ${shade - 4}, ${shade - 18})`;
          ctx.fillRect(0, y0 + 1, w, ph - 2);
          for (let g = 0; g < 36; g++) {
            const gy = y0 + 2 + rng() * (ph - 4);
            ctx.fillStyle = rng() > 0.5 ? "rgba(25,12,6,0.22)" : "rgba(95,62,38,0.16)";
            ctx.fillRect(0, gy, w, 1 + rng() * 1.5);
          }
          ctx.fillStyle = "rgba(14,7,4,0.75)";
          ctx.fillRect(0, y0, w, 2);
          // Occasional vertical joint
          const jx = Math.floor(rng() * w);
          ctx.fillRect(jx, y0, 2, ph);
        }
      }, [2, 2]);
    }

    function tartanPlaid() {
      return makeCanvasTex("tartan", 256, 256, (ctx, w, h) => {
        ctx.fillStyle = "#7c131d"; // Deep burgundy tartan base
        ctx.fillRect(0, 0, w, h);
        const stripes = [
          { off: 0, sz: 44, col: "rgba(18, 64, 38, 0.78)" },
          { off: 128, sz: 44, col: "rgba(18, 64, 38, 0.78)" },
          { off: 64, sz: 14, col: "rgba(16, 22, 30, 0.72)" },
          { off: 192, sz: 14, col: "rgba(16, 22, 30, 0.72)" },
          { off: 20, sz: 5, col: "rgba(226, 178, 72, 0.90)" },
          { off: 148, sz: 5, col: "rgba(226, 178, 72, 0.90)" },
          { off: 96, sz: 4, col: "rgba(244, 238, 224, 0.65)" },
          { off: 224, sz: 4, col: "rgba(244, 238, 224, 0.65)" },
        ];
        for (const s of stripes) {
          ctx.fillStyle = s.col;
          ctx.fillRect(s.off, 0, s.sz, h);
          ctx.fillRect(0, s.off, w, s.sz);
        }
      }, [1, 1]);
    }

    function giftWrap(style) {
      return makeCanvasTex("gift-" + style, 256, 256, (ctx, w, h) => {
        const rng = makeRng(style.charCodeAt(0) * 997);
        if (style === "kraft") {
          ctx.fillStyle = "#a88358";
          ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < 2400; i++) {
            ctx.fillStyle = rng() > 0.5 ? "rgba(75,52,28,0.12)" : "rgba(235,212,175,0.12)";
            ctx.fillRect(rng() * w, rng() * h, 2, 2);
          }
          // Subtle printed gold snowflakes
          ctx.strokeStyle = "rgba(255,244,218,0.45)";
          ctx.lineWidth = 2;
          for (let x = 32; x < w; x += 64) {
            for (let y = 32; y < h; y += 64) {
              for (let k = 0; k < 3; k++) {
                const a = (k * Math.PI) / 3;
                ctx.beginPath();
                ctx.moveTo(x - Math.cos(a) * 11, y - Math.sin(a) * 11);
                ctx.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11);
                ctx.stroke();
              }
            }
          }
        } else if (style === "candy") {
          ctx.fillStyle = "#f2eee6";
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "#941724";
          for (let i = -h; i < w + h; i += 36) {
            ctx.beginPath();
            ctx.moveTo(i, 0); ctx.lineTo(i + 16, 0);
            ctx.lineTo(i + 16 - h, h); ctx.lineTo(i - h, h);
            ctx.closePath(); ctx.fill();
          }
        } else if (style === "burgundy") {
          ctx.fillStyle = "#7a1420";
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = "rgba(232, 188, 92, 0.42)";
          for (let x = 24; x < w; x += 48) {
            for (let y = 24; y < h; y += 48) {
              ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
            }
          }
        } else {
          ctx.fillStyle = "#17422d";
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = "rgba(220, 178, 86, 0.35)";
          ctx.lineWidth = 3;
          for (let i = 0; i < w; i += 32) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
          }
        }
      });
    }

    function chalkMenu(variant) {
      const menus = [
        { title: "圣诞暖冬热饮铺", sub: "HOT DRINKS · CHRISTMAS", items: ["热红酒 Mulled Wine  ¥15", "肉桂棉花糖热巧  ¥12", "现烤糖炒板栗  ¥10", "焦糖苹果热茶  ¥10"] },
        { title: "东坡湖畔 · 暖炉屋", sub: "LAKESIDE COZY BAR", items: ["蜂蜜烤红薯  ¥8", "姜撞奶 / 热姜茶  ¥9", "肉桂苹果热红酒  ¥15", "暖手焦糖拿铁  ¥14"] },
        { title: "合师冬日烘焙坊", sub: "WINTER BAKERY", items: ["姜饼人曲奇  ¥6", "肉桂卷 / 热可颂  ¥10", "热红枣桂圆茶  ¥9", "热奶油玉米汤  ¥12"] },
        { title: "雪夜炭火小吃亭", sub: "NIGHT MARKET", items: ["现烤奶油板栗  ¥10", "热可可配棉花糖  ¥12", "桂花酒酿圆子  ¥10", "热烤梨汤  ¥11"] },
      ];
      const m = menus[variant % menus.length];
      return makeCanvasTex("chalk-" + variant, 512, 384, (ctx, w, h) => {
        // Dark dusty slate blackboard
        ctx.fillStyle = "#1b2124";
        ctx.fillRect(0, 0, w, h);
        // Wooden border
        ctx.strokeStyle = "#5c3921";
        ctx.lineWidth = 20;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        // Chalk ornate inner border
        ctx.strokeStyle = "rgba(242, 220, 168, 0.62)";
        ctx.lineWidth = 3;
        ctx.strokeRect(28, 28, w - 56, h - 56);
        // Title
        ctx.fillStyle = "#f9d689";
        ctx.font = 'bold 40px "Microsoft YaHei", serif';
        ctx.textAlign = "center";
        ctx.fillText(m.title, w / 2, 86);
        ctx.fillStyle = "#e06d58";
        ctx.font = '600 18px "Segoe UI", sans-serif';
        ctx.fillText("★  " + m.sub + "  ★", w / 2, 118);
        // Divider
        ctx.strokeStyle = "rgba(255,240,210,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(68, 136); ctx.lineTo(w - 68, 136); ctx.stroke();
        // Items
        ctx.fillStyle = "#f4efe4";
        ctx.font = '500 28px "Microsoft YaHei", sans-serif';
        ctx.textAlign = "left";
        m.items.forEach((it, idx) => {
          ctx.fillText("• " + it, 62, 184 + idx * 46);
        });
      });
    }

    function bulletinPoster(variant) {
      const posters = [
        { top: "2026 合浦师范", big: "冬日草坪音乐节", mid: "暴雪夜 · 圣诞暖冬专场", foot: "操场巨型圣诞树下 · 19:00 开唱" },
        { top: "东坡湖畔 · 温暖相聚", big: "圣诞木屋暖冬市集", mid: "热红酒 · 烤板栗 · 手作明信片", foot: "体育场南广场 & 东坡湖畔" },
        { top: "瑞雪兆丰年 · 暖冬寄语", big: "期末逢考必过墙", mid: "愿风雪再大 · 归来总有灯火", foot: "合浦师范学院 · 圣诞祝福" },
      ];
      const p = posters[variant % posters.length];
      return makeCanvasTex("poster-" + variant, 512, 320, (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, 0, h);
        grd.addColorStop(0, "#7c111d");
        grd.addColorStop(0.55, "#590b15");
        grd.addColorStop(1, "#3b070e");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        // Gold ornate frame
        ctx.strokeStyle = "#e5bd68";
        ctx.lineWidth = 6;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.strokeStyle = "rgba(244, 214, 140, 0.45)";
        ctx.lineWidth = 2;
        ctx.strokeRect(24, 24, w - 48, h - 48);
        // Decorative snowflakes
        ctx.fillStyle = "rgba(255, 240, 200, 0.22)";
        for (const [sx, sy, sr] of [[62, 62, 18], [450, 62, 18], [62, 258, 14], [450, 258, 14]]) {
          ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.textAlign = "center";
        ctx.fillStyle = "#f2cf82";
        ctx.font = '600 22px "Microsoft YaHei", sans-serif';
        ctx.fillText(p.top, w / 2, 72);
        ctx.fillStyle = "#fff4d6";
        ctx.font = 'bold 52px "Microsoft YaHei", serif';
        ctx.fillText(p.big, w / 2, 152);
        ctx.fillStyle = "#f4cb77";
        ctx.font = '500 24px "Microsoft YaHei", sans-serif';
        ctx.fillText(p.mid, w / 2, 212);
        ctx.fillStyle = "rgba(255, 236, 198, 0.85)";
        ctx.font = '400 20px "Microsoft YaHei", sans-serif';
        ctx.fillText(p.foot, w / 2, 266);
      });
    }

    function cupPattern() {
      return makeCanvasTex("xmas-cup", 128, 128, (ctx, w, h) => {
        ctx.fillStyle = "#9c1622";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#f5f1e8";
        ctx.fillRect(0, 18, w, 12);
        ctx.fillRect(0, h - 24, w, 10);
        // White snowflake band
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        for (let x = 22; x < w; x += 36) {
          for (let k = 0; k < 3; k++) {
            const a = (k * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(x - Math.cos(a) * 10, 64 - Math.sin(a) * 10);
            ctx.lineTo(x + Math.cos(a) * 10, 64 + Math.sin(a) * 10);
            ctx.stroke();
          }
        }
      });
    }

    function glowHaloSprite() {
      return makeCanvasTex("glow-halo", 128, 128, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0.0, "rgba(255, 244, 215, 1.0)");
        g.addColorStop(0.22, "rgba(255, 196, 106, 0.72)");
        g.addColorStop(0.55, "rgba(255, 142, 48, 0.22)");
        g.addColorStop(1.0, "rgba(255, 110, 20, 0.0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }, null, true);
    }

    function steamPuffSprite() {
      return makeCanvasTex("steam-puff", 128, 128, (ctx, w, h) => {
        const blobs = [
          [64, 64, 58, 0.30], [48, 58, 42, 0.22], [80, 60, 40, 0.20],
          [60, 78, 40, 0.18], [72, 46, 38, 0.18],
        ];
        for (const [bx, by, br, ba] of blobs) {
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
          g.addColorStop(0, `rgba(255, 250, 240, ${ba})`);
          g.addColorStop(0.45, `rgba(244, 242, 238, ${ba * 0.42})`);
          g.addColorStop(1, "rgba(235, 238, 245, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
      }, null, true);
    }

    function cautionSignTex() {
      return makeCanvasTex("caution-slip", 256, 320, (ctx, w, h) => {
        ctx.fillStyle = "#e6b422";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#1d1f22";
        ctx.lineWidth = 10;
        ctx.strokeRect(12, 12, w - 24, h - 24);
        // Warning triangle
        ctx.beginPath();
        ctx.moveTo(w / 2, 46); ctx.lineTo(w - 58, 168); ctx.lineTo(58, 168);
        ctx.closePath();
        ctx.strokeStyle = "#1a1c1e"; ctx.lineWidth = 10; ctx.stroke();
        ctx.fillStyle = "#1a1c1e";
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = "center";
        ctx.fillText("!", w / 2, 152);
        ctx.font = 'bold 34px "Microsoft YaHei", sans-serif';
        ctx.fillText("小心地滑", w / 2, 224);
        ctx.font = '600 22px "Microsoft YaHei", sans-serif';
        ctx.fillText("注意积雪结冰", w / 2, 266);
      });
    }

    function iceWarnTex() {
      return makeCanvasTex("ice-warn", 320, 220, (ctx, w, h) => {
        ctx.fillStyle = "#8a1620";
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "#f2e8d4";
        ctx.lineWidth = 8;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = "#fff4dc";
        ctx.textAlign = "center";
        ctx.font = 'bold 44px "Microsoft YaHei", sans-serif';
        ctx.fillText("冰面危险", w / 2, 92);
        ctx.fillStyle = "#ffd884";
        ctx.font = '600 30px "Microsoft YaHei", sans-serif';
        ctx.fillText("切勿踏冰滑行", w / 2, 148);
        ctx.fillStyle = "rgba(255,245,225,0.8)";
        ctx.font = '500 18px sans-serif';
        ctx.fillText("DANGER · THIN ICE", w / 2, 186);
      });
    }

    return { walnutPlanks, tartanPlaid, giftWrap, chalkMenu, bulletinPoster, cupPattern, glowHaloSprite, steamPuffSprite, cautionSignTex, iceWarnTex };
  }

  // =========================================================================
  // Shared Cinema-Grade Materials (strict cold-base vs 4 Christmas core colors!)
  // =========================================================================
  function createMatKit(THREE, T, uniforms) {
    // 1. Crisp fluffy snow with subtle cool shadow tint & diamond sparkle
    const snow = new THREE.MeshStandardMaterial({
      color: "#dfe8f2", roughness: 0.76, metalness: 0.0, envMapIntensity: 0.45,
    });
    const snowDark = new THREE.MeshStandardMaterial({
      color: "#b7c6d8", roughness: 0.82, metalness: 0.0, envMapIntensity: 0.35,
    });
    // 2. Deep lush pine evergreen (rich saturated spruce green so it never reads flat black in dusk!)
    const pineDeep = new THREE.MeshStandardMaterial({
      color: "#1b5030", roughness: 0.78, metalness: 0.0, emissive: "#05140b", emissiveIntensity: 0.35, envMapIntensity: 0.30, side: THREE.DoubleSide,
    });
    const pineMid = new THREE.MeshStandardMaterial({
      color: "#25663f", roughness: 0.74, metalness: 0.0, emissive: "#061a0e", emissiveIntensity: 0.35, envMapIntensity: 0.32, side: THREE.DoubleSide,
    });
    // 3. Plush Burgundy Velvet Christmas Red (sumptuous velvety sheen, never dark mud!)
    const burgundyVelvet = new THREE.MeshStandardMaterial({
      color: "#a11426", roughness: 0.62, metalness: 0.08, emissive: "#2c0409", emissiveIntensity: 0.52, envMapIntensity: 0.55, side: THREE.DoubleSide,
    });
    const crimsonGloss = new THREE.MeshPhysicalMaterial({
      color: "#9e1120", roughness: 0.14, metalness: 0.72, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.6,
    });
    const crimsonMatte = new THREE.MeshStandardMaterial({
      color: "#76121d", roughness: 0.52, metalness: 0.28, envMapIntensity: 0.85,
    });
    // 4. Warm Antique Brass & Champagne Gold
    const brassGold = new THREE.MeshStandardMaterial({
      color: "#cf9e46", roughness: 0.26, metalness: 0.86, envMapIntensity: 1.45,
    });
    const champagneGloss = new THREE.MeshPhysicalMaterial({
      color: "#e6c478", roughness: 0.12, metalness: 0.85, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.7,
    });
    // 5. Chalet Dark Walnut & Wet Bark & Charcoal Iron
    const darkWalnut = new THREE.MeshStandardMaterial({
      map: T.walnutPlanks(), color: "#8c6d56", roughness: 0.78, metalness: 0.04, envMapIntensity: 0.30,
    });
    const logTimber = new THREE.MeshStandardMaterial({
      color: "#4d3322", roughness: 0.88, metalness: 0.0, envMapIntensity: 0.22,
    });
    const darkIron = new THREE.MeshStandardMaterial({
      color: "#222830", roughness: 0.42, metalness: 0.75, envMapIntensity: 0.9,
    });
    const tartanMat = new THREE.MeshStandardMaterial({
      map: T.tartanPlaid(), roughness: 0.88, metalness: 0.0, side: THREE.DoubleSide,
    });
    const glassClear = new THREE.MeshPhysicalMaterial({
      color: "#d4e6f5", roughness: 0.06, metalness: 0.08, transparent: true, opacity: 0.42, clearcoat: 1.0, envMapIntensity: 1.6,
    });
    const berryRed = new THREE.MeshStandardMaterial({
      color: "#c41522", roughness: 0.25, metalness: 0.12, emissive: "#3b0508", emissiveIntensity: 0.4,
    });
    const awningRed = new THREE.MeshStandardMaterial({
      color: "#6e101c", roughness: 0.82, metalness: 0.0, side: THREE.DoubleSide,
    });
    const awningGreen = new THREE.MeshStandardMaterial({
      color: "#153b27", roughness: 0.82, metalness: 0.0, side: THREE.DoubleSide,
    });
    const postboxRed = new THREE.MeshStandardMaterial({
      color: "#7a141e", roughness: 0.34, metalness: 0.32, envMapIntensity: 0.85,
    });
    const carrotOrange = new THREE.MeshStandardMaterial({
      color: "#de6818", roughness: 0.65, metalness: 0.0,
    });
    const coalBlack = new THREE.MeshStandardMaterial({
      color: "#16181c", roughness: 0.85, metalness: 0.05,
    });
    const cupMat = new THREE.MeshStandardMaterial({
      map: T.cupPattern(), roughness: 0.62, metalness: 0.0,
    });
    const grassScuff = new THREE.MeshStandardMaterial({
      color: "#1c2e1f", roughness: 0.94, metalness: 0.0, transparent: true, opacity: 0.86, depthWrite: false,
    });
    const wetMat = new THREE.MeshStandardMaterial({
      color: "#4a161b", roughness: 0.38, metalness: 0.05,
    });

    // HDR Emissive Materials (intensities > 1.0 trigger silky multi-scale HDR bloom!)
    const hdrWarmGold = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.05, 0.78) });
    const hdrBrightGold = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 2.95, 1.15) });
    const hdrAmber = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 1.85, 0.58) });
    const hdrCrimson = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.36, 0.30) });
    const hdrEmber = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 1.15, 0.18) });
    const hdrReindeer = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.35, 0.96) });
    const hdrWarmInterior = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.22, 0.68, 0.26) });

    // Custom Fresnel Crystal Ice Shader (icy cold blue-white core + warm amber edge refraction!)
    const iceCrystal = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uRTime,
        uFogCol: uniforms.uRFogCol,
        uFogNear: uniforms.uRFogNear,
        uFogFar: uniforms.uRFogFar,
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec3 vWPos;
        varying vec3 vWNorm;
        varying float vFogDepth;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vWNorm = normalize(mat3(modelMatrix) * normal);
          vec4 mv = viewMatrix * wp;
          vFogDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uFogCol;
        uniform float uFogNear;
        uniform float uFogFar;
        varying vec3 vWPos;
        varying vec3 vWNorm;
        varying float vFogDepth;
        void main() {
          vec3 V = normalize(cameraPosition - vWPos);
          vec3 N = normalize(vWNorm);
          float fres = pow(1.0 - abs(dot(N, V)), 2.2);
          // Icy blue-white translucent body + scorching warm amber refraction on rim edges!
          vec3 iceCore = vec3(0.72, 0.86, 0.98);
          float shimmer = 0.72 + 0.28 * sin(uTime * 3.2 + vWPos.x * 2.5 + vWPos.z * 2.5 + vWPos.y * 4.0);
          vec3 warmEdge = vec3(2.4, 1.48, 0.62) * fres * shimmer;
          vec3 col = mix(iceCore, vec3(0.95, 0.98, 1.0), fres * 0.6) + warmEdge * 0.85;
          float fogF = smoothstep(uFogNear, uFogFar, vFogDepth);
          col = mix(col, uFogCol, fogF);
          gl_FragColor = vec4(col, mix(0.28, 0.80, fres));
        }
      `,
    });

    // Translucent Shore Ice Sheet Shader (clinging to Dongpo Lake shallow banks & bridge piers)
    const shoreIce = new THREE.ShaderMaterial({
      uniforms: {
        uFogCol: uniforms.uRFogCol,
        uFogNear: uniforms.uRFogNear,
        uFogFar: uniforms.uRFogFar,
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWPos;
        varying float vFogDepth;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vec4 mv = viewMatrix * wp;
          vFogDepth = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uFogCol;
        uniform float uFogNear;
        uniform float uFogFar;
        varying vec2 vUv;
        varying vec3 vWPos;
        varying float vFogDepth;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 p){
          vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y);
        }
        void main() {
          float n = n2(vWPos.xz * 0.85) * 0.6 + n2(vWPos.xz * 2.4) * 0.4;
          float edge = 1.0 - smoothstep(0.15, 0.92, vUv.y + (n - 0.5) * 0.45);
          if (edge < 0.04) discard;
          vec3 col = mix(vec3(0.48, 0.62, 0.74), vec3(0.86, 0.91, 0.96), smoothstep(0.35, 0.82, n + edge * 0.35));
          float fogF = smoothstep(uFogNear, uFogFar, vFogDepth);
          col = mix(col, uFogCol, fogF);
          gl_FragColor = vec4(col, edge * 0.68);
        }
      `,
    });

    // Soft Volumetric Light Cone Shader (for lampposts & Christmas Tree uplights!)
    const volConeMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#ffb958") },
        uOpacity: { value: 0.16 },
        uTime: uniforms.uRTime,
      },
      transparent: true,
      depthWrite: false,
      blending: 2, // AdditiveBlending
      side: THREE.DoubleSide,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWNorm;
        varying vec3 vWPos;
        void main() {
          vUv = uv;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vWNorm = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWNorm;
        varying vec3 vWPos;
        void main() {
          vec3 V = normalize(cameraPosition - vWPos);
          float edgeSoft = pow(abs(dot(normalize(vWNorm), V)), 1.65);
          // Smooth vertical fade at both ends of cone
          float vFade = smoothstep(0.0, 0.22, vUv.y) * pow(1.0 - vUv.y, 1.45);
          // Subtle drifting snow shimmer streaks inside the light beam!
          float shimmer = 0.85 + 0.15 * sin(vWPos.y * 3.5 + uTime * 3.2 + vWPos.x * 2.0);
          float a = edgeSoft * vFade * uOpacity * shimmer;
          gl_FragColor = vec4(uColor * 1.45, a);
        }
      `,
    });

    // Upward Spotlight Beam (bright at base, fading softly upward into tree canopy!)
    const uplightBeamMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color("#ffbe62") },
        uOpacity: { value: 0.19 },
        uTime: uniforms.uRTime,
      },
      transparent: true,
      depthWrite: false,
      blending: 2,
      side: THREE.DoubleSide,
      vertexShader: volConeMat.vertexShader,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWNorm;
        varying vec3 vWPos;
        void main() {
          vec3 V = normalize(cameraPosition - vWPos);
          float edgeSoft = pow(abs(dot(normalize(vWNorm), V)), 1.55);
          float vFade = smoothstep(0.0, 0.12, 1.0 - vUv.y) * pow(vUv.y, 1.35);
          float shimmer = 0.86 + 0.14 * sin(vWPos.y * 2.8 - uTime * 3.6 + vWPos.x * 1.6);
          gl_FragColor = vec4(uColor * 1.65, edgeSoft * vFade * uOpacity * shimmer);
        }
      `,
    });

    // Gift wrap materials
    const giftMats = [
      new THREE.MeshStandardMaterial({ map: T.giftWrap("kraft"), roughness: 0.78 }),
      new THREE.MeshStandardMaterial({ map: T.giftWrap("burgundy"), roughness: 0.42, metalness: 0.15 }),
      new THREE.MeshStandardMaterial({ map: T.giftWrap("forest"), roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ map: T.giftWrap("candy"), roughness: 0.58 }),
      tartanMat,
    ];

    return {
      snow, snowDark, pineDeep, pineMid, burgundyVelvet, crimsonGloss, crimsonMatte,
      brassGold, champagneGloss, darkWalnut, logTimber, darkIron, tartanMat, glassClear,
      berryRed, awningRed, awningGreen, postboxRed, carrotOrange, coalBlack, cupMat,
      grassScuff, wetMat, hdrWarmGold, hdrBrightGold, hdrAmber, hdrCrimson, hdrEmber,
      hdrReindeer, hdrWarmInterior, iceCrystal, shoreIce, volConeMat, uplightBeamMat, giftMats,
    };
  }

  // =========================================================================
  // 3-Layer Depth-Stratified Blizzard Snow System (with Warm-Light Ignition!)
  // =========================================================================
  function buildBlizzardSystem(THREE, root, world, uniforms) {
    const snowGroup = new THREE.Group();
    snowGroup.name = "winter-blizzard-layers";

    function createLayer(opts) {
      const { count, boxX, boxY, boxZ, minSize, maxSize, fallSpeed, windSpeed, swirlAmp, opacity, bokeh, seed } = opts;
      const rng = makeRng(seed);
      const positions = new Float32Array(count * 3);
      const seeds = new Float32Array(count * 4); // x: size, y: phase, z: speedVar, w: flakeKind
      for (let i = 0; i < count; i++) {
        positions[i * 3]     = (rng() - 0.5) * boxX;
        positions[i * 3 + 1] = rng() * boxY;
        positions[i * 3 + 2] = (rng() - 0.5) * boxZ;
        seeds[i * 4]     = minSize + Math.pow(rng(), 1.35) * (maxSize - minSize);
        seeds[i * 4 + 1] = rng() * Math.PI * 2;
        seeds[i * 4 + 2] = 0.72 + rng() * 0.58;
        seeds[i * 4 + 3] = rng();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
      geo.computeBoundingSphere();

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: uniforms.uRTime,
          uWindDir: uniforms.uRWindDir,
          uCamPos: { value: new THREE.Vector3() },
          uBoxSize: { value: new THREE.Vector3(boxX, boxY, boxZ) },
          uFallSpeed: { value: fallSpeed },
          uWindSpeed: { value: windSpeed },
          uSwirlAmp: { value: swirlAmp },
          uOpacity: { value: opacity },
          uBokeh: { value: bokeh ? 1.0 : 0.0 },
          uWarmLights: uniforms.uRWarmLights,
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        },
        transparent: true,
        depthWrite: false,
        blending: 1, // NormalBlending (HDR golden lift still blooms cleanly!)
        vertexShader: `
          attribute vec4 aSeed;
          uniform float uTime;
          uniform vec3 uWindDir;
          uniform vec3 uCamPos;
          uniform vec3 uBoxSize;
          uniform float uFallSpeed;
          uniform float uWindSpeed;
          uniform float uSwirlAmp;
          uniform vec4 uWarmLights[16];
          uniform float uPixelRatio;
          varying float vWarm;
          varying float vAlpha;
          varying float vSpin;
          varying float vKind;

          void main() {
            float spd = aSeed.z;
            float ph = aSeed.y;
            // Advect along unified campus wind + gravity
            vec3 p = position;
            p.x += uWindDir.x * uWindSpeed * spd * uTime;
            p.z += uWindDir.z * uWindSpeed * spd * uTime;
            p.y -= uFallSpeed * spd * uTime;
            // Swirling gust turbulence around buildings & plazas
            float swT = uTime * (1.1 + spd * 0.5) + ph;
            p.x += sin(swT + p.y * 0.14) * uSwirlAmp;
            p.z += cos(swT * 0.87 + p.x * 0.11) * uSwirlAmp;
            // Seamlessly wrap volume around camera so heavy snow surrounds the viewer EVERYWHERE!
            vec3 rel = p - uCamPos;
            rel = mod(rel + uBoxSize * 0.5, uBoxSize) - uBoxSize * 0.5;
            vec3 worldPos = uCamPos + rel;
            // Keep snow above ground/lake roughly and fade smoothly near box edges
            float edgeX = 1.0 - smoothstep(0.36, 0.50, abs(rel.x) / uBoxSize.x);
            float edgeY = 1.0 - smoothstep(0.38, 0.50, abs(rel.y) / uBoxSize.y);
            float edgeZ = 1.0 - smoothstep(0.36, 0.50, abs(rel.z) / uBoxSize.z);
            float groundCut = smoothstep(-2.4, -0.8, worldPos.y);

            // Evaluate proximity to warm campus lights (Christmas tree, chalets, lamps, windows!)
            float warm = 0.0;
            for (int k = 0; k < 16; k++) {
              vec4 wl = uWarmLights[k];
              float d = length(worldPos - wl.xyz);
              float f = max(0.0, 1.0 - d / (wl.w * 1.15));
              warm += f * f;
            }
            vWarm = clamp(warm * 1.4, 0.0, 1.5);
            vAlpha = edgeX * edgeY * edgeZ * groundCut;
            vSpin = uTime * (1.6 + aSeed.w * 2.0) + ph;
            vKind = aSeed.w;

            vec4 mvPos = viewMatrix * vec4(worldPos, 1.0);
            float dist = max(1.0, -mvPos.z);
            gl_PointSize = clamp((aSeed.x * 360.0 * uPixelRatio) / dist, 1.3, 46.0);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform float uOpacity;
          uniform float uBokeh;
          varying float vWarm;
          varying float vAlpha;
          varying float vSpin;
          varying float vKind;

          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float r = length(uv);
            if (r > 0.5) discard;
            float shape;
            if (uBokeh > 0.5) {
              // Silky out-of-focus cinematic bokeh macro snowflake (soft airy disc, zero hard asterisk cutouts!)
              float softDisc = exp(-r * r * 11.0);
              float bokehRing = (1.0 - smoothstep(0.28, 0.48, r)) * (0.48 + 0.52 * smoothstep(0.14, 0.34, r));
              shape = mix(softDisc, bokehRing, 0.58) * 0.82;
            } else {
              // Natural wind-slanted soft blizzard snow crystal!
              vec2 suv = vec2(uv.x * 0.85 + uv.y * 0.45, -uv.x * 0.45 + uv.y * 1.15);
              float sr = length(suv);
              shape = exp(-sr * sr * 18.0) * 0.72 + (1.0 - smoothstep(0.16, 0.42, sr)) * 0.42;
            }
            // Cold crisp blue-white in snowy air -> ignites into SPARKLING TRANSLUCENT GOLDEN SPECKS in warm light pools!
            vec3 coldFlake = vec3(0.84, 0.90, 0.98);
            vec3 goldenFlake = vec3(3.25, 2.15, 0.88);
            vec3 col = mix(coldFlake, goldenFlake, clamp(vWarm, 0.0, 1.0));
            float alpha = shape * uOpacity * vAlpha * (1.0 + vWarm * 0.55);
            if (alpha < 0.01) discard;
            gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
          }
        `,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.renderOrder = 20;
      snowGroup.add(pts);
      return mat;
    }

    // Layer 1: Far sweeping hazy snow curtains
    const farMat = createLayer({
      count: 4500, boxX: 280, boxY: 110, boxZ: 280,
      minSize: 0.42, maxSize: 0.95, fallSpeed: 3.4, windSpeed: 10.5, swirlAmp: 3.2,
      opacity: 0.34, bokeh: false, seed: 3001,
    });
    // Layer 2: Mid-ground dense swirling blizzard snow
    const midMat = createLayer({
      count: 20000, boxX: 135, boxY: 68, boxZ: 135,
      minSize: 0.14, maxSize: 0.38, fallSpeed: 5.2, windSpeed: 11.8, swirlAmp: 1.9,
      opacity: 0.82, bokeh: false, seed: 3002,
    });
    // Layer 3: Near-field defocused bokeh macro snowflakes drifting past lens
    const nearMat = createLayer({
      count: 680, boxX: 28, boxY: 18, boxZ: 28,
      minSize: 0.14, maxSize: 0.40, fallSpeed: 3.8, windSpeed: 7.5, swirlAmp: 0.95,
      opacity: 0.34, bokeh: true, seed: 3003,
    });

    // Layer 4: Ground-Skimming Blowing Snow / Spindrift (地吹雪) sweeping fast across the frozen lake & open snowy sports field!
    function buildSpindriftZone(cx, baseY, cz, spanX, spanZ, count, seed) {
      const rng = makeRng(seed);
      const pos = new Float32Array(count * 3);
      const dat = new Float32Array(count * 4); // x: size, y: phase, z: speed, w: lift
      for (let i = 0; i < count; i++) {
        pos[i * 3]     = (rng() - 0.5) * spanX;
        pos[i * 3 + 1] = 0.08 + Math.pow(rng(), 1.8) * 1.45;
        pos[i * 3 + 2] = (rng() - 0.5) * spanZ;
        dat[i * 4]     = 1.4 + rng() * 2.4;
        dat[i * 4 + 1] = rng() * 6.28;
        dat[i * 4 + 2] = 7.5 + rng() * 6.0;
        dat[i * 4 + 3] = 0.25 + rng() * 0.55;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("aDat", new THREE.BufferAttribute(dat, 4));
      g.computeBoundingSphere();
      const m = new THREE.ShaderMaterial({
        uniforms: {
          uTime: uniforms.uRTime,
          uWindDir: uniforms.uRWindDir,
          uOrigin: { value: new THREE.Vector3(cx, baseY, cz) },
          uSpan: { value: new THREE.Vector2(spanX, spanZ) },
          uFogCol: uniforms.uRFogCol,
          uFogNear: uniforms.uRFogNear,
          uFogFar: uniforms.uRFogFar,
        },
        transparent: true,
        depthWrite: false,
        blending: 1,
        vertexShader: `
          attribute vec4 aDat;
          uniform float uTime;
          uniform vec3 uWindDir;
          uniform vec3 uOrigin;
          uniform vec2 uSpan;
          varying float vFade;
          varying float vFogDepth;
          void main() {
            vec2 xz = position.xz + uWindDir.xz * (aDat.z * uTime);
            xz = mod(xz + uSpan * 0.5, uSpan) - uSpan * 0.5;
            float waveY = position.y + sin(uTime * 2.4 + aDat.y + xz.x * 0.12) * 0.22 * aDat.w;
            vec3 wp = vec3(uOrigin.x + xz.x, uOrigin.y + max(0.06, waveY), uOrigin.z + xz.y);
            float eX = 1.0 - smoothstep(0.32, 0.50, abs(xz.x) / uSpan.x);
            float eZ = 1.0 - smoothstep(0.32, 0.50, abs(xz.y) / uSpan.y);
            vFade = eX * eZ;
            vec4 mv = viewMatrix * vec4(wp, 1.0);
            vFogDepth = -mv.z;
            gl_PointSize = clamp((aDat.x * 380.0) / max(2.0, -mv.z), 6.0, 96.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uFogCol;
          uniform float uFogNear;
          uniform float uFogFar;
          varying float vFade;
          varying float vFogDepth;
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            // Horizontally wind-stretched wispy spindrift snow streak!
            vec2 suv = vec2(uv.x * 0.85, uv.y * 2.4);
            float r = length(suv);
            if (r > 0.5) discard;
            float a = exp(-r * r * 12.0) * 0.19 * vFade;
            vec3 col = mix(vec3(0.80, 0.87, 0.94), uFogCol, smoothstep(uFogNear, uFogFar, vFogDepth));
            gl_FragColor = vec4(col, a);
          }
        `,
      });
      const p = new THREE.Points(g, m);
      p.frustumCulled = false;
      p.renderOrder = 16;
      snowGroup.add(p);
    }
    // Spindrift sweeping across Frozen Dongpo Lake (-166, -1.82, 34) & Snowy Football Field (3.5, 0.18, -84)!
    buildSpindriftZone(-166, LAKE_Y + 0.04, 34, 82, 110, 420, 3011);
    buildSpindriftZone(3.5, 0.20, -84.0, 120, 74, 480, 3012);

    root.add(snowGroup);
    return (dt, elapsed) => {
      const cp = world.camera.position;
      farMat.uniforms.uCamPos.value.copy(cp);
      midMat.uniforms.uCamPos.value.copy(cp);
      nearMat.uniforms.uCamPos.value.copy(cp);
    };
  }

  // =========================================================================
  // Dynamic Warm Campus Lighting Rig (real point lights against cold dusk!)
  // =========================================================================
  function buildWinterLights(THREE, root) {
    const lights = [];
    const specs = [
      // Sports Field Giant Christmas Tree (balanced rich amber core & crown uplift without washing out nearby snow!)
      { pos: [3.5, 6.0, -84.0],    col: "#ff9b36", intensity: 72,  dist: 48 },
      { pos: [3.5, 16.5, -84.0],   col: "#ffbe5c", intensity: 68,  dist: 42 },
      // Sports Plaza Christmas Chalet Markets
      { pos: [26.0, 3.8, -42.5],   col: "#ff9b36", intensity: 58,  dist: 32 },
      { pos: [-17.0, 3.8, -42.5],  col: "#ff9b36", intensity: 58,  dist: 32 },
      // Lakeside Christmas Chalet Market & Dongpo Pavilion
      { pos: [-124.0, 3.8, 97.5],  col: "#ff9a34", intensity: 70,  dist: 36 },
      { pos: [-155.0, 4.6, 83.2],  col: "#ff9e3c", intensity: 72,  dist: 38 },
      // Zhongshan Library Waterfront & Hefeng Island
      { pos: [-181.0, 5.2, -22.0], col: "#ffaa46", intensity: 68,  dist: 38 },
      { pos: [-144.5, 3.2, 30.6],  col: "#ffa03e", intensity: 46,  dist: 28 },
      // East Gate Arch & Palm Avenue
      { pos: [148.0, 6.2, -77.5],  col: "#ffa242", intensity: 72,  dist: 38 },
      { pos: [122.0, 5.8, -77.5],  col: "#ffaa48", intensity: 58,  dist: 36 },
      // Central Teaching 1 & 2 Courtyard & Office Lawn
      { pos: [-58.0, 5.8, 29.0],   col: "#ffa848", intensity: 68,  dist: 40 },
      { pos: [3.5, 5.2, 16.0],     col: "#ffa444", intensity: 64,  dist: 38 },
      // Comprehensive Arcade & Dorms Courtyard
      { pos: [-22.0, 4.8, 128.0],  col: "#ff9e3c", intensity: 62,  dist: 36 },
      { pos: [54.0, 5.2, 39.5],    col: "#ffa444", intensity: 58,  dist: 36 },
    ];
    for (const s of specs) {
      const pt = new THREE.PointLight(s.col, s.intensity, s.dist, 1.55);
      pt.position.set(s.pos[0], s.pos[1], s.pos[2]);
      pt.userData.baseIntensity = s.intensity;
      pt.userData.phase = (s.pos[0] * 0.13 + s.pos[2] * 0.17);
      root.add(pt);
      lights.push(pt);
    }
    return (dt, t) => {
      for (let i = 0; i < lights.length; i++) {
        const l = lights[i];
        // Subtle cozy firelight/tungsten warmth breathing
        l.intensity = l.userData.baseIntensity * (0.95 + 0.05 * Math.sin(t * 2.4 + l.userData.phase));
      }
    };
  }

  // =========================================================================
  // Animated Wind-Swept Hot-Drink Steam System (shared by chalets & mugs!)
  // =========================================================================
  function createSteamManager(THREE, root, T) {
    const emitters = [];
    const puffTex = T.steamPuffSprite();
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: puffTex },
        uTime: { value: 0 },
        uWindDir: { value: new THREE.Vector3(WIND_DIR.x, 0, WIND_DIR.z).normalize() },
      },
      transparent: true,
      depthWrite: false,
      blending: 1,
      vertexShader: `
        attribute vec4 aOrigin; // xyz = emitter origin, w = scale
        attribute vec4 aPhase;  // x = phase(0..1), y = speed, z = height, w = warmth
        uniform float uTime;
        uniform vec3 uWindDir;
        varying float vAge;
        varying float vWarmth;
        varying float vRot;
        void main() {
          float age = fract(aPhase.x + uTime * aPhase.y);
          float rise = age * aPhase.z;
          // Under the chalet eaves (low rise) it rises steeply, then bends sharply downwind in the blizzard!
          float bend = pow(age, 1.65) * (aPhase.z * 1.45);
          float curl = sin(age * 5.2 + aPhase.x * 24.0 + uTime * 1.9) * (0.34 * age);
          float liftJitter = cos(aPhase.x * 37.0 + age * 4.0) * (0.22 * age);
          vec3 wp = aOrigin.xyz + vec3(0.0, rise + liftJitter, 0.0) + uWindDir * bend + vec3(-uWindDir.z, 0.0, uWindDir.x) * curl;
          vAge = age;
          vWarmth = aPhase.w;
          vRot = aPhase.x * 6.28 + age * 1.2;
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          float sz = aOrigin.w * (0.85 + age * 2.95);
          gl_PointSize = clamp((sz * 480.0) / max(1.0, -mv.z), 8.0, 165.0);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        varying float vAge;
        varying float vWarmth;
        varying float vRot;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float c = cos(vRot), s = sin(vRot);
          vec2 ruv = mat2(c, -s, s, c) * uv + 0.5;
          vec4 tx = texture2D(uTex, ruv);
          // Warm milky-amber near the glowing pot/eaves -> cools to soft misty grey-white as wind sweeps it away!
          vec3 warmMilk = vec3(1.85, 1.48, 1.02);
          vec3 coldMist = vec3(0.84, 0.89, 0.95);
          vec3 col = mix(warmMilk, coldMist, smoothstep(0.08, 0.72, vAge) * (1.0 - vWarmth * 0.25));
          float fadeIn = smoothstep(0.0, 0.14, vAge);
          float fadeOut = 1.0 - smoothstep(0.35, 1.0, vAge);
          float alpha = tx.a * fadeIn * fadeOut * 0.56;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    function addEmitter(x, y, z, opts = {}) {
      emitters.push({
        x, y, z,
        count: opts.count || 22,
        scale: opts.scale || 0.72,
        height: opts.height || 2.8,
        speed: opts.speed || 0.34,
        warmth: opts.warmth ?? 0.9,
      });
    }

    function finalize() {
      let total = 0;
      for (const e of emitters) total += e.count;
      if (!total) return () => {};
      const pos = new Float32Array(total * 3);
      const orig = new Float32Array(total * 4);
      const ph = new Float32Array(total * 4);
      const rng = makeRng(7719);
      let k = 0;
      for (const e of emitters) {
        for (let i = 0; i < e.count; i++) {
          pos[k * 3] = e.x; pos[k * 3 + 1] = e.y; pos[k * 3 + 2] = e.z;
          orig[k * 4] = e.x + (rng() - 0.5) * 0.14;
          orig[k * 4 + 1] = e.y;
          orig[k * 4 + 2] = e.z + (rng() - 0.5) * 0.14;
          orig[k * 4 + 3] = e.scale * (0.78 + rng() * 0.45);
          ph[k * 4] = i / e.count + rng() * 0.08;
          ph[k * 4 + 1] = e.speed * (0.85 + rng() * 0.30);
          ph[k * 4 + 2] = e.height * (0.82 + rng() * 0.36);
          ph[k * 4 + 3] = e.warmth;
          k++;
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aOrigin", new THREE.BufferAttribute(orig, 4));
      geo.setAttribute("aPhase", new THREE.BufferAttribute(ph, 4));
      geo.computeBoundingSphere();
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.renderOrder = 18;
      root.add(pts);
      return (dt, t) => { mat.uniforms.uTime.value = t; };
    }

    return { addEmitter, finalize };
  }

  // =========================================================================
  // Twinkling HDR Fairy-Light Point Cloud Builder (used for trees, palms, shrubs, rails!)
  // =========================================================================
  function createFairyLightsManager(THREE, root) {
    const items = []; // { x, y, z, r, g, b, size, phase, speed }
    function addLight(x, y, z, col = [3.8, 2.25, 0.85], size = 0.24, phase = 0, speed = 2.6) {
      items.push({ x, y, z, r: col[0], g: col[1], b: col[2], size, phase, speed });
    }
    function finalize() {
      const n = items.length;
      if (!n) return () => {};
      const pos = new Float32Array(n * 3);
      const col = new Float32Array(n * 3);
      const meta = new Float32Array(n * 3); // size, phase, speed
      for (let i = 0; i < n; i++) {
        const it = items[i];
        pos[i * 3] = it.x; pos[i * 3 + 1] = it.y; pos[i * 3 + 2] = it.z;
        col[i * 3] = it.r; col[i * 3 + 1] = it.g; col[i * 3 + 2] = it.b;
        meta[i * 3] = it.size; meta[i * 3 + 1] = it.phase; meta[i * 3 + 2] = it.speed;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aCol", new THREE.BufferAttribute(col, 3));
      geo.setAttribute("aMeta", new THREE.BufferAttribute(meta, 3));
      geo.computeBoundingSphere();

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uFogCol: { value: new THREE.Color("#4c5968") },
          uFogNear: { value: 120.0 },
          uFogFar: { value: 520.0 },
        },
        transparent: true,
        depthWrite: false,
        blending: 2, // AdditiveBlending for luscious fuzzy light halos in snow fog!
        vertexShader: `
          attribute vec3 aCol;
          attribute vec3 aMeta;
          uniform float uTime;
          uniform float uPixelRatio;
          varying vec3 vCol;
          varying float vTwinkle;
          varying float vFogDepth;
          void main() {
            vCol = aCol;
            vTwinkle = 0.72 + 0.28 * sin(uTime * aMeta.z + aMeta.y);
            vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0);
            vFogDepth = -mv.z;
            gl_PointSize = clamp((aMeta.x * 520.0 * uPixelRatio) / max(1.2, -mv.z), 2.0, 38.0);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uFogCol;
          uniform float uFogNear;
          uniform float uFogFar;
          varying vec3 vCol;
          varying float vTwinkle;
          varying float vFogDepth;
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float r = length(uv) * 2.0;
            if (r > 1.0) discard;
            float core = exp(-r * r * 11.0);
            float halo = exp(-r * r * 2.8) * 0.42;
            float fogAtt = 1.0 - smoothstep(uFogNear, uFogFar, vFogDepth) * 0.82;
            vec3 outC = vCol * (core * 1.45 + halo) * vTwinkle * fogAtt;
            gl_FragColor = vec4(outC, clamp((core + halo) * fogAtt, 0.0, 1.0));
          }
        `,
      });
      const pts = new THREE.Points(geo, mat);
      pts.frustumCulled = false;
      pts.renderOrder = 15;
      root.add(pts);
      return (dt, t) => { mat.uniforms.uTime.value = t; };
    }
    return { addLight, finalize };
  }

  // =========================================================================
  // Master Winter Christmas Coordinator
  // =========================================================================
  const builders = [];
  let built = false;
  let winterRoot = null;
  const animators = [];

  function registerBuilder(fn) {
    builders.push(fn);
  }

  function buildAll(world, campusData) {
    if (built) return;
    const THREE = window.__HEPU_THREE__;
    if (!THREE || !world || !world.scene) return;
    built = true;

    winterRoot = new THREE.Group();
    winterRoot.name = "hepu-winter-christmas-world";
    world.scene.add(winterRoot);

    const uniforms = world.getWinterUniforms();
    const G = createGeoKit(THREE);
    const T = createTexKit(THREE);
    const M = createMatKit(THREE, T, uniforms);
    const steam = createSteamManager(THREE, winterRoot, T);
    const fairy = createFairyLightsManager(THREE, winterRoot);

    const ctx = {
      THREE, world, campusData, root: winterRoot, uniforms,
      G, T, M, steam, fairy,
      WIND_DIR, LAKE_Y, HIGH_Y, ROAD_LOW_Y, lakeEastY, makeRng,
      addAnim(fn) { if (typeof fn === "function") animators.push(fn); },
      groundY(x, z) {
        if (world.groundAt) {
          const gy = world.groundAt(x, z);
          if (Number.isFinite(gy)) return gy;
        }
        return 0.10;
      },
    };

    // Core blizzard snow + dynamic warm lighting rig
    animators.push(buildBlizzardSystem(THREE, winterRoot, world, uniforms));
    animators.push(buildWinterLights(THREE, winterRoot));

    // Run all registered feature builders (hero zones, campus flora/furniture, micro easter eggs)
    for (const b of builders) {
      try { b(ctx); } catch (err) { console.error("[WinterChristmas builder error]", err); }
    }

    // Finalize batched GPU particle systems (fairy lights + wind-swept hot-drink steam!)
    animators.push(fairy.finalize());
    animators.push(steam.finalize());

    world.setWinterUpdater((dt, elapsed) => {
      if (!winterRoot || !winterRoot.visible) return;
      for (let i = 0; i < animators.length; i++) {
        animators[i](dt, elapsed);
      }
    });
  }

  function setActive(active, world, campusData) {
    if (active && !built) buildAll(world, campusData);
    if (winterRoot) winterRoot.visible = !!active;
  }

  window.__HEPU_WINTER__ = {
    registerBuilder,
    setActive,
    WIND_DIR,
    LAKE_Y,
    HIGH_Y,
    ROAD_LOW_Y,
    lakeEastY,
    makeRng,
  };
})();
