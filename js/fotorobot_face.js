/* ==========================================================================
   FOTOROBOT: yuzni qismlardan yig'ish (FACES / E-FIT kabi qismlarga asoslangan usul).
   Bosh (soch, yuz konturi, fon) bitta SI yuziga, qosh, ko'z, burun, og'iz va iyak/soqol
   boshqa SI yuzlaridan olinadi (assets/faces — hammasi bir xil tekislangan 480x600).
   Har qism yumshoq ellips niqob bilan qo'yiladi, terisi bosh yuz tusiga moslanadi;
   so'ng tanlangan variantlar bo'yicha shakl o'zgartiriladi (ko'z oralig'i, burun kengligi,
   lab qalinligi, yuz va iyak shakli...) va maxsus belgilar (xol, chandiq, ajin) chiziladi.
   window.FRFACE.draw(canvas, plan, done) — plan fotorobot.js da tuziladi.
   ========================================================================== */
(function () {
  var W = 480, H = 600, CX = 240, IMG = {};
  // Qismlar joylashuvi (tekislangan yuzlarda o'rtacha koordinatalar)
  var R = {
    browL: { cx: 163, cy: 250, rx: 74, ry: 30, f: .55 }, browR: { cx: 317, cy: 250, rx: 74, ry: 30, f: .55 },
    eyeL: { cx: 163, cy: 292, rx: 64, ry: 30, f: .5 }, eyeR: { cx: 317, cy: 292, rx: 64, ry: 30, f: .5 },
    nose: { cx: 240, cy: 368, rx: 56, ry: 74, f: .6 },
    mouth: { cx: 240, cy: 455, rx: 92, ry: 40, f: .55 },
    lower: { cx: 240, cy: 482, rx: 142, ry: 132, f: .5 },
    earL: { cx: 78, cy: 345, rx: 46, ry: 72, f: .5 }, earR: { cx: 402, cy: 345, rx: 46, ry: 72, f: .5 },
    face: { cx: 240, cy: 380, rx: 165, ry: 215, f: .35 }
  };
  var EYE_Y = 292, MOUTH_Y = 452;

  function load(f, cb) {
    var im = IMG[f];
    if (im && im.complete) return cb();
    if (!im) { im = IMG[f] = new Image(); im.src = 'assets/faces/' + f + '.jpg'; }
    var k = function () { im.removeEventListener('load', k); im.removeEventListener('error', k); cb(); };
    im.addEventListener('load', k); im.addEventListener('error', k);
  }
  var RF = { willReadFrequently: true };
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w || W; c.height = h || H; return c; }
  function snap(c) { var s = cv(); s.getContext('2d', RF).drawImage(c, 0, 0); return s; }
  function sm(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function mw(x, y, r) {
    var dx = (x - r.cx) / r.rx, dy = (y - r.cy) / r.ry, d = Math.sqrt(dx * dx + dy * dy), f = r.f || .5;
    return d >= 1 ? 0 : d <= 1 - f ? 1 : sm((1 - d) / f);
  }
  function prng(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* Qismni qo'yish: src (rasm yoki kanvas) t bilan o'zgartirilib, r niqobi ichida ctx ga chiziladi.
     t: {dx,dy,sx,sy,rot,ax,ay} — (ax,ay) atrofida masshtab/burilish, so'ng siljish.
     o.match — teri tusini ostidagi rasmga moslash; o.filter — kanvas filtri; o.a — shaffoflik */
  function patch(ctx, src, r, t, o) {
    t = t || {}; o = o || {};
    var bx = Math.max(0, Math.floor(r.cx - r.rx)), by = Math.max(0, Math.floor(r.cy - r.ry)),
      bw = Math.min(W, Math.ceil(r.cx + r.rx)) - bx, bh = Math.min(H, Math.ceil(r.cy + r.ry)) - by;
    if (bw <= 0 || bh <= 0) return;
    var tc = cv(bw, bh), tx = tc.getContext('2d', RF), ax = t.ax != null ? t.ax : r.cx, ay = t.ay != null ? t.ay : r.cy;
    tx.translate(-bx, -by); tx.translate(ax + (t.dx || 0), ay + (t.dy || 0)); tx.rotate((t.rot || 0) * Math.PI / 180); tx.scale(t.sx || 1, t.sy || 1); tx.translate(-ax, -ay);
    if (o.filter) tx.filter = o.filter;
    tx.drawImage(src, 0, 0, W, H);
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.filter = 'none';
    var a = o.a == null ? 1 : o.a, done = false;
    try {
      var D = tx.getImageData(0, 0, bw, bh), d = D.data, dr = 0, dg = 0, db = 0;
      if (o.match) {
        // tus farqi: niqobning chekka halqasida (teri) o'rtacha rang
        var B = ctx.getImageData(bx, by, bw, bh).data, s = 0, mr = 0, mg = 0, mb = 0, nr = 0, ng = 0, nb = 0;
        for (var y = 0; y < bh; y += 3) for (var x = 0; x < bw; x += 3) {
          var m = mw(bx + x, by + y, r), q = m * (1 - m); if (q <= .02) continue;
          var i = (y * bw + x) * 4; s += q; mr += q * B[i]; mg += q * B[i + 1]; mb += q * B[i + 2]; nr += q * d[i]; ng += q * d[i + 1]; nb += q * d[i + 2];
        }
        if (s > 0) { dr = (mr - nr) / s; dg = (mg - ng) / s; db = (mb - nb) / s; }
      }
      for (var yy = 0; yy < bh; yy++) for (var xx = 0; xx < bw; xx++) {
        var j = (yy * bw + xx) * 4, w = mw(bx + xx, by + yy, r);
        if (o.match) { d[j] += dr; d[j + 1] += dg; d[j + 2] += db; }
        d[j + 3] = d[j + 3] * w * a;
      }
      tx.putImageData(D, 0, 0); done = true;
    } catch (e) { /* file:// — kanvas "ifloslangan": niqob kompozitsiya bilan, tus moslashsiz */ }
    if (!done) {
      tx.globalCompositeOperation = 'destination-in';
      tx.translate(r.cx - bx, r.cy - by); tx.scale(1, r.ry / r.rx);
      var g = tx.createRadialGradient(0, 0, 0, 0, 0, r.rx); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1 - (r.f || .5), 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      tx.fillStyle = g; tx.fillRect(-r.rx, -r.rx, 2 * r.rx, 2 * r.rx);
    }
    ctx.drawImage(tc, bx, by);
  }
  function rg(r, o) { var x = {}; for (var k in r) x[k] = r[k]; for (var q in o) x[q] = o[q]; return x; }

  /* Qatorlar bo'yicha deformatsiya: har nishon qatori y uchun [manba y, gorizontal masshtab] */
  function rows(ctx, fn) {
    var s0 = snap(ctx.canvas);
    for (var y = 0; y < H; y++) {
      var q = fn(y), sy = Math.max(0, Math.min(H - 1, q[0])), s = q[1];
      if (Math.abs(sy - y) < .01 && Math.abs(s - 1) < .002) continue;
      var sw = W / s, sx = CX - sw / 2, dx = 0, dw = W;
      if (sx < 0) { dx = -sx * s; dw = W * s; sx = 0; sw = W; }
      ctx.drawImage(s0, sx, sy, sw, 1, dx, y, dw, 1);
    }
  }
  // Yuz shakli — pastki yuz kengligi profili (y → masshtab)
  function shapeS(k, y) {
    var u = sm((y - 300) / 300), m = Math.exp(-Math.pow((y - 400) / 80, 2)), j = sm((y - 430) / 150), up = sm((300 - y) / 160);
    switch (k) {
      case 1: return 1 + .1 * Math.exp(-Math.pow((y - 460) / 110, 2)); // dumaloq
      case 2: return 1 + .11 * j; // kvadrat
      case 3: return 1 - .09 * u; // cho'zinchoq
      case 4: return 1 + .04 * m - .17 * j; // uchburchak
      case 5: return 1 - .06 * up + .13 * j; // trapetsiya
      case 6: return 1 + .08 * m - .12 * j - .07 * up; // romb (yanoqdor)
    }
    return 1;
  }

  function ell(ctx, x, y, rx, ry, col, a, rot) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  function soft(ctx, x, y, rx, ry, col, a, op) {
    ctx.save(); ctx.globalCompositeOperation = op || 'multiply'; ctx.translate(x, y); ctx.scale(1, ry / rx);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(-rx, -rx, 2 * rx, 2 * rx); ctx.restore();
  }
  function stroke(ctx, pts, col, wd, a, blur, op) {
    ctx.save(); ctx.globalCompositeOperation = op || 'multiply'; ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = wd; ctx.lineCap = 'round';
    if (blur) ctx.filter = 'blur(' + blur + 'px)';
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    if (pts.length === 6) ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke(); ctx.restore();
  }
  var IRIS = ['#1d1612', '#3a2416', '#5b3a22', '#8a6a3c', '#5f7d45', '#4f7fae', '#7d8a94'];
  var HAIR = ['28,22,18', '70,42,24', '120,82,48', '206,170,104', '160,70,34', '150,146,140', '226,222,214', '120,40,100'];
  var TONE = [null, null, '#8a5a3a', '#5a3a26', '#c0603c', '#c8a24a'];

  /* plan: { base, brow, eye, nose, lower, mouth, v:{k:indeks}, seed, tone:[bazaning teri tusi indeksi] } */
  function draw(canvas, p, done) {
    var need = [p.base, p.brow, p.eye, p.nose, p.lower, p.mouth].filter(Boolean), n = need.length;
    var go = function () {
      var X = p.ex || 1, E = function (k) { return 1 + (k - 1) * X; }, ctx = canvas.getContext('2d', RF), v = p.v || {}, G = function (k) { return v[k] == null ? -1 : v[k]; }, rnd = prng(p.seed || 1);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(IMG[p.base], 0, 0, W, H);

      /* 1) Donor qismlar */
      if (p.lower) patch(ctx, IMG[p.lower], R.lower, null, { match: true });
      if (p.mouth) patch(ctx, IMG[p.mouth], G('facialHair') === 1 ? rg(R.mouth, { rx: 78, ry: 30 }) : R.mouth, null, { match: true });
      if (p.nose) patch(ctx, IMG[p.nose], R.nose, null, { match: true });
      if (p.eye) { patch(ctx, IMG[p.eye], R.eyeL, null, { match: true }); patch(ctx, IMG[p.eye], R.eyeR, null, { match: true }); }
      if (p.brow) {
        var bf = [null, 'contrast(1.45) brightness(.94)', 'contrast(.72) brightness(1.06)', null][G('eyebrowThickness')] || null;
        patch(ctx, IMG[p.brow], R.browL, null, { match: true, filter: bf }); patch(ctx, IMG[p.brow], R.browR, null, { match: true, filter: bf });
      }

      /* 2) Shakl o'zgarishlari (yig'ilgan yuzning o'zidan) */
      var S;
      // ko'z shakli va oralig'i
      var es = G('eyeShape'), ed = G('eyeDistance'), ddx = (ed === 1 ? 9 : ed === 2 ? -11 : 0) * X;
      var et = { 1: { sy: E(1.2), sx: E(1.04) }, 2: { sy: E(.74) }, 4: { sx: E(1.07), sy: E(1.14) }, 5: { rot: 8 * X }, 6: { rot: -8 * X } }[es] || {};
      if (ddx || et.sx || et.sy || et.rot || G('facialSpecialMarks') === 4) {
        S = snap(canvas);
        patch(ctx, S, R.eyeL, { dx: ddx, sx: et.sx, sy: et.sy, rot: et.rot });
        patch(ctx, S, R.eyeR, { dx: -ddx, sx: et.sx, sy: et.sy, rot: -(et.rot || 0), dy: G('facialSpecialMarks') === 4 ? 6 : 0 });
      }
      if (es === 3) { soft(ctx, 163 + ddx, 274, 58, 20, '#3b2a22', .32); soft(ctx, 317 - ddx, 274, 58, 20, '#3b2a22', .32); }
      // qosh shakli
      var bs = G('eyebrowShape');
      if (bs === 2 || bs === 3 || bs === 5 || bs === 1 || ddx) {
        S = snap(canvas);
        var br = (bs === 3 ? 9 : bs === 5 ? -9 : 0) * X, bsy = E(bs === 1 ? 1.25 : bs === 2 ? 1.15 : 1), bdy = bs === 1 ? -4 : 0;
        patch(ctx, S, R.browL, { dx: ddx * .6, rot: br, sy: bsy, dy: bdy, ax: bs === 2 ? 190 : null });
        patch(ctx, S, R.browR, { dx: -ddx * .6, rot: -br, sy: bsy, dy: bdy, ax: bs === 2 ? 290 : null });
      }
      if (bs === 4) { // tutashgan: qoshning ichki uchlari o'rtaga cho'ziladi
        S = snap(canvas);
        patch(ctx, S, { cx: 228, cy: 254, rx: 22, ry: 13, f: .8 }, { dx: 24, ax: 204, ay: 254 });
        patch(ctx, S, { cx: 252, cy: 254, rx: 22, ry: 13, f: .8 }, { dx: -24, ax: 276, ay: 254 });
      }
      if (G('eyebrowThickness') === 3) stroke(ctx, [300, 236, 309, 266], 'rgba(235,200,180,1)', 5, .75, 1.2, 'source-over');
      // ko'z rangi — tanlangan rang donorda bo'lmasa, qorachiqni bo'yash
      var ec = G('eyeColor');
      if (ec >= 0 && p.eyeTag !== ec && !(p.eyeTag <= 2 && ec <= 2)) {
        var col = ec === 7 ? IRIS[5] : IRIS[ec];
        [[163 + ddx, EYE_Y], [317 - ddx, EYE_Y]].forEach(function (q, i) {
          if (ec === 7 && i === 1) col = IRIS[2];
          soft(ctx, q[0], q[1], 13, 13, col, .55, 'color');
        });
      }
      // burun
      var nb = G('noseBase'), np = G('noseProfile');
      var nt = { 1: { sy: E(.9), ay: 300 }, 2: { sy: E(1.12), ay: 300 }, 3: { sx: E(1.22), ay: 400 }, 4: { sx: E(.84), ay: 400 } }[nb] || {};
      if (np === 4) { nt.sy = (nt.sy || 1) * E(.86); nt.ay = 300; }
      if (nt.sx || nt.sy) {
        S = snap(canvas);
        // qisqa burun: burun uchi va lab joyida qoladi, ko'prigi qisqaradi
        if (nt.sy && nt.sy < 1) patch(ctx, S, rg(R.nose, { cy: 346, rx: 64, ry: 80, f: .5 }), { sx: nt.sx, sy: nt.sy, ay: 414 });
        else patch(ctx, S, rg(R.nose, { rx: 72, ry: 100, f: .45 }), { sx: nt.sx, sy: nt.sy, ay: nt.ay });
      }
      if (np === 1) { soft(ctx, 240, 338, 9, 14, '#fff3e6', .32, 'screen'); soft(ctx, 228, 342, 6, 16, '#4a3020', .18); }
      if (np === 2) soft(ctx, 240, 320, 12, 10, '#4a3020', .22);
      if (np === 3) { soft(ctx, 240, 322, 7, 9, '#fff3e6', .22, 'screen'); soft(ctx, 240, 352, 8, 8, '#4a3020', .16); }
      // lablar
      var lt = G('lipThickness'), lc = G('lipCorners'), ms = G('mouthSize');
      if (lt > 0 || lc > 0 || ms > 0) {
        S = snap(canvas);
        var msx = E(ms === 1 ? .84 : ms === 2 ? 1.17 : 1);
        if (lt > 0 || ms > 0) {
          if (lt === 3 || lt === 4) {
            patch(ctx, S, { cx: 240, cy: lt === 3 ? 438 : 468, rx: 88, ry: 26, f: .6 }, { sx: msx, sy: E(1.32), ay: MOUTH_Y });
          } else patch(ctx, S, R.mouth, { sx: msx, sy: E(lt === 1 ? .7 : lt === 2 ? 1.35 : 1), ay: MOUTH_Y });
          S = snap(canvas);
        }
        if (lc > 0) {
          var ang = (lc === 1 ? 7 : -7) * X;
          patch(ctx, S, { cx: 196, cy: MOUTH_Y, rx: 56, ry: 30, f: .6 }, { rot: ang, ax: 236, ay: MOUTH_Y });
          patch(ctx, S, { cx: 284, cy: MOUTH_Y, rx: 56, ry: 30, f: .6 }, { rot: -ang, ax: 244, ay: MOUTH_Y });
        }
      }
      // quloq
      var es2 = G('earShape');
      if (es2 > 0) {
        S = snap(canvas);
        var ek = E(es2 === 1 ? .84 : 1.22);
        patch(ctx, S, R.earL, { sx: ek, sy: ek, ax: 112 });
        if (es2 !== 3) patch(ctx, S, R.earR, { sx: ek, sy: ek, ax: 368 });
      }
      // quloq solinchagi
      var lo = G('earEarlobe');
      if (lo === 0 || lo === 1) {
        S = snap(canvas);
        [[86, 1], [394, -1]].forEach(function (q) { patch(ctx, S, { cx: q[0], cy: 402, rx: 30, ry: 34, f: .6 }, { sy: E(lo === 0 ? 1.2 : .78), ay: 378 }); });
      }
      if (lo === 3) stroke(ctx, [78, 396, 88, 410], '#6a3028', 2.5, .4, .8);
      // bakenbard
      if (G('facialHair') === 5) {
        var hc = p.hairRGB || '#2b2018';
        [[96, 1], [384, -1]].forEach(function (q) { ctx.save(); ctx.filter = 'blur(5px)'; ell(ctx, q[0], 352, 17, 64, hc, .55, q[1] * .08); ctx.restore(); });
      }

      /* 3) Yuz, peshona, iyak shakli — qatorlar bo'yicha */
      var fs = G('faceShape'), fh = G('foreheadShape'), ch = G('chinShape');
      if (fs > 0 || fh > 0 || ch === 1 || ch === 2 || ch === 4) {
        var fk = E(fh === 1 ? 1.22 : fh === 2 || fh === 3 ? .84 : 1);
        var lk = E(fs === 3 ? 1.08 : fs === 1 ? .95 : 1), ck = E(ch === 1 ? 1.1 : ch === 2 ? .9 : 1);
        rows(ctx, function (y) {
          var sy = y;
          if (y < 250) sy = 250 - (250 - y) / fk; // peshona: soch chizig'i yuqoriga/pastga
          else if (y > 470) { var d = y - 470, e = 1 - sm((y - 560) / 40); sy = 470 + d / (1 + (lk * (y > 510 ? ck : 1) - 1) * e); }
          var s = E(shapeS(fs, y));
          if (ch === 4) s *= E(1 + .07 * sm((y - 500) / 90));
          return [sy, s];
        });
      }
      if (fh === 4) soft(ctx, 240, 190, 90, 34, '#fff4e8', .2, 'screen');
      if (fh === 3) soft(ctx, 240, 165, 110, 40, '#3a2a20', .15);

      /* 4) Iyak va maxsus belgilar */
      if (ch === 3) { stroke(ctx, [240, 548, 240, 572], '#4a2e20', 3, .32, 2); }
      if (ch === 5) { stroke(ctx, [190, 600, 240, 618, 290, 600], '#4a2e20', 6, .3, 3); stroke(ctx, [200, 586, 240, 600, 280, 586], '#fff', 5, .12, 3, 'screen'); }
      // soch rangi: tanlangan rang bosh suratida bo'lmasa — sochni bo'yash
      if (p.hc != null && p.hairTag != null && p.hc !== p.hairTag) {
        var hx = HAIR[p.hc], gh = ctx.createLinearGradient(0, 0, 0, 235);
        gh.addColorStop(0, 'rgba(' + hx + ',.62)'); gh.addColorStop(.6, 'rgba(' + hx + ',.5)'); gh.addColorStop(1, 'rgba(' + hx + ',0)');
        ctx.save(); ctx.fillStyle = gh; ctx.globalCompositeOperation = 'color'; ctx.fillRect(0, 0, W, 235);
        if (p.hc === 5 || p.hc === 6 || p.hc === 3) { ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = p.hc === 6 ? .55 : .3; ctx.fillRect(0, 0, W, 235); }
        if (p.hc === 0) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = .5; ctx.fillRect(0, 0, W, 235); }
        ctx.restore();
      }
      var sk = G('skinTone');
      if (TONE[sk] && p.baseTone !== sk) {
        ctx.save(); var g = ctx.createRadialGradient(240, 380, 60, 240, 380, 240); g.addColorStop(0, TONE[sk]); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .3; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
      var mk = G('facialSpecialMarks');
      if (mk === 1 || mk === 5) {
        var spots = [[176 + rnd() * 30, 400 + rnd() * 30], [300 + rnd() * 40, 330 + rnd() * 40], [210 + rnd() * 60, 505 + rnd() * 25]];
        spots.forEach(function (q, i) { ctx.save(); ctx.filter = 'blur(.8px)'; ell(ctx, q[0], q[1], 3.4 - i * .5, 3.2 - i * .5, '#3a2216', .8); ctx.restore(); });
      }
      if (mk === 2 || mk === 5) {
        stroke(ctx, [140, 352, 160, 388, 174, 428], '#6a3028', 8, .22, 3);
        stroke(ctx, [140, 352, 160, 388, 174, 428], '#f4d2c4', 3.5, .3, 1.4, 'screen');
        for (var si = 0; si < 4; si++) { var sy2 = 362 + si * 18; stroke(ctx, [144 + si * 8 - 6, sy2 + 4, 144 + si * 8 + 8, sy2 - 2], '#6a3028', 2, .18, 1); }
      }
      if (mk === 3 || mk === 5) {
        [196, 212, 228].forEach(function (y, i) { stroke(ctx, [170 + i * 6, y + 6, 240, y - 4, 310 - i * 6, y + 6], '#3a2418', 2.2, .28, 1.2); });
        stroke(ctx, [204, 402, 186, 430, 178, 470], '#3a2418', 3, .3, 2); stroke(ctx, [276, 402, 294, 430, 302, 470], '#3a2418', 3, .3, 2);
        stroke(ctx, [118, 300, 128, 296, 136, 306], '#3a2418', 2, .25, 1); stroke(ctx, [362, 300, 352, 296, 344, 306], '#3a2418', 2, .25, 1);
      }
      if (mk === 4) {
        S = snap(canvas); patch(ctx, S, rg(R.mouth, { rx: 100 }), { rot: 3.5, ax: 240, ay: MOUTH_Y });
      }
      if (done) done();
    };
    if (!n) return;
    need.forEach(function (f) { load(f, function () { if (--n === 0) go(); }); });
  }
  window.FRFACE = { draw: draw, R: R };
})();
