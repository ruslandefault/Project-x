/* ==========================================================================
   ISH JILDI: "Guvoh tavsifi → jonli fotorobot".
   Belgilar — "06. Yuz antropometriyasi" jadvali (js/fotorobot_data.js):
   5 bo'lim, 20 ta belgi, 108 ta variant (har biri rasmi bilan) + erkin izoh.
   Variant tanlanganda fotorobot darhol o'zgaradi: yuz SI yaratgan suratlar
   (assets/faces) qismlaridan yig'iladi — soch, qosh, ko'z, burun, og'iz, iyak —
   va tanlangan shakllarga moslab o'zgartiriladi (js/fotorobot_face.js);
   bazadagi shaxslar belgilar mosligi bo'yicha qayta saralanadi.
   "Guvoh ko'rsatmasini o'qish" — guvoh ko'rgan belgilar birma-bir aytilib,
   variantlar o'zi tanlanadi. Suratda ko'rinadigan belgilar qo'lda yozilgan,
   qolganlari surat/shaxs ID siga bog'liq holda yasaladi; hammasi to'qima.
   P['case'] ni kengaytiradi (overview/sections/act/change o'raladi).
   ========================================================================== */
(function () {
  var CR = window.FR_CRIT || [], SEC = window.FR_SEC || [], BY = {};
  CR.forEach(function (c) { BY[c.k] = c; });
  var SEC_SHORT = { '06.1': 'Yuz tuzilishi', '06.2': "Ko'z va qosh", '06.3': 'Burun va lab', '06.4': 'Iyak va quloq', '06.5': 'Soch va belgilar' };

  // SI yuzlari kutubxonasi (assets/faces, tekislangan StyleGAN portretlar): ko'rinadigan belgilar
  // qo'lda belgilangan — tartib LK: soch rangi, soch turi, soqol, teri tusi, yuz shakli, qosh qalinligi, ko'z rangi
  // (har raqam — variant indeksi). Boshi burilgan, bosh kiyimli va ayol yuzlari olinmagan.
  var LK = ['hairColor', 'hairType', 'facialHair', 'skinTone', 'faceShape', 'eyebrowThickness', 'eyeColor'];
  var LIB = {};
  ('gm01:1041012 gm02:5401002 gm03:1514102 gm04:0001102 gm05:0211012 gm06:3000125 gm07:6000005 gm08:0412311 gm09:0005001 gm10:1410302 gm11:1604102 gm12:5004216 gm13:5544106 gm14:1411002 gm15:2100305 gm16:0311311 gm17:0001102 gm18:1500206 gm19:5540022 gm20:0400212 gm21:0411411 gm22:0510102 gm23:1400305 gm24:1311212 gm25:0005101 gm26:0100312 m01:1240012 m02:2111306 m03:1410215 m04:2100325 m05:1000005 m06:1410002 m07:0411211 m08:5110302 m09:5040306 m10:0402101 m11:5411202 m12:2510306 m13:5020205 o02:3100326 o03:5411012 pm01:1401312 pm02:2100322 pm03:0111212 pm04:0241012 pm05:2400126 pm06:0203001 pm07:0441212 pm08:5001102 pm10:0100312 pm11:0442012 pm12:1311312 pm13:0104312 pm14:1311212 pm15:1200002 pm16:0404112 pm17:1100112 pm18:0104312 pm19:1000006 pm20:5400206 pm21:1410312 pm22:1430106 pm24:0441311 pm25:1000312 pm26:5000306 pm27:1000302 pm28:0211112 pm29:5400306 pm30:1430206 pm32:4400325 pm33:0401111 pm34:0412211 pm35:0411312 pm36:5521302 pm37:1100302 pm38:1001312 pm39:1400302 pm40:0411511 pm41:2004022 pm42:0403301 pm43:1000302 pm44:1404102 pm45:2210306 pm46:6400106 pm47:5400202 pm49:1410302').split(' ').forEach(function (x) { var q = x.split(':'); LIB[q[0]] = q[1].split('').map(Number); });

  // Moslik: og'irlik (ko'zga tashlanishi), yaqin variantlar (indekslar juftligi, 0.5),
  // MID — birinchi variant "o'rtacha": u bilan har qanday variant 0.35 ga yaqin
  var WT = { faceShape: .9, skinTone: .8, foreheadShape: .5, eyeShape: .7, eyeColor: .6, eyeDistance: .4, eyebrowShape: .6, eyebrowThickness: .5, noseProfile: .7, noseBase: .6, lipThickness: .6, lipCorners: .4, mouthSize: .4, chinShape: .6, earShape: .5, earEarlobe: .3, hairColor: 1, hairType: .9, facialHair: 1.2, facialSpecialMarks: 1.1 };
  var NEAR = {
    faceShape: [[0, 1], [0, 3], [2, 5], [4, 6]], skinTone: [[0, 1], [1, 2], [2, 3], [1, 5], [2, 4], [0, 5]], foreheadShape: [[1, 4], [2, 3]],
    eyeShape: [[0, 1], [0, 5], [2, 5], [3, 6]], eyeColor: [[0, 1], [1, 2], [2, 3], [3, 4], [5, 6]], eyebrowShape: [[0, 3], [1, 2], [1, 5]],
    noseProfile: [[0, 3], [1, 3], [2, 4]], noseBase: [[1, 4], [2, 3]], lipThickness: [[1, 4], [2, 3]], chinShape: [[0, 4], [1, 4]],
    earEarlobe: [[0, 2], [1, 2]], hairColor: [[0, 1], [1, 2], [2, 3], [5, 6], [2, 4]], hairType: [[0, 4], [1, 2], [5, 6], [0, 3]],
    facialHair: [[0, 1], [1, 3], [2, 4], [3, 4], [1, 5]], facialSpecialMarks: [[1, 4], [2, 5], [1, 5], [2, 4]]
  };
  var MID = { foreheadShape: 1, eyeDistance: 1, eyebrowThickness: 1, noseBase: 1, lipThickness: 1, lipCorners: 1, mouthSize: 1, chinShape: 1, earShape: 1 };
  // Bazadagi shaxslarda variantlar uchrash chastotasi (to'qima)
  var FREQ = { skinTone: [2, 4, 3, 1, 1, 2], eyeColor: [3, 4, 3, 1, .4, .4, .4, .1], faceShape: [3, 2, 2, 2, 1, 1, 1], eyeShape: [3, 1, 2, 1, 1, 1, 1], facialSpecialMarks: [4, 2, 0, 1, .5, .5], earEarlobe: [2, 1, 3, .3] };
  // Guvoh odatda ko'radigan va aytadigan belgilar (tartib bilan)
  var SAY = ['faceShape', 'skinTone', 'hairColor', 'hairType', 'facialHair', 'eyeShape', 'eyebrowShape', 'noseProfile', 'lipThickness', 'chinShape', 'earShape', 'facialSpecialMarks'];
  var FR = { play: null, said: [] };

  // Variant nomi tanlangan tilda: rus — jadvaldagi ruscha ustun, kirill — avtomatik, lotin — asl
  function vname(o, short) {
    var lang = window.I18N ? I18N.lang : 'uz', t = lang === 'ru' ? o[2] : o[1];
    if (short) t = t.split(' (')[0];
    return lang === 'uzc' ? I18N.translit(t) : t;
  }
  function tr(s) { return window.I18N && I18N.lang !== 'uz' ? I18N.t(s) : s; }
  function idx(k, v) { var c = BY[k]; if (!c || !v) return -1; for (var i = 0; i < c.o.length; i++) if (c.o[i][0] === v) return i; return -1; }
  function optLbl(k, v) { var i = idx(k, v); return i < 0 ? '—' : vname(BY[k].o[i]); }
  function setCount(w) { return CR.filter(function (c) { return w[c.k]; }).length; }
  function caseOfSus(id) { return D.CASES.filter(function (c) { return c.suspects.some(function (s) { return s.id === id; }); })[0]; }
  function wpick(R, w) { var t = w.reduce(function (a, b) { return a + b; }, 0), r = R() * t; for (var i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return 0; }
  function traitsOf(s) {
    if (s._fr) return s._fr;
    var c = caseOfSus(s.id), p = profileOf(s, c), m = (FACE[s.id + s.name] || '').match(/([a-z]+\d\d)\.jpg/), f = LIB[m ? m[1] : ''];
    var R = prng(hashCode(s.id + '·fr')), t = { marks: p.id.marks, c: c };
    CR.forEach(function (cr) { t[cr.k] = cr.o[wpick(R, FREQ[cr.k] || cr.o.map(function (x, i) { return i ? 1 : 3; }))][0]; });
    var set = function (k, i) { if (i != null && BY[k].o[i]) t[k] = BY[k].o[i][0]; };
    if (f) LK.forEach(function (k, i) { set(k, f[i]); }); // suratdagi ko'rinadigan belgilar
    if (isFemale(s.name)) set('facialHair', 0);
    if (/chandiq/i.test(p.id.marks)) set('facialSpecialMarks', 2);
    return s._fr = t;
  }
  function pool() { var a = []; D.CASES.forEach(function (c) { c.suspects.forEach(function (s) { a.push(s); }); }); return a; }
  function sim(k, a, b) {
    if (a === b) return 1;
    if ((NEAR[k] || []).some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); })) return .5;
    return MID[k] && (a === 0 || b === 0) ? .35 : 0;
  }
  function score(s, w) {
    var t = traitsOf(s), num = 0, den = 0, det = [];
    CR.forEach(function (c) { var v = w[c.k]; if (!v) return; var m = sim(c.k, idx(c.k, v), idx(c.k, t[c.k])), g = WT[c.k] || .5; num += g * m; den += g; det.push([c, m, t[c.k]]); });
    return { s: s, p: den ? Math.round(num / den * 100) : 0, det: det };
  }
  function clean(w) { var o = {}; Object.keys(w || {}).forEach(function (k) { if (idx(k, w[k]) >= 0) o[k] = w[k]; }); return o; }
  function st(cid) {
    S.fr = S.fr || {};
    if (!S.fr[cid]) {
      var sv = null; try { sv = JSON.parse(store('fr.' + cid) || 'null'); } catch (e) { }
      var w = clean(sv && sv.w ? sv.w : sv), ok = sv && setCount(w);
      S.fr[cid] = { w: w, note: ok && sv.note || '', src: ok ? 'saved' : '', sec: SEC[0] ? SEC[0][0] : '' };
    }
    return S.fr[cid];
  }

  /* ---------------- Variant rasmi ---------------- */
  function picto(o, cls) { return '<svg class="frp' + (cls ? ' ' + cls : '') + '" viewBox="' + o[3] + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + o[4] + '</svg>'; }

  /* ---------------- Fotorobot: yuzni qismlardan yig'ish ----------------
     FACES / E-FIT kabi: bosh (soch, kontur, fon) bitta SI yuzidan, qosh, ko'z, burun,
     og'iz va iyak/soqol — belgilarga eng mos boshqa SI yuzlaridan (js/fotorobot_face.js chizadi).
     Har bo'lak tanlovi faqat o'ziga tegishli belgilarga bog'liq: masalan burun varianti
     almashsa, faqat burun o'zgaradi. */
  var GL = {}, MO = {};
  'gm01 gm07 gm09 gm13 gm14 gm19 gm22 m01 m02 m08 o03 pm05 pm08 pm11 pm18 pm20 pm26 pm35 pm38 pm40 pm43 pm46 pm47'.split(' ').forEach(function (f) { GL[f] = 1; });
  // og'iz: n — yopiq, u — yopiq tabassum, qolganlari tishli kulgu; T/M/F — lab yupqa/o'rtacha/qalin
  ('gm09:nM gm16:nF gm18:nT gm24:nF m02:nM m03:nT m07:nT m10:nF m12:nM o02:nM pm03:nM pm08:nM pm10:nF pm12:nM pm18:nF pm21:nT pm25:nT pm29:nM pm32:nT pm42:nF pm43:nM pm46:nM pm47:nT pm35:nM gm03:nM gm08:nM m11:nM o03:nM gm14:nM gm01:nM pm24:nF m09:nM gm13:nM pm30:nM pm11:nM gm22:nM gm19:nM ' +
    'm13:nM pm36:nM pm15:uF pm17:uM pm19:uM pm37:uM pm01:uF').split(' ').forEach(function (x) { var q = x.split(':'); MO[q[0]] = q[1]; });
  var HAIR_RGB = ['#1c1612', '#3b2618', '#6b4a2e', '#b8955e', '#8a3c1e', '#77726c', '#d8d4cc', '#5a2a4a'];
  var PARTS = [['Bosh', 'base', 240, 300, 480], ['Qosh', 'brow', 240, 250, 300], ["Ko'z", 'eye', 240, 292, 300], ['Burun', 'nose', 240, 368, 150], ["Og'iz", 'mouth', 240, 455, 200], ['Iyak', 'lower', 240, 505, 340]];
  function plan(w, cid) {
    var v = {}, L = Object.keys(LIB);
    CR.forEach(function (c) { if (w[c.k]) v[c.k] = idx(c.k, w[c.k]); });
    var key = function (ks) { return cid + '|' + ks.map(function (k) { return v[k] == null ? '' : v[k]; }).join(','); };
    var jit = function (f, s, a) { return (hashCode(f + '#' + s) % 997) / 997 * a; };
    var S = function (k, a, b) { return a == null || a < 0 || b == null ? 0 : sim(k, a, b); };
    var pick = function (fs, fn) { var best = null, bs = -1e9; fs.forEach(function (f) { var x = fn(f, LIB[f]); if (x > bs) { bs = x; best = f; } }); return best; };
    var noGl = L.filter(function (f) { return !GL[f]; });
    var any = setCount(w) > 0;
    // bosh: soch, teri tusi, yuz shakli
    var kh = key(['hairColor', 'hairType', 'skinTone']);
    var base = pick(L, function (f, t) {
      return 3 * S('hairColor', v.hairColor, t[0]) + 3 * S('hairType', v.hairType, t[1]) + 2 * S('skinTone', v.skinTone, t[3]) -
        (GL[f] ? 4 : 0) - (MO[f] ? 0 : .4) - (v.facialHair == null && t[2] > 1 ? 1 : 0) + jit(f, kh, any ? .9 : 3);
    });
    var bt = LIB[base], hc = v.hairColor != null ? v.hairColor : bt[0], sk = v.skinTone != null ? v.skinTone : bt[3], fh = v.facialHair != null ? v.facialHair : bt[2] > 1 ? 0 : bt[2];
    var p = { base: base, v: v, seed: hashCode(cid + '·mk'), baseTone: bt[3], hairRGB: HAIR_RGB[hc], hairTag: bt[0], hc: v.hairColor };
    if (!any) return p;
    var kb = key(['eyebrowShape', 'eyebrowThickness']) + hc + sk;
    p.brow = pick(noGl, function (f, t) { return 2 * S('eyebrowThickness', v.eyebrowThickness, t[5]) + 1.6 * S('hairColor', hc, t[0]) + 1.5 * S('skinTone', sk, t[3]) + jit(f, kb, 1.4); });
    var ke = key(['eyeShape', 'eyeColor', 'eyeDistance']) + sk;
    p.eye = pick(noGl, function (f, t) { return 3 * S('eyeColor', v.eyeColor, t[6]) + 1.5 * S('skinTone', sk, t[3]) + (MO[f] ? .5 : 0) + jit(f, ke, 1.4); });
    p.eyeTag = LIB[p.eye][6];
    var kn = key(['noseProfile', 'noseBase']) + sk;
    p.nose = pick(noGl, function (f, t) { return 2 * S('skinTone', sk, t[3]) + jit(f, kn, 1.8); });
    var kl = key(['chinShape', 'facialHair']) + sk + hc, fhT = fh === 5 ? 1 : fh;
    p.lower = pick(L, function (f, t) { return 8 * S('facialHair', fhT, t[2]) + (fhT > 0 ? 1.5 * S('hairColor', hc, t[0]) : 0) + 2 * S('skinTone', sk, t[3]) + 1.2 * S('faceShape', bt[4], t[4]) - (MO[f] ? 0 : fhT > 1 ? 1.5 : 3) + jit(f, kl, 1.2); });
    if (fhT <= 1) {
      var lt = v.lipThickness, want = lt === 1 ? 'T' : lt === 2 || lt === 3 || lt === 4 ? 'F' : 'M', km = key(['lipThickness', 'lipCorners', 'mouthSize']) + sk;
      p.mouth = pick(L, function (f, t) {
        var m = MO[f] || 't';
        return (m[0] === (v.lipCorners === 1 ? 'u' : 'n') ? 3 : m[0] === 't' ? -4 : 1) + (m[1] === want ? 2 : 0) + 2 * S('skinTone', sk, t[3]) + (t[2] === fhT ? 2 : 0) + jit(f, km, 1.2);
      });
    }
    return p;
  }
  function pkey(p) { return JSON.stringify(p); }
  if (window.FRFACE) FRFACE.plan = plan;

  /* Variant tugmalaridagi real rasm: joriy fotorobotga shu variant qo'yilganda yuzning
     tegishli qismi (kesim: markaz x, y, o'lcham — 480x600 kanvasda). Keshlanadi; yangilari
     fon rejimida birma-bir chiziladi, tayyor bo'lguncha sxematik rasm ko'rinadi. */
  var CROP = {
    faceShape: [240, 400, 410], skinTone: [240, 390, 250], foreheadShape: [240, 175, 300],
    eyeShape: [163, 290, 120], eyeColor: [163, 292, 64], eyeDistance: [240, 296, 330], eyebrowShape: [240, 262, 300], eyebrowThickness: [170, 262, 150],
    noseProfile: [240, 360, 170], noseBase: [240, 380, 160], lipThickness: [240, 455, 170], lipCorners: [240, 455, 200], mouthSize: [240, 455, 220],
    chinShape: [240, 520, 240], earShape: [92, 350, 180], earEarlobe: [86, 392, 110],
    hairColor: [240, 190, 400], hairType: [240, 230, 470], facialHair: [240, 470, 300], facialSpecialMarks: [220, 400, 300]
  };
  var TC = {}, TCn = 0, FULL = null;
  function paintTiles(c) {
    if (!window.FRFACE) return;
    var gen = FR.tg = (FR.tg || 0) + 1, o = st(c.id), q = [];
    FULL = FULL || (function () { var x = document.createElement('canvas'); x.width = 480; x.height = 600; return x; })();
    var job = function (el) {
      var k = el.dataset.k, w2 = {}; for (var z in o.w) w2[z] = o.w[z]; w2[k] = el.dataset.v;
      var p = plan(w2, c.id); p.ex = 1.7; return { el: el, p: p, key: k + '|' + JSON.stringify(p), cr: CROP[k] || [240, 360, 400] };
    };
    var put = function (j, src) { var g = j.el.getContext('2d'); g.clearRect(0, 0, 96, 96); g.drawImage(src, 0, 0); j.el.classList.add('ok'); };
    document.querySelectorAll('#sec-cfr .fr-im').forEach(function (el) { var j = job(el); if (TC[j.key]) put(j, TC[j.key]); else q.push(j); });
    var next = function () {
      if (FR.tg !== gen) return;
      var j = q.shift(); if (!j) return;
      if (TC[j.key]) { put(j, TC[j.key]); return setTimeout(next, 0); }
      FRFACE.draw(FULL, j.p, function () {
        var t = document.createElement('canvas'); t.width = t.height = 96;
        t.getContext('2d').drawImage(FULL, j.cr[0] - j.cr[2] / 2, j.cr[1] - j.cr[2] / 2, j.cr[2], j.cr[2], 0, 0, 96, 96);
        if (++TCn > 700) { TC = {}; TCn = 0; }
        TC[j.key] = t; if (j.el.isConnected) put(j, t);
        setTimeout(next, 0);
      });
    };
    setTimeout(next, 30);
  }
  function photo(w, c) {
    var p = plan(w, c.id), n = setCount(w), mode = S.frMode || 'foto';
    var src = n ? '<div class="fr-src">' + PARTS.map(function (q) {
      var f = p[q[1]] || (q[1] === 'mouth' ? p.lower : null); if (!f) return '';
      var z = 46 / q[4];
      return '<span data-tip="' + esc(tr(q[0]) + ' · ' + tr('Namuna') + ' ' + f) + '"><i style="background-image:url(assets/faces/' + f + '.jpg);background-size:' + (480 * z).toFixed(1) + 'px ' + (600 * z).toFixed(1) + 'px;background-position:' + (23 - q[2] * z).toFixed(1) + 'px ' + (23 - q[3] * z).toFixed(1) + 'px"></i><b>' + q[0] + '</b></span>';
    }).join('') + '</div>' : '';
    return '<div class="fr-photo ' + mode + (n ? '' : ' blank') + '" id="frPhoto"><div class="fr-comp" id="frComp"><canvas id="frCv" width="480" height="600" data-key="' + esc(pkey(p)) + '"></canvas></div>' + (n ? '' : '<i class="fr-q">?</i>') +
      '<span class="fr-cap">FOTOROBOT · ' + esc(c.id) + '</span><span class="fr-cap b">' + n + ' / ' + CR.length + ' belgi</span>' +
      '<button class="fr-mode" data-act="frMode" data-tip="' + esc(tr(mode === 'foto' ? "Fotorobot ko'rinishi (oq-qora)" : 'Rangli foto')) + '">' + icon(mode === 'foto' ? 'face' : 'eye', 13) + '</button></div>' + src;
  }
  // Kanvasni chizish: kalit o'zgarmagan bo'lsa eski kanvas qayta qo'yiladi; aks holda eski
  // tasvir ostida turadi, yangisi chizilib bo'lgach ustidan silliq chiqadi
  function paint(c) {
    var cvs = document.getElementById('frCv'); if (!cvs || !window.FRFACE) return;
    var k = cvs.dataset.key, old = FR.cv;
    if (old && old.dataset.key === k) { if (old !== cvs) { old.classList.remove('in'); cvs.parentNode.replaceChild(old, cvs); } return; }
    if (old && old !== cvs) { old.classList.remove('in'); old.removeAttribute('id'); old.classList.add('ghost'); cvs.parentNode.insertBefore(old, cvs); }
    FR.cv = cvs;
    FRFACE.draw(cvs, plan(st(c.id).w, c.id), function () {
      if (old && old !== cvs) { cvs.classList.add('in'); setTimeout(function () { if (old.parentNode && FR.cv !== old) old.parentNode.removeChild(old); }, 650); }
    });
  }

  /* ---------------- Karta ---------------- */
  function secHTML(o) {
    var w = o.w, sec = SEC.filter(function (x) { return x[0] === o.sec; })[0] || SEC[0];
    var tabs = '<div class="fr-tabs">' + SEC.map(function (x) {
      var cs = CR.filter(function (c) { return c.s === x[0]; }), k = cs.filter(function (c) { return w[c.k]; }).length;
      return '<button class="fr-tab' + (x[0] === sec[0] ? ' on' : '') + (k ? ' has' : '') + '" data-act="frSec" data-s="' + x[0] + '" data-tip="' + esc(x[1]) + '"><b data-notr>' + x[0] + '</b><span>' + SEC_SHORT[x[0]] + '</span><em data-notr>' + k + '/' + cs.length + '</em></button>';
    }).join('') + '</div>';
    var crit = CR.filter(function (c) { return c.s === sec[0]; }).map(function (c) {
      var v = w[c.k];
      return '<div class="fr-c"><div class="fr-ch"><b>' + esc(c.l) + '</b><code data-notr>' + c.k + '</code>' + (v ? '<em data-notr>' + esc(optLbl(c.k, v)) + '</em>' : '<i>' + c.o.length + ' ta variant</i>') + '</div><div class="fr-opts">' +
        c.o.map(function (x) { return '<button class="fr-o' + (v === x[0] ? ' on' : '') + '" data-act="frSet" data-k="' + c.k + '" data-v="' + esc(x[0]) + '" title="' + esc(vname(x)) + '" data-notr><i class="fr-ph"><canvas class="fr-im" width="96" height="96" data-k="' + c.k + '" data-v="' + esc(x[0]) + '"></canvas>' + picto(x) + '</i><span>' + esc(vname(x, 1)) + '</span></button>'; }).join('') + '</div></div>';
    }).join('');
    return tabs + '<div class="fr-sec"><div class="fr-sh">' + esc(sec[1]) + '</div>' + crit + '</div>';
  }
  function sayHTML(x) { return '<span><em>' + esc(BY[x[0]].l) + '</em> — <b data-notr>' + esc(optLbl(x[0], x[1])) + '</b>. </span>'; }
  function cardHTML(c) {
    var o = st(c.id), w = o.w, q = inqState(c.id), wit = (q.people.filter(function (p) { return p[1] === 'Guvoh'; })[0] || ['Guvoh'])[0];
    var n = setCount(w), live = FR.play && FR.play.c === c.id;
    var said = live ? FR.said : o.said || [];
    var quote = '<div class="fr-quote' + (live ? ' live' : '') + '" id="frQuote"><div class="fr-qh">' + avatar(wit, 26) + '<b>' + esc(wit) + '</b><span>guvoh ko\'rsatmasi</span></div><p id="frSaid">' +
      (said.length ? said.map(sayHTML).join('') : o.src === 'saved' ? '<i>Fotorobot ishga biriktirilgan</i>' : n ? "<i>Belgilar qo'lda kiritildi</i>" : "<i>Ko'rsatmani o'qing yoki belgilarni o'zingiz tanlang</i>") + '</p></div>';
    var note = '<label class="fr-note"><span>Qo\'shimcha antropometrik tavsif (izoh) <code data-notr>facialNotes</code></span><textarea id="frNote" rows="2" data-notr placeholder="' + esc(tr("Yuzdagi xarakterli belgilar, xol yoki chandiqlarning aniq joylashuvi, jarrohlik izlari va h.k.")) + '">' + esc(o.note || '') + '</textarea></label>';
    var body = '<div class="fr-grid"><div class="fr-left">' + secHTML(o) + note + quote + '</div>' +
      '<div class="fr-mid">' + photo(w, c) +
      '<div class="fr-prog"><u style="width:' + Math.round(n / CR.length * 100) + '%"></u></div>' +
      '<button class="btn btn-sm btn-pri" data-act="frSave"' + (n < 3 ? ' disabled' : '') + '>' + icon('clip', 14) + ' Ishga biriktirish</button></div>' +
      '<div class="fr-right"><h4>Bazadagi shaxslar bilan moslik</h4><div id="frList">' + listHTML(c, w) + '</div></div></div>';
    return card({ id: 'cfr', ic: 'face', title: 'Guvoh tavsifi → fotorobot', sub: "yuz antropometriyasi: " + CR.length + " ta belgi, 5 bo'lim — variantni tanlang, portret va moslik reytingi darhol yangilanadi", right: '<button class="btn btn-sm" data-act="frPlay">' + icon(FR.play ? 'pause' : 'play', 14) + (FR.play ? " To'xtatish" : " Guvoh ko'rsatmasini o'qish") + '</button>' + (n ? '<button class="btn btn-sm btn-soft" data-act="frClear">' + icon('refresh', 13) + ' Tozalash</button>' : ''), body: body });
  }
  function listHTML(c, w) {
    var n = setCount(w), all = pool();
    if (!n) return '<div class="fr-empty">' + icon('users', 22) + '<span>Belgi tanlanganda ' + all.length + ' nafar shaxs moslik bo\'yicha saralanadi</span></div>';
    var R = all.map(function (s) { return score(s, w); }).sort(function (a, b) { return b.p - a.p || b.s.conf - a.s.conf; }).slice(0, 6);
    return R.map(function (r, i) {
      var s = r.s, t = traitsOf(s), own = t.c.id === c.id, col = r.p >= 80 ? 'var(--green)' : r.p >= 55 ? 'var(--amber)' : 'var(--muted-2)';
      var y = r.det.filter(function (d) { return d[1] === 1; }), m = r.det.filter(function (d) { return d[1] > 0 && d[1] < 1; }), no = r.det.filter(function (d) { return d[1] === 0; });
      var tip = function (a) { return esc(a.map(function (d) { return tr(d[0].l) + ': ' + optLbl(d[0].k, d[2]); }).join('\n')); };
      var chips = (y.length ? '<i class="y" data-tip="' + tip(y) + '">✓ ' + y.length + '</i>' : '') + (m.length ? '<i class="m" data-tip="' + tip(m) + '">~ ' + m.length + '</i>' : '') + (no.length ? '<i class="n" data-tip="' + tip(no) + '">✗ ' + no.length + '</i>' : '') +
        no.concat(m).slice(0, 3).map(function (d) { return '<i class="' + (d[1] ? 'm' : 'n') + ' l" data-tip="' + esc(tr(d[0].l) + ': ' + optLbl(d[0].k, d[2]) + (d[0].k === 'facialSpecialMarks' ? ' (' + tr(t.marks) + ')' : '')) + '">' + esc(d[0].l) + '</i>'; }).join('');
      return '<div class="fr-row' + (i === 0 && r.p >= 80 ? ' top' : '') + '" data-fr="' + s.id + '"' + (own ? ' data-sus="' + s.id + '"' : '') + '><b class="fr-n">' + (i + 1) + '</b>' + faceThumb(s, 38) +
        '<div class="fr-who"><div class="fr-nm"><span>' + esc(s.name) + '</span>' + (own ? pill('Shu ish', 'p-blue') : '<em>' + esc(t.c.id) + '</em>') + '</div>' +
        '<div class="fr-bar"><u style="width:' + r.p + '%;background:' + col + '"></u></div>' +
        '<div class="fr-det">' + chips + '</div></div>' +
        '<b class="fr-p" style="color:' + col + '">' + r.p + '%</b></div>';
    }).join('');
  }

  /* ---------------- Yangilash (FLIP animatsiya bilan) ---------------- */
  function refresh(c) {
    var list = document.getElementById('frList'); if (!list) return;
    var old = {}; list.querySelectorAll('[data-fr]').forEach(function (r) { old[r.dataset.fr] = r.getBoundingClientRect().top; });
    var ta = document.getElementById('frNote'), o = st(c.id);
    if (ta) o.note = ta.value;
    var box = document.getElementById('sec-cfr'), y = window.scrollY; box.outerHTML = cardHTML(c); window.scrollTo(0, y);
    paint(c); paintTiles(c);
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
    SAY.forEach(function (k) {
      var i = idx(k, t[k]); if (i < 0) return;
      if (k === 'facialSpecialMarks' && i === 0) return; // ko'rmagan narsasini aytmaydi
      if (k === 'skinTone') { var nb = (NEAR[k] || []).filter(function (p) { return p[0] === i || p[1] === i; })[0]; if (nb) i = nb[0] === i ? nb[1] : nb[0]; } // guvoh teri tusini biroz adashtiradi
      steps.push([k, BY[k].o[i][0]]);
    });
    o.w = {}; o.src = ''; o.said = null; FR.said = []; FR.play = { c: c.id, i: 0, t: null };
    var next = function () {
      if (!FR.play || S.page !== 'case' || S.selCase !== c.id) { stopPlay(); return; }
      var s0 = steps[FR.play.i++];
      if (!s0) { o.said = FR.said.slice(); stopPlay(); refresh(c); addAudit("Fotorobot: guvoh ko'rsatmasi asosida tuzildi", c.id); return; }
      o.w[s0[0]] = s0[1]; o.sec = BY[s0[0]].s; FR.said.push(s0); refresh(c);
      FR.play.t = setTimeout(next, 1100);
    };
    refresh(c); FR.play.t = setTimeout(next, 500);
  }

  /* ---------------- P['case'] ni kengaytirish ---------------- */
  var PC = P['case'], _ov = PC.overview, _act = PC.act, _chg = PC.change;
  PC.overview = function (c) {
    var h = _ov.call(this, c), k = h.indexOf('<div class="g g-11" id="sec-cev">');
    setTimeout(function () { paint(c); paintTiles(c); }, 0);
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
    if (a === 'frSet') { stopPlay(); var o = st(c.id), k = el.dataset.k; o.w[k] = o.w[k] === el.dataset.v ? '' : el.dataset.v; if (!o.w[k]) delete o.w[k]; o.src = ''; o.said = null; FR.said = []; refresh(c); return true; }
    if (a === 'frMode') { S.frMode = (S.frMode || 'foto') === 'foto' ? 'robot' : 'foto'; refresh(c); return true; }
    if (a === 'frSec') { st(c.id).sec = el.dataset.s; refresh(c); return true; }
    if (a === 'frClear') { stopPlay(); var o2 = st(c.id); o2.w = {}; o2.note = ''; o2.src = ''; o2.said = null; FR.said = []; store('fr.' + c.id, ''); var ta = document.getElementById('frNote'); if (ta) ta.value = ''; refresh(c); return true; }
    if (a === 'frPlay') { if (FR.play) { stopPlay(); refresh(c); } else play(c); return true; }
    if (a === 'frSave') {
      var o3 = st(c.id), ta3 = document.getElementById('frNote'); if (ta3) o3.note = ta3.value;
      var best = pool().map(function (s) { return score(s, o3.w); }).sort(function (x, y) { return y.p - x.p; })[0];
      store('fr.' + c.id, JSON.stringify({ w: o3.w, note: o3.note || '' })); o3.src = 'saved';
      addAudit('Fotorobot ishga biriktirildi', c.id + ' · ' + setCount(o3.w) + ' ta belgi · eng yuqori moslik: ' + best.s.name + ' (' + best.p + '%)');
      toast("Fotorobot ish jildiga biriktirildi"); refresh(c); return true;
    }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
  PC.change = function (el) {
    if (el && el.id === 'frNote') { st(S.selCase).note = el.value; return; }
    return _chg ? _chg.apply(this, arguments) : undefined;
  };
})();
