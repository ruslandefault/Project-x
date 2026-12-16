/* ==========================================================================
   Ish stoli (3D) — ATMOSFERA: deraza (yomg'ir, chaqmoq, jalyuzi soyasi),
   probka doska (guruh aloqalari), telefon (kiruvchi SI signali), parallaks,
   kirish sahnasi. Sozlama: Boshqaruv → Ko'rinish → "Atmosfera".
   ========================================================================== */
var DK_WALL = 170;
function dkAtm() {
  var a = (typeof uiGet === 'function' && uiGet().atm) || 'full';
  if (a === 'full' && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) a = 'lite';
  return a;
}
function dkLite() { return dkAtm() !== 'full'; }

/* ---------------- Devor: deraza ---------------- */
function dkWindow() {
  var b = '', R = prng(7), x = 0;
  while (x < 200) {
    var w = 14 + Math.floor(R() * 24), h = 34 + Math.floor(R() * 80);
    b += '<rect x="' + x + '" y="' + (150 - h) + '" width="' + w + '" height="' + h + '"/>';
    for (var k = 0; k < 4; k++) if (R() < .5) b += '<rect class="dk-lit" x="' + (x + 3 + Math.floor(R() * (w - 7))) + '" y="' + (150 - h + 6 + Math.floor(R() * (h - 14))) + '" width="3" height="4" style="animation-delay:-' + Math.floor(R() * 9) + 's"/>';
    x += w + 2;
  }
  return '<div class="dk-win"><svg viewBox="0 0 200 150" preserveAspectRatio="none"><defs><linearGradient id="dkSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#05080f"/><stop offset="1" stop-color="#1b2435"/></linearGradient></defs><rect width="200" height="150" fill="url(#dkSky)"/><g fill="#0c121c">' + b + '</g></svg>' +
    '<canvas class="dk-rain" id="dkRain" width="200" height="150"></canvas><div class="dk-wflash"></div>' +
    '<div class="dk-slats">' + new Array(7).join('<i></i>') + '</div><i class="dk-mul v"></i><i class="dk-mul h"></i><div class="dk-sill"></div></div>';
}

/* ---------------- Devor: probka doska (eng xavfli guruh) ---------------- */
function dkBoard() {
  var G = D.GROUPS.slice().sort(function (a, b) { return b.risk - a.risk; })[0];
  var mem = D.nodes.filter(function (n) { return n.g === G.id; }).sort(function (a, b) { return (b.leader ? 99 : b.deg) - (a.leader ? 99 : a.deg); }).slice(0, 5);
  var P0 = [[120, 56], [16, 12], [222, 10], [30, 100], [174, 106]], pos = {}, ids = [];
  mem.forEach(function (n, i) { pos[n.id] = P0[i]; ids.push(n.id); });
  var E = D.edges.filter(function (e) { return ids.indexOf(e.s) >= 0 && ids.indexOf(e.t) >= 0; });
  var lines = E.map(function (e) {
    var a = pos[e.s], b = pos[e.t], c = 'x1="' + (a[0] + 24) + '" y1="' + (a[1] + 4) + '" x2="' + (b[0] + 24) + '" y2="' + (b[1] + 4) + '"';
    var na = D.nodes.filter(function (n) { return n.id === e.s; })[0], nb = D.nodes.filter(function (n) { return n.id === e.t; })[0];
    return '<line class="st" ' + c + '/><line class="hit" ' + c + ' data-tip="' + esc((D.ETYPES[e.type] || 'Aloqa') + '\n' + na.short + ' — ' + nb.short) + '"/>';
  }).join('');
  var pics = mem.map(function (n, i) {
    var p = pos[n.id];
    return '<div class="dk-bp' + (n.leader ? ' lead' : '') + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px;--r:' + [3, -5, 5, 4, -4][i] + 'deg" data-tip="' + esc(n.name + '\n' + (n.role || "A'zo") + ' · xavf ' + n.risk) + '"><div class="dk-bpi">' + (typeof NFACE !== 'undefined' && NFACE[n.id] ? '<img src="' + NFACE[n.id] + '" alt="">' : '') + '</div><span>' + esc(n.short) + '</span><i></i></div>';
  }).join('');
  var inner = '<svg class="dk-strings" viewBox="0 0 340 170">' + lines + '</svg>' + pics +
    '<div class="dk-bnote"><b>' + esc(G.id) + '</b>' + G.n + " a'zo<br>xavf <b>" + G.risk + '</b></div>' +
    '<div class="dk-bcap">' + esc(G.title) + '</div>';
  return allowed('ocg') ? '<button class="dk-board" data-act="dkBoard" data-g="' + G.id + '" aria-label="' + esc(G.id + ' guruhi aloqalari — Tarmoqlar sahifasida ochish') + '">' + inner + '</button>' : '<div class="dk-board ro">' + inner + '</div>';
}

/* ---------------- Stol: telefon ---------------- */
function dkPhone() {
  var dial = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var a = (-70 + i * 28) * Math.PI / 180; return '<circle cx="' + (100 + Math.cos(a) * 18).toFixed(1) + '" cy="' + (106 + Math.sin(a) * 18).toFixed(1) + '" r="3.6" fill="#1c1815"/>'; }).join('');
  return '<button class="dk-dec dk-phone" data-act="dkPhone" aria-label="Telefon — kiruvchi signalni qabul qilish"><svg viewBox="0 0 200 150" width="200" height="150"><defs>' +
    '<linearGradient id="phB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6a5646"/><stop offset=".5" stop-color="#33281f"/><stop offset="1" stop-color="#0b0908"/></linearGradient>' +
    '<radialGradient id="phD" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#f3e2b5"/><stop offset=".6" stop-color="#c9a45a"/><stop offset="1" stop-color="#7a5a26"/></radialGradient></defs>' +
    '<ellipse class="ph-sh" cx="100" cy="142" rx="86" ry="8" fill="rgba(0,0,0,.6)"/>' +
    '<g class="ph-body"><path d="M24 140 L40 72 Q100 58 160 72 L176 140 Z" fill="url(#phB)"/><path d="M44 76 Q100 64 156 76" stroke="rgba(255,255,255,.18)" stroke-width="2" fill="none"/>' +
    '<circle cx="100" cy="106" r="26" fill="url(#phD)"/><circle cx="100" cy="106" r="9" fill="#2a231d"/>' + dial +
    '<circle class="dk-plamp" cx="160" cy="126" r="5"/></g>' +
    '<g class="dk-hs"><path d="M18 62 Q16 38 44 36 L156 36 Q184 38 182 62 L166 64 Q164 50 152 50 L48 50 Q36 50 34 64 Z" fill="url(#phB)" stroke="#0b0908" stroke-width="1.5"/><rect x="14" y="56" width="28" height="14" rx="6" fill="#1c1815"/><rect x="158" y="56" width="28" height="14" rx="6" fill="#1c1815"/></g>' +
    '</svg><span class="dk-pbub">' + icon('radio', 13) + ' Kiruvchi signal</span></button>';
}
function dkSignals() {
  var out = [], lv = { red: 2, amber: 1, blue: 0 };
  dkWatchList().forEach(function (p) { (p.triggers || []).slice(0, 2).forEach(function (t) { out.push({ p: p, t: t }); }); });
  out.sort(function (a, b) { return (lv[b.t.lvl] || 0) - (lv[a.t.lvl] || 0) || b.t.m - a.t.m; });
  return out.slice(0, 5);
}
var _dkRingT = null, _dkFlashT = null;
function dkRingSchedule(ms) {
  clearTimeout(_dkRingT); if (dkAtm() === 'off' || !dkHas('phone')) return;
  _dkRingT = setTimeout(function () {
    var dk = document.getElementById('dk'); if (!dk || S.page !== 'suspects') return;
    if ((S.dkSig || 0) >= dkSignals().length) return;
    if (S.dkOpen != null || S.dkW || S.dkCall || S.hb || dk.classList.contains('intro')) { dkRingSchedule(8000); return; }
    dk.classList.add('ringing');
  }, ms);
}
function dkCallOpen() {
  var dk = document.getElementById('dk'), box = document.getElementById('dkDos'), L = dkSignals(), s = L[S.dkSig || 0]; if (!dk || !box || S.dkOpen != null) return;
  dk.classList.remove('ringing'); dk.classList.add('offhook');
  if (!s) { box.innerHTML = '<div class="dk-call"><div class="dk-callh">' + icon('phone', 16) + ' Liniya bo\'sh</div><div class="dk-callsheet dk-sheet"><div class="dk-pi"><p class="dk-p dk-hand" style="max-height:none">Yangi SI signali yo\'q. Kuzatuvdagi shaxslar bo\'yicha triggerlar kelganda telefon jiringlaydi.</p></div></div><div class="dk-dbar"><button class="btn btn-sm" data-act="dkCallEnd">' + icon('x', 14) + ' Go\'shakni qo\'yish</button></div></div>'; }
  else {
    var trC = { red: '#A61B1B', amber: '#B7791F', blue: '#1d3f8f' }[s.t.lvl] || '#B7791F', reg = D.RG[s.p.region];
    S.dkCall = s.p.id;
    box.innerHTML = '<div class="dk-call"><div class="dk-callh">' + icon('radio', 16) + ' Kiruvchi signal · SI monitoring <small>' + ((S.dkSig || 0) + 1) + ' / ' + L.length + '</small></div>' +
      '<div class="dk-callb"><div class="dk-pol big" style="--r:-3deg"><i class="dk-tape"></i><div class="dk-polimg">' + dkPFace(s.p) + '</div><span>' + esc(s.p.name) + '</span></div>' +
      '<div class="dk-sheet dk-callsheet"><div class="dk-pi"><div class="dk-ph" style="color:' + trC + ';border-color:' + trC + '">' + esc(s.t.k) + '</div>' +
      '<p class="dk-p"><b>' + esc(s.t.t) + '</b></p><p class="dk-p dk-hand" style="max-height:none;margin:6px 0 10px">' + esc(s.t.d) + '</p>' +
      '<div class="dk-kv"><span>Shaxs</span><b>' + esc(s.p.name) + '</b></div><div class="dk-kv"><span>Xavf balli</span><b>' + s.p.score + '</b></div><div class="dk-kv"><span>Hudud</span><b>' + esc(reg.short + ', ' + s.p.district) + '</b></div><div class="dk-kv"><span>Manba</span><b>Kuzatuv triggeri · SI tahlili</b></div></div></div></div>' +
      '<div class="dk-dbar"><button class="btn btn-sm btn-pri" data-act="dkCallCard">' + icon('eye', 14) + ' Kuzatuv kartasi</button><button class="btn btn-sm" data-act="dkCallEnd">' + icon('x', 14) + ' Go\'shakni qo\'yish</button></div></div>';
    addAudit('Kiruvchi signalni qabul qildi', s.p.id + ' · ' + s.t.k);
  }
  S.dkW = null; dk.classList.add('dosopen'); box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
}
function dkCallEnd(keepBox) {
  var dk = document.getElementById('dk'), box = document.getElementById('dkDos');
  if (S.dkCall) S.dkSig = (S.dkSig || 0) + 1;
  S.dkCall = null;
  if (dk) dk.classList.remove('offhook');
  if (!keepBox) { if (box) box.classList.remove('on'); if (dk) dk.classList.remove('dosopen'); }
  dkRingSchedule(60000);
}

/* ---------------- Yomg'ir (canvas) va chaqmoq ---------------- */
function dkRainStart() {
  var cv = document.getElementById('dkRain'); if (!cv || cv._run) return; cv._run = 1;
  var W = 200, H = 150, dpr = 2; cv.width = W * dpr; cv.height = H * dpr;
  var c = cv.getContext('2d'); c.scale(dpr, dpr);
  var streaks = [], drops = [], i, still = dkLite();
  for (i = 0; i < 60; i++) streaks.push({ x: Math.random() * W, y: Math.random() * H, l: 7 + Math.random() * 12, v: 6 + Math.random() * 5 });
  for (i = 0; i < 22; i++) drops.push({ x: Math.random() * W, y: Math.random() * H, r: .7 + Math.random() * 1.9, v: Math.random() < .35 ? .3 + Math.random() * 1.1 : 0 });
  var last = 0;
  function frame(ts) {
    if (!document.body.contains(cv)) return;
    if (!still) { requestAnimationFrame(frame); if (ts - last < 30) return; last = ts; }
    c.clearRect(0, 0, W, H);
    c.strokeStyle = 'rgba(170,200,235,.3)'; c.lineWidth = .8; c.beginPath();
    streaks.forEach(function (s) { c.moveTo(s.x, s.y); c.lineTo(s.x - 1.5, s.y + s.l); if (!still) { s.y += s.v; s.x -= .25; if (s.y > H) { s.y = -s.l; s.x = Math.random() * W; } } });
    c.stroke();
    drops.forEach(function (d) {
      if (d.v && !still) { d.y += d.v; if (d.y > H + 4) { d.y = -4; d.x = Math.random() * W; } c.strokeStyle = 'rgba(200,220,245,.16)'; c.lineWidth = d.r * .9; c.beginPath(); c.moveTo(d.x, d.y - 14); c.lineTo(d.x, d.y); c.stroke(); }
      c.fillStyle = 'rgba(210,228,250,.32)'; c.beginPath(); c.arc(d.x, d.y, d.r, 0, 6.3); c.fill();
      c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.arc(d.x - d.r * .35, d.y - d.r * .35, d.r * .35, 0, 6.3); c.fill();
    });
  }
  if (still) frame(0); else requestAnimationFrame(frame);
}
function dkFlash() {
  var dk = document.getElementById('dk'); if (!dk) return;
  dk.classList.remove('flash'); void dk.offsetWidth; dk.classList.add('flash');
  setTimeout(function () { dk.classList.remove('flash'); }, 1100);
}
function dkFlashSchedule(ms) {
  clearTimeout(_dkFlashT); if (dkLite() || !dkHas('flash') || !dkHas('win')) return;
  _dkFlashT = setTimeout(function () {
    var dk = document.getElementById('dk'); if (!dk || S.page !== 'suspects') return;
    if (!document.hidden) dkFlash();
    dkFlashSchedule();
  }, ms || 9000 + Math.random() * 14000);
}

/* ---------------- Parallaks ---------------- */
var _dkPx = null, _dkPe = null;
document.addEventListener('mousemove', function (e) {
  var dk = document.getElementById('dk'); if (!dk || dkLite() || !dkHas('parallax')) return;
  _dkPe = e; if (_dkPx) return;
  _dkPx = requestAnimationFrame(function () {
    _dkPx = null; var r = dk.getBoundingClientRect(), ev = _dkPe;
    var inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    var x = inside ? ((ev.clientX - r.left) / r.width) * 2 - 1 : 0, y = inside ? ((ev.clientY - r.top) / r.height) * 2 - 1 : 0;
    dk.style.setProperty('--px', x.toFixed(3)); dk.style.setProperty('--py', y.toFixed(3));
  });
});

/* ---------------- Kirish sahnasi ---------------- */
function dkIntroWanted() {
  if (dkAtm() !== 'full' || !dkHas('intro') || S.dkOpen != null || S.dkW) return false;
  try { if (sessionStorage.getItem('vulqon.intro')) return false; sessionStorage.setItem('vulqon.intro', '1'); } catch (e) { }
  return true;
}
function dkIntroEnd() { var dk = document.getElementById('dk'); if (dk && dk.classList.contains('intro')) { dk.classList.remove('intro'); return true; } return false; }

/* ---------------- Sahna ishga tushishi (deskRender dan) ---------------- */
function dkAtmStart() {
  var dk = document.getElementById('dk'); if (!dk) return;
  dkRainStart();
  var intro = dk.classList.contains('intro');
  if (intro) setTimeout(dkIntroEnd, 3400);
  dkFlashSchedule(intro ? 2600 : 6000 + Math.random() * 6000);
  S.dkCall = null;
  dkRingSchedule(intro ? 7000 : 5000);
}

/* ---------------- Ish stoli sozlamalari (Boshqaruv → Ko'rinish va stol sarlavhasidagi "Sozlash") ---------------- */
var DK_PARTS = [
  ['win', "Deraza va yomg'ir", "Devordagi deraza, tungi shahar, yomg'ir va jalyuzi soyasi", 'map'],
  ['pc', 'Kompyuter', "Stol ustidagi monitor, ekranda IIV logotipi; bosilsa SI yordamchi", 'cpu'],
  ['flash', 'Chaqmoq', "Deraza yoqilganda: vaqti-vaqti bilan xona yorishadi", 'zap'],
  ['board', 'Gipotezalar doskasi', "Ish kartalari, qizil iplar va stikerlar; bosilsa katta doska ochiladi", 'share'],
  ['phone', 'Telefon va SI signallari', "Yangi trigger kelganda jiringlaydi", 'phone'],
  ['watch', 'Kuzatuvdagilar fotolari', 'Bosilsa kuzatuv kartasi ochiladi', 'eye'],
  ['notes', 'Stikerlar', "Tasdiq kutmoqda, Xavf ro'yxati", 'clipPaper'],
  ['bulb', 'Osilgan lampochka', "Yorug'likni yoqish / o'chirish", 'sun'],
  ['decor', 'Mayda buyumlar', 'Kofe izi, ruchka, lupa', 'search'],
  ['parallax', 'Parallaks', 'Sichqonchaga qarab chuqurlik effekti', 'layers'],
  ['intro', 'Kirish sahnasi', 'Sessiyada bir marta: chiroq yonadi, papkalar tushadi', 'sparkles']
];
function dkOffList() { var v = (typeof uiGet === 'function' && uiGet().dkOff) || ''; return v === 'none' ? [] : v.split(',').filter(Boolean); }
function dkHas(k) { return dkOffList().indexOf(k) < 0; }
function dkSettingsBody() {
  var u = uiGet(), off = dkOffList(), rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var opt = function (k, v, ic, t, d) { return '<button class="fontc ' + ((u[k] || (k === 'atm' ? 'full' : 'list')) === v ? 'on' : '') + '" data-act="dkSet" data-k="' + k + '" data-v="' + v + '"><span class="fontc-aa">' + icon(ic, 22) + '</span><b>' + t + '</b><span>' + esc(d) + '</span></button>'; };
  return '<div class="dkset">' +
    '<div class="dkset-h">' + icon('folder', 15) + ' Ish stoliga kirganda ochiladigan ko\'rinish</div>' +
    '<div class="dkset-g2">' + opt('deskStart', '3d', 'folder', 'Stol (3D)', 'Papkalar stol ustida, noir sahna') + opt('deskStart', 'list', 'list', 'Jadval', "Chapda ishlar ro'yxati, markazda ish tafsiloti") + '</div>' +
    '<div class="dkset-h">' + icon('layers', 15) + ' 3D stol qanday ochilsin</div>' +
    '<div class="dkset-g2">' + opt('dkFs', 'normal', 'panel', 'Oddiy', 'Menyu va yuqori panel bilan, sahifa ichida') + opt('dkFs', 'full', 'layers', "To'liq ekran", "Faqat 3D stol butun ekranda · Esc yoki F — chiqish") + '</div>' +
    '<div class="dkset-h">' + icon('volcano', 15) + ' Atmosfera' + (rm ? ' <span class="muted small">· tizimda "kamroq harakat" yoqilgan — yengil rejim avtomatik</span>' : '') + '</div>' +
    '<div class="dkset-g3">' + opt('atm', 'full', 'sparkles', "To'liq", 'Barcha animatsiyalar') + opt('atm', 'lite', 'gauge', 'Yengil', 'Harakatsiz, kuchsiz kompyuterlar uchun') + opt('atm', 'off', 'x', "O'chiq", "Yomg'ir, chaqmoq va qo'ng'iroqlarsiz") + '</div>' +
    '<div class="dkset-h">' + icon('grid', 15) + ' Stoldagi elementlar <span class="muted small">· ' + (DK_PARTS.length - off.length) + ' / ' + DK_PARTS.length + ' yoqilgan</span><span class="sp"></span><button class="btn btn-sm" data-act="dkSet" data-k="partsAll">Hammasini yoqish</button></div>' +
    '<div class="dkparts">' + DK_PARTS.map(function (p) { var on = off.indexOf(p[0]) < 0; return '<button class="dkpart ' + (on ? 'on' : '') + '" data-act="dkSet" data-k="part" data-v="' + p[0] + '" aria-pressed="' + on + '"><span class="dkp-ic">' + icon(p[3], 16) + '</span><span class="dkp-t"><b>' + esc(p[1]) + '</b><small>' + esc(p[2]) + '</small></span><i class="dkp-sw"></i></button>'; }).join('') + '</div></div>';
}
GA.dkSettings = function () { openModal(modalHead('Ish stoli sozlamalari', 'sliders') + '<div class="modal-b" id="dkSetB">' + dkSettingsBody() + '</div><div class="modal-f"><span class="small muted">Sozlamalar shu foydalanuvchi uchun saqlanadi</span><span class="sp"></span><button class="btn btn-pri" data-act="close">Tayyor</button></div>', { wide: 1 }); };
GA.dkSet = function (el) {
  var k = el.dataset.k, v = el.dataset.v;
  if (k === 'part') { var off = dkOffList(), i = off.indexOf(v); if (i >= 0) off.splice(i, 1); else off.push(v); uiSet('dkOff', off.length ? off.join(',') : 'none'); }
  else if (k === 'partsAll') uiSet('dkOff', 'none');
  else uiSet(k, v);
  addAudit("Ish stoli sozlamasini o'zgartirdi", k + (v ? ' → ' + v : ''));
  var b = document.getElementById('dkSetB'); if (b) b.innerHTML = dkSettingsBody();
  if (S.page === 'suspects' || S.page === 'appearance') { S.dkCall = null; rerender(); }
};

/* ---------------- Devordagi kompyuter (monitor + IIV logotipi) ---------------- */
// Rasmiy logotip fayli qo'yilsa (masalan assets/iiv_logo.png), shu yo'lni yozing — aks holda stillashtirilgan emblema chiziladi
var DK_LOGO_URL = null;
function dkEmblem(sz) {
  if (DK_LOGO_URL) return '<img src="' + DK_LOGO_URL + '" alt="IIV" style="width:' + sz + 'px;height:' + sz + 'px;object-fit:contain">';
  return '<svg viewBox="0 0 120 120" width="' + sz + '" height="' + sz + '"><defs>' +
    '<linearGradient id="emG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F6D77A"/><stop offset="1" stop-color="#B88A2E"/></linearGradient>' +
    '<linearGradient id="emS" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1F5FBF"/><stop offset=".55" stop-color="#123E82"/><stop offset="1" stop-color="#0B2A5C"/></linearGradient>' +
    '<path id="emArc" d="M60 60 m-46 0 a46 46 0 1 1 92 0"/><path id="emArc2" d="M60 60 m-50 0 a50 50 0 0 0 100 0"/></defs>' +
    '<circle cx="60" cy="60" r="57" fill="#0B1E3F" stroke="url(#emG)" stroke-width="3"/><circle cx="60" cy="60" r="40" fill="none" stroke="url(#emG)" stroke-width="1.2"/>' +
    '<text font-size="8.2" font-weight="700" fill="#F6D77A" letter-spacing="1.2" font-family="Arial, sans-serif"><textPath href="#emArc" startOffset="50%" text-anchor="middle">ICHKI ISHLAR VAZIRLIGI</textPath></text>' +
    '<text font-size="7" font-weight="700" fill="#F6D77A" letter-spacing="1" font-family="Arial, sans-serif"><textPath href="#emArc2" startOffset="50%" text-anchor="middle">O\'ZBEKISTON RESPUBLIKASI</textPath></text>' +
    '<path d="M60 26 L84 34 L84 58 C84 74 73 86 60 92 C47 86 36 74 36 58 L36 34 Z" fill="url(#emS)" stroke="url(#emG)" stroke-width="2.2"/>' +
    '<path d="M60 38 L63.5 47.5 L73.5 47.8 L65.6 54 L68.4 63.6 L60 58 L51.6 63.6 L54.4 54 L46.5 47.8 L56.5 47.5 Z" fill="url(#emG)"/>' +
    '<text x="60" y="80" text-anchor="middle" font-size="11" font-weight="800" fill="#F6D77A" font-family="Arial, sans-serif" letter-spacing="1.5">IIV</text>' +
    '</svg>';
}
function dkMonitor() {
  // Real foto (assets/pc/monitor.png, CC BY-SA 4.0 — CREDITS.md); ekran ustiga IIV qatlami ekran chegarasiga moslab qo'yiladi
  return '<button class="dk-pc" data-act="dkPc" data-tip="SI yordamchini ochish" aria-label="Kompyuter — SI yordamchi">' +
    '<img class="dk-pcimg" src="assets/pc/monitor.png" alt="" draggable="false">' +
    '<div class="dk-pcscr"><div class="dk-pcin">' + dkEmblem(70) + '<b>LAVA</b><span>Tezkor qidiruv maxsus axborot tizimi</span><i class="dk-pcbar"><u></u></i><small>' + esc(me().user) + ' · sessiya faol<em>_</em></small></div><div class="dk-pcscan"></div><i class="dk-pcgloss"></i></div></button>';
}
GA.dkPc = function () { if (allowed('chat')) go('chat'); };
