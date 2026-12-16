/* ==========================================================================
   Ish stoli (3D) — GIPOTEZALAR DOSKASI.
   Devordagi probka doska bosilsa, sahnada katta doska ochiladi: ish bo'yicha
   gumonlanuvchi fotolari, dalillar, guvohlar, vaqt va joy kartalari, qo'lda
   yoziladigan eslatmalar. Kartalarni sudrab joylashtirish, orasiga qizil ip
   tortish (kartaning qizil nuqtasini, so'ng boshqasinikini bosish), ip rangini
   o'zgartirish, stiker yopishtirish mumkin. Har ish uchun holat localStorage'da
   (vulqon.board.<ish>) saqlanadi. Gumonlanuvchi "TASDIQLANDI" deb belgilansa,
   ishni "Ochildi" deb belgilash mumkin — papkaga muhr bosiladi.
   ========================================================================== */
var HB_W = 1000, HB_H = 560;
var HB_KW = { sus: 112, ev: 158, wit: 146, time: 158, place: 166, note: 150 };
// Ip ranglari (sahna palitrasi): birinchisi — standart qizil ip
var HB_TC = [['#C3242B', 'Qizil'], ['#2F5FD0', "Ko'k"], ['#1E8E4E', 'Yashil'], ['#E0A21B', 'Sariq'], ['#7C3AED', 'Binafsha'], ['#2A2A2A', 'Qora']];
function hbThColor(t) { return t[2] || HB_TC[0][0]; }
var HB_ST = [['main', 'ASOSIY VERSIYA', 'hb-st-main'], ['ok', 'TASDIQLANDI', 'hb-st-ok'], ['chk', 'TEKSHIRILSIN', 'hb-st-chk'], ['alibi', 'ALIBI', 'hb-st-alibi'], ['q', '?', 'hb-st-q']];

/* ---------------- Ma'lumot ---------------- */
function hbCase(id) { return D.CASES.filter(function (c) { return c.id === id; })[0] || D.CASES[0]; }
// Ish bo'yicha doskaga qo'yish mumkin bo'lgan barcha kartalar
function hbItems(c) {
  var q = inqState(c.id), out = [];
  c.suspects.forEach(function (s, i) { out.push({ k: 'sus', ref: i, t: s.name, d: s.conf ? s.conf + '%' : '' }); });
  out.push({ k: 'place', ref: 0, t: c.place, d: D.RG[c.region].short + ', ' + c.district });
  q.evidence.forEach(function (e, i) { out.push({ k: 'ev', ref: i, t: e[0], d: e[2] }); });
  q.people.forEach(function (p, i) { out.push({ k: 'wit', ref: i, t: p[0], d: p[1] }); });
  c.chrono.forEach(function (t, i) { out.push({ k: 'time', ref: i, t: t[1], d: t[0] }); });
  return out;
}
function hbKey(k, ref) { return k + ':' + ref; }
// Birinchi ochilishdagi namunaviy holat: asosiy versiya va unga olib boruvchi iplar
function hbSeed(c) {
  var R = prng(hashCode('hb' + c.id)), rot = function () { return Math.round((R() - .5) * 8); }, cards = [], th = [];
  var add = function (k, ref, x, y, st) { var id = k + ref; cards.push({ id: id, k: k, ref: ref, x: x, y: y, r: rot(), st: st || [] }); return id; };
  var s0 = add('sus', 0, 90, 60, ['main']), s1 = c.suspects[1] ? add('sus', 1, 250, 40, ['q']) : null;
  if (c.suspects[2]) add('sus', 2, 40, 300, ['alibi']);
  var pl = add('place', 0, 440, 210), e0 = add('ev', 0, 640, 60), t1 = c.chrono[1] ? add('time', 1, 770, 300) : null;
  var e1 = add('ev', 1, 420, 400);
  cards.push({ id: 'n1', k: 'note', ref: 0, x: 790, y: 90, r: 5, st: [], txt: 'Asosiy versiya: ' + c.suspects[0].name + '?' });
  th.push([s0, pl], [pl, e0, '#2F5FD0'], [s0, e1]); if (t1) th.push([pl, t1, '#E0A21B']); if (s1) th.push([s1, pl, '#7C3AED']);
  return { cards: cards, th: th };
}
function hbLoad(cid) { var v = null; try { v = JSON.parse(store('board.' + cid) || 'null'); } catch (e) { } return v && v.cards ? v : hbSeed(hbCase(cid)); }
function hbSave() { if (!S.hb) return; store('board.' + S.hb.c, JSON.stringify(S.hb.b)); store('board.last', S.hb.c); }
function hbCard(id) { return S.hb.b.cards.filter(function (x) { return x.id === id; })[0]; }
// "Ochildi" deb belgilangan ishlar sahifa qayta yuklanganda ham saqlanadi
// (store() app.js'da aniqlanadi, shu sabab yuklanishda kalit to'g'ridan-to'g'ri o'qiladi)
(function () { var L = []; try { L = JSON.parse(localStorage.getItem('vulqon.solved') || '[]'); } catch (e) { } D.CASES.forEach(function (c) { if (L.indexOf(c.id) >= 0) c.status = 'Ochildi'; }); })();

/* ---------------- Kartalar ---------------- */
function hbCardHtml(c, k, mini) {
  var q = inqState(c.id), st = (k.st || []).map(function (s) { var m = HB_ST.filter(function (x) { return x[0] === s; })[0]; return m ? '<em class="hb-st ' + m[2] + '"' + (mini ? '' : ' data-hbst="' + s + '" data-tip="Stikerni olib tashlash"') + '>' + m[1] + '</em>' : ''; }).join('');
  var sel = S.hb && !mini && (S.hb.sel === k.id || S.hb.pick === k.id), inner = '';
  if (k.k === 'sus') { var s = c.suspects[k.ref]; if (!s) return ''; inner = '<div class="hb-ph">' + dkFace(s) + '</div><b>' + esc(s.name) + '</b><span>' + s.age + ' yosh' + (s.conf ? ' · ' + s.conf + '%' : '') + '</span>'; }
  else if (k.k === 'place') inner = '<div class="hb-h">' + icon('pin', 13) + ' Hodisa joyi</div><b>' + esc(c.place) + '</b><span>' + esc(D.RG[c.region].short + ', ' + c.district) + '</span>';
  else if (k.k === 'ev') { var e = q.evidence[k.ref]; if (!e) return ''; inner = '<div class="hb-h">' + icon('search', 13) + ' Dalil</div><b>' + esc(e[0]) + '</b><span>' + esc(e[1]) + ' · ' + esc(e[2]) + '</span>'; }
  else if (k.k === 'wit') { var p = q.people[k.ref]; if (!p) return ''; inner = '<div class="hb-h">' + icon('user', 13) + ' ' + esc(p[1]) + '</div><b>' + esc(p[0]) + '</b>'; }
  else if (k.k === 'time') { var t = c.chrono[k.ref]; if (!t) return ''; inner = '<div class="hb-h">' + icon('clock', 13) + ' ' + esc(t[0]) + '</div><b>' + esc(t[1]) + '</b>'; }
  else if (k.k === 'note') inner = mini ? '<p>' + esc(k.txt || '') + '</p>' : '<textarea data-hbnote="' + k.id + '" rows="4" placeholder="Fikringizni yozing…" spellcheck="false">' + esc(k.txt || '') + '</textarea>';
  return '<div class="hb-c hb-' + k.k + (sel ? ' sel' : '') + (S.hb && S.hb.drop === k.id && !mini ? ' drop' : '') + '"' + (mini ? '' : ' data-hbc="' + k.id + '"') + ' style="left:' + k.x + 'px;top:' + k.y + 'px;width:' + HB_KW[k.k] + 'px;--r:' + (k.r || 0) + 'deg">' + inner + st +
    (mini ? '' : '<button class="hb-x" data-act="hbDel" data-id="' + k.id + '" aria-label="Kartani olib tashlash" data-tip="Kartani olib tashlash">' + icon('x', 11) + '</button>') + '</div>';
}
function hbPin(k) { return [k.x + HB_KW[k.k] / 2, k.y + 6]; }
// Ip egri chizig'i: ikki to'g'nag'ich orasida biroz osilib turadi
function hbCurve(a, z) {
  var p = hbPin(a), r = hbPin(z), cx = (p[0] + r[0]) / 2, cy = (p[1] + r[1]) / 2 + Math.min(40, Math.abs(p[0] - r[0]) * .08 + 10);
  return { d: 'M' + p[0] + ',' + p[1] + ' Q' + cx + ',' + cy + ' ' + r[0] + ',' + r[1], mx: (p[0] + 2 * cx + r[0]) / 4, my: (p[1] + 2 * cy + r[1]) / 4 };
}
function hbCardIn(b, id) { return b.cards.filter(function (x) { return x.id === id; })[0]; }
function hbThreads(b, mini) {
  var h = !mini && S.hb;
  var out = b.th.map(function (t, i) {
    var a = hbCardIn(b, t[0]), z = hbCardIn(b, t[1]); if (!a || !z) return '';
    var cv = hbCurve(a, z);
    return '<path class="hb-t' + (h && h.newTh === i ? ' new' : '') + (h && h.selTh === i ? ' sel' : '') + '" d="' + cv.d + '" style="stroke:' + hbThColor(t) + '"/>' + (mini ? '' : '<path class="hb-th" d="' + cv.d + '" data-hbth="' + i + '" data-tip="Ipni bosing — rangini o\'zgartirish yoki o\'chirish"/>');
  }).join('');
  // tanlangan to'g'nag'ichdan sichqoncha ortidan cho'ziluvchi ip
  if (h && h.pick) out += '<path class="hb-rub" id="hbRub" d="" style="stroke:' + (h.color || HB_TC[0][0]) + '"/>';
  return out;
}
function hbPins(b, mini) {
  var h = !mini && S.hb;
  return b.cards.map(function (k) {
    var p = hbPin(k), on = h && h.pick === k.id, tg = h && h.pick && h.pick !== k.id;
    return '<i class="hb-pin' + (on ? ' on' : '') + (tg ? ' target' : '') + '"' + (mini ? '' : ' data-hbpin="' + k.id + '" data-tip="' + (tg ? 'Shu kartaga ulash' : on ? 'Bekor qilish' : 'Ip ulash: bosing, so\'ng boshqa kartaning qizil nuqtasini bosing') + '"') + ' style="left:' + p[0] + 'px;top:' + p[1] + 'px"></i>';
  }).join('');
}
function hbThPop(b) {
  var i = S.hb.selTh, t = i == null ? null : b.th[i]; if (!t) return '';
  var a = hbCardIn(b, t[0]), z = hbCardIn(b, t[1]); if (!a || !z) return '';
  var cv = hbCurve(a, z);
  return '<div class="hb-thpop" style="left:' + Math.round(cv.mx) + 'px;top:' + Math.round(cv.my) + 'px">' + HB_TC.map(function (c) { return '<button class="hb-sw' + (hbThColor(t) === c[0] ? ' on' : '') + '" style="background:' + c[0] + '" data-act="hbThColor" data-v="' + c[0] + '" aria-label="' + c[1] + '" data-tip="' + c[1] + '"></button>'; }).join('') +
    '<i></i><button class="hb-thdel" data-act="hbThDel" aria-label="Ipni o\'chirish" data-tip="Ipni o\'chirish">' + icon('x', 13) + '</button></div>';
}
function hbBoardInner(c, b, mini) { return '<svg class="hb-svg" viewBox="0 0 ' + HB_W + ' ' + HB_H + '">' + hbThreads(b, mini) + '</svg>' + b.cards.map(function (k) { return hbCardHtml(c, k, mini); }).join('') + hbPins(b, mini) + (mini ? '' : hbThPop(b)); }

/* ---------------- Devordagi kichik doska ---------------- */
dkBoard = function () {
  var cid = store('board.last') || D.CASES[0].id, c = hbCase(cid), b = hbLoad(c.id);
  return '<button class="dk-board hb-wall" data-act="hbOpen" data-c="' + c.id + '" aria-label="' + esc('Gipotezalar doskasi — ' + c.id) + '" data-tip="Gipotezalar doskasini ochish">' +
    '<div class="hb-mini" data-notr>' + hbBoardInner(c, b, true) + '</div><div class="dk-bcap">Gipotezalar · ' + esc(c.id.replace('J-2026-', '№ ')) + '</div></button>';
};

/* ---------------- Katta doska ---------------- */
function hbToolbar(c) {
  var h = S.hb, b = h.b, onIds = b.cards.map(function (k) { return k.k === 'note' ? '' : hbKey(k.k, k.ref); });
  var left = hbItems(c).filter(function (x) { return onIds.indexOf(hbKey(x.k, x.ref)) < 0; });
  var okSus = b.cards.some(function (k) { return k.k === 'sus' && (k.st || []).indexOf('ok') >= 0; }), solved = c.status === 'Ochildi';
  var cases = '<div class="hb-cases">' + D.CASES.map(function (x) { return '<button class="hb-case' + (x.id === c.id ? ' on' : '') + '" data-act="hbCase" data-c="' + x.id + '"><b>' + x.id.replace('J-2026-', '№ ') + '</b><span>' + esc(x.type) + '</span></button>'; }).join('') + '</div>';
  var sel = h.sel && hbCard(h.sel);
  var tools = '<div class="hb-tools">' +
    '<button class="hb-b" data-act="hbNote">' + icon('plus', 14) + ' Eslatma</button>' +
    '<button class="hb-b' + (h.tray ? ' on' : '') + '" data-act="hbTray">' + icon('folder', 14) + ' Ish materiallari <i>' + left.length + '</i></button>' +
    '<span class="hb-sp"></span>' +
    (sel ? '<div class="hb-sts"><span>Stiker:</span>' + HB_ST.map(function (s) { var on = (sel.st || []).indexOf(s[0]) >= 0; return '<button class="hb-st ' + s[2] + (on ? ' on' : '') + '" data-act="hbSticker" data-v="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' : '<span class="hb-tip">' + (h.pick ? 'Ikkinchi kartaning qizil nuqtasini bosing · Esc — bekor qilish' : h.selTh != null ? "Ip rangini tanlang yoki ipni o'chiring" : "Kartani sudrang · qizil nuqtani bosib, boshqa kartaning nuqtasiga ulang · ipni bosing — rangini o'zgartiring") + '</span>') +
    '<span class="hb-sp"></span>' +
    '<button class="hb-b" data-act="hbReset" data-tip="Namunaviy holatga qaytarish">' + icon('refresh', 14) + '</button>' +
    '<button class="hb-b" data-act="hbClear" data-tip="Doskani tozalash">' + icon('x', 14) + ' Tozalash</button>' +
    (solved ? '<span class="hb-solved">' + icon('check', 14) + ' Ish ochilgan</span>' : '<button class="hb-b hb-solve" data-act="hbSolve"' + (okSus ? '' : ' disabled data-tip="Avval gumonlanuvchi kartasiga TASDIQLANDI stikerini yopishtiring"') + '>' + icon('check', 14) + ' Ish ochildi</button>') +
    '<button class="hb-b hb-close" data-act="hbClose" aria-label="Yopish">' + icon('x', 16) + '</button></div>';
  var tray = h.tray ? '<div class="hb-tray">' + (left.length ? left.map(function (x) { return '<button class="hb-ti hb-ti-' + x.k + '" data-act="hbAdd" data-k="' + x.k + '" data-ref="' + x.ref + '"><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></button>'; }).join('') : '<div class="hb-tip">Barcha materiallar doskada</div>') + '</div>' : '';
  return cases + tools + tray;
}
function hbRender() {
  var box = document.getElementById('dkHb'); if (!box || !S.hb) return;
  var c = hbCase(S.hb.c);
  box.innerHTML = '<div class="hb-top">' + hbToolbar(c) + '</div><div class="hb-stage"><div class="hb-board' + (S.hb.pick ? ' picking' : '') + (S.hb.zoom ? ' zoom' : '') + '" id="hbBoard"><div class="hb-frame">' + hbBoardInner(c, S.hb.b) + '</div><div class="hb-cap">' + esc(c.id + ' · ' + c.type) + '<small>' + esc(c.art) + '</small></div></div></div>';
  hbFit(); S.hb.newTh = null; S.hb.drop = null; S.hb.zoom = false;
}
function hbDrawBoard() { var f = document.querySelector('#hbBoard .hb-frame'); if (f) f.innerHTML = hbBoardInner(hbCase(S.hb.c), S.hb.b); }
function hbFit() {
  var st = document.querySelector('#dkHb .hb-stage'), b = document.getElementById('hbBoard'); if (!st || !b) return;
  var s = Math.min((st.clientWidth - 20) / (HB_W + 28), (st.clientHeight - 16) / (HB_H + 60)); S.hb.s = Math.max(.35, Math.min(1.25, s));
  b.style.setProperty('--s', S.hb.s);
}
window.addEventListener('resize', function () { if (S.hb) hbFit(); });
function hbOpen(cid) {
  var dk = document.getElementById('dk'); if (!dk) return;
  if (S.dkOpen != null) dkClose(); if (S.dkW) dkWatchClose(); if (S.dkCall) dkCallEnd();
  var box = document.getElementById('dkHb');
  if (!box) { box = document.createElement('div'); box.className = 'dk-hb'; box.id = 'dkHb'; dk.appendChild(box); }
  S.hb = { c: cid, b: hbLoad(cid), sel: null, selTh: null, pick: null, tray: false, zoom: true, color: store('board.color') || HB_TC[0][0] };
  store('board.last', cid);
  dk.classList.add('hbopen'); hbRender(); void box.offsetWidth; box.classList.add('on');
  addAudit('Gipotezalar doskasini ochdi', cid);
}
function hbClose() {
  var dk = document.getElementById('dk'), box = document.getElementById('dkHb'); if (!S.hb) return;
  hbSave(); S.hb = null;
  if (box) box.classList.remove('on'); if (dk) dk.classList.remove('hbopen');
  var w = document.querySelector('.dk-board.hb-wall'); if (w) { var t = document.createElement('div'); t.innerHTML = dkBoard(); w.replaceWith(t.firstChild); }
}

/* ---------------- Sudrash va tanlash ---------------- */
var _hbDrag = null, _hbTapT = 0;
document.addEventListener('pointerdown', function (e) {
  if (!S.hb || e.button !== 0) return;
  var pin = e.target.closest('[data-hbpin]');
  if (pin) { e.preventDefault(); _hbTapT = Date.now(); hbPinTap(pin.dataset.hbpin); return; }
  var el = e.target.closest('[data-hbc]'); if (!el || e.target.closest('button, textarea, [data-hbst]')) return;
  var k = hbCard(el.dataset.hbc); if (!k) return;
  _hbDrag = { k: k, el: el, x0: e.clientX, y0: e.clientY, kx: k.x, ky: k.y, moved: false };
  el.setPointerCapture && el.setPointerCapture(e.pointerId); el.classList.add('drag'); e.preventDefault();
});
document.addEventListener('pointermove', function (e) {
  var d = _hbDrag;
  if (!d) { // tanlangan nuqtadan sichqonchagacha ip
    var rub = S.hb && S.hb.pick && document.getElementById('hbRub'), fr = rub && document.querySelector('#hbBoard .hb-frame'), pk = rub && hbCard(S.hb.pick);
    if (!rub || !fr || !pk) return;
    var R = fr.getBoundingClientRect(), s0 = S.hb.s || 1, p = hbPin(pk), x = (e.clientX - R.left) / s0, y = (e.clientY - R.top) / s0;
    rub.setAttribute('d', 'M' + p[0] + ',' + p[1] + ' Q' + ((p[0] + x) / 2) + ',' + ((p[1] + y) / 2 + 16) + ' ' + x + ',' + y);
    return;
  }
  var s = S.hb.s || 1, dx = (e.clientX - d.x0) / s, dy = (e.clientY - d.y0) / s;
  if (!d.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
  d.moved = true;
  d.k.x = Math.round(Math.max(0, Math.min(HB_W - HB_KW[d.k.k], d.kx + dx))); d.k.y = Math.round(Math.max(0, Math.min(HB_H - 60, d.ky + dy)));
  d.el.style.left = d.k.x + 'px'; d.el.style.top = d.k.y + 'px';
  var pe = document.querySelector('[data-hbpin="' + d.k.id + '"]'); if (pe) { var pp = hbPin(d.k); pe.style.left = pp[0] + 'px'; pe.style.top = pp[1] + 'px'; }
  var svg = document.querySelector('#hbBoard .hb-svg'); if (svg) svg.innerHTML = hbThreads(S.hb.b);
});
document.addEventListener('pointerup', function () {
  var d = _hbDrag; if (!d) return; _hbDrag = null; d.el.classList.remove('drag'); _hbTapT = Date.now();
  if (d.moved) { // ustiga chiqarish: oxirgi sudralgan karta eng yuqorida
    var L = S.hb.b.cards; L.splice(L.indexOf(d.k), 1); L.push(d.k); hbSave(); hbDrawBoard(); return;
  }
  hbTap(d.k.id);
});
function hbTap(id) {
  var h = S.hb;
  if (h.pick) { hbConnect(h.pick, id); return; } // ip ulanayotganda karta ustiga bosish ham qabul qilinadi
  h.sel = h.sel === id ? null : id; h.selTh = null; hbRender();
}
function hbPinTap(id) {
  var h = S.hb;
  if (!h.pick) { h.pick = id; h.sel = null; h.selTh = null; hbRender(); return; }
  if (h.pick === id) { h.pick = null; hbRender(); return; }
  hbConnect(h.pick, id);
}
function hbConnect(a, b) {
  var h = S.hb; h.pick = null;
  if (a === b) { hbRender(); return; }
  var ex = -1; h.b.th.forEach(function (t, i) { if ((t[0] === a && t[1] === b) || (t[0] === b && t[1] === a)) ex = i; });
  if (ex >= 0) { h.selTh = ex; hbRender(); return; } // bunday ip bor — uni tanlab, rang oynachasini ochamiz
  h.b.th.push([a, b, h.color]); h.newTh = h.b.th.length - 1; hbSave();
  addAudit('Gipotezalar doskasi: ip tortildi', h.c + ' · ' + hbLabel(hbCard(a)) + ' — ' + hbLabel(hbCard(b)));
  hbRender();
}
// Esc: avval tanlovni bekor qiladi; bekor qiladigan narsa bo'lmasa — false (doska yopiladi)
function hbCancel() { var h = S.hb; if (!h || (!h.pick && h.selTh == null && !h.sel)) return false; h.pick = null; h.selTh = null; h.sel = null; hbRender(); return true; }
function hbLabel(k) {
  var c = hbCase(S.hb.c), q = inqState(c.id);
  return !k ? '' : k.k === 'sus' ? c.suspects[k.ref].name : k.k === 'ev' ? q.evidence[k.ref][0] : k.k === 'wit' ? q.people[k.ref][0] : k.k === 'time' ? c.chrono[k.ref][0] : k.k === 'place' ? 'Hodisa joyi' : 'Eslatma';
}
document.addEventListener('input', function (e) {
  var t = e.target; if (!S.hb || !t.dataset || !t.dataset.hbnote) return;
  var k = hbCard(t.dataset.hbnote); if (k) { k.txt = t.value.slice(0, 160); hbSave(); }
});
document.addEventListener('click', function (e) {
  if (!S.hb) return;
  var th = e.target.closest('[data-hbth]');
  if (th) { var i = +th.dataset.hbth; S.hb.selTh = S.hb.selTh === i ? null : i; S.hb.sel = null; S.hb.pick = null; hbRender(); return; }
  var st = e.target.closest('[data-hbst]');
  if (st) { var k = hbCard(st.closest('[data-hbc]').dataset.hbc); k.st = (k.st || []).filter(function (x) { return x !== st.dataset.hbst; }); hbSave(); hbRender(); return; }
  if (Date.now() - _hbTapT > 350 && e.target.closest('.hb-stage') && !e.target.closest('[data-hbc], [data-hbpin], .hb-thpop') && (S.hb.sel || S.hb.pick || S.hb.selTh != null)) { S.hb.sel = null; S.hb.pick = null; S.hb.selTh = null; hbRender(); }
});

/* ---------------- Amallar ---------------- */
function hbAct(a, el) {
  var h = S.hb;
  if (a === 'hbOpen') { hbOpen(el.dataset.c); return true; }
  if (!h) return false;
  if (a === 'hbClose') { hbClose(); return true; }
  if (a === 'hbCase') { hbSave(); S.hb = { c: el.dataset.c, b: hbLoad(el.dataset.c), tray: h.tray, color: h.color, sel: null, selTh: null, pick: null }; store('board.last', el.dataset.c); hbRender(); return true; }
  if (a === 'hbThColor') {
    var tc = h.b.th[h.selTh]; if (!tc) return true;
    tc[2] = el.dataset.v; h.color = el.dataset.v; store('board.color', h.color); hbSave(); hbRender(); return true;
  }
  if (a === 'hbThDel') { if (h.b.th[h.selTh]) { h.b.th.splice(h.selTh, 1); addAudit('Gipotezalar doskasi: ip olib tashlandi', h.c); } h.selTh = null; hbSave(); hbRender(); return true; }
  if (a === 'hbTray') { h.tray = !h.tray; hbRender(); return true; }
  if (a === 'hbAdd') {
    var kk = el.dataset.k, ref = +el.dataset.ref, R = Math.random, k = { id: kk + ref, k: kk, ref: ref, x: Math.round(300 + R() * 360), y: Math.round(140 + R() * 220), r: Math.round((R() - .5) * 8), st: [] };
    h.b.cards.push(k); h.drop = k.id; hbSave(); hbRender(); return true;
  }
  if (a === 'hbNote') { var id = 'n' + Date.now().toString(36), n = { id: id, k: 'note', ref: 0, x: Math.round(380 + Math.random() * 200), y: Math.round(180 + Math.random() * 120), r: Math.round((Math.random() - .5) * 10), st: [], txt: '' }; h.b.cards.push(n); h.drop = id; hbSave(); hbRender(); var ta = document.querySelector('[data-hbnote="' + id + '"]'); if (ta) ta.focus(); return true; }
  if (a === 'hbDel') { var did = el.dataset.id; h.b.cards = h.b.cards.filter(function (x) { return x.id !== did; }); h.b.th = h.b.th.filter(function (t) { return t[0] !== did && t[1] !== did; }); if (h.sel === did) h.sel = null; h.selTh = null; h.pick = null; hbSave(); hbRender(); return true; }
  if (a === 'hbSticker') {
    var sk = hbCard(h.sel); if (!sk) return true; sk.st = sk.st || [];
    var v = el.dataset.v, i = sk.st.indexOf(v); if (i >= 0) sk.st.splice(i, 1); else { sk.st.push(v); addAudit('Gipotezalar doskasi: stiker «' + HB_ST.filter(function (x) { return x[0] === v; })[0][1] + '»', h.c + ' · ' + hbLabel(sk)); }
    hbSave(); hbRender(); return true;
  }
  if (a === 'hbReset') { h.b = hbSeed(hbCase(h.c)); h.sel = h.pick = h.selTh = null; hbSave(); hbRender(); return true; }
  if (a === 'hbClear') { h.b = { cards: [], th: [] }; h.sel = h.pick = h.selTh = null; h.tray = true; hbSave(); hbRender(); return true; }
  if (a === 'hbSolve') {
    var c = hbCase(h.c), ok = h.b.cards.filter(function (x) { return x.k === 'sus' && (x.st || []).indexOf('ok') >= 0; }).map(function (x) { return c.suspects[x.ref].name; });
    if (!ok.length) return true;
    openModal(modalHead('Ishni «Ochildi» deb belgilash', 'check') + '<div class="modal-b stack"><p><b>' + esc(c.id) + '</b> · ' + esc(c.type) + '</p><p class="small muted">Tasdiqlangan versiya: <b>' + esc(ok.join(', ')) + '</b>. Ish holati «Ochildi» ga o\'zgaradi va bu amal audit jurnaliga yoziladi.</p>' +
      '<div class="note warn">' + icon('scale', 16) + '<div>Doska — tahliliy vosita. Ish holati qonunda belgilangan tartibda, mas\'ul xodim qarori bilan o\'zgartiriladi.</div></div>' +
      '<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="hbSolveOk">' + icon('check', 15) + ' Tasdiqlash</button></div></div>');
    return true;
  }
  return false;
}
GA.hbSolveOk = function () {
  if (!S.hb) return closeOverlay();
  var c = hbCase(S.hb.c), L = []; try { L = JSON.parse(store('solved') || '[]'); } catch (e) { }
  if (L.indexOf(c.id) < 0) L.push(c.id); store('solved', JSON.stringify(L));
  c.status = 'Ochildi'; addAudit('Ish «Ochildi» deb belgilandi (gipotezalar doskasi)', c.id);
  closeOverlay(); hbClose(); S.dkStamp = c.id; rerender();
  setTimeout(function () { var dk = document.getElementById('dk'); if (dk) { dk.classList.add('thud'); setTimeout(function () { dk.classList.remove('thud'); }, 700); } }, 420);
  setTimeout(function () { S.dkStamp = null; }, 1600);
  toast(esc(c.id) + ': ish ochildi');
};

/* ---------------- Papkadagi "OCHILDI" muhri ---------------- */
(function () {
  var f0 = dkFolder;
  dkFolder = function (c, i) {
    var h = f0(c, i); if (c.status !== 'Ochildi') return h;
    return h.replace('<div class="dk-tie"></div>', '<div class="dk-bigstamp' + (S.dkStamp === c.id ? ' slam' : '') + '"><span>OCHILDI</span><small>' + esc(dmy(D.NOW)) + '</small></div><div class="dk-tie"></div>');
  };
  var r0 = P.suspects.render, a0 = P.suspects.act;
  P.suspects.render = function () { if (S.hb) S.hb = null; return r0.call(this); };
  P.suspects.act = function (a, el, e) { if (/^hb/.test(a) && deskMode() === '3d') return hbAct(a, el); return a0.call(this, a, el, e); };
})();
