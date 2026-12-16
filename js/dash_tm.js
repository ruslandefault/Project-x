/* ==========================================================================
   UMUMIY HOLAT: "Vaqt mashinasi" — so'nggi 48 soatni qayta ko'rish.
   Slayderni suring yoki ijro tugmasini bosing: hududlar xaritasi, ko'rsatkichlar,
   hodisalar ro'yxati va holatlar (Aniqlov → Tergov → Ochildi) shu paytga qaytadi;
   SI ogohlantirishlari shkalada belgilangan. Hudud va yo'nalish filtrlari hisobga
   olinadi. P.dashboard ni kengaytiradi (render/act o'raladi).
   ========================================================================== */
(function () {
  var SPAN = 2880, STEP = 80, BASE = 90, W = 960; // 48 soat (daq), kadr (ms), 1× = 90 daq/s
  var SEV = ['murder', 'assault', 'robbery', 'injury'], REG0 = "Ro'yxatga olindi";
  var TM = { t: 0, prev: 0, play: false, speed: 1, timer: null, flashT: null };
  var p2 = function (n) { return String(n).padStart(2, '0'); };

  function clock(t) { var d = new Date(D.NOW.getTime() + Math.round(t) * 60000); return { d: D.dstr(d), h: D.tstr(d), hr: d.getHours() }; }
  function xOf(t) { return (t + SPAN) / SPAN * W; }

  // Filtrga mos, so'nggi 48 soatdagi hodisalar (yangisi birinchi)
  function crimes() {
    var F = dashFilter();
    return D.crimes.filter(function (c) { return c.mins <= SPAN && (!F.R || c.region === F.reg) && (!F.types || F.types.indexOf(c.type) >= 0); });
  }
  // Holat bosqichlari (demo): ro'yxatga olish → aniqlov → yakuniy holat
  function stages(c) {
    if (c._tm && c._tm.s === c.status) return c._tm.v;
    var t0 = -c.mins, h = hashCode(c.id), v = [[t0, REG0]];
    if (c.status !== REG0) {
      var tA = Math.min(-1, t0 + 15 + h % 50); v.push([tA, 'Aniqlov']);
      if (c.status !== 'Aniqlov') v.push([Math.max(tA + 5, Math.min(-1, Math.round(t0 + c.mins * (0.35 + (h >> 3) % 50 / 100)))), c.status]);
    }
    c._tm = { s: c.status, v: v }; return v;
  }
  function stAt(c, T) { var v = stages(c), s = v[0][1]; v.forEach(function (x) { if (x[0] <= T) s = x[1]; }); return s; }
  function snap(T, L) {
    var o = { by: {}, fresh: {}, n: 0, sev: 0, clr: 0, hr: 0, seen: [] };
    L.forEach(function (c) {
      var t0 = -c.mins; if (t0 > T) return;
      o.n++; o.by[c.region] = (o.by[c.region] || 0) + 1; o.seen.push(c);
      if (SEV.indexOf(c.type) >= 0) o.sev++;
      if (stAt(c, T) === 'Ochildi') o.clr++;
      if (t0 > T - 60) { o.hr++; o.fresh[c.region] = (o.fresh[c.region] || 0) + 1; }
    });
    return o;
  }

  // SI ogohlantirishlari vaqt shkalasida (daqiqa: 01.12.2026 10:40 dan oldin)
  function marks() {
    var F = dashFilter(), A = D.ANOMALIES;
    return [
      { t: -920, reg: 'TSH', c: 'amber', ic: 'pill', txt: A[3].where + ': ' + A[3].title, go: A[3].go },
      { t: -275, reg: 'TSH', c: 'amber', ic: 'flame', txt: A[2].where + ': ' + A[2].title, go: A[2].go },
      { t: -190, reg: 'FAR', c: 'red', ic: 'megaphone', txt: "Farg'ona v.: norozilik indeksi " + D.RG.FAR.protest + ' (chegara 65)', go: 'protest' },
      { t: -180, reg: 'TSH', c: 'red', ic: 'flame', txt: A[1].where + ': ' + A[1].title, go: A[1].go },
      { t: -165, reg: null, c: 'blue', ic: 'workflow', txt: "Majburiy ijro byurosi: ma'lumot kelishi to'xtadi", go: 'sources' },
      { t: -148, reg: 'TSH', c: 'red', ic: 'flame', txt: A[0].where + ': ' + A[0].title, go: A[0].go },
      { t: -116, reg: 'TSH', c: 'amber', ic: 'pill', txt: D.DOBJ[0].id + ": 'zakladka' ehtimoli " + D.DOBJ[0].idx, go: 'drugs' },
      { t: -98, reg: 'TSH', c: 'purple', ic: 'share', txt: 'UJG-022: 3 ta yangi aloqa aniqlandi', go: 'ocg' }
    ].filter(function (m) { return !F.R || !m.reg || m.reg === F.reg; });
  }
  // Yaqin turgan belgilar bitta tugmaga yig'iladi (shkalada ustma-ust tushmasligi uchun)
  function groups(M) {
    var G = [];
    M.forEach(function (m) { var g = G[G.length - 1]; if (g && m.t - g[0].t < 50) g.push(m); else G.push([m]); });
    return G;
  }

  /* ---------------- HTML bo'laklari ---------------- */
  function clockHTML(T) {
    var k = clock(T), night = k.hr >= 20 || k.hr < 6, a = Math.round(-T), h = Math.floor(a / 60), m = a % 60;
    return '<span class="tm-sky' + (night ? ' night' : '') + '">' + icon(night ? 'moon' : 'sun', 20) + '</span><div class="tm-time"><b>' + k.h + '</b><span>' + k.d + '</span></div>' +
      (a <= 0 ? '<em class="tm-badge now"><i></i>HOZIR</em>' : '<em class="tm-badge">' + (h ? 'TARIX · ' + h + ' soat ' + p2(m) + ' daq oldin' : 'TARIX · ' + m + ' daq oldin') + '</em>');
  }
  function kpiHTML(s) {
    return [
      ['file', s.n, "Ro'yxatga olingan", 'blue'],
      ['flame', s.sev, "Og'ir jinoyatlar", 'red'],
      ['check', s.clr, 'Ochilgan', 'green', s.n ? Math.round(s.clr / s.n * 100) + '%' : ''],
      ['activity', s.hr, "So'nggi 1 soatda", 'orange']
    ].map(function (k) { return '<div class="tm-k k-' + k[3] + '"><i>' + icon(k[0], 15) + '</i><b>' + k[1] + (k[4] ? '<small>' + k[4] + '</small>' : '') + '</b><span>' + k[2] + '</span></div>'; }).join('');
  }
  function mapHTML(s, full) {
    var F = dashFilter(), mx = Math.max(1, Math.max.apply(0, D.REGIONS.map(function (r) { return full.by[r.id] || 0; })));
    return tileMap(function (r) { return s.by[r.id] || 0; }, {
      color: function (v) { return heatColor(v / mx * 100); },
      tip: function (r) { return (s.by[r.id] || 0) + ' ta hodisa (shu paytgacha)'; },
      small: function (r) { return s.fresh[r.id] ? '+' + s.fresh[r.id] : ''; },
      sel: F.R ? F.reg : null
    });
  }
  function listHTML(s, T, prev) {
    var today = D.dstr(D.NOW), rows = s.seen.slice(0, 7);
    if (!rows.length) return '<div class="tm-empty">' + icon('clock', 22) + '<span>Bu paytgacha hodisa qayd etilmagan</span></div>';
    return rows.map(function (c) {
      var t0 = -c.mins, k = clock(t0), st = stAt(c, T), ty = D.TY[c.type], nw = TM.play && t0 > prev;
      return '<div class="tm-ev' + (nw ? ' new' : '') + '" data-crime="' + c.id + '"><time>' + (k.d === today ? '' : '<small>' + k.d.slice(0, 5) + '</small>') + k.h + '</time>' +
        '<i style="background:' + ty.color + '"></i><div><b>' + esc(ty.name) + '</b><span>' + esc(c.district + ' · ' + D.RG[c.region].short) + '</span></div>' + pill(st, STATUS_TONE[st]) + '</div>';
    }).join('');
  }
  function trackHTML(full) {
    var H = 58, bw = W / 48, cnt = [], i, s = '';
    for (i = 0; i < 48; i++) cnt.push(0);
    full.seen.forEach(function (c) { cnt[Math.min(47, Math.floor((SPAN - c.mins) / 60))]++; });
    var mx = Math.max.apply(0, cnt) || 1;
    for (i = 0; i < 48; i++) { var hr = clock(-SPAN + i * 60 + 30).hr; if (hr >= 20 || hr < 6) s += '<rect class="tm-night" x="' + (i * bw) + '" y="0" width="' + (bw + .5) + '" height="' + H + '"/>'; }
    for (var t = -SPAN + 20; t <= 0; t += 60) { // to'liq soatlar (10:40 dan keyingi :00)
      var k = clock(t); if (k.hr % 6) continue;
      s += '<line class="tm-tick' + (k.hr ? '' : ' day') + '" x1="' + xOf(t) + '" x2="' + xOf(t) + '" y1="0" y2="' + (H + 4) + '"/><text x="' + xOf(t) + '" y="' + (H + 16) + '" text-anchor="middle" class="tm-lbl' + (k.hr ? '' : ' day') + '">' + (k.hr ? k.h : k.d.slice(0, 5)) + '</text>';
    }
    s += cnt.map(function (v, i) { var h = v ? Math.max(3, v / mx * (H - 10)) : 0; return '<rect class="tm-bar' + barCls(i, TM.t) + '" data-b="' + i + '" x="' + (i * bw + 2.5) + '" y="' + (H - h) + '" width="' + (bw - 5) + '" height="' + h + '" rx="2"><title>' + v + ' ta hodisa</title></rect>'; }).join('');
    s += '<g id="tmCur" transform="translate(' + xOf(TM.t) + ',0)"><line x1="0" x2="0" y1="-2" y2="' + H + '"/><circle cy="' + H + '" r="6"/></g>';
    return '<svg class="tm-svg" viewBox="0 -4 ' + W + ' ' + (H + 24) + '">' + s + '</svg>';
  }
  function barCls(i, T) { var a = -SPAN + i * 60, b = a + 60; return b <= T ? ' past' : a < T ? ' cur' : ''; }
  function marksHTML(M) {
    return groups(M).map(function (g) {
      var top = g.filter(function (m) { return m.c === 'red'; })[0] || g[0];
      return '<button class="tm-mk c-' + top.c + '" style="left:' + (xOf(g[0].t) / W * 100) + '%" data-act="tmJump" data-t="' + g[0].t + '" data-tip="' + esc(g.map(function (m) { return clock(m.t).h + ' · ' + m.txt; }).join('\n')) + '">' + icon(top.ic, 12) + (g.length > 1 ? '<b>' + g.length + '</b>' : '') + '</button>';
    }).join('');
  }
  function playHTML() { return TM.play ? icon('pause', 15) + ' Pauza' : icon('play', 15) + (TM.t >= 0 ? ' 48 soatni ijro etish' : ' Davom ettirish'); }

  function cardHTML() {
    var L = crimes(), full = snap(0, L), s = snap(TM.t, L);
    var body = '<div class="tm-top"><div class="tm-clock" id="tmClock">' + clockHTML(TM.t) + '</div>' +
      '<div class="tm-ctl"><button class="btn btn-sm" data-act="tmStart" data-tip="48 soat oldiga o\'tish">' + icon('rewind', 14) + '</button>' +
      '<button class="btn btn-pri btn-sm tm-play" id="tmPlay" data-act="tmPlay">' + playHTML() + '</button>' +
      seg('tmSpeed', [['0.5', '0.5×'], ['1', '1×'], ['3', '3×']], String(TM.speed)) +
      '<button class="btn btn-sm" data-act="tmNow" data-tip="Hozirgi holatga qaytish">' + icon('chevR', 14) + ' Hozir</button></div></div>' +
      '<div class="tm-marks">' + marksHTML(marks()) + '</div>' +
      '<div class="tm-track">' + trackHTML(full) + '<input type="range" id="tmRange" min="' + (-SPAN) + '" max="0" step="5" value="' + Math.round(TM.t) + '" aria-label="Vaqt"></div>' +
      '<div class="tm-body"><div class="tm-left"><div class="tm-kpis" id="tmKpis">' + kpiHTML(s) + '</div><div id="tmMap">' + mapHTML(s, full) + '</div></div>' +
      '<div class="tm-list"><div class="tm-flash" id="tmFlash"></div><h4>Shu paytgacha so\'nggi hodisalar</h4><div id="tmList">' + listHTML(s, TM.t, TM.t) + '</div></div></div>';
    return card({ id: 'tm', ic: 'clock', cls: 'tm-card' + (TM.t < 0 ? ' tm-past' : ''), title: 'Vaqt mashinasi', sub: "so'nggi 48 soatni qayta ko'rish · slayderni suring yoki ijro eting", body: body });
  }

  /* ---------------- Yangilash va ijro ---------------- */
  function set(id, h) { var e = document.getElementById(id); if (e) e.innerHTML = h; }
  function update() {
    var box = document.getElementById('sec-tm'); if (!box) return false;
    var T = TM.t, L = crimes(), full = snap(0, L), s = snap(T, L);
    set('tmClock', clockHTML(T)); set('tmKpis', kpiHTML(s)); set('tmMap', mapHTML(s, full)); set('tmList', listHTML(s, T, TM.prev));
    var cur = document.getElementById('tmCur'); if (cur) cur.setAttribute('transform', 'translate(' + xOf(T) + ',0)');
    box.querySelectorAll('.tm-bar').forEach(function (b) { b.setAttribute('class', 'tm-bar' + barCls(+b.dataset.b, T)); });
    var rg = document.getElementById('tmRange'); if (rg && document.activeElement !== rg) rg.value = Math.round(T);
    var pb = document.getElementById('tmPlay'); if (pb) pb.innerHTML = playHTML();
    box.classList.toggle('tm-past', T < 0); box.classList.toggle('tm-playing', TM.play);
    if (TM.play) { // shu kadrda yangi hodisa bo'lgan hududlar yonib o'chadi
      var hit = {}; s.seen.forEach(function (c) { if (-c.mins > TM.prev) hit[c.region] = 1; });
      Object.keys(hit).forEach(function (r) { var tl = box.querySelector('#tmMap [data-region="' + r + '"]'); if (tl) { tl.classList.remove('ping'); void tl.offsetWidth; tl.classList.add('ping'); } });
    }
    return true;
  }
  function flash(m) {
    var f = document.getElementById('tmFlash'); if (!f) return;
    f.className = 'tm-flash on c-' + m.c;
    f.innerHTML = '<i>' + icon(m.ic, 15) + '</i><b>' + clock(m.t).h + '</b><span>' + esc(m.txt) + '</span><button class="btn btn-sm" data-go="' + m.go + '">Ochish ' + icon('chevR', 13) + '</button>';
    clearTimeout(TM.flashT); TM.flashT = setTimeout(function () { f.classList.remove('on'); }, 6000);
  }
  function tick() {
    if (S.page !== 'dashboard') { pause(); return; }
    TM.prev = TM.t; TM.t = Math.min(0, TM.t + TM.speed * BASE * STEP / 1000);
    var cross = marks().filter(function (m) { return m.t > TM.prev && m.t <= TM.t; });
    if (cross.length) flash(cross[cross.length - 1]);
    if (TM.t >= 0) { pause(); toast('Vaqt mashinasi: hozirgi holatga yetib keldi', 'info'); }
    if (!update()) pause();
  }
  function play() {
    if (TM.t >= 0) TM.t = -SPAN;
    TM.prev = TM.t; TM.play = true; clearInterval(TM.timer); TM.timer = setInterval(tick, STEP); update();
    addAudit("Vaqt mashinasi: so'nggi 48 soat qayta ko'rildi", 'Umumiy holat');
  }
  function pause() { TM.play = false; clearInterval(TM.timer); TM.timer = null; update(); }
  function seek(t) { TM.play = false; clearInterval(TM.timer); TM.timer = null; TM.prev = TM.t = clamp(t, -SPAN, 0); update(); }

  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'tmRange') seek(+e.target.value); });

  /* ---------------- P.dashboard ni kengaytirish ---------------- */
  var D0 = P.dashboard, _render = D0.render, _act = D0.act;
  var si = D0.sections.map(function (x) { return x[0]; }).indexOf('alerts');
  D0.sections.splice(si + 1, 0, ['tm', 'Vaqt mashinasi']);
  D0.render = function () {
    var h = _render.call(this), k = h.indexOf('<div class="g g-21">', h.indexOf('id="sec-alerts"'));
    return k < 0 ? h + cardHTML() : h.slice(0, k) + cardHTML() + h.slice(k);
  };
  D0.act = function (a, el, e) {
    if (a === 'tmPlay') { if (TM.play) pause(); else play(); return true; }
    if (a === 'tmStart') { seek(-SPAN); return true; }
    if (a === 'tmNow') { seek(0); return true; }
    if (a === 'tmJump') { var t = +el.dataset.t; seek(t); var m = marks().filter(function (x) { return x.t === t; })[0]; if (m) flash(m); return true; }
    if (a === 'seg' && el.closest('[data-seg]').dataset.seg === 'tmSpeed') {
      TM.speed = +el.dataset.v; el.parentNode.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === el); }); return true;
    }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
})();
