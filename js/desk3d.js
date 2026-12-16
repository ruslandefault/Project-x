/* ==========================================================================
   ISH STOLI — 3D "noir" stol rejimi (CSS 3D, kutubxonasiz).
   Faol ishlar stol ustidagi papkalar ko'rinishida; papka tanlansa markazga
   keladi, muqovasi ochiladi va varaqlarini kitob kabi aylantirish mumkin.
   ========================================================================== */
var DK_W = 1040, DK_H = 640, DK_SPREADS = 3;
var DK_INK = { "Ro'yxatga olindi": '#1E3A8A', 'Aniqlov': '#A61B1B', 'Tergovga uzatildi': '#4C1D95', 'Ochildi': '#166534' };
var DK_POS = [[70, 150, -8], [300, 95, 4], [520, 170, -3], [735, 105, 8], [180, 360, 6], [470, 380, -6]];

function deskMode() { var m = null; try { m = sessionStorage.getItem('vulqon.desk'); } catch (e) { } return m || (typeof uiGet === 'function' && uiGet().deskStart) || 'list'; }
function deskSetMode(v) { try { sessionStorage.setItem('vulqon.desk', v); } catch (e) { } }
function deskToggle() {
  var m = deskMode();
  return '<div class="seg dk-seg"><button class="' + (m === 'list' ? 'on' : '') + '" data-act="dkMode" data-v="list">' + icon('list', 14) + ' Ro\'yxat</button><button class="' + (m === '3d' ? 'on' : '') + '" data-act="dkMode" data-v="3d">' + icon('folder', 14) + ' Stol (3D)</button></div><button class="btn btn-soft" data-act="dkSettings" data-tip="Stol sozlamalari: boshlang&#39;ich ko&#39;rinish, atmosfera, elementlar">' + icon('sliders', 16) + ' Sozlash</button>';
}
function dkFace(s) { var u = typeof FACE !== 'undefined' && FACE[s.id + s.name]; return u ? '<img src="' + u + '" alt="">' : portrait(s.id + s.name, { female: isFemale(s.name), age: s.age }); }
function dkPFace(p) { var u = typeof PFACE !== 'undefined' && PFACE[p.id]; return u ? '<img src="' + u + '" alt="">' : portrait(p.id + p.name, { female: isFemale(p.name), age: p.age }); }
function dkOfficer(c) { return D.OFFICERS[hashCode(c.id) % D.OFFICERS.length]; }

/* ---------------- Varaqlar mazmuni (A–F: 3 ta yoyilma) ---------------- */
function dkPage(title, body, n) { return '<div class="dk-pi"><div class="dk-ph">' + title + '</div>' + body + '<div class="dk-pn">— ' + n + ' —</div></div>'; }
function dkSheets(c) {
  var top = c.suspects[0], q = inqState(c.id), ink = DK_INK[c.status] || '#A61B1B';
  var kv = function (k, v) { return '<div class="dk-kv"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var A = dkPage('Ish varaqasi',
    '<div class="dk-clip"><div class="dk-photo">' + dkFace(top) + '</div><i class="dk-pclip"></i><span>Asosiy versiya · ' + top.conf + '%</span></div>' +
    kv('Ish raqami', c.id) + kv('JK moddasi', esc(c.art)) + kv('Turi', esc(c.type)) + kv('Sodir etilgan', c.time) + kv('Hudud', esc(D.RG[c.region].short + ', ' + c.district)) + kv("Mas'ul xodim", esc(dkOfficer(c))) +
    '<div class="dk-stamp" style="--ink:' + ink + '">' + esc(c.status) + '</div>', 1);
  var B = dkPage('Hodisa tavsifi',
    '<p class="dk-p">' + esc(c.desc) + '</p><div class="dk-sub">Hodisa joyi</div><p class="dk-p">' + esc(c.place) + '</p>' +
    '<div class="dk-sub">Manbalar</div><div class="dk-src"><span><b>' + c.cams + '</b>kamera</span><span><b>' + c.wit + '</b>guvoh</span><span><b>' + c.appeals + '</b>murojaat</span></div>' +
    '<div class="dk-sub">SI xulosasi</div><p class="dk-p dk-hand">' + esc(top.name) + ' — ' + esc(top.note) + '</p>', 2);
  var C = dkPage('Gumonlanuvchilar',
    c.suspects.slice(0, 4).map(function (s, i) { var L = LVL[lvl(s.conf)]; return '<div class="dk-sus"><div class="dk-sph">' + dkFace(s) + '</div><div class="grow"><b>' + (i + 1) + '. ' + esc(s.name) + '</b><span>' + s.age + ' yosh · ' + esc(s.note) + '</span><div class="dk-bar"><i style="width:' + s.conf + '%;background:' + L.c + '"></i></div></div><em style="color:' + L.c + '">' + s.conf + '%</em></div>'; }).join(''), 3);
  var D2 = dkPage('Dalillar va guvohlar',
    '<div class="dk-sub">Ashyoviy dalillar</div>' + q.evidence.map(function (e) { var ok = e[2] === 'Olindi'; return '<div class="dk-li"><i class="' + (ok ? 'ok' : '') + '">' + (ok ? '✓' : '…') + '</i><div><b>' + esc(e[0]) + '</b><span>' + esc(e[1]) + ' · ' + esc(e[2]) + '</span></div></div>'; }).join('') +
    '<div class="dk-sub">Ko\'rsatma beruvchilar</div>' + q.people.map(function (p) { return '<div class="dk-li"><i>•</i><div><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + '</span></div></div>'; }).join(''), 4);
  var E = dkPage('Xronologiya', '<div class="dk-tl">' + c.chrono.map(function (t) { return '<div><time>' + t[0] + '</time><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div>', 5);
  var pend = c.suspects.filter(function (s) { return !s.status || s.status === 'pending'; }).length;
  var F = dkPage('Keyingi qadamlar',
    '<div class="dk-li"><i class="' + (pend ? '' : 'ok') + '">' + (pend ? '!' : '✓') + '</i><div><b>Rahbar tasdig\'i</b><span>' + (pend ? pend + ' ta natija ko\'rib chiqilmagan' : 'barcha natijalar ko\'rib chiqilgan') + '</span></div></div>' +
    '<div class="dk-li"><i>•</i><div><b>Profillarni o\'rganish</b><span>har bir profil asos ko\'rsatilib ochiladi va jurnalga yoziladi</span></div></div>' +
    '<div class="dk-li"><i>•</i><div><b>Gumonlanuvchilarni solishtirish</b><span>bir jadvalda yonma-yon</span></div></div>' +
    '<div class="dk-acts"><button class="btn btn-pri" data-act="dkFull">' + icon('folder', 15) + ' To\'liq jildni ochish</button><button class="btn" data-act="dkCmp">' + icon('layers', 15) + ' Solishtirish</button></div>' +
    '<div class="dk-sign">Mas\'ul: ' + esc(dkOfficer(c)) + '<i></i></div>', 6);
  return [A, B, C, D2, E, F];
}

function dkFolder(c, i) {
  var top = c.suspects[0], p = DK_POS[i % DK_POS.length], ink = DK_INK[c.status] || '#A61B1B', sh = dkSheets(c), urgent = lvl(top.conf) === 'high';
  return '<div class="dk-f" data-dk="' + i + '" style="--t:translate(' + p[0] + 'px,' + p[1] + 'px) rotateZ(' + p[2] + 'deg) scale(.58);--i:' + i + '" tabindex="0" aria-label="' + esc(c.id + ' ' + c.type) + ' jildini ochish">' +
    '<div class="dk-back"></div>' +
    '<div class="dk-sheet dk-base">' + sh[5] + '</div>' +
    '<div class="dk-pg" data-pg="2"><div class="fr dk-sheet">' + sh[3] + '</div><div class="bk dk-sheet">' + sh[4] + '</div></div>' +
    '<div class="dk-pg" data-pg="1"><div class="fr dk-sheet">' + sh[1] + '</div><div class="bk dk-sheet">' + sh[2] + '</div></div>' +
    '<div class="dk-cv"><div class="fr">' +
      '<div class="dk-tab">' + c.id.replace('J-2026-', '№ ') + '</div>' +
      '<div class="dk-org">O\'zbekiston Respublikasi IIV<br>Tezkor-qidiruv departamenti</div>' +
      '<div class="dk-title">Jinoiy ish</div><div class="dk-no">№ ' + c.id + '</div>' +
      '<div class="dk-line"><span>Turi</span><b>' + esc(c.type) + '</b></div><div class="dk-line"><span>Modda</span><b>' + esc(c.art) + '</b></div><div class="dk-line"><span>Hudud</span><b>' + esc(D.RG[c.region].short + ', ' + c.district) + '</b></div>' +
      '<div class="dk-cstamp" style="--ink:' + ink + '">' + esc(c.status) + '</div>' + (urgent ? '<div class="dk-urg">Shoshilinch</div>' : '') +
      '<div class="dk-cphoto"><div class="dk-photo">' + dkFace(top) + '</div><i class="dk-pclip"></i></div>' +
      '<div class="dk-tie"></div>' +
    '</div><div class="bk dk-sheet dk-inner">' + sh[0] + '</div></div>' +
  '</div>';
}

function deskRender(pg) {
  var cases = D.CASES, watch = dkWatchList().slice(0, 5);
  var pend = [].concat.apply([], cases.map(function (c) { return c.suspects.filter(function (s) { return !s.status || s.status === 'pending'; }); })).length;
  var dec = (dkHas('bulb') ? dkLantern() : '') + (dkHas('decor') ? '<div class="dk-dec dk-ring"></div><div class="dk-dec dk-ring r2"></div><div class="dk-dec dk-pen"></div><div class="dk-dec dk-mag"><i></i></div>' : '') + (dkHas('win') ? '<div class="dk-dec dk-blinds"></div>' : '') + (dkHas('pc') ? '<div class="dk-dec dk-pcpool"></div><div class="dk-dec dk-pcshadow"></div>' : '') +
    (!dkHas('notes') ? '' : '<button class="dk-dec dk-note" data-act="dkGo" data-to="pending" style="--r:-5deg"><b>Tasdiq kutmoqda</b><span>' + pend + ' ta natija</span><small>ro\'yxatda ko\'rish →</small></button>') +
    (allowed('risk-list') && dkHas('notes') ? '<button class="dk-dec dk-note pink" data-act="dkGo" data-to="risk-list" style="--r:4deg"><b>Xavf ro\'yxati</b><span>profilaktika</span><small>ochish →</small></button>' : '') +
    (allowed('watch') && dkHas('watch') ? '<div class="dk-dec dk-watch"><div class="dk-wt">Kuzatuvda · ' + dkWatchList().length + '</div>' + watch.map(function (p, i) { return '<button class="dk-pol" data-act="dkWatch" data-id="' + p.id + '" style="--r:' + [-7, 4, -2, 6, -4][i] + 'deg" title="' + esc(p.name) + ' — kuzatuv kartasi"><i class="dk-tape"></i><div class="dk-polimg">' + dkPFace(p) + '</div><span>' + esc(p.name.split(' ').slice(0, 2).join(' ')) + '</span></button>'; }).join('') + '</div>' : '') + (dkHas('phone') ? dkPhone() : '');
  var atm = dkAtm(), intro = dkIntroWanted();
  var html = pageHead(pg, deskToggle() + '<button class="btn btn-pri" data-act="export" data-f="PDF">' + icon('download', 16) + ' Hisobot (PDF)</button>') +
    '<div id="sec-dkw"></div><section class="dk atm-' + atm + (store('lamp') === 'off' && dkHas('bulb') ? ' lamp-off' : '') + (intro ? ' intro' : '') + '" id="dk">' +
      '<div class="dk-wall">' + (dkHas('win') ? '<div class="dk-moon"></div>' + dkWindow() : '') + (dkHas('board') ? dkBoard() : '') + '</div><div class="dk-vig"></div><div class="dk-flashov"></div>' +
      '<button class="dk-fsbtn" data-act="dkFs" title="' + (dkFsOn() ? 'To&#39;liq ekrandan chiqish (Esc)' : 'To&#39;liq ekran (F)') + '" aria-label="To&#39;liq ekran">' + icon(dkFsOn() ? 'x' : 'layers', 15) + '<span>' + (dkFsOn() ? 'Chiqish' : 'To&#39;liq ekran') + '</span></button>' +
      '<div class="dk-cap"><b>Inspektor ish stoli</b><span>' + cases.length + ' ta faol ish · ' + esc(me().user + ' · ' + me().pos) + '</span></div>' +
      (dkHas('bulb') ? dkBulb() : '') + '<div class="dk-fit"><div class="dk-desk" id="dkDesk">' + dec + cases.map(dkFolder).join('') + '</div></div>' +
      (dkHas('pc') ? '<div class="dk-monl">' + dkMonitor() + '</div>' : '') +
      '<div class="dk-dos" id="dkDos"></div>' +
      '<div class="dk-hint" id="dkHint">' + icon('folder', 14) + ' Papkani tanlang — u ochiladi · ← → varaqlash · Esc — stolga qaytarish</div>' +
      (intro ? '<div class="dk-intro"><button class="btn btn-sm" data-act="dkIntroSkip">O&#39;tkazib yuborish ' + icon('chevR', 14) + '</button></div>' : '') +
      '<div class="dk-hud" id="dkHud"><button class="btn btn-sm" data-act="dkNav" data-d="-1" aria-label="Oldingi varaq">' + icon('chevL', 15) + '</button><span id="dkPg">1 / ' + DK_SPREADS + '</span><button class="btn btn-sm" data-act="dkNav" data-d="1" aria-label="Keyingi varaq">' + icon('chevR', 15) + '</button><i></i><button class="btn btn-sm btn-pri" data-act="dkFull">' + icon('folder', 14) + ' To\'liq jild</button><button class="btn btn-sm" data-act="dkClose">' + icon('x', 14) + ' Stolga qaytarish</button></div>' +
    '</section>';
  setTimeout(function () { if (!S.dkFsAuto) { S.dkFsAuto = 1; if (uiGet().dkFs === 'full') dkFsSet(true); } dkFit(); if (S.dkOpen != null) dkOpen(S.dkOpen, true); else if (S.dkW) dkWatchOpen(S.dkW, true); dkAtmStart(); }, 0);
  return html;
}

/* ---------------- Boshqaruv ---------------- */
function dkFit() {
  var el = document.getElementById('dk'); if (!el) return;
  var fs = dkFsOn(), f = (el.clientWidth - 20) / (DK_W + 40);
  if (fs) f = Math.min(f, (window.innerHeight - 40) / (DK_H + DK_WALL));
  f = Math.min(fs ? 1.6 : 1.2, Math.max(.5, f));
  var wall = DK_WALL * f, h = DK_H * f + 40;
  el.style.setProperty('--fit', f); el.style.height = fs ? '' : Math.round(h + wall) + 'px';
  el.style.perspectiveOrigin = '50% ' + Math.round(wall + h * .2) + 'px';
}
window.addEventListener('resize', function () { if (S.page === 'suspects') dkFit(); });

/* ---------------- To'liq ekran: faqat 3D stol (menyu va sarlavha yashiriladi) ---------------- */
function dkFsOn() { return document.body.classList.contains('dk-fs'); }
function dkFsBtn() {
  var b = document.querySelector('.dk-fsbtn'), on = dkFsOn(); if (!b) return;
  b.innerHTML = icon(on ? 'x' : 'layers', 15) + '<span>' + (on ? 'Chiqish' : "To'liq ekran") + '</span>';
  b.title = on ? "To'liq ekrandan chiqish (Esc)" : "To'liq ekran (F)";
}
function dkFsSet(on) {
  if (on === dkFsOn()) return;
  document.body.classList.toggle('dk-fs', on);
  var d = document, fe = d.fullscreenElement || d.webkitFullscreenElement;
  try {
    if (on && !fe) { var r = d.documentElement, q = r.requestFullscreen || r.webkitRequestFullscreen; if (q) { var pr = q.call(r); if (pr && pr.catch) pr.catch(function () { }); } }
    if (!on && fe) { var x = d.exitFullscreen || d.webkitExitFullscreen; if (x) { var pr2 = x.call(d); if (pr2 && pr2.catch) pr2.catch(function () { }); } }
  } catch (e) { }
  dkFsBtn(); dkFit();
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
  document.addEventListener(ev, function () { if (!(document.fullscreenElement || document.webkitFullscreenElement) && dkFsOn()) dkFsSet(false); else dkFit(); });
});

function dkEl(i) { return document.querySelector('.dk-f[data-dk="' + i + '"]'); }
function dkOpen(i, instant) {
  var dk = document.getElementById('dk'), f = dkEl(i); if (!dk || !f) return;
  if (instant) dk.classList.add('dk-noanim');
  S.dkOpen = i; dk.classList.add('open'); f.classList.add('on');
  f.style.transform = 'translate(' + (DK_W / 2) + 'px,' + ((DK_H - 400 * 1.08) / 2) + 'px) translateZ(70px) scale(1.08)';
  var sp = instant && S.dkSp != null ? S.dkSp : 0;
  if (instant) { dkSpread(sp); void dk.offsetWidth; setTimeout(function () { dk.classList.remove('dk-noanim'); }, 30); }
  else { S.dkSp = -1; setTimeout(function () { if (S.dkOpen === i) dkSpread(0); }, 650); }
  addAudit && !instant && addAudit("Ish jildini stolda ochdi", D.CASES[i].id);
}
function dkSpread(n) {
  var f = dkEl(S.dkOpen); if (!f) return;
  n = Math.max(-1, Math.min(DK_SPREADS - 1, n)); S.dkSp = n;
  f.querySelector('.dk-cv').classList.toggle('turned', n >= 0);
  f.querySelector('[data-pg="1"]').classList.toggle('turned', n >= 1);
  f.querySelector('[data-pg="2"]').classList.toggle('turned', n >= 2);
  var l = document.getElementById('dkPg'); if (l) l.textContent = Math.max(1, n + 1) + ' / ' + DK_SPREADS;
}
function dkClose() {
  var dk = document.getElementById('dk'), i = S.dkOpen, f = dkEl(i); if (!dk || i == null) return;
  dkSpread(-1); S.dkOpen = null; S.dkSp = null;
  setTimeout(function () { f.classList.remove('on'); f.style.transform = ''; dk.classList.remove('open'); }, 550);
}

(function () {
  var sec0 = P.suspects.sections;
  Object.defineProperty(P.suspects, 'sections', { configurable: true, get: function () { return deskMode() === '3d' ? [['dkw', 'Ish stoli (3D)']] : sec0; } });
  var r0 = P.suspects.render, a0 = P.suspects.act, c0 = P.suspects.click;
  P.suspects.render = function () { if (deskMode() === '3d') return deskRender(this); S.dkFsAuto = 0; dkFsSet(false); return r0.call(this); };
  window.addEventListener('hashchange', function () { if (!/^#\/suspects($|[/?])/.test(location.hash)) { S.dkFsAuto = 0; dkFsSet(false); } });
  P.suspects.act = function (a, el, e) {
    if (a === 'dkFs') { dkFsSet(!dkFsOn()); return true; }
    if (a === 'dkMode') { deskSetMode(el.dataset.v); S.dkOpen = null; S.dkSp = null; rerender(); return true; }
    if (a === 'dkWatch') { dkWatchOpen(el.dataset.id); return true; }
    if (a === 'dkWClose') { dkWatchClose(); return true; }
    if (a === 'dkWStep') { var L = dkWatchList(), k = L.map(function (x) { return x.id; }).indexOf(S.dkW); dkWatchOpen(L[(k + (+el.dataset.d) + L.length) % L.length].id, true); return true; }
    if (a === 'dkWPage') { S.watchId = S.dkW; S.dkW = null; go('watch'); return true; }
    if (a === 'dkWProf') { GA.person({ dataset: { id: S.dkW } }); return true; }
    if (a === 'dkLamp') { var k2 = document.getElementById('dk'), off = k2.classList.toggle('lamp-off'); store('lamp', off ? 'off' : 'on'); k2.classList.remove('boot', 'swing'); void k2.offsetWidth; k2.classList.add('swing'); if (!off) { void k2.offsetWidth; k2.classList.add('boot'); setTimeout(function () { k2.classList.remove('boot'); }, 1000); } return true; }
    if (a === 'dkPhone') { if (S.dkCall) return true; dkCallOpen(); return true; }
    if (a === 'dkCallEnd') { dkCallEnd(); return true; }
    if (a === 'dkCallCard') { var pid = S.dkCall; dkCallEnd(true); dkWatchOpen(pid); return true; }
    if (a === 'dkBoard') { S.f.ocg = el.dataset.g; S.selNode = null; addAudit('Probka doskadan guruh aloqalarini ochdi', el.dataset.g); go('ocg'); return true; }
    if (a === 'dkIntroSkip') { dkIntroEnd(); return true; }
    if (a === 'dkNav') { dkSpread(S.dkSp + (+el.dataset.d)); return true; }
    if (a === 'dkClose') { dkClose(); return true; }
    if (a === 'dkFull' || a === 'dkCmp') { var c = D.CASES[S.dkOpen]; S.dkOpen = null; S.dkSp = null; S.selCase = c.id; S.caseTab = a === 'dkCmp' ? 'cmp' : 'overview'; go('case'); return true; }
    if (a === 'dkGo') {
      var to = el.dataset.to;
      if (to === 'pending') { deskSetMode('list'); rerender(); setTimeout(function () { var s = document.getElementById('sec-ipend'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); return true; }
      if (to === 'watch' && el.dataset.id) S.watchId = el.dataset.id;
      go(to); return true;
    }
    return a0 ? a0.call(this, a, el, e) : false;
  };
  P.suspects.click = function (e) {
    if (deskMode() !== '3d') return c0 ? c0.call(this, e) : false;
    if (e.target.closest('button,a,[data-act]')) return;
    var f = e.target.closest('.dk-f'); if (!f) return;
    var i = +f.dataset.dk;
    if (S.dkOpen == null) { dkOpen(i); return true; }
    if (S.dkOpen === i) { if (e.target.closest('.bk')) dkSpread(S.dkSp - 1); else if (e.target.closest('.fr, .dk-base')) dkSpread(S.dkSp + 1); return true; }
  };
})();

document.addEventListener('keydown', function (e) {
  if (S.page !== 'suspects' || deskMode() !== '3d' || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (S.hb) { if (e.key === 'Escape' && !document.querySelector('#overlay.on') && !hbCancel()) hbClose(); return; } // gipotezalar doskasi (js/desk_board.js)
  if (dkIntroEnd()) return;
  if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('#overlay.on')) { dkFsSet(!dkFsOn()); e.preventDefault(); return; }
  if (S.dkCall) { if (e.key === 'Escape') dkCallEnd(); return; }
  if (S.dkW) { if (e.key === 'Escape') dkWatchClose(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var b = document.querySelector('[data-act="dkWStep"][data-d="' + (e.key === 'ArrowRight' ? 1 : -1) + '"]'); if (b) b.click(); e.preventDefault(); } return; }
  if (S.dkOpen == null) { if (e.key === 'Escape' && dkFsOn()) { dkFsSet(false); return; } if (e.key === 'Enter' && document.activeElement.classList.contains('dk-f')) dkOpen(+document.activeElement.dataset.dk); return; }
  if (e.key === 'ArrowRight') { dkSpread(S.dkSp + 1); e.preventDefault(); }
  else if (e.key === 'ArrowLeft') { dkSpread(S.dkSp - 1); e.preventDefault(); }
  else if (e.key === 'Escape') dkClose();
});

/* ---------------- Shiftdan osilgan lampochka (bosilsa yoqiladi / o'chadi) ---------------- */
function dkLantern() { return '<div class="dk-dec dk-lglow"></div>'; }
function dkBulb() {
  return '<div class="dk-halo"></div><button class="dk-bulb" data-act="dkLamp" title="Chiroqni yoqish / o&#39;chirish" aria-label="Chiroqni yoqish yoki o&#39;chirish">' +
    '<svg viewBox="0 0 80 190" width="80" height="190"><defs>' +
      '<radialGradient id="blG" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#FFF6D8"/><stop offset=".45" stop-color="#FFD27A"/><stop offset="1" stop-color="#E89A3C"/></radialGradient>' +
      '<radialGradient id="blOff" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="rgba(255,255,255,.35)"/><stop offset=".6" stop-color="rgba(120,110,95,.25)"/><stop offset="1" stop-color="rgba(40,35,30,.45)"/></radialGradient>' +
      '<linearGradient id="blS" x1="0" x2="1"><stop offset="0" stop-color="#0c0c0c"/><stop offset=".45" stop-color="#4a4a4a"/><stop offset=".6" stop-color="#6a6a6a"/><stop offset="1" stop-color="#0c0c0c"/></linearGradient>' +
    '</defs>' +
    '<path d="M40 0 C41 30 39 60 40 92" fill="none" stroke="#151515" stroke-width="2.4"/>' +
    '<rect x="31" y="90" width="18" height="10" rx="2" fill="url(#blS)"/><rect x="29" y="99" width="22" height="22" rx="3" fill="url(#blS)"/>' +
    [104, 109, 114].map(function (y) { return '<line x1="29" y1="' + y + '" x2="51" y2="' + y + '" stroke="rgba(255,255,255,.12)" stroke-width="1"/>'; }).join('') +
    '<path class="bl-glass" d="M31 121 C31 128 14 136 14 156 C14 174 27 186 40 186 C53 186 66 174 66 156 C66 136 49 128 49 121 Z"/>' +
    '<path class="bl-fil" d="M36 122 L36 150 M44 122 L44 150 M36 150 Q38 160 40 150 Q42 160 44 150 M33 156 Q36 148 40 156 Q44 164 47 156" fill="none" stroke-width="1.3" stroke-linecap="round"/>' +
    '<ellipse cx="30" cy="150" rx="4" ry="11" fill="rgba(255,255,255,.35)" transform="rotate(14 30 150)"/>' +
    '</svg></button>';
}

/* ---------------- Kuzatuvdagilar: dosye kartasi ---------------- */
function dkWatchList() { return D.persons.filter(function (p) { return p.cat === 'watch'; }).sort(function (a, b) { return b.score - a.score; }); }
function dkWatchOpen(id, instant) {
  var dk = document.getElementById('dk'), box = document.getElementById('dkDos'), p = D.persons.filter(function (x) { return x.id === id; })[0]; if (!dk || !box || !p) return;
  if (S.dkOpen != null) return;
  var W = watchInfo(p), I = personInfo(p), L = LVL[lvl(p.score)], reg = D.RG[p.region], seen = (I.seen || [])[0], list = dkWatchList(), k = list.indexOf(p);
  var kv = function (a, b) { return '<div class="dk-kv"><span>' + a + '</span><b title="' + b + '">' + b + '</b></div>'; };
  var trLvl = { red: '#A61B1B', amber: '#B7791F', blue: '#1d3f8f' };
  S.dkW = id;
  box.innerHTML = '<div class="dk-dcard">' +
    '<div class="dk-dleft"><div class="dk-pol big" style="--r:-4deg"><i class="dk-tape"></i><div class="dk-polimg">' + dkPFace(p) + '</div><span>' + esc(p.name) + '</span></div>' +
      '<div class="dk-score" style="--c:' + L.c + '"><b>' + p.score + '</b><span>xavf balli · ' + L.t.toLowerCase() + '</span><div class="dk-bar"><i style="width:' + p.score + '%;background:' + L.c + '"></i></div></div>' +
      '<div class="dk-dstamp">Kuzatuvda · ' + W.day + '/' + W.len + ' kun</div></div>' +
    '<div class="dk-sheet dk-dsheet"><div class="dk-pi">' +
      '<div class="dk-ph">Kuzatuv kartasi <small>' + (k + 1) + ' / ' + list.length + '</small></div>' +
      '<div class="dk-dgrid"><div>' +
        kv('F.I.Sh.', esc(p.name)) + kv("Tug'ilgan", esc(I.birth) + ' · ' + p.age + ' yosh') + kv('Hudud', esc(reg.short + ', ' + p.district)) + kv('Manzil', esc(I.addr)) + kv('Telefon', esc(I.phone)) + kv('Bandligi', esc(I.work)) + (I.vehicle ? kv('Transport', esc(I.vehicle)) : '') +
      '</div><div>' +
        kv('Ruxsatnoma', esc(W.permit)) + kv('Boshlangan', esc(W.start)) + kv('Asos', esc(I.basis || 'Tezkor kuzatuv')) + kv("Mas'ul", esc(W.officer)) + kv('Nazorat', esc(W.prosecutor)) + kv('Prioritet', W.prio + ' · 30 kunda ' + (W.delta30 >= 0 ? '+' : '') + W.delta30) + kv('Xulq-atvor', esc(W.verdict[0])) +
      '</div></div>' +
      (seen ? '<div class="dk-sub">So\'nggi qayd etilish</div><p class="dk-p dk-hand">' + esc(seen.date + ' ' + seen.time) + ' · kamera ' + esc(seen.cam) + ' · ' + esc(seen.place) + '</p>' : '') +
      '<div class="dk-sub">So\'nggi triggerlar</div>' + (p.triggers || []).slice(0, 3).map(function (t) { var c = trLvl[t.lvl] || '#2a2218'; return '<div class="dk-li"><i style="color:' + c + ';border-color:' + c + '">!</i><div><b>' + esc(t.k) + ' · ' + esc(t.t) + '</b><span>' + esc(t.d) + '</span></div></div>'; }).join('') +
      '<div class="dk-sub">Rejadagi tadbir</div><p class="dk-p">' + esc(W.plan[0][0]) + ' — ' + esc(W.plan[0][1]) + ' (' + esc(W.plan[0][2]) + ')</p>' +
    '</div></div>' +
    '<div class="dk-dbar"><button class="btn btn-sm" data-act="dkWStep" data-d="-1" aria-label="Oldingi shaxs">' + icon('chevL', 15) + '</button><button class="btn btn-sm" data-act="dkWStep" data-d="1" aria-label="Keyingi shaxs">' + icon('chevR', 15) + '</button><i></i>' +
      '<button class="btn btn-sm btn-pri" data-act="dkWPage">' + icon('eye', 14) + ' Kuzatuv sahifasi</button><button class="btn btn-sm" data-act="dkWProf">' + icon('user', 14) + ' To\'liq profil</button><button class="btn btn-sm" data-act="dkWClose">' + icon('x', 14) + ' Stolga qaytarish</button></div>' +
  '</div>';
  dk.classList.add('dosopen');
  if (instant) { box.classList.add('on'); return; }
  box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
  addAudit('Kuzatuv kartasini ochdi', p.id);
}
function dkWatchClose() { var dk = document.getElementById('dk'), box = document.getElementById('dkDos'); S.dkW = null; if (box) box.classList.remove('on'); if (dk) dk.classList.remove('dosopen'); }
