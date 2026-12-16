/* ==========================================================================
   UMUMIY HOLAT: "Jinoyat turlari" — interaktiv treemap + tanlangan tur paneli.
   Plitka maydoni = tur soni (joriy davr/hudud/yo'nalish filtri bo'yicha).
   Plitka bosilsa sahifa almashmaydi: yon panel (sutka profili, hududlar,
   ochilish, yillik o'zgarish) joyida yangilanadi. Tur profillari demo:
   deterministik generator (seed — tur + hudud), real ma'lumot emas.
   pages1.js DASH_TYPES.body(F) ni chaqiradi; P.dashboard.click/act o'raladi.
   ========================================================================== */
(function () {
  var SEVERE = ['murder', 'assault', 'robbery', 'injury', 'traffic'];
  // Sutka profili: [markaz soat, kenglik, vazn]
  var HOURS = { theft: [[14, 4, 1], [19, 3, .6]], fraud: [[13, 4, 1]], cyber: [[11, 3, .8], [21, 3, 1]], drugs: [[23, 3, 1], [2, 2, .7]], hool: [[21, 3, 1]], injury: [[22, 3, 1], [1, 2, .5]], robbery: [[20, 3, 1]], bribe: [[11, 3, 1]], assault: [[23, 3, 1]], traffic: [[8, 2, 1], [18, 2, .9]], murder: [[0, 4, 1]] };
  var CLEAR = { theft: 62, fraud: 54, cyber: 38, drugs: 88, hool: 81, injury: 86, robbery: 71, bribe: 92, assault: 74, traffic: 95, murder: 93 };
  var YOY = { theft: -6, fraud: 9, cyber: 18, drugs: 4, hool: -3, injury: -4, robbery: -8, bribe: 2, assault: -10, traffic: -2, murder: -12 };
  var BOOST = { cyber: { TSH: 2.2 }, fraud: { TSH: 1.8 }, drugs: { TSH: 1.6, SUR: 1.3 }, bribe: { TSH: 1.4 }, traffic: { TSV: 1.4, SAM: 1.2 } };
  var CUR = null; // oxirgi chizilgan holat: { F, list }

  function prof(t, F) {
    var R = prng(hashCode('typ' + t.id + '|' + F.ri + '|' + F.chip)), pk = HOURS[t.id] || [[14, 5, 1]];
    var w = []; for (var h = 0; h < 24; h++) { var v = .15; pk.forEach(function (p) { var d = Math.min(Math.abs(h - p[0]), 24 - Math.abs(h - p[0])); v += p[2] * Math.exp(-d * d / (2 * p[1] * p[1])); }); w.push(v * (0.85 + 0.3 * R())); }
    var ws = sumArr(w), hours = w.map(function (v) { return Math.round(v / ws * t.n); }), peak = w.indexOf(Math.max.apply(0, w));
    var places;
    if (F.R) places = F.R.d.map(function (d) { return { k: d, w: 0.5 + R() }; });
    else places = D.REGIONS.map(function (r) { return { k: r.short, w: r.ytd * (0.55 + 0.9 * R()) * ((BOOST[t.id] || {})[r.id] || 1) }; });
    var pw = sumArr(places.map(function (p) { return p.w; }));
    places = places.map(function (p) { return { k: p.k, n: Math.round(p.w / pw * t.n) }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 4);
    return { hours: hours, peak: peak, places: places, clear: clamp(Math.round(CLEAR[t.id] + (R() - .5) * 8), 20, 99), yoy: +((YOY[t.id] || 0) + (R() - .5) * 8).toFixed(1) };
  }

  // Squarified treemap: qiymatlar W×H maydonga to'ldiriladi
  function squarify(items, W, H) {
    var tot = sumArr(items.map(function (i) { return i.n; })) || 1, rest = items.map(function (i) { return { it: i, v: i.n / tot * W * H }; }), out = [], x = 0, y = 0, w = W, h = H;
    function worst(row, side) { var s = 0, mx = 0, mn = Infinity; row.forEach(function (r) { s += r.v; mx = Math.max(mx, r.v); mn = Math.min(mn, r.v); }); return Math.max(side * side * mx / (s * s), s * s / (side * side * mn)); }
    while (rest.length) {
      var side = Math.min(w, h), row = [rest.shift()];
      while (rest.length && worst(row.concat([rest[0]]), side) <= worst(row, side)) row.push(rest.shift());
      var s = sumArr(row.map(function (r) { return r.v; })), th = s / side, p = 0;
      row.forEach(function (r) { var l = r.v / th; out.push(w >= h ? { it: r.it, x: x, y: y + p, w: th, h: l } : { it: r.it, x: x + p, y: y, w: l, h: th }); p += l; });
      if (w >= h) { x += th; w -= th; } else { y += th; h -= th; }
    }
    return out;
  }

  function tilesHTML(list, total, sel) {
    var W = 130, H = 100; // .ty-map aspect-ratio bilan bir xil (1.3)
    return squarify(list, W, H).map(function (b) {
      var t = b.it, sh = t.n / (total || 1) * 100, fw = b.w / W, fh = b.h / H;
      var sz = fw > .3 && fh > .3 ? 'xl' : fw > .2 && fh > .2 ? 'md' : fw > .1 && fh > .11 ? 'sm' : 'xs', y = t.p.yoy;
      return '<div class="ty-t ty-' + sz + (t.id === sel ? ' sel' : '') + '" data-ty="' + t.id + '" style="left:' + (b.x / W * 100) + '%;top:' + (b.y / H * 100) + '%;width:' + (fw * 100) + '%;height:' + (fh * 100) + '%;--tc:' + t.color + '" data-tip="' + esc(t.name + '\n' + fmt(t.n) + ' ta · ' + sh.toFixed(1) + '%\nYillik: ' + sgn(y) + '%') + '"><div>' +
        (sz === 'xs' ? '' : '<b>' + esc(t.name) + '</b>') +
        (sz === 'xs' ? '' : '<span class="ty-n">' + fmt(t.n) + (sz === 'sm' ? '' : '<small>' + sh.toFixed(1) + '%</small>') + '</span>') +
        (sz === 'xl' || sz === 'md' ? '<em class="' + (y > 0 ? 'up' : 'dn') + '">' + icon(y > 0 ? 'up' : 'down', 11) + sgn(y) + '%</em>' : '') +
        '</div></div>';
    }).join('');
  }

  function panelHTML(t, total, F) {
    var p = t.p, mx = Math.max.apply(0, p.hours) || 1, sev = SEVERE.indexOf(t.id) >= 0, pm = Math.max.apply(0, p.places.map(function (x) { return x.n; })) || 1, p2 = function (n) { return String(n).padStart(2, '0'); };
    return '<div class="rp-k">Tanlangan tur</div><h4 class="rp-h" style="display:flex;align-items:center;gap:8px"><i class="ty-dot" style="background:' + t.color + '"></i>' + esc(t.name) + '</h4>' +
      '<div class="row" style="gap:6px"><span class="pill p-gray nd">JK ' + esc(D.TY[t.id].art) + '</span>' + (sev ? pill("Og'ir jinoyat", 'p-red') : '') + '</div>' +
      '<div class="rp-big"><b style="color:' + t.color + '">' + fmt(t.n) + '</b><span>jinoyat · ' + (t.n / (total || 1) * 100).toFixed(1) + '%<small>' + esc(F.R ? F.R.short : 'Respublika') + ' · ' + esc(F.plabel) + '</small></span></div>' +
      '<div class="rp-facts"><div><span>O\'tgan yilga nisbatan</span><b class="' + (p.yoy > 0 ? 't-red' : 't-green') + '">' + sgn(p.yoy) + '%</b></div><div><span>Ochilish darajasi</span><b>' + p.clear + '%</b></div></div>' +
      '<div class="rp-sec">Sutka davomida · eng faol <b class="ty-pk" data-notr>' + p2(p.peak) + ':00–' + p2((p.peak + 1) % 24) + ':00</b></div>' +
      '<div class="ty-hrs">' + p.hours.map(function (v, h) { return '<i class="' + (h === p.peak ? 'pk' : '') + '" style="height:' + Math.max(6, v / mx * 100) + '%;background:' + t.color + '" data-tip="' + p2(h) + ':00–' + p2((h + 1) % 24) + ':00 · ' + v + ' ta"></i>'; }).join('') + '</div>' +
      '<div class="ty-ax"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>' +
      '<div class="rp-sec">' + (F.R ? "Eng ko'p tumanlar" : "Eng ko'p hududlar") + '</div>' +
      p.places.map(function (x) { return '<div class="rp-d"><span>' + esc(x.k) + '</span>' + bar(x.n, pm, t.color) + '<b>' + fmt(x.n) + '</b></div>'; }).join('') +
      '<button class="btn btn-sm rp-go" data-act="tyList" data-id="' + t.id + '">' + icon('list', 14) + " Ro'yxatda ko'rish " + icon('chevR', 13) + '</button>';
  }

  function body(F) {
    if (!F.byType.length) return '<div class="muted">Ma\'lumot topilmadi</div>';
    var list = F.byType.map(function (t) { return { id: t.id, name: t.name, color: t.color, n: t.n, p: prof(t, F) }; });
    var sel = list.some(function (t) { return t.id === S.dashType; }) ? S.dashType : list[0].id; S.dashType = sel;
    CUR = { F: F, list: list };
    return '<div class="ty-wrap"><div class="ty-map">' + tilesHTML(list, F.typeTotal, sel) + '</div><aside class="dmap-side" id="typePanel">' + panelHTML(list.filter(function (t) { return t.id === sel; })[0], F.typeTotal, F) + '</aside></div>';
  }

  function pick(id) {
    var t = CUR && CUR.list.filter(function (x) { return x.id === id; })[0], pn = document.getElementById('typePanel'); if (!t || !pn) return;
    S.dashType = id;
    document.querySelectorAll('#sec-types .ty-t').forEach(function (x) { x.classList.toggle('sel', x.dataset.ty === id); });
    pn.innerHTML = panelHTML(t, CUR.F.typeTotal, CUR.F); pn.classList.remove('upd'); void pn.offsetWidth; pn.classList.add('upd');
  }

  window.DASH_TYPES = { body: body, pick: pick };
  var D0 = P.dashboard, _click = D0.click, _act = D0.act;
  D0.click = function (e) {
    var t = e.target.closest('[data-ty]'); if (t && t.closest('#sec-types')) { pick(t.dataset.ty); return true; }
    return _click ? _click.call(this, e) : undefined;
  };
  D0.act = function (a, el, e) {
    if (a === 'tyList') { var F = dashFilter(); S.f.ct = el.dataset.id; S.f.cr = F.R ? F.reg : 'ALL'; S.f.cs = 'ALL'; S.f.cq = ''; go('crimes'); return true; }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
})();
