/* ==========================================================================
   ISH JILDI → Alibi tekshiruvi: so'roq yordamchisi, guvoh ko'rsatmasi va
   ko'rsatmalarni solishtirish.
   - So'roq yordamchisi: tergovchi savollar bo'yicha javoblarni yozadi; har javob
     darhol manbalar (js/alibi.js: 5 manba + guvohlik tafsilotlari) bilan
     tekshiriladi, nazorat savollari taklif qilinadi; yakunda yangi ko'rsatma
     (N-so'roq) yoki guvoh ko'rsatmasi va bayonnoma hosil bo'ladi.
   - Solishtirish: ixtiyoriy ikki ko'rsatma (gumonlanuvchining turli so'roqlari yoki
     gumonlanuvchi ↔ guvoh) jihatma-jihat taqqoslanadi.
   Yozilgan ko'rsatmalar localStorage'da (vulqon.alibi.stm.<id>, vulqon.alibi.wit.<id>).
   ========================================================================== */
(function () {
  var A = window.ALB; if (!A || !A.model) return;
  var KV = 'alibi.stm.', KW = 'alibi.wit.';
  function load(k) { try { return JSON.parse(store(k) || '[]') || []; } catch (e) { return []; } }
  function save(k, v) { store(k, JSON.stringify(v)); }
  var Tt = function (x) { return '<span>' + esc(x) + '</span>'; }, Nn = function (x) { return '<span data-notr>' + esc(x) + '</span>'; };
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent; }
  function nowStr() { var d = new Date(); return '01.12.2026 · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function sus(c, sid) { return c.suspects.filter(function (x) { return x.id === sid; })[0]; }

  /* ---------------- Ko'rsatma modeli ----------------
     { who: 's'|'w', name, rel, n, when, loc, a, b, comp, acts: { k: q | false }, say, qa: [{k, t}] }
     acts[k]: obyekt — aytilgan tafsilot, false — rad etgan ("ko'rmadim"), yo'q — aytilmagan. */
  A.loadV = function (s, c, M) { load(KV + s.id).forEach(function (v) { M.V.push(v); }); };
  function wits(s) { return load(KW + s.id); }
  function stmV(s, c, i) {
    var M = A.model(s, c), v = M.V[i], acts = {};
    if (v.acts) acts = v.acts;
    else A.DT.forEach(function (d) { var cl = d[5].claim(s, c, { v: i }); if (cl) acts[d[0]] = Object.assign({}, cl.q, { say: cl.say }); });
    return { id: 'v' + i, who: 's', name: s.name, n: v.n, when: v.when, loc: v.loc, a: v.a, b: v.b, comp: v.comp != null ? v.comp : v.loc === 'friend' ? 'dost' : '', acts: acts, say: v.say, qa: v.qa };
  }
  function allStm(s, c) {
    var M = A.model(s, c), L = M.V.map(function (v, i) { return stmV(s, c, i); });
    wits(s).forEach(function (w, i) { L.push(Object.assign({ id: 'w' + i }, w)); });
    return L;
  }
  function tr(x) { return window.I18N && I18N.t ? I18N.t(x) : x; } // data-notr ichidagi matn uchun
  function stmLbl(x) { return x.who === 's' ? tr(x.n + "-so'roq") + ' · ' + tr('gumonlanuvchi') + ' · ' + x.when.split(' · ')[1] : tr('Guvoh:') + ' ' + x.name + ' · ' + x.when.split(' · ')[1]; }
  function stmLblH(x) { return x.who === 's' ? Tt(x.n + "-so'roq") + ' · ' + Tt('gumonlanuvchi') : Tt('Guvoh:') + ' ' + Nn(x.name); }

  // guvoh ssenariysi (namunaviy javoblar — demo tez o'tishi uchun formaga oldindan qo'yiladi)
  function witScenario(s, c) {
    var M = A.model(s, c), p = profileOf(s, c);
    if (M.kind === 'G') return { name: M.friendN, rel: "Do'sti", loc: 'friend', a: 15, b: 33, acts: { sport: { m: 'sl', rel: 15, score: '', mo: "Stadion projektorlari o'chdi — o'yin 18 daqiqa to'xtatildi" }, food: false } };
    var w = p.contacts.filter(function (x) { return /Turmush|Qarindosh/.test(x[1]); })[0] || p.contacts.filter(function (x) { return !/gumonlanuvchi/.test(x[1]); })[0] || [M.friendN, 'Tanishi'];
    if (M.kind === 'I') return { name: w[0], rel: w[1], loc: 'home', a: -110, b: 115, acts: { game: { g: 'Shaxmat Online', a: -90, b: 60 }, food: { sv: 'Yetkaz24', rel: -75, to: 'home', dish: 'Pitsa', hand: 'qol' } } };
    return { name: w[0], rel: w[1], loc: 'home', a: -110, b: -40, acts: { tv: { ch: 'Sahro 24', rel: -60, title: 'Kechki suhbat' } } };
  }
  function witCands(s, c) {
    var M = A.model(s, c), p = profileOf(s, c), L = [[M.friendN, "Do'sti"]];
    p.contacts.forEach(function (x) { if (!/gumonlanuvchi/.test(x[1]) && !L.some(function (y) { return y[0] === x[0]; })) L.push([x[0], x[1]]); });
    var sc = witScenario(s, c); if (!L.some(function (y) { return y[0] === sc.name; })) L.unshift([sc.name, sc.rel]);
    return L;
  }

  /* ---------------- Javob matnlari (bayonnomaga so'zma-so'z) ---------------- */
  var COMP = [['', '— javob bermadi —'], ['yolgiz', "Yolg'iz edim"], ['oila', "Oila a'zolari bilan"], ['dost', "Do'sti bilan"]];
  var HANDT = { qol: "kuryerdan o'zim oldim", eshik: 'eshik oldida qoldirishdi', boshqa: 'uydagilar qabul qildi' };
  function sayPlace(w, x, hm) {
    if (w) return x.loc === 'home' ? 'U soat ' + hm(x.a) + ' dan ' + hm(x.b) + ' gacha uyda edi, men ham shu yerda edim.' : 'U soat ' + hm(x.a) + ' da bizning uyga keldi va ' + hm(x.b) + ' da ketdi.';
    return 'Soat ' + hm(x.a) + ' dan ' + hm(x.b) + ' gacha ' + (x.loc === 'home' ? 'uyda' : "do'stimning uyida") + ' edim.';
  }
  function sayComp(k, M) { return k === 'yolgiz' ? "Yolg'iz edim." : k === 'oila' ? 'Oilam bilan edim.' : k === 'dost' ? M.friendN + ' bilan edim.' : ''; }
  function sayAct(k, q, w, hm) {
    if (q === false) return { tv: w ? "Televizor ko'rmadik." : "Televizor ko'rmadim.", food: w ? 'Ovqat buyurtma qilmadik.' : 'Ovqat buyurtma qilmadim.', game: w ? "U o'yin o'ynamadi." : "Kompyuterda o'ynamadim.", wx: 'Ob-havoni eslay olmayman.', sport: w ? "Futbol ko'rmadik." : "Futbol ko'rmadim." }[k];
    if (k === 'tv') return 'Soat ' + hm(q.rel) + ' da «' + q.ch + '»da «' + q.title + '»ni ' + (w ? "ko'rdik." : "ko'rdim.");
    if (k === 'food') return 'Soat ' + hm(q.rel) + ' da «' + q.sv + '»dan ' + (q.dish || 'ovqat') + ' buyurtma ' + (w ? 'qildik.' : 'qildim, ' + (HANDT[q.hand] || '') + '.');
    if (k === 'game') return (w ? 'U soat ' : 'Soat ') + hm(q.a) + ' dan ' + hm(q.b) + ' gacha «' + q.g + '» ' + (w ? "o'ynab o'tirdi." : "o'ynadim.");
    if (k === 'wx') return 'Soat ' + hm(q.rel) + ' larda tashqarida ' + String(q.w).toLowerCase() + ' edi.';
    var m = A.matchOf(q.m); return '«' + m.t + '»ni ' + (w ? "ko'rdik" : "ko'rdim") + (q.score ? ', hisob ' + q.score : '') + (q.mo ? '; esimda: ' + q.mo.charAt(0).toLowerCase() + q.mo.slice(1) : '') + '.';
  }
  var ASKS = {
    tv: ['Qaysi kanalda, soat nechada, qaysi ko\'rsatuvni ko\'rdingiz?', 'Qaysi kanalda, soat nechada, nimani ko\'rdingiz?'],
    food: ['Qaysi xizmatdan, soat nechada, nima buyurtma qildingiz va qanday oldingiz?', 'Qaysi xizmatdan, soat nechada, nima buyurtma qildingiz?'],
    game: ["Qaysi o'yin, qaysi akkaunt, soat nechadan nechagacha o'ynadingiz?", "U qaysi o'yinni, soat nechadan nechagacha o'ynadi?"],
    wx: ['Tashqarida ob-havo qanday edi, soat nechada?', 'Tashqarida ob-havo qanday edi, soat nechada?'],
    sport: ['Qaysi uchrashuvni ko\'rdingiz, hisob nechchi bo\'ldi, nimasi esingizda qoldi?', 'Qaysi uchrashuvni ko\'rdingiz, nimasi esingizda qoldi?']
  };
  var ACT_SAY = [{ tv: "Televizor ko'rdim", food: 'Ovqat buyurtma qildim', game: "Kompyuterda o'ynadim", wx: 'Ob-havoni eslayman', sport: "Futbol ko'rdim" },
    { tv: "Televizor ko'rdik", food: 'Ovqat buyurtma qildik', game: "U kompyuterda o'ynadi", wx: 'Ob-havoni eslayman', sport: "Futbol ko'rdik" }];
  var ACT_LBL = { tv: "Televizor ko'rdi", food: 'Ovqat buyurtma qildi', game: "Kompyuterda o'yin o'ynadi", wx: 'Ob-havo haqida gapirdi', sport: "Sport uchrashuvini ko'rdi" };

  /* ---------------- Solishtirish ---------------- */
  function same(k, a, b) { // sport: hisob ikkalasida aytilgan bo'lsagina solishtiriladi
    if (k === 'sport') return a.m === b.m && (!a.score || !b.score || String(a.score).replace(/\s/g, '') === String(b.score).replace(/\s/g, ''));
    return keyOf(k, a) === keyOf(k, b);
  }
  function keyOf(k, q) {
    if (k === 'tv') return A.norm(q.ch + '|' + q.title); if (k === 'food') return A.norm(q.sv + '|' + q.dish);
    if (k === 'game') return A.norm(q.g); if (k === 'wx') return A.norm(q.w); return q.m + '|' + String(q.score || '').replace(/\s/g, '');
  }
  function valH(k, q, hm) {
    if (q === false) return Tt("Yo'q (rad etdi)"); if (!q) return '<span class="muted">' + Tt('aytilmagan') + '</span>';
    if (k === 'tv') return Nn('«' + q.title + '»') + ' · ' + Nn(q.ch) + ' · ' + hm(q.rel);
    if (k === 'food') return Nn(q.sv) + ' · ' + Nn(q.dish || '—') + ' · ' + hm(q.rel);
    if (k === 'game') return Nn(q.g) + ' · ' + hm(q.a) + '–' + hm(q.b);
    if (k === 'wx') return Tt(q.w) + ' · ' + hm(q.rel);
    return Nn(A.matchOf(q.m).t) + (q.score ? ' · ' + q.score : '') + (q.mo ? '<br>' + Tt(q.mo) : '');
  }
  function placeH(M, loc) { return Nn(A.placeOf(M, loc).n); }
  // X, Y ko'rsatmalar → qatorlar { k, lbl, a, b, st: eq|ne|part|newb|lost|miss, note }
  function compare(c, s, X, Y) {
    var M = A.model(s, c), t0 = A.t0Of(c), hm = function (r) { return A.hmR(t0, r); }, vv = X.who === 's' && Y.who === 's', R = [];
    if (X.loc && Y.loc) R.push({ k: 'loc', lbl: 'Joy', a: placeH(M, X.loc), b: placeH(M, Y.loc), st: X.loc === Y.loc ? 'eq' : 'ne' });
    if (X.a != null && Y.a != null) {
      var r = { k: 'time', lbl: vv ? 'Vaqt oralig\'i' : 'Birga bo\'lgan vaqt', a: hm(X.a) + '–' + hm(X.b), b: hm(Y.a) + '–' + hm(Y.b) };
      if (vv) r.st = Math.abs(X.a - Y.a) <= 15 && Math.abs(X.b - Y.b) <= 15 ? 'eq' : 'ne';
      else if (Y.a > X.a + 15) { r.st = 'ne'; r.note = Tt('Guvoh: u faqat shu vaqtda kelgan') + ' — ' + hm(Y.a); }
      else if (Y.b < X.b - 15) { r.st = 'part'; r.note = Tt('Guvoh faqat shu vaqtgacha tasdiqlaydi:') + ' ' + hm(Y.b); }
      else r.st = 'eq';
      R.push(r);
    }
    if (vv && (X.comp || Y.comp)) R.push({ k: 'comp', lbl: 'Kim bilan', a: X.comp ? compH(X.comp, M) : Tt('aytilmagan'), b: Y.comp ? compH(Y.comp, M) : Tt('aytilmagan'), st: !X.comp ? 'newb' : !Y.comp ? 'lost' : X.comp === Y.comp ? 'eq' : 'ne' });
    A.DT.forEach(function (d) {
      var k = d[0], qa = X.acts && X.acts[k], qb = Y.acts && Y.acts[k]; if (qa == null && qb == null) return;
      var st = qa == null ? (vv ? 'newb' : 'miss') : qb == null ? (vv ? 'lost' : 'miss') : qa === false && qb === false ? 'eq' : qa === false || qb === false ? 'ne' : same(k, qa, qb) ? 'eq' : 'ne';
      var note = '';
      if (k === 'sport' && qa && qb && qa.mo && qb.mo && qa.mo !== qb.mo && !vv) note = Tt('Turli lahzalarni eslaydi — kim qachon kelganini aniqlang');
      R.push({ k: k, lbl: d[1], a: valH(k, qa, hm), b: valH(k, qb, hm), st: st, note: note });
    });
    // manbalar xulosasi: har ko'rsatma 5 manba bilan
    var ev = function (x) { var e = A.evaluate(M, { loc: x.loc, a: x.a, b: x.b }); return { h: A.pillOf(e.verdict) + ' <small class="muted">' + e.pct + '%</small>', c: e.verdict[1] }; };
    if (X.loc && Y.loc) { var ex = ev(X), ey = ev(Y); R.push({ k: 'src', lbl: '5 manba xulosasi', a: ex.h, b: ey.h, st: 'info' }); }
    return { rows: R, vv: vv };
  }
  function compH(k, M) { return k === 'dost' ? Tt("Do'sti bilan") + ' (' + Nn(M.friendN) + ')' : Tt((COMP.filter(function (x) { return x[0] === k; })[0] || ['', ''])[1]); }
  var STL = { vv: { eq: ['Bir xil', 'g'], ne: ["O'zgargan", 'm'], newb: ['Yangi tafsilot', 'q'], lost: ['Tushib qolgan', 'g'] }, sw: { eq: ['Mos', 'y'], ne: ['Ziddiyat', 'n'], part: ['Qisman', 'm'], miss: ['Faqat bittasida', 'g'] } };
  function stOf(r, vv) { return r.st === 'info' ? ['', ''] : (vv ? STL.vv : STL.sw)[r.st] || ['', '']; }

  /* ---------------- Kartadagi bo'lim: ko'rsatmalar solishtirmasi ---------------- */
  A.claimBtn = function (c, s) { return '<button class="btn btn-sm btn-soft al-iqb" data-act="alIq" data-sid="' + s.id + '">' + icon('msg', 13) + " So'roq yordamchisi</button>"; };
  A.cmpHTML = function (c, s, o) {
    var L = allStm(s, c), M = A.model(s, c), added = M.V.length > M.base || wits(s).length;
    var head = '<div class="al-tvh">' + icon('layers', 15) + '<b>Ko\'rsatmalar solishtirmasi</b><span class="muted small">gumonlanuvchining turli so\'roqlari yoki gumonlanuvchi ↔ guvoh</span>' +
      '<span class="al-cmpb"><button class="btn btn-sm" data-act="alIq" data-who="w" data-sid="' + s.id + '">' + icon('users', 13) + " Guvohni so'roq qilish</button>" +
      (added ? '<button class="btn btn-sm btn-ghost" data-act="alIqClear" data-sid="' + s.id + '" data-tip="Yordamchi yozgan ko\'rsatmalarni o\'chirish">' + icon('x', 13) + '</button>' : '') + '</span></div>';
    if (L.length < 2) return '<div class="al-tv al-cmp" id="alCmp">' + head + '<div class="al-dtno">' + icon('info', 14) + "<span>Solishtirish uchun kamida 2 ta ko'rsatma kerak — so'roq yordamchisi bilan yangi ko'rsatma yozing yoki guvohni so'roq qiling.</span></div></div>";
    var ids = L.map(function (x) { return x.id; }), lastV = 'v' + (M.V.length - 1), lastW = wits(s).length ? 'w' + (wits(s).length - 1) : null;
    var ia = ids.indexOf(o.cmpA) >= 0 ? o.cmpA : lastW ? lastV : 'v0', ib = ids.indexOf(o.cmpB) >= 0 ? o.cmpB : lastW || lastV;
    if (ia === ib) ib = ids.filter(function (x) { return x !== ia; })[0];
    var X = L[ids.indexOf(ia)], Y = L[ids.indexOf(ib)], C = compare(c, s, X, Y);
    var sel = function (id, cur) { return '<select class="inp" id="' + id + '" data-notr>' + L.map(function (x) { return '<option value="' + x.id + '"' + (x.id === cur ? ' selected' : '') + '>' + esc(stmLbl(x)) + '</option>'; }).join('') + '</select>'; };
    var bay = function (x) { return x.qa ? '<button class="btn btn-sm btn-ghost" data-act="alBay" data-id="' + x.id + '" data-sid="' + s.id + '" data-tip="Bayonnoma">' + icon('file', 13) + '</button>' : ''; };
    var cnt = {}; C.rows.forEach(function (r) { var l = stOf(r, C.vv)[0]; if (l) cnt[l] = (cnt[l] || 0) + 1; });
    var bad = C.vv ? (cnt["O'zgargan"] || 0) : (cnt.Ziddiyat || 0);
    var sum = '<div class="al-cmps">' + Object.keys(cnt).map(function (k) { return '<span class="al-st ' + (C.vv ? STL.vv : STL.sw)[Object.keys(C.vv ? STL.vv : STL.sw).filter(function (z) { return (C.vv ? STL.vv : STL.sw)[z][0] === k; })[0]][1] + '">' + k + ': ' + cnt[k] + '</span>'; }).join('') +
      '<b class="al-cmpv">' + (C.vv ? (bad ? Tt("Ko'rsatma o'zgargan jihatlar:") + ' ' + bad : Tt("Ko'rsatma barqaror")) : (bad ? Tt('Guvoh gumonlanuvchiga zid jihatlar:') + ' ' + bad : Tt("Guvoh gumonlanuvchini tasdiqlaydi"))) + '</b></div>';
    var tbl = '<div class="al-cmpt"><div class="h"><span>Jihat</span><span>' + stmLblH(X) + '</span><span>' + stmLblH(Y) + '</span><span>Holat</span></div>' + C.rows.map(function (r) {
      var l = stOf(r, C.vv);
      return '<div class="r ' + l[1] + '"><span class="b">' + r.lbl + '</span><span>' + r.a + '</span><span>' + r.b + '</span><span>' + (l[0] ? '<i class="al-st ' + l[1] + '">' + l[0] + '</i>' : '') + (r.note ? '<small>' + r.note + '</small>' : '') + '</span></div>';
    }).join('') + '</div>';
    return '<div class="al-tv al-cmp" id="alCmp">' + head + '<div class="al-tvf al-cmpsel"><label class="w"><span>A</span><div class="al-cmpi">' + sel('alCmpA', ia) + bay(X) + '</div></label><label class="w"><span>B</span><div class="al-cmpi">' + sel('alCmpB', ib) + bay(Y) + '</div></label></div>' + sum + tbl + '</div>';
  };

  /* ---------------- So'roq yordamchisi ---------------- */
  var IQ = null;
  function ctx() { var c = caseOf(S.selCase), s = c && sus(c, IQ ? IQ.sid : S.caseTab); return { c: c, s: s }; }
  function start(c, s, who, wname) {
    var M = A.model(s, c), last = stmV(s, c, M.V.length - 1), w = who === 'w', sc = witScenario(s, c);
    var pre = w ? (wname && wname !== sc.name ? { loc: 'friend', a: -60, b: 30, acts: {} } : sc) : last;
    IQ = { cid: c.id, sid: s.id, who: who, name: w ? (wname || sc.name) : s.name, rel: w ? ((witCands(s, c).filter(function (x) { return x[0] === (wname || sc.name); })[0] || ['', ''])[1]) : '', pre: pre, prev: last,
      step: 'place', ans: { acts: {} }, seg: {}, queue: [], log: [], cq: [], found: [], when: nowStr() };
    A.DT.forEach(function (d) { var q = pre.acts && pre.acts[d[0]]; IQ.seg[d[0]] = q === false ? 'n' : q ? 'y' : '-'; });
    addAudit("So'roq yordamchisi: so'roq boshlandi", s.id + ' · ' + (w ? 'Guvoh: ' + IQ.name : s.name));
  }
  function logQ(t) { IQ.log.push({ k: 'q', h: '<div class="iq-b q"><span>Tergovchi</span><p>' + esc(t) + '</p></div>', t: 'Savol: ' + t }); }
  function logA(t) { IQ.log.push({ k: 'a', h: '<div class="iq-b a"><span data-notr>' + esc(IQ.name) + '</span><p data-notr>' + esc(t) + '</p></div>', t: 'Javob: ' + t }); }
  function logSys(title, pill, rows) {
    rows.forEach(function (x) { if ('ynm'.indexOf(x.r) >= 0) IQ.found.push({ r: x.r, t: plain(x.t), src: plain(x.src) }); });
    IQ.log.push({ k: 's', h: '<div class="iq-sys"><div class="iq-sh">' + icon('cpu', 14) + '<b>' + title + '</b>' + (pill || '') + '</div>' + A.rowsHTML(rows) + '</div>', t: 'Tizim: ' + plain(title) + (pill ? ' — ' + plain(pill) : '') + rows.map(function (x) { return '\n   ' + ({ y: '✓', n: '✗', m: '~' }[x.r] || '–') + ' ' + plain(x.t) + (x.d ? ' (' + plain(x.d) + ')' : ''); }).join('') });
  }
  function evRows(M, t0, R) {
    var L = A.LANES, n = R.items.filter(function (e) { return e.r === 'n'; }).sort(function (a, b) { return b.w - a.w; }).slice(0, 3);
    var rows = n.map(function (e) { return { r: 'n', src: L[A.LN[e.lane]][1], t: Tt(A.hmR(t0, e.a) + (e.b !== e.a ? '–' + A.hmR(t0, e.b) : '')) + ' · ' + Nn(e.lbl) + (e.sub && e.lane !== 'bs' ? ' · ' + Tt(e.sub) : ''), d: Nn(M.L[e.loc].n) + ' · ' + Tt(A.km(e.d) + ' km') }; });
    if (!n.length) rows.push({ r: R.verdict[1] === 'green' ? 'y' : 'm', src: '5 manba', t: Tt(R.y + ' ta qayd mos') + ' · ' + Tt('qamrov') + ' ' + R.cov + '%', d: '' });
    return rows;
  }
  function answer() {
    var x = ctx(), c = x.c, s = x.s, M = A.model(s, c), t0 = A.t0Of(c), hm = function (r) { return A.hmR(t0, r); }, box = document.getElementById('iqAsk'), w = IQ.who === 'w', st = IQ.step;
    if (st === 'place') {
      var loc = box.querySelector('#iqLoc').value, a = A.relOf(t0, box.querySelector('#iqA').value), b = A.relOf(t0, box.querySelector('#iqB').value);
      if (a == null || b == null) { toast("Vaqtni kiriting", 'err'); return; } if (b <= a) b += 1440;
      Object.assign(IQ.ans, { loc: loc, a: a, b: b }); logQ(qText('place', t0)); logA(sayPlace(w, IQ.ans, hm));
      var R = A.evaluate(M, IQ.ans), rows = evRows(M, t0, R);
      if (w && IQ.prev) { var C = compare(c, s, IQ.prev, IQ.ans).rows.filter(function (r) { return r.k === 'time' || r.k === 'loc'; }); C.forEach(function (r) { if (r.st !== 'eq') rows.unshift({ r: r.st === 'ne' ? 'n' : 'm', src: 'Gumonlanuvchi ko\'rsatmasi', t: Tt(r.lbl) + ': ' + r.a, d: r.note || Tt('Guvoh:') + ' ' + r.b }); }); }
      else if (!w && IQ.prev && (IQ.prev.loc !== loc || Math.abs(IQ.prev.a - a) > 15 || Math.abs(IQ.prev.b - b) > 15)) rows.unshift({ r: 'm', src: 'Oldingi ko\'rsatma', t: Tt("Ko'rsatma o'zgardi — oldin:") + ' ' + placeH(M, IQ.prev.loc) + ' · ' + hm(IQ.prev.a) + '–' + hm(IQ.prev.b), d: '' });
      logSys(w ? "Guvoh aytgan oraliqda gumonlanuvchi manbalarda" : "Da'vo 5 manba bilan", A.pillOf(R.verdict), rows);
      IQ.step = w ? 'acts' : 'comp';
    } else if (st === 'comp') {
      var cp = box.querySelector('#iqComp').value; IQ.ans.comp = cp; logQ(qText('comp', t0)); logA(sayComp(cp, M) || '(javob bermadi)');
      var r2 = [];
      if (cp === 'dost') r2.push({ r: 'q', src: 'Tavsiya', t: Tt("Guvohni so'roq qiling:") + ' ' + Nn(M.friendN), d: Tt("Uning ko'rsatmasi solishtirmada gumonlanuvchinikiga qarshi qo'yiladi") });
      if (IQ.prev && IQ.prev.comp && cp && IQ.prev.comp !== cp) r2.push({ r: 'm', src: 'Oldingi ko\'rsatma', t: Tt('Oldin:') + ' ' + compH(IQ.prev.comp, M), d: Tt('Hozir:') + ' ' + compH(cp, M) });
      if (r2.length) logSys('Tahlil', '', r2);
      IQ.step = 'acts';
    } else if (st === 'acts') {
      logQ(qText('acts', t0)); var said = [];
      A.DT.forEach(function (d) { var v = IQ.seg[d[0]]; if (v === 'n') { IQ.ans.acts[d[0]] = false; said.push(sayAct(d[0], false, w, hm)); } else if (v === 'y') IQ.queue.push(d[0]); });
      logA(IQ.queue.length ? IQ.queue.map(function (k, i) { var t = ACT_SAY[w ? 1 : 0][k]; return i ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).join(', ') + '. ' + said.join(' ') : (said.join(' ') || '(javob bermadi)'));
      IQ.step = IQ.queue.length ? 'det:' + IQ.queue.shift() : 'free';
    } else if (st.indexOf('det:') === 0) {
      var k = st.slice(4), D = A.dtOf(k)[5], q = A.readIn(k, box, t0); if (!q) { toast("Barcha maydonlarni to'ldiring", 'err'); return; }
      q.loc = IQ.ans.loc; q.v = A.st(s.id).v; q.say = sayAct(k, q, w, hm); IQ.ans.acts[k] = q;
      logQ(ASKS[k][w ? 1 : 0]); logA(q.say);
      if (!w) {
        var R3 = D.check(s, c, q), rows3 = R3.out.filter(function (r) { return r.r !== 'q'; });
        R3.out.filter(function (r) { return r.r === 'q'; }).forEach(function (r) { IQ.cq.push({ k: k, q: r.ask || plain(r.t), d: plain(r.d), ans: r.ans || '', res: null }); });
        if (IQ.prev && IQ.prev.acts) { var pa = IQ.prev.acts[k]; if (pa && !same(k, pa, q)) rows3.unshift({ r: 'm', src: 'Oldingi ko\'rsatma', t: Tt("Tafsilot o'zgardi — oldin:") + ' ' + valH(k, pa, hm), d: '' }); }
        logSys(Tt(A.dtOf(k)[1]) + ': ' + Tt('tekshiruv'), A.pillOf(R3.verdict), rows3);
      } else {
        var pq = IQ.prev && IQ.prev.acts ? IQ.prev.acts[k] : null, rw = [];
        if (pq == null) rw.push({ r: '-', src: 'Gumonlanuvchi ko\'rsatmasi', t: Tt('Gumonlanuvchi bu haqida gapirmagan'), d: '' });
        else if (pq === false) rw.push({ r: 'n', src: 'Gumonlanuvchi ko\'rsatmasi', t: Tt('Gumonlanuvchi buni rad etgan'), d: '' });
        else rw.push(same(k, pq, q) ? { r: 'y', src: 'Gumonlanuvchi ko\'rsatmasi', t: Tt('Mos:') + ' ' + valH(k, pq, hm), d: '' } : { r: 'n', src: 'Gumonlanuvchi ko\'rsatmasi', t: Tt('Zid — gumonlanuvchi:') + ' ' + valH(k, pq, hm), d: Tt('Guvoh:') + ' ' + valH(k, q, hm) });
        if (k === 'sport' && q.mo) { var m = A.matchOf(q.m), e = m.ev.filter(function (z) { return z.t === q.mo; })[0]; if (e) rw.push({ r: e.rel < IQ.ans.a ? 'm' : 'y', src: 'Liga protokoli', t: Tt('Lahza vaqti:') + ' ' + hm(e.rel), d: e.rel < IQ.ans.a ? Tt("Guvoh aytgan kelish vaqtidan oldin — vaqtni aniqlashtiring") : Tt('Guvoh aytgan vaqtga mos') }); }
        logSys('Gumonlanuvchi bilan solishtirish', '', rw);
      }
      // gumonlanuvchi aytgan, guvoh rad etgan faoliyat
      IQ.step = IQ.queue.length ? 'det:' + IQ.queue.shift() : 'free';
    }
    if (IQ.step === 'free' && w && IQ.prev && IQ.prev.acts) {
      var rr = []; A.DT.forEach(function (d) { var pq = IQ.prev.acts[d[0]], wq = IQ.ans.acts[d[0]]; if (pq && wq === false) rr.push({ r: 'n', src: d[1], t: Tt('Gumonlanuvchi aytgan, guvoh rad etdi:') + ' ' + valH(d[0], pq, hm), d: '' }); });
      if (rr.length) logSys('Faoliyatlar bo\'yicha ziddiyat', '', rr);
    }
    draw();
  }
  function qText(st, t0) {
    var w = IQ.who === 'w', hm = function (r) { return A.hmR(t0, r); };
    if (st === 'place') return w ? "Hodisa kechasi gumonlanuvchi bilan qayerda va soat nechadan nechagacha birga bo'ldingiz?" : 'Hodisa kechasi soat ' + hm(-120) + ' dan ' + hm(120) + ' gacha qayerda edingiz?';
    if (st === 'comp') return 'Kim bilan edingiz?';
    if (st === 'acts') return w ? 'Birga nima qildingiz?' : 'Shu vaqtda nima bilan band edingiz?';
    return '';
  }
  function askHTML(c, s) {
    var M = A.model(s, c), t0 = A.t0Of(c), hm = function (r) { return A.hmR(t0, r); }, st = IQ.step, pre = IQ.pre, w = IQ.who === 'w';
    var btns = function (lbl) { return '<div class="iq-btns"><button class="btn btn-pri" data-act="iqAns">' + icon('send', 14) + ' ' + (lbl || 'Javobni yozish') + '</button><span class="muted small">Namunaviy javob oldindan qo\'yilgan — o\'zgartirib yozish mumkin</span></div>'; };
    var place = function (k, cur) { return '<select class="inp" id="' + k + '">' + [['home', w ? 'Gumonlanuvchining uyi' : 'Uy'], ['friend', w ? 'Guvohning uyi' : "Do'stining uyi"]].map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'; };
    if (st === 'place') return '<div class="iq-q">' + esc(qText('place', t0)) + '</div><div class="al-tvf">' +
      '<label><span>Joy</span>' + place('iqLoc', pre.loc || 'home') + '</label><label><span>Boshlab</span><input class="inp" id="iqA" type="time" value="' + hm(pre.a != null ? pre.a : -60) + '"></label><label><span>Gacha</span><input class="inp" id="iqB" type="time" value="' + hm(pre.b != null ? pre.b : 60) + '"></label></div>' + btns();
    if (st === 'comp') return '<div class="iq-q">' + esc(qText('comp', t0)) + '</div><div class="al-tvf"><label class="w"><span>Javob</span><select class="inp" id="iqComp">' +
      COMP.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (pre.comp || '') ? ' selected' : '') + '>' + (x[0] === 'dost' ? esc(tr("Do'sti bilan")) + ' (' + esc(M.friendN) + ')' : x[1]) + '</option>'; }).join('') + '</select></label></div>' + btns();
    if (st === 'acts') return '<div class="iq-q">' + esc(qText('acts', t0)) + '</div><div class="iq-acts">' + A.DT.map(function (d) {
      var v = IQ.seg[d[0]];
      return '<div class="iq-ar">' + icon(d[2], 14) + '<span>' + ACT_LBL[d[0]] + '</span><div class="seg">' + [['y', 'Ha'], ['n', "Yo'q"], ['-', 'Aytmadi']].map(function (o) { return '<button class="' + (v === o[0] ? 'on' : '') + '" data-act="iqSeg" data-k="' + d[0] + '" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div>' + btns();
    if (st.indexOf('det:') === 0) {
      var k = st.slice(4), D = A.dtOf(k)[5], pq = pre.acts && pre.acts[k], q = Object.assign({}, D.def(s, c, A.st(s.id)), pq || {});
      return '<div class="iq-q">' + icon(A.dtOf(k)[2], 14) + ' ' + esc(ASKS[k][w ? 1 : 0]) + '</div><div class="al-tvf">' + D.form(c, s, q, t0) + '</div>' + btns();
    }
    if (st.indexOf('cq:') === 0) {
      var cq = IQ.cq[+st.slice(3)];
      return '<div class="iq-q">' + icon('help', 14) + ' ' + Tt('Nazorat savoli:') + ' <span>' + esc(cq.q) + '</span></div><div class="small muted" style="margin:-4px 0 8px">' + esc(cq.d) + '</div>' +
        '<textarea class="inp iq-ta" id="iqCqA" rows="2" placeholder="Gumonlanuvchining javobi" data-notr></textarea>' +
        (cq.ans ? '<details class="iq-key"><summary>Tizimdagi to\'g\'ri javob (gumonlanuvchiga aytilmaydi)</summary><span data-notr>' + esc(cq.ans) + '</span></details>' : '') +
        '<div class="iq-btns"><button class="btn btn-sm" data-act="iqCqRes" data-r="y" style="color:var(--green)">✓ To\'g\'ri javob berdi</button><button class="btn btn-sm" data-act="iqCqRes" data-r="n" style="color:var(--red)">✗ Noto\'g\'ri</button><button class="btn btn-sm" data-act="iqCqRes" data-r="m">~ Bilmadi / eslay olmadi</button></div>';
    }
    if (st === 'done') return '<div class="iq-done">' + icon('check', 18) + '<div><b>' + (w ? 'Guvoh ko\'rsatmasi yozildi' : 'Yangi ko\'rsatma yozildi') + '</b><div class="small muted">' + (w ? 'Alibi kartasidagi solishtirmada tanlandi' : 'Alibi kartasida yangi so\'roq versiyasi sifatida ochildi') + '</div></div>' +
      '<div class="iq-btns"><button class="btn btn-pri" data-act="iqPrint">' + icon('file', 14) + ' Bayonnomani chop etish</button><button class="btn" data-act="iqToCmp">' + icon('layers', 14) + ' Solishtirishga o\'tish</button></div></div>';
    var pend = IQ.cq.filter(function (x) { return !x.res; }).length;
    return '<div class="iq-q">' + icon('check', 14) + ' ' + Tt('Asosiy savollar tugadi.') + ' ' + (pend ? Tt("Nazorat savollarini bering (o'ng tomonda) yoki so'roqni yakunlang.") : Tt("So'roqni yakunlashingiz mumkin.")) + '</div>' +
      '<div class="iq-btns"><button class="btn btn-pri" data-act="iqEnd">' + icon('check', 14) + " So'roqni yakunlash va ko'rsatmani saqlash</button></div>";
  }
  function sideHTML() {
    var f = IQ.found, n = f.filter(function (x) { return x.r === 'n'; }), m = f.filter(function (x) { return x.r === 'm'; }).length, y = f.filter(function (x) { return x.r === 'y'; }).length;
    var cqs = IQ.cq.length ? IQ.cq.map(function (x, i) {
      return '<div class="iq-cq ' + (x.res || '') + '"><span>' + esc(x.q) + '</span>' + (x.res ? '<i>' + { y: '✓', n: '✗', m: '~' }[x.res] + '</i>' : IQ.step === 'done' ? '' : '<button class="btn btn-sm" data-act="iqCq" data-i="' + i + '">So\'rash</button>') + '</div>';
    }).join('') : '<div class="small muted">Tafsilotlar tekshirilganda paydo bo\'ladi</div>';
    return '<div class="iq-cnt"><span class="n"><b>' + n.length + '</b>zid</span><span class="m"><b>' + m + '</b>noaniq</span><span class="y"><b>' + y + '</b>mos</span></div>' +
      '<div class="iq-sh2">Nazorat savollari</div>' + cqs +
      '<div class="iq-sh2">Asosiy ziddiyatlar</div>' + (n.length ? n.slice(-6).reverse().map(function (x) { return '<div class="iq-z"><small>' + esc(x.src) + '</small>' + esc(x.t) + '</div>'; }).join('') : '<div class="small muted">Hozircha yo\'q</div>');
  }
  function draw() {
    var box = document.getElementById('iqBox'); if (!box || !IQ) return; var x = ctx();
    var log = box.querySelector('#iqLog'); log.innerHTML = IQ.log.map(function (l) { return l.h; }).join('') || '<div class="small muted iq-empty">' + icon('msg', 16) + ' Savol-javoblar shu yerda yoziladi; har javob darhol tekshiriladi.</div>';
    box.querySelector('#iqAsk').innerHTML = askHTML(x.c, x.s); box.querySelector('#iqSide').innerHTML = sideHTML();
    log.scrollTop = log.scrollHeight;
  }
  function openIQ(c, s) {
    var w = IQ.who === 'w';
    openModal(modalHead("So'roq yordamchisi", 'msg') + '<div class="iq-who">' + (w ? Tt('Guvoh:') + ' <b data-notr>' + esc(IQ.name) + '</b> <span class="muted" data-notr>(' + esc(IQ.rel) + ')</span> · ' + Tt('gumonlanuvchi:') + ' <span data-notr>' + esc(s.name) + '</span>' : Tt('Gumonlanuvchi:') + ' <b data-notr>' + esc(s.name) + '</b> · ' + Tt(A.model(s, c).V.length + 1 + "-so'roq")) + ' · <span class="muted">' + esc(IQ.when) + '</span></div>' +
      '<div class="iq" id="iqBox"><div class="iq-main"><div class="iq-log" id="iqLog"></div><div class="iq-ask" id="iqAsk"></div></div><aside class="iq-side" id="iqSide"></aside></div>', { wide: 1 });
    var md = document.querySelector('#overlay .modal'); if (md) md.classList.add('iq-m');
    draw();
  }
  function pickWitness(c, s) {
    var L = witCands(s, c), sc = witScenario(s, c);
    openModal(modalHead("Guvohni so'roq qilish", 'users') + '<div class="modal-b"><div class="small muted" style="margin-bottom:10px">Guvoh ko\'rsatmasi gumonlanuvchinikiga qarshi qo\'yiladi: joy, vaqt va faoliyatlar jihatma-jihat solishtiriladi.</div><div class="al-tvf"><label class="w"><span>Guvoh</span><select class="inp" id="iqWit" data-notr>' +
      L.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === sc.name ? ' selected' : '') + '>' + esc(x[0] + ' — ' + x[1]) + '</option>'; }).join('') + '</select></label></div></div>' +
      '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="iqWitGo" data-sid="' + s.id + '">' + icon('play', 14) + " So'roqni boshlash</button></div>");
  }
  function finish() {
    var x = ctx(), c = x.c, s = x.s, M = A.model(s, c), t0 = A.t0Of(c), hm = function (r) { return A.hmR(t0, r); }, w = IQ.who === 'w';
    if (IQ.ans.loc == null) { toast("Avval joy va vaqt haqidagi savolga javob yozing", 'err'); return; }
    var say = [sayPlace(w, IQ.ans, hm), w ? '' : sayComp(IQ.ans.comp, M)].concat(A.DT.map(function (d) { var q = IQ.ans.acts[d[0]]; return q === false ? sayAct(d[0], false, w, hm) : q ? q.say : ''; })).filter(Boolean).join(' ');
    var n = IQ.found.filter(function (z) { return z.r === 'n'; }).length;
    var stm = { who: IQ.who, name: IQ.name, rel: IQ.rel, when: IQ.when, loc: IQ.ans.loc, a: IQ.ans.a, b: IQ.ans.b, comp: IQ.ans.comp || '', acts: IQ.ans.acts, say: say, stat: { n: n }, qa: IQ.log.map(function (l) { return { k: l.k, t: l.t }; }) };
    var o = A.st(s.id);
    if (w) { var W = wits(s); W.push(stm); save(KW + s.id, W); o.cmpA = 'v' + (M.V.length - 1); o.cmpB = 'w' + (W.length - 1); IQ.saved = 'w' + (W.length - 1); }
    else { stm.n = M.V.length + 1; M.V.push(stm); save(KV + s.id, M.V.slice(M.base)); o.v = M.V.length - 1; o.cmpA = 'v' + (M.V.length - 2); o.cmpB = 'v' + o.v; IQ.saved = 'v' + o.v; }
    addAudit("So'roq yordamchisi: ko'rsatma yozildi", s.id + ' · ' + (w ? 'Guvoh: ' + IQ.name : stm.n + "-so'roq") + ' · ziddiyatlar: ' + n);
    IQ.step = 'done'; IQ.stm = stm; draw(); A.refresh(c, s);
    toast(w ? "Guvoh ko'rsatmasi saqlandi" : stm.n + "-so'roq ko'rsatmasi saqlandi");
  }
  function bayDoc(c, s, stm) {
    var L = (stm.qa || []).map(function (q) { return '<p class="' + q.k + '">' + esc(q.t).replace(/\n/g, '<br>') + '</p>'; }).join('');
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Bayonnoma</title><style>body{font:13px/1.5 Georgia,serif;color:#000;margin:32px}h1{font-size:17px;text-align:center;margin:0 0 4px}.m{text-align:center;font-size:12px;margin-bottom:18px}p{margin:6px 0}.q{font-weight:bold;margin-top:12px}.s{font-family:Arial,sans-serif;font-size:11.5px;color:#333;border-left:3px solid #999;padding-left:8px}.f{margin-top:28px;display:flex;justify-content:space-between}</style></head><body>' +
      '<h1>' + (stm.who === 'w' ? "GUVOHNI SO'ROQ QILISH BAYONNOMASI" : "GUMONLANUVCHINI SO'ROQ QILISH BAYONNOMASI") + '</h1><div class="m">' + esc(c.id) + ' · ' + esc(stm.when) + ' · ' + esc(stm.name) + (stm.rel ? ' (' + esc(stm.rel) + ')' : '') + (stm.who === 'w' ? ' · gumonlanuvchi: ' + esc(s.name) : '') + '</div>' + L +
      '<p class="q">Ko\'rsatma (umumlashtirilgan):</p><p>' + esc(stm.say) + '</p><p class="s">Tizim tekshiruvi bo\'yicha ziddiyatlar: ' + ((stm.stat || {}).n || 0) + ' ta. Tizim xulosalari ehtimoliy, yakuniy baho tergovchi tomonidan beriladi.</p>' +
      '<div class="f"><span>So\'roq qilindi: ____________</span><span>Tergovchi: ____________</span></div></body></html>';
  }
  function printDoc(html) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { } setTimeout(function () { f.remove(); }, 1500); }, 200);
  }
  function bayModal(c, s, stm) {
    openModal(modalHead('Bayonnoma', 'file') + '<div class="modal-b iq-bay" data-notr>' + (stm.qa || []).map(function (q) { return '<p class="' + q.k + '">' + esc(q.t).replace(/\n/g, '<br>') + '</p>'; }).join('') + '<p class="q">Ko\'rsatma:</p><p>' + esc(stm.say) + '</p></div>' +
      '<div class="modal-f"><button class="btn" data-act="close">Yopish</button><button class="btn btn-pri" data-act="alBayPrint" data-id="' + stm.id + '" data-sid="' + s.id + '">' + icon('file', 14) + ' Chop etish</button></div>', { wide: 1 });
  }

  /* ---------------- Ulash ---------------- */
  var PC = P['case'], _act = PC.act, _chg = PC.change;
  PC.change = function (t) {
    if (t && (t.id === 'alCmpA' || t.id === 'alCmpB')) { var c = caseOf(S.selCase), s = sus(c, S.caseTab); if (!s) return; var o = A.st(s.id); o[t.id === 'alCmpA' ? 'cmpA' : 'cmpB'] = t.value; A.refresh(c, s); return; }
    if (t && t.id === 'alDt_m' && t.closest('#iqBox')) { var box = document.getElementById('iqAsk'), x = ctx(), k = 'sport'; IQ.pre = Object.assign({}, IQ.pre, { acts: Object.assign({}, IQ.pre.acts) }); IQ.pre.acts.sport = Object.assign({}, A.readIn(k, box, A.t0Of(x.c)) || {}, { m: t.value, mo: '' }); draw(); return; }
    return _chg ? _chg.apply(this, arguments) : undefined;
  };
  PC.act = function (a, el, e) {
    var c, s;
    if (a === 'alIq' || a === 'iqWitGo' || a === 'alIqClear' || a === 'alBay' || a === 'alBayPrint') { c = caseOf(S.selCase); s = sus(c, el.dataset.sid); if (!s) return true; }
    if (a === 'alIq') {
      if (el.dataset.who === 'w') { pickWitness(c, s); return true; }
      if (!IQ || IQ.sid !== s.id || IQ.who !== 's' || IQ.step === 'done') start(c, s, 's'); openIQ(c, s); return true;
    }
    if (a === 'iqWitGo') { var wn = (document.getElementById('iqWit') || {}).value; if (!IQ || IQ.sid !== s.id || IQ.who !== 'w' || IQ.name !== wn || IQ.step === 'done') start(c, s, 'w', wn); openIQ(c, s); return true; }
    if (a === 'alIqClear') {
      if (!confirm("Yordamchi yozgan ko'rsatmalar va guvoh ko'rsatmalari o'chirilsinmi?")) return true;
      var M = A.model(s, c); M.V.length = M.base; store(KV + s.id, '[]'); store(KW + s.id, '[]'); var o = A.st(s.id); o.v = 0; o.cmpA = o.cmpB = null; IQ = null;
      addAudit("So'roq yordamchisi: yozilgan ko'rsatmalar o'chirildi", s.id); A.refresh(c, s); return true;
    }
    if (a === 'alBay' || a === 'alBayPrint') {
      var st0 = allStm(s, c).filter(function (x) { return x.id === el.dataset.id; })[0]; if (!st0) return true;
      if (a === 'alBay') bayModal(c, s, st0); else { printDoc(bayDoc(c, s, st0)); addAudit("So'roq bayonnomasi chop etildi", s.id + ' · ' + stmLbl(st0)); }
      return true;
    }
    if (!IQ) return _act ? _act.call(this, a, el, e) : undefined;
    if (a === 'iqAns') { answer(); return true; }
    if (a === 'iqSeg') { IQ.seg[el.dataset.k] = el.dataset.v; draw(); return true; }
    if (a === 'iqCq') { IQ.step = 'cq:' + el.dataset.i; draw(); var ta = document.getElementById('iqCqA'); if (ta) ta.focus(); return true; }
    if (a === 'iqCqRes') {
      var i = +IQ.step.slice(3), cq = IQ.cq[i], ans = ((document.getElementById('iqCqA') || {}).value || '').trim(), r = el.dataset.r;
      cq.res = r; logQ('Nazorat savoli: ' + cq.q); logA(ans || '(javob yozilmadi)');
      logSys('Nazorat savoli natijasi', '', [{ r: r, src: 'Tergovchi bahosi', t: Tt(r === 'y' ? "To'g'ri javob berdi" : r === 'n' ? "Noto'g'ri javob berdi" : 'Bilmadi / eslay olmadi'), d: cq.ans ? Tt('Tizimdagi javob:') + ' ' + Nn(cq.ans) : '' }]);
      IQ.step = 'free'; draw(); return true;
    }
    if (a === 'iqEnd') { finish(); return true; }
    if (a === 'iqPrint') { var x = ctx(); printDoc(bayDoc(x.c, x.s, IQ.stm)); addAudit("So'roq bayonnomasi chop etildi", IQ.sid + ' · ' + IQ.name); return true; }
    if (a === 'iqToCmp') { closeOverlay(); var el2 = document.getElementById('alCmp'); if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
})();
