/* ==========================================================================
   ISH JILDI: "Guvoh tavsifi → jonli fotorobot".
   Guvoh aytgan belgilar (yosh, bo'y, soch, soqol, ko'zoynak, maxsus belgi)
   tugmalar bilan tanlanadi: eskiz-portret (js/portrait.js generatori) darhol
   o'zgaradi, bazadagi 13 nafar shaxs belgilar mosligi bo'yicha qayta saralanadi.
   "Guvoh ko'rsatmasini o'qish" — ko'rsatma ibora-ibora o'qilib, belgilar o'zi
   tanlanadi. Belgilar SI yuzlariga qarab qo'lda yozilgan; hammasi to'qima.
   P['case'] ni kengaytiradi (overview/sections/act o'raladi).
   ========================================================================== */
(function () {
  // SI yuzlarining ko'rinadigan belgilari (assets/faces/m01–m13)
  var FT = {
    m01: { hc: 'qora', hl: 'jing', bd: 'full', gl: '1' }, m02: { hc: 'qongir', hl: 'kalta', bd: 'none', gl: '1' },
    m03: { hc: 'qora', hl: 'kalta', bd: 'stub', gl: '0' }, m04: { hc: 'qongir', hl: 'uzun', bd: 'none', gl: '0' },
    m05: { hc: 'qongir', hl: 'orta', bd: 'none', gl: '0' }, m06: { hc: 'qongir', hl: 'kalta', bd: 'none', gl: '0' },
    m07: { hc: 'qora', hl: 'kalta', bd: 'stub', gl: '0' }, m08: { hc: 'qora', hl: 'jing', bd: 'none', gl: '1' },
    m09: { hc: 'oq', hl: 'kalta', bd: 'full', gl: '0' }, m10: { hc: 'qora', hl: 'kalta', bd: 'none', gl: '0' },
    m11: { hc: 'oq', hl: 'kalta', bd: 'stub', gl: '0' }, m12: { hc: 'och', hl: 'kalta', bd: 'stub', gl: '0' },
    m13: { hc: 'oq', hl: 'orta', bd: 'must', gl: '0' }
  };
  // [kalit, nom, og'irlik, [[qiymat, yorliq, guvoh iborasi], ...]]
  var G = [
    ['age', 'Yoshi', 1, [['a1', '18–25', 'Yoshi 18–25 atrofida'], ['a2', '26–35', 'Yoshi 26–35 atrofida'], ['a3', '36–45', 'Yoshi 36–45 atrofida'], ['a4', '46+', 'Yoshi 45 dan katta']]],
    ['ht', "Bo'yi", .7, [['h1', 'Past', "Bo'yi past"], ['h2', "O'rta", "Bo'yi o'rtacha"], ['h3', 'Baland', "Bo'yi baland"]]],
    ['hc', 'Soch rangi', 1, [['qora', 'Qora', 'Sochi qora'], ['qongir', "Qo'ng'ir", "Sochi qo'ng'ir"], ['oq', 'Oqargan', 'Sochi oqargan'], ['och', 'Och', 'Sochi och rangda']]],
    ['hl', 'Soch turi', .8, [['kalta', 'Kalta', 'Kalta sochli'], ['orta', "O'rta", "Sochi o'rtacha uzunlikda"], ['jing', 'Jingalak', 'Sochi jingalak'], ['uzun', 'Uzun', 'Sochi uzun, yelkasigacha']]],
    ['bd', 'Soqol', 1.2, [['none', "Yo'q", "Soqoli yo'q edi"], ['stub', "O'sgan", "Soqoli qirilmagan, o'sgan edi"], ['full', 'Soqol', 'Qalin soqoli bor edi'], ['must', "Mo'ylov", "Mo'ylovi bor edi"]]],
    ['gl', "Ko'zoynak", 1.1, [['1', 'Bor', "Ko'zoynak taqqan"], ['0', "Yo'q", "Ko'zoynak taqmagan"]]],
    ['mk', 'Tashqi belgi', .9, [['tat', 'Tatuirovka', "Qo'lida tatuirovka ko'rdim"], ['scar', 'Chandiq', 'Chandiq bor edi'], ['none', "Yo'q", "Maxsus belgini ko'rmadim"]]]
  ];
  var NEAR = { age: { a1a2: .5, a2a3: .5, a3a4: .5 }, ht: { h1h2: .5, h2h3: .5 }, hc: { qoraqongir: .5, ochoq: .4, ochqongir: .3 }, hl: { kaltaorta: .5, jingorta: .4, ortauzun: .4 }, bd: { fullstub: .5, nonestub: .5, fullmust: .4 } };
  var HAIR = { qora: '#1C1715', qongir: '#5A3B26', oq: '#9C9B97', och: '#B89668' }, STY = { kalta: 'short', orta: 'side', jing: 'curly', uzun: 'long' };
  var AGE = { a1: 22, a2: 30, a3: 40, a4: 52 };
  var FR = { play: null, said: [] };

  function caseOfSus(id) { return D.CASES.filter(function (c) { return c.suspects.some(function (s) { return s.id === id; }); })[0]; }
  function traitsOf(s) {
    if (s._fr) return s._fr;
    var c = caseOfSus(s.id), p = profileOf(s, c), m = (FACE[s.id + s.name] || '').match(/(m\d\d)\.jpg/), f = FT[m ? m[1] : ''] || {};
    var mk = /tatuirovka/i.test(p.id.marks) ? 'tat' : /chandiq/i.test(p.id.marks) ? 'scar' : 'none';
    return s._fr = { age: s.age <= 25 ? 'a1' : s.age <= 35 ? 'a2' : s.age <= 45 ? 'a3' : 'a4', ht: p.id.height < 172 ? 'h1' : p.id.height <= 180 ? 'h2' : 'h3', hc: f.hc, hl: f.hl, bd: f.bd, gl: f.gl, mk: mk, height: p.id.height, marks: p.id.marks, c: c };
  }
  function pool() { var a = []; D.CASES.forEach(function (c) { c.suspects.forEach(function (s) { a.push(s); }); }); return a; }
  function sim(k, a, b) { if (a === b) return 1; var n = NEAR[k]; if (!n) return 0; return n[[a, b].sort().join('')] || 0; }
  function score(s, w) {
    var t = traitsOf(s), num = 0, den = 0, det = [];
    G.forEach(function (g) { var v = w[g[0]]; if (!v) return; var m = sim(g[0], v, t[g[0]]); num += g[2] * m; den += g[2]; det.push([g, m, t[g[0]]]); });
    return { s: s, p: den ? Math.round(num / den * 100) : 0, det: det };
  }
  function st(cid) {
    S.fr = S.fr || {};
    if (!S.fr[cid]) { var sv = null; try { sv = JSON.parse(store('fr.' + cid) || 'null'); } catch (e) { } S.fr[cid] = { w: sv || {}, src: sv ? 'saved' : '' }; }
    return S.fr[cid];
  }
  function lbl(g, v) { var o = g[3].filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : '—'; }

  /* ---------------- Eskiz-portret ---------------- */
  function sketch(w) {
    var f = _faceG('fotorobot-eskiz', { age: AGE[w.age] || 32, hair: HAIR[w.hc] || '#3A3330', style: STY[w.hl] || 'short', beard: w.bd || 'none', glasses: w.gl === '1' });
    var id = f.id, n = Object.keys(w).filter(function (k) { return w[k]; }).length;
    var mk = w.mk === 'scar' ? '<path d="M186,150 l14,22" stroke="#5b2b25" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M187,157 l6,-3 M191,163 l6,-3 M195,169 l6,-3" stroke="#5b2b25" stroke-width="1.6" opacity=".7"/>' : '';
    return '<svg viewBox="0 0 300 380" style="display:block;width:100%;height:100%"><defs>' +
      '<filter id="' + id + 'k"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.35" intercept="-.12"/><feFuncG type="linear" slope="1.35" intercept="-.12"/><feFuncB type="linear" slope="1.35" intercept="-.12"/></feComponentTransfer></filter>' +
      '<filter id="' + id + 'n"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/></filter></defs>' +
      '<rect width="300" height="380" fill="#EEE9DF"/><g filter="url(#' + id + 'k)" opacity="' + (n ? 1 : .35) + '">' + f.g + mk + '</g>' +
      '<rect width="300" height="380" filter="url(#' + id + 'n)" opacity=".12"/>' +
      (n ? '' : '<text x="150" y="200" text-anchor="middle" font-size="64" font-weight="800" fill="#8a8170" opacity=".55" font-family="inherit">?</text>') + '</svg>';
  }

  /* ---------------- Karta ---------------- */
  function cardHTML(c) {
    var o = st(c.id), w = o.w, q = inqState(c.id), wit = (q.people.filter(function (p) { return p[1] === 'Guvoh'; })[0] || ['Guvoh'])[0];
    var n = Object.keys(w).filter(function (k) { return w[k]; }).length;
    var traits = G.map(function (g) {
      return '<div class="fr-g"><span>' + g[1] + '</span><div>' + g[3].map(function (x) { return '<button class="chip' + (w[g[0]] === x[0] ? ' on' : '') + '" data-act="frSet" data-k="' + g[0] + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
    }).join('');
    var said = FR.play && FR.play.c === c.id ? FR.said : o.said || [];
    var quote = '<div class="fr-quote' + (FR.play && FR.play.c === c.id ? ' live' : '') + '" id="frQuote"><div class="fr-qh">' + avatar(wit, 26) + '<b>' + esc(wit) + '</b><span>guvoh ko\'rsatmasi</span></div><p id="frSaid">' +
      (said.length ? said.map(function (t) { return '<span>' + esc(t) + '.</span> '; }).join('') : o.src === 'saved' ? '<i>Fotorobot ishga biriktirilgan</i>' : n ? "<i>Belgilar qo'lda kiritildi</i>" : "<i>Ko'rsatmani o'qing yoki belgilarni o'zingiz tanlang</i>") + '</p></div>';
    var body = '<div class="fr-grid"><div class="fr-left">' + traits + quote + '</div>' +
      '<div class="fr-mid"><div class="fr-photo" id="frPhoto">' + sketch(w) + '<span class="fr-cap">FOTOROBOT · ' + esc(c.id) + '</span><span class="fr-cap b">' + n + ' / ' + G.length + ' belgi</span></div>' +
      '<button class="btn btn-sm btn-pri" data-act="frSave"' + (n < 3 ? ' disabled' : '') + '>' + icon('clip', 14) + ' Ishga biriktirish</button></div>' +
      '<div class="fr-right"><h4>Bazadagi shaxslar bilan moslik</h4><div id="frList">' + listHTML(c, w) + '</div></div></div>';
    return card({ id: 'cfr', ic: 'face', title: 'Guvoh tavsifi → fotorobot', sub: "belgilarni tanlang — portret va moslik reytingi darhol yangilanadi", right: '<button class="btn btn-sm" data-act="frPlay">' + icon(FR.play ? 'pause' : 'play', 14) + (FR.play ? " To'xtatish" : " Guvoh ko'rsatmasini o'qish") + '</button>' + (n ? '<button class="btn btn-sm btn-soft" data-act="frClear">' + icon('refresh', 13) + ' Tozalash</button>' : ''), body: body });
  }
  function listHTML(c, w) {
    var n = Object.keys(w).filter(function (k) { return w[k]; }).length;
    if (!n) return '<div class="fr-empty">' + icon('users', 22) + '<span>Belgi tanlanganda 13 nafar shaxs moslik bo\'yicha saralanadi</span></div>';
    var R = pool().map(function (s) { return score(s, w); }).sort(function (a, b) { return b.p - a.p || b.s.conf - a.s.conf; }).slice(0, 6);
    return R.map(function (r, i) {
      var s = r.s, t = traitsOf(s), own = t.c.id === c.id, col = r.p >= 80 ? 'var(--green)' : r.p >= 55 ? 'var(--amber)' : 'var(--muted-2)';
      return '<div class="fr-row' + (i === 0 && r.p >= 80 ? ' top' : '') + '" data-fr="' + s.id + '"' + (own ? ' data-sus="' + s.id + '"' : '') + '><b class="fr-n">' + (i + 1) + '</b>' + faceThumb(s, 38) +
        '<div class="fr-who"><div class="fr-nm"><span>' + esc(s.name) + '</span>' + (own ? pill('Shu ish', 'p-blue') : '<em>' + esc(t.c.id) + '</em>') + '</div>' +
        '<div class="fr-bar"><u style="width:' + r.p + '%;background:' + col + '"></u></div>' +
        '<div class="fr-det">' + r.det.map(function (d) { var m = d[1]; return '<i class="' + (m === 1 ? 'y' : m > 0 ? 'm' : 'n') + '" data-tip="' + esc(d[0][1] + ': ' + lbl(d[0], d[2]) + (d[0][0] === 'ht' ? ' (' + t.height + ' sm)' : d[0][0] === 'mk' ? ' (' + t.marks + ')' : '')) + '">' + (m === 1 ? '✓' : m > 0 ? '~' : '✗') + ' ' + d[0][1] + '</i>'; }).join('') + '</div></div>' +
        '<b class="fr-p" style="color:' + col + '">' + r.p + '%</b></div>';
    }).join('');
  }

  /* ---------------- Yangilash (FLIP animatsiya bilan) ---------------- */
  function refresh(c) {
    var o = st(c.id), list = document.getElementById('frList'); if (!list) return;
    var old = {}; list.querySelectorAll('[data-fr]').forEach(function (r) { old[r.dataset.fr] = r.getBoundingClientRect().top; });
    var ph = document.getElementById('frPhoto');
    var box = document.getElementById('sec-cfr'), y = window.scrollY; box.outerHTML = cardHTML(c); window.scrollTo(0, y);
    var ph2 = document.getElementById('frPhoto'); if (ph2 && ph) { ph2.classList.remove('morph'); void ph2.offsetWidth; ph2.classList.add('morph'); }
    document.querySelectorAll('#frList [data-fr]').forEach(function (r) {
      var t0 = old[r.dataset.fr], t1 = r.getBoundingClientRect().top;
      if (t0 == null) { r.classList.add('in'); return; }
      if (Math.abs(t0 - t1) < 1) return;
      r.style.transform = 'translateY(' + (t0 - t1) + 'px)'; r.style.transition = 'none';
      requestAnimationFrame(function () { r.style.transition = 'transform .45s cubic-bezier(.2,.8,.2,1)'; r.style.transform = ''; });
    });
  }
  function stopPlay() { if (FR.play) { clearTimeout(FR.play.t); FR.play = null; } }
  function play(c) {
    var o = st(c.id), sus = c.suspects.slice().sort(function (a, b) { return b.conf - a.conf; })[0]; if (!sus) return;
    var t = traitsOf(sus), steps = [];
    G.forEach(function (g) {
      var v = t[g[0]]; if (!v) return;
      if (g[0] === 'ht') { var i = g[3].map(function (x) { return x[0]; }).indexOf(v); v = g[3][i === 2 ? 1 : i + 1][0]; } // guvoh bo'yni biroz adashtiradi
      if (g[0] === 'mk' && v === 'none') return; // ko'rmagan narsasini aytmaydi
      steps.push([g[0], v, g[3].filter(function (x) { return x[0] === v; })[0][2]]);
    });
    o.w = {}; o.src = ''; o.said = null; FR.said = []; FR.play = { c: c.id, i: 0, t: null };
    var next = function () {
      if (!FR.play || S.page !== 'case' || S.selCase !== c.id) { stopPlay(); return; }
      var s0 = steps[FR.play.i++];
      if (!s0) { o.said = FR.said.slice(); stopPlay(); refresh(c); addAudit("Fotorobot: guvoh ko'rsatmasi asosida tuzildi", c.id); return; }
      o.w[s0[0]] = s0[1]; FR.said.push(s0[2]); refresh(c);
      FR.play.t = setTimeout(next, 1300);
    };
    refresh(c); FR.play.t = setTimeout(next, 500);
  }

  /* ---------------- P['case'] ni kengaytirish ---------------- */
  var PC = P['case'], _ov = PC.overview, _act = PC.act;
  PC.overview = function (c) {
    var h = _ov.call(this, c), k = h.indexOf('<div class="g g-11" id="sec-cev">');
    return k < 0 ? h + cardHTML(c) : h.slice(0, k) + cardHTML(c) + h.slice(k);
  };
  var d0 = Object.getOwnPropertyDescriptor(PC, 'sections');
  Object.defineProperty(PC, 'sections', {
    configurable: true, get: function () {
      var a = d0.get ? d0.get.call(this) : d0.value, i = a.map(function (x) { return x[0]; }).indexOf('cvic');
      return i < 0 ? a : a.slice(0, i + 1).concat([['cfr', 'Fotorobot']], a.slice(i + 1));
    }
  });
  PC.act = function (a, el, e) {
    var c = caseOf(S.selCase);
    if (a === 'frSet') { stopPlay(); var o = st(c.id), k = el.dataset.k; o.w[k] = o.w[k] === el.dataset.v ? '' : el.dataset.v; o.src = ''; o.said = null; FR.said = []; refresh(c); return true; }
    if (a === 'frClear') { stopPlay(); var o2 = st(c.id); o2.w = {}; o2.src = ''; o2.said = null; FR.said = []; store('fr.' + c.id, ''); refresh(c); return true; }
    if (a === 'frPlay') { if (FR.play) { stopPlay(); refresh(c); } else play(c); return true; }
    if (a === 'frSave') {
      var o3 = st(c.id), best = pool().map(function (s) { return score(s, o3.w); }).sort(function (x, y) { return y.p - x.p; })[0];
      store('fr.' + c.id, JSON.stringify(o3.w)); o3.src = 'saved';
      addAudit('Fotorobot ishga biriktirildi', c.id + ' · eng yuqori moslik: ' + best.s.name + ' (' + best.p + '%)');
      toast("Fotorobot ish jildiga biriktirildi"); refresh(c); return true;
    }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
})();
