/* 3D house intro: isometric dollhouse, cursor-following robot, heat-colored air grid. */
(function () {
  var stage = document.getElementById('intro-overlay');
  var cv = document.getElementById('air-canvas');
  if (!stage || !cv || !cv.getContext) return;
  try { if (sessionStorage.getItem('introSeen')) { stage.classList.add('hidden'); return; } } catch (e) {}
  var running = true;
  function enter() {
    if (stage.classList.contains('leaving')) return;
    stage.classList.add('leaving');
    try { sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    setTimeout(function () { stage.classList.add('hidden'); running = false; }, 700);
  }
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); }
  });
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ctx = cv.getContext('2d');

  /* ================= house definition ================= */
  var W = 16, D = 10, T = 0.2;
  var H_OUT = 2.4, H_IN = 1.1, H_NEAR = 0.25, SILL = 0.95, HEAD = 2.0;

  /* walls: [x, z, w, d, outward-normal | 'in', windows [[a,b] along length]] */
  var walls = [
    [0, 0, W, T, [0, -1], [[2.0, 3.4], [11.6, 12.8]]],
    [0, D - T, W, T, [0, 1], [[5.5, 7.0], [11.5, 13.0]]],
    [0, 0, T, D, [-1, 0], [[1.6, 3.2]]],
    [W - T, 0, T, D, [1, 0], [[6.4, 7.6]]],
    [9.3, 0, T, 3.4, 'in', []],
    [9.3, 5.6, T, D - 5.6, 'in', []],
    [0, 5.6, 2.4, T, 'in', []],
    [4.4, 5.6, 4.9, T, 'in', []],
    [9.5, 4.4, 1.7, T, 'in', []],
    [13.2, 4.4, W - 13.2, T, 'in', []]
  ];

  var rooms = [
    { name: 'Kitchen', x: 0, z: 0, w: 9.4, d: 5.7, base: [233, 230, 222], alt: [221, 217, 208], pat: 'tile', lx: 2.3, lz: 4.4 },
    { name: 'Living', x: 0, z: 5.7, w: 9.4, d: 4.3, base: [224, 203, 174], pat: 'wood', lx: 7.0, lz: 7.6 },
    { name: 'Bedroom', x: 9.4, z: 0, w: 6.6, d: 4.5, base: [228, 217, 202], pat: 'plain', lx: 12.0, lz: 3.5 },
    { name: 'Study', x: 9.4, z: 4.5, w: 6.6, d: 5.5, base: [219, 197, 168], pat: 'wood', lx: 12.2, lz: 8.7 }
  ];
  var RUG = { x: 0.9, z: 6.6, w: 3.9, d: 3.0, c: [198, 142, 112] };

  var WOOD = [178, 134, 94], WOOD_D = [138, 99, 70], WHITE = [238, 235, 228], TOP = [122, 114, 102],
      FAB = [124, 144, 154], FAB_D = [102, 120, 130], BED = [240, 237, 230], SAGE = [150, 172, 160],
      BRICK = [170, 106, 84], DARK = [48, 40, 34], PLANT = [86, 150, 96], POT = [192, 122, 92], METAL = [92, 94, 98];

  /* furniture: [x, z, w, d, y0, y1, color, solid] */
  var furn = [
    /* kitchen */
    [0.2, 0.2, 4.5, 0.65, 0, 0.86, WHITE, 1],
    [0.2, 0.2, 4.5, 0.7, 0.86, 0.94, TOP, 0],
    [4.8, 0.2, 0.85, 0.75, 0, 1.85, [230, 232, 232], 1],
    [5.6, 2.2, 2.0, 1.1, 0.68, 0.76, WOOD, 0],
    [5.65, 2.25, 0.08, 0.08, 0, 0.68, WOOD_D, 0], [7.47, 2.25, 0.08, 0.08, 0, 0.68, WOOD_D, 0],
    [5.65, 3.17, 0.08, 0.08, 0, 0.68, WOOD_D, 0], [7.47, 3.17, 0.08, 0.08, 0, 0.68, WOOD_D, 0],
    [5.9, 1.55, 0.42, 0.42, 0, 0.46, WOOD_D, 1], [5.9, 1.55, 0.42, 0.07, 0.46, 0.95, WOOD_D, 0],
    [6.9, 1.55, 0.42, 0.42, 0, 0.46, WOOD_D, 1], [6.9, 1.55, 0.42, 0.07, 0.46, 0.95, WOOD_D, 0],
    [5.9, 3.45, 0.42, 0.42, 0, 0.46, WOOD_D, 1], [5.9, 3.8, 0.42, 0.07, 0.46, 0.95, WOOD_D, 0],
    [6.9, 3.45, 0.42, 0.42, 0, 0.46, WOOD_D, 1], [6.9, 3.8, 0.42, 0.07, 0.46, 0.95, WOOD_D, 0],
    /* living */
    [0.4, 5.8, 1.7, 0.55, 0, 1.15, BRICK, 1],
    [0.3, 5.8, 1.9, 0.68, 1.15, 1.23, WOOD_D, 0],
    [0.85, 6.35, 0.8, 0.02, 0.12, 0.7, DARK, 0],
    [1.9, 7.1, 1.4, 0.8, 0, 0.38, WOOD, 1],
    [1.4, 8.3, 2.6, 0.9, 0, 0.45, FAB, 1],
    [1.4, 9.0, 2.6, 0.3, 0.45, 0.85, FAB_D, 0],
    [1.2, 8.3, 0.22, 1.0, 0, 0.62, FAB_D, 1],
    [4.0, 8.3, 0.22, 1.0, 0, 0.62, FAB_D, 1],
    [8.5, 8.9, 0.45, 0.45, 0, 0.4, POT, 1],
    [8.4, 8.8, 0.65, 0.65, 0.4, 1.1, PLANT, 0],
    /* bedroom */
    [11.0, 0.2, 2.0, 2.3, 0, 0.32, WOOD, 1],
    [11.05, 0.3, 1.9, 2.15, 0.32, 0.5, BED, 0],
    [11.05, 1.1, 1.9, 1.35, 0.5, 0.56, SAGE, 0],
    [11.2, 0.42, 0.7, 0.38, 0.5, 0.62, WHITE, 0],
    [12.1, 0.42, 0.7, 0.38, 0.5, 0.62, WHITE, 0],
    [11.0, 0.2, 2.0, 0.1, 0, 1.0, WOOD_D, 0],
    [10.4, 0.2, 0.5, 0.45, 0, 0.5, WOOD, 1],
    [13.1, 0.2, 0.5, 0.45, 0, 0.5, WOOD, 1],
    [15.15, 1.4, 0.65, 1.8, 0, 2.0, WOOD_D, 1],
    [14.0, 0.2, 1.2, 0.28, 1.85, 2.2, [242, 244, 244], 0],
    /* study */
    [15.0, 6.1, 0.75, 1.7, 0.7, 0.76, WOOD, 0],
    [15.0, 6.1, 0.75, 0.06, 0, 0.7, WOOD_D, 0],
    [15.0, 7.74, 0.75, 0.06, 0, 0.7, WOOD_D, 0],
    [15.45, 6.6, 0.06, 0.7, 0.82, 1.25, DARK, 0],
    [15.4, 6.9, 0.12, 0.12, 0.76, 0.82, METAL, 0],
    [14.3, 6.65, 0.5, 0.5, 0, 0.46, FAB_D, 1],
    [14.25, 6.65, 0.08, 0.5, 0.46, 0.95, FAB_D, 0],
    [9.5, 7.0, 0.38, 1.9, 0, 1.8, WOOD_D, 1],
    [9.86, 7.1, 0.04, 0.5, 1.25, 1.5, [150, 80, 70], 0],
    [9.86, 7.7, 0.04, 0.6, 0.75, 1.0, [80, 110, 140], 0],
    [9.86, 7.2, 0.04, 0.8, 0.25, 0.5, [180, 150, 80], 0],
    [15.1, 9.1, 0.45, 0.45, 0, 0.4, POT, 1],
    [15.0, 9.0, 0.65, 0.65, 0.4, 1.0, PLANT, 0]
  ];

  /* collision footprints for the robot */
  var solids = walls.map(function (r) { return [r[0], r[1], r[2], r[3]]; });
  furn.forEach(function (f) { if (f[7]) solids.push([f[0], f[1], f[2], f[3]]); });
  solids.push([5.6, 2.2, 2.0, 1.1]);
  solids.push([15.0, 6.1, 0.75, 1.7]);

  /* what blocks the air grid (anything crossing grid height) */
  var BASE = 0.55;
  var airBlock = walls.map(function (r) { return [r[0], r[1], r[2], r[3]]; });
  furn.forEach(function (f) { if (f[4] < BASE + 0.1 && f[5] > BASE - 0.2 && f[2] > 0.1 && f[3] > 0.1) airBlock.push([f[0], f[1], f[2], f[3]]); });

  /* heat sources */
  var FIRE = [1.25, 6.7], AC = [14.6, 0.6];

  /* ================= camera ================= */
  var theta = 0.5, thetaTarget = 0.5, parallax = 0, elev = 0.72;
  var VW, VH, DPR, S, CX, CY, cosT, sinT, cosE = Math.cos(elev), sinE = Math.sin(elev), cam = [0, 0, 0];
  var LI = (function () { var v = [-0.45, 1, 0.55], l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();

  function resize() {
    DPR = window.devicePixelRatio || 1;
    VW = window.innerWidth; VH = window.innerHeight;
    cv.width = VW * DPR; cv.height = VH * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    S = Math.min(VW * 0.88 / 19, VH * 0.6 / 13.5);
    CX = VW / 2; CY = VH * 0.62;
  }
  resize();
  window.addEventListener('resize', resize);

  function updateCam() { cosT = Math.cos(theta); sinT = Math.sin(theta); cam = [-cosE * sinT, sinE, cosE * cosT]; }
  function proj(p) {
    var X = p[0] - W / 2, Z = p[2] - D / 2;
    return [CX + S * (X * cosT + Z * sinT), CY + S * ((-X * sinT + Z * cosT) * sinE - p[1] * cosE)];
  }
  function depth(p) {
    var X = p[0] - W / 2, Z = p[2] - D / 2;
    return p[1] * sinE + (-X * sinT + Z * cosT) * cosE;
  }
  function floorPoint(sx, sy) {
    var x1 = (sx - CX) / S, z1 = (sy - CY) / (S * sinE);
    return [x1 * cosT - z1 * sinT + W / 2, x1 * sinT + z1 * cosT + D / 2];
  }

  /* ================= heat field ================= */
  var HOT = [200, 70, 40], MID = [186, 117, 23], COOL = [15, 110, 86];
  var fireLevel = 1;
  function heatAt(x, z) {
    var dh = (x - FIRE[0]) * (x - FIRE[0]) + (z - FIRE[1]) * (z - FIRE[1]);
    var dc = (x - AC[0]) * (x - AC[0]) + (z - AC[1]) * (z - AC[1]);
    var h = 0.5 + 0.55 * fireLevel * Math.exp(-dh / 16) - 0.6 * Math.exp(-dc / 14) + 0.2 * ((z / D) + (1 - x / W) - 1);
    return Math.max(0, Math.min(1, h));
  }
  function heatRGB(h) {
    var a, b, t;
    if (h > 0.5) { a = MID; b = HOT; t = (h - 0.5) * 2; } else { a = COOL; b = MID; t = h * 2; }
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  /* ================= box rendering ================= */
  function cycle(axis, sign) {
    var o = [[0, 0], [1, 0], [1, 1], [0, 1]], res = [];
    var others = [0, 1, 2].filter(function (k) { return k !== axis; });
    for (var i = 0; i < 4; i++) {
      var bits = [0, 0, 0];
      bits[axis] = sign > 0 ? 1 : 0; bits[others[0]] = o[i][0]; bits[others[1]] = o[i][1];
      res.push(bits[0] + bits[1] * 2 + bits[2] * 4);
    }
    return res;
  }
  var FACEIDX = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]].map(function (f) { return cycle(f[0], f[1]); });
  function avg(pts) {
    var s = [0, 0, 0];
    for (var i = 0; i < pts.length; i++) { s[0] += pts[i][0]; s[1] += pts[i][1]; s[2] += pts[i][2]; }
    return [s[0] / pts.length, s[1] / pts.length, s[2] / pts.length];
  }
  var items = [];
  function pushBox(P, rgb, bias, alpha) {
    var c = avg(P);
    for (var f = 0; f < 6; f++) {
      var idx = FACEIDX[f];
      var q = [P[idx[0]], P[idx[1]], P[idx[2]], P[idx[3]]];
      var fc = avg(q);
      var n = [fc[0] - c[0], fc[1] - c[1], fc[2] - c[2]];
      var l = Math.hypot(n[0], n[1], n[2]) || 1;
      n[0] /= l; n[1] /= l; n[2] /= l;
      if (n[0] * cam[0] + n[1] * cam[1] + n[2] * cam[2] <= 0.001) continue;
      var sh = 0.6 + 0.4 * Math.max(0, n[0] * LI[0] + n[1] * LI[1] + n[2] * LI[2]);
      items.push({
        t: 0, d: depth(fc) + (bias || 0), pts: q.map(proj),
        col: 'rgba(' + (rgb[0] * sh | 0) + ',' + (rgb[1] * sh | 0) + ',' + (rgb[2] * sh | 0) + ',' + (alpha || 1) + ')',
        edge: alpha ? 0 : 1
      });
    }
  }
  function aaBox(x0, z0, x1, z1, y0, y1, rgb, alpha) {
    var P = [];
    for (var i = 0; i < 8; i++) P.push([i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]);
    pushBox(P, rgb, 0, alpha);
  }
  /* split tall boxes into vertical slabs so painter's sort stays honest */
  function slabBox(x0, z0, x1, z1, y0, y1, rgb) {
    var n = Math.max(1, Math.ceil((y1 - y0) / 0.6));
    for (var k = 0; k < n; k++) aaBox(x0, z0, x1, z1, y0 + (y1 - y0) * k / n, y0 + (y1 - y0) * (k + 1) / n, rgb);
  }

  var WALL = [226, 220, 208], FRAME = [205, 198, 186], GLASS = [170, 204, 220];
  function wallHeight(r) {
    if (r[4] === 'in') return H_IN;
    return (r[4][0] * cam[0] + r[4][1] * cam[2]) > 0.15 ? H_NEAR : H_OUT;
  }
  function addWalls() {
    for (var i = 0; i < walls.length; i++) {
      var r = walls[i], h = wallHeight(r), horiz = r[2] >= r[3], len = horiz ? r[2] : r[3];
      var brk = [0, len];
      r[5].forEach(function (w) { brk.push(w[0], w[1]); });
      brk.sort(function (a, b) { return a - b; });
      for (var b = 0; b < brk.length - 1; b++) {
        var A = brk[b], B = brk[b + 1];
        if (B - A < 0.001) continue;
        var mid = (A + B) / 2, isWin = false;
        r[5].forEach(function (w) { if (mid > w[0] && mid < w[1]) isWin = true; });
        var n = Math.max(1, Math.ceil((B - A) / 0.9));
        for (var k = 0; k < n; k++) {
          var a = A + (B - A) * k / n, e = A + (B - A) * (k + 1) / n;
          var bx0 = horiz ? r[0] + a : r[0], bx1 = horiz ? r[0] + e : r[0] + r[2];
          var bz0 = horiz ? r[1] : r[1] + a, bz1 = horiz ? r[1] + r[3] : r[1] + e;
          if (isWin && h > SILL) {
            slabBox(bx0, bz0, bx1, bz1, 0, SILL, WALL);
            if (h > HEAD) slabBox(bx0, bz0, bx1, bz1, HEAD, h, WALL);
            var gt = 0.03;
            if (horiz) aaBox(bx0, r[1] + T / 2 - gt, bx1, r[1] + T / 2 + gt, SILL, Math.min(h, HEAD), GLASS, 0.35);
            else aaBox(r[0] + T / 2 - gt, bz0, r[0] + T / 2 + gt, bz1, SILL, Math.min(h, HEAD), GLASS, 0.35);
          } else {
            slabBox(bx0, bz0, bx1, bz1, 0, h, WALL);
          }
        }
      }
    }
  }
  function addFurniture() {
    for (var i = 0; i < furn.length; i++) {
      var f = furn[i];
      slabBox(f[0], f[1], f[0] + f[2], f[1] + f[3], f[4], f[5], f[6]);
    }
    /* animated flame inside the fireplace */
    var fh = 0.42 + 0.1 * fireLevel;
    aaBox(1.0, 6.37, 1.5, 6.39, 0.15, 0.15 + fh * 0.9, [236, 120 + 40 * fireLevel, 40]);
    aaBox(1.12, 6.38, 1.38, 6.4, 0.15, 0.15 + fh * 0.55, [250, 210, 110]);
  }
  function inRects(list, x, z, pad) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (x > r[0] - pad && x < r[0] + r[2] + pad && z > r[1] - pad && z < r[1] + r[3] + pad) return true;
    }
    return false;
  }

  /* ================= robot ================= */
  var rx = 3.0, rz = 3.0, vx = 0, vz = 0, heading = 0.6, walkPh = 0, walkAmt = 0, bob = 0, eyeGlow = 0;
  var RS = 1.1, BOT_R = 0.36;
  var OL = [125, 114, 72], OD = [112, 102, 64], MOSS = [74, 169, 108], MOSS2 = [126, 214, 160];

  function xf(p, pivot, ang) {
    var y = p[1] * Math.cos(ang) - p[2] * Math.sin(ang);
    var z = p[1] * Math.sin(ang) + p[2] * Math.cos(ang);
    var lx = (p[0] + pivot[0]) * RS, ly = (y + pivot[1]) * RS, lz = (z + pivot[2]) * RS;
    var ch = Math.cos(heading), sh = Math.sin(heading);
    return [rx + lx * ch + lz * sh, ly + bob, rz - lx * sh + lz * ch];
  }
  function part(pivot, ang, center, size, rgb) {
    var P = [];
    for (var i = 0; i < 8; i++) {
      P.push(xf([center[0] + (i & 1 ? 0.5 : -0.5) * size[0], center[1] + (i & 2 ? 0.5 : -0.5) * size[1],
        center[2] + (i & 4 ? 0.5 : -0.5) * size[2]], pivot, ang));
    }
    pushBox(P, rgb, 0.02);
  }
  function addRobot(t) {
    var sw = Math.sin(walkPh) * 0.55 * walkAmt + Math.sin(t * 0.9) * 0.04 * (1 - walkAmt);
    var O = [0, 0, 0];
    part([-0.13, 0.6, 0], sw, [0, -0.3, 0], [0.17, 0.6, 0.19], OL);
    part([0.13, 0.6, 0], -sw, [0, -0.3, 0], [0.17, 0.6, 0.19], OD);
    part(O, 0, [0, 0.64, 0], [0.34, 0.1, 0.3], OD);
    part(O, 0, [0, 0.88, 0], [0.52, 0.48, 0.4], OL);
    part(O, 0, [0, 1.16, 0], [0.12, 0.08, 0.12], OD);
    part(O, 0, [0, 1.3, 0], [0.28, 0.22, 0.28], OL);
    part(O, 0, [0, 1.3, 0.145], [0.2, 0.05, 0.02], DARK);
    var g = 0.55 + 0.45 * eyeGlow;
    part(O, 0, [0, 1.3, 0.158], [0.08, 0.026, 0.01], [234 * g + 20, 228 * g + 20, 132 * g]);
    [[-0.35, 1], [0.35, -1]].forEach(function (s) {
      var pv = [s[0], 1.04, 0], a = s[1] * sw * 0.9;
      part(pv, a, [0, 0, 0], [0.2, 0.2, 0.2], OD);
      part(pv, a, [0, -0.42, 0], [0.12, 0.72, 0.14], OL);
      part(pv, a, [0, -0.86, 0.02], [0.15, 0.17, 0.09], OD);
    });
    part(O, 0, [0.03, 1.43, -0.02], [0.2, 0.04, 0.2], MOSS);
    part(O, 0, [-0.06, 1.46, 0.0], [0.08, 0.03, 0.08], MOSS2);
    part(O, 0, [-0.37, 1.16, 0], [0.18, 0.05, 0.18], MOSS);
    part(O, 0, [0.18, 0.98, 0.205], [0.1, 0.1, 0.02], MOSS);
  }
  function collideRobot() {
    for (var i = 0; i < solids.length; i++) {
      var r = solids[i];
      var nx = Math.max(r[0], Math.min(rx, r[0] + r[2])), nz = Math.max(r[1], Math.min(rz, r[1] + r[3]));
      var dx = rx - nx, dz = rz - nz, d2 = dx * dx + dz * dz;
      if (d2 < BOT_R * BOT_R) {
        var d = Math.sqrt(d2) || 0.001, push = (BOT_R - d) / d;
        rx += dx * push; rz += dz * push;
        var ux = dx / d, uz = dz / d, dot = vx * ux + vz * uz;
        if (dot < 0) { vx -= dot * ux; vz -= dot * uz; }
      }
    }
  }

  /* ================= floor layer ================= */
  function poly(pts, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill();
  }
  function quad(x0, z0, x1, z1) { return [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]].map(proj); }
  function rgb(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a == null ? 1 : a) + ')'; }

  function drawFloor() {
    rooms.forEach(function (rm) {
      poly(quad(rm.x, rm.z, rm.x + rm.w, rm.z + rm.d), rgb(rm.base));
      if (rm.pat === 'tile') {
        for (var x = rm.x; x < rm.x + rm.w - 0.01; x += 0.6)
          for (var z = rm.z; z < rm.z + rm.d - 0.01; z += 0.6)
            if ((Math.round(x / 0.6) + Math.round(z / 0.6)) % 2)
              poly(quad(x, z, Math.min(x + 0.6, rm.x + rm.w), Math.min(z + 0.6, rm.z + rm.d)), rgb(rm.alt));
      } else if (rm.pat === 'wood') {
        ctx.strokeStyle = 'rgba(140,100,64,0.16)'; ctx.lineWidth = 1;
        for (var zz = rm.z + 0.3; zz < rm.z + rm.d; zz += 0.3) {
          var a = proj([rm.x, 0, zz]), b = proj([rm.x + rm.w, 0, zz]);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
      }
    });
    poly(quad(RUG.x, RUG.z, RUG.x + RUG.w, RUG.z + RUG.d), rgb(RUG.c, 0.55));
    poly(quad(RUG.x + 0.2, RUG.z + 0.2, RUG.x + RUG.w - 0.2, RUG.z + RUG.d - 0.2), 'rgba(236,214,186,0.35)');
    for (var tx = 0; tx < W; tx += 1)
      for (var tz = 0; tz < D; tz += 1)
        poly(quad(tx, tz, tx + 1, tz + 1), rgb(heatRGB(heatAt(tx + 0.5, tz + 0.5)), 0.08));
    ctx.fillStyle = 'rgba(70,60,48,0.4)';
    ctx.font = '600 10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    rooms.forEach(function (rm) {
      var p = proj([rm.lx, 0, rm.lz]);
      ctx.fillText(rm.name.toUpperCase().split('').join(' '), p[0], p[1]);
    });
    ctx.fillStyle = 'rgba(40,34,24,0.16)';
    ctx.beginPath();
    for (var k = 0; k <= 20; k++) {
      var an = k / 20 * Math.PI * 2;
      var sp = proj([rx + Math.cos(an) * 0.42 * RS, 0.001, rz + Math.sin(an) * 0.3 * RS]);
      k ? ctx.lineTo(sp[0], sp[1]) : ctx.moveTo(sp[0], sp[1]);
    }
    ctx.fill();
  }

  /* ================= input ================= */
  var mouse = null, down = null, dragging = false;
  stage.addEventListener('pointermove', function (e) {
    mouse = [e.clientX, e.clientY];
    if (down) {
      var dx = e.clientX - down[0];
      if (!dragging && Math.abs(dx) > 5) { dragging = true; stage.classList.add('dragging'); }
      if (dragging) thetaTarget = down[1] + dx * 0.006;
    }
  });
  stage.addEventListener('pointerleave', function () { mouse = null; });
  stage.addEventListener('pointerdown', function (e) { down = [e.clientX, thetaTarget]; dragging = false; mouse = [e.clientX, e.clientY]; });
  window.addEventListener('pointerup', function () {
    var wasDrag = dragging;
    down = null; dragging = false; stage.classList.remove('dragging');
    if (!wasDrag && mouse) enter();
  });

  /* ================= frame ================= */
  var ripples = [], rippleTimer = 0, t = 0;
  function frame() {
    t += 1 / 60;
    parallax += (((mouse && !down) ? (mouse[0] / VW - 0.5) * 0.14 : 0) - parallax) * 0.05;
    theta += (thetaTarget + parallax - theta) * 0.12;
    updateCam();
    eyeGlow = 0.5 + 0.5 * Math.sin(t * 2);
    fireLevel = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);

    /* robot: follow cursor */
    var mp = mouse ? floorPoint(mouse[0], mouse[1]) : null, md = Infinity;
    if (mp && mp[0] > 0 && mp[0] < W && mp[1] > 0 && mp[1] < D) {
      var dx = mp[0] - rx, dz = mp[1] - rz;
      md = Math.hypot(dx, dz) || 0.001;
      if (md > 0.7) {
        var f = Math.min(1, (md - 0.7) / 1.5) * 0.006;
        vx += dx / md * f; vz += dz / md * f;
      }
    }
    var spd = Math.hypot(vx, vz);
    if (spd > 0.06) { vx *= 0.06 / spd; vz *= 0.06 / spd; spd = 0.06; }
    rx += vx; rz += vz;
    collideRobot();
    vx *= 0.92; vz *= 0.92;
    var moving = spd > 0.006;
    var target = heading;
    if (moving) target = Math.atan2(vx, vz);
    else if (mp) target = Math.atan2(mp[0] - rx, mp[1] - rz);
    var da = Math.atan2(Math.sin(target - heading), Math.cos(target - heading));
    heading += da * (moving ? 0.18 : 0.05);
    walkPh += spd * 4.2;
    walkAmt += ((moving ? 1 : 0) - walkAmt) * 0.12;
    bob = Math.abs(Math.sin(walkPh)) * 0.035 * walkAmt;

    rippleTimer++;
    if (moving && rippleTimer > 14) { ripples.push({ x: rx, z: rz, r: 0.3, a: 0.12 + spd * 1.6 }); rippleTimer = 0; }
    else if (!moving && rippleTimer > 150) { ripples.push({ x: rx, z: rz, r: 0.3, a: 0.07 }); rippleTimer = 0; }
    for (var i = ripples.length - 1; i >= 0; i--) {
      ripples[i].r += moving ? 0.05 : 0.03;
      ripples[i].a *= 0.985;
      if (ripples[i].a < 0.008) ripples.splice(i, 1);
    }
    if (ripples.length > 30) ripples.splice(0, ripples.length - 30);

    ctx.clearRect(0, 0, VW, VH);
    drawFloor();

    items = [];
    addWalls();
    addFurniture();
    addRobot(t);

    /* air grid: flows around walls and furniture, colored by local heat */
    var STEP = 0.4;
    var NX = Math.floor((W - 0.6) / STEP) + 1, NZ = Math.floor((D - 0.6) / STEP) + 1;
    var grid = [];
    for (var iz = 0; iz < NZ; iz++) {
      var row = [], z = 0.3 + iz * STEP;
      for (var ix = 0; ix < NX; ix++) {
        var x = 0.3 + ix * STEP;
        if (inRects(airBlock, x, z, 0.1)) { row.push(null); continue; }
        var h = heatAt(x, z), en = 0.45 + h * 1.15;
        var y = BASE + en * (0.07 * Math.sin(x * 1.3 + t * 2.2 + z * 0.9) + 0.035 * Math.sin(x * 0.55 - t * 1.4 + z * 0.4));
        /* warm air rises near the fire, cool air sinks under the AC */
        y += 0.12 * Math.exp(-((x - FIRE[0]) * (x - FIRE[0]) + (z - FIRE[1]) * (z - FIRE[1])) / 3) * fireLevel;
        y -= 0.1 * Math.exp(-((x - AC[0]) * (x - AC[0]) + (z - AC[1]) * (z - AC[1])) / 4);
        var px = x, pz = z;
        for (var j = 0; j < ripples.length; j++) {
          var rp = ripples[j], dd = Math.hypot(x - rp.x, z - rp.z), band = dd - rp.r;
          if (band > -0.7 && band < 0.7) y += Math.exp(-(band * band) / 0.06) * rp.a;
        }
        if (moving) {
          var wd = Math.hypot(x - rx, z - rz);
          if (wd < 1.6) {
            var wf = 1 - wd / 1.6;
            px += vx * wf * 5; pz += vz * wf * 5;
            y += wf * 0.15 * (spd / 0.06);
          }
        }
        var cur = [px, y, pz, h];
        cur.s = proj(cur);
        row.push(cur);
      }
      grid.push(row);
    }
    function seg(p, q) {
      if (!p || !q) return;
      var col = heatRGB((p[3] + q[3]) / 2);
      items.push({ t: 1, d: depth([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]),
        a: p.s, b: q.s, col: rgb(col, 0.5) });
    }
    for (var gz = 0; gz < NZ; gz++)
      for (var gx = 0; gx < NX; gx++) {
        if (gx + 1 < NX) seg(grid[gz][gx], grid[gz][gx + 1]);
        if (gz + 1 < NZ) seg(grid[gz][gx], grid[gz + 1][gx]);
      }

    items.sort(function (p, q) { return p.d - q.d; });
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var n = 0; n < items.length; n++) {
      var it = items[n];
      if (it.t === 1) {
        ctx.strokeStyle = it.col; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(it.a[0], it.a[1]); ctx.lineTo(it.b[0], it.b[1]); ctx.stroke();
      } else {
        ctx.fillStyle = it.col;
        ctx.beginPath(); ctx.moveTo(it.pts[0][0], it.pts[0][1]);
        for (var m = 1; m < 4; m++) ctx.lineTo(it.pts[m][0], it.pts[m][1]);
        ctx.closePath(); ctx.fill();
        if (it.edge) { ctx.strokeStyle = it.col; ctx.lineWidth = 0.6; ctx.stroke(); }
      }
    }
    if (running && !reduced) requestAnimationFrame(frame);
  }
  frame();
})();
