/* ==========================================================================
   Sahifalar (2-qism): Shaxslar, Guruhlar, Integratsiya, Hujjatlar, AI, Boshqaruv
   ========================================================================== */
var GA = window.GA = window.GA || {}; // umumiy (global) amallar
var REV = { pending: ["Ko'rib chiqilmoqda", 'p-amber'], approved: ['Tasdiqlangan', 'p-green'], rejected: ['Rad etilgan', 'p-gray'], checked: ['Tekshirildi', 'p-blue'] };
function revPill(st) { var r = REV[st] || REV.pending; return pill(r[0], r[1]); }
function canReview() { return S.role === 'rahbar' || S.role === 'admin'; }
function reviewBtns(kind, id, st) {
  if (st && st !== 'pending') return '<span class="muted small">' + icon('check', 13) + ' ko\'rib chiqilgan</span>';
  if (!canReview()) return '<span class="muted small" data-tip="Natijani faqat mas\'ul rahbar yoki administrator tasdiqlaydi (TZ 4.1.14)">' + icon('lock', 13) + ' ruxsat yo\'q</span>';
  return '<div class="row" style="flex-wrap:nowrap;gap:6px"><button class="btn btn-sm btn-ok" data-act="rev" data-kind="' + kind + '" data-id="' + id + '" data-d="approved" data-tip="Tasdiqlash">' + icon('check', 14) + '</button><button class="btn btn-sm btn-no" data-act="rev" data-kind="' + kind + '" data-id="' + id + '" data-d="rejected" data-tip="Rad etish">' + icon('x', 14) + '</button></div>';
}
function findObj(kind, id) {
  if (kind === 'person') return D.persons.filter(function (p) { return p.id === id; })[0];
  if (kind === 'suspect') { var r; D.CASES.forEach(function (c) { c.suspects.forEach(function (s) { if (s.id === id) r = s; }); }); return r; }
  if (kind === 'dobj') return D.DOBJ.filter(function (o) { return o.id === id; })[0];
}
var LEGAL_NOTE = '<div class="note">' + icon('scale', 18) + '<div><b>Huquqiy maqom (TZ 4.1.14):</b> xavf ko\'rsatkichi xizmat-tahliliy xususiyatga ega va o\'z-o\'zidan tezkor-qidiruv tadbiri yoki profilaktik hisobga qo\'yish uchun asos bo\'lmaydi. Har bir natijani mas\'ul xodim ko\'rib chiqadi; avtomatik qaror qabul qilinmaydi.</div></div>';
GA.rev = function (el) {
  var o = findObj(el.dataset.kind, el.dataset.id), ok = el.dataset.d === 'approved';
  S.pendingRev = { kind: el.dataset.kind, id: el.dataset.id, d: el.dataset.d, drawer: !!el.closest('.drawer-p') };
  openModal(modalHead(ok ? 'Natijani tasdiqlash' : 'Natijani rad etish', ok ? 'check' : 'x') + '<div class="modal-b"><div class="row" style="margin-bottom:14px">' + avatar(o.name || o.id, 40) + '<div><b>' + esc(o.name || o.id) + '</b><div class="small muted">' + esc(el.dataset.id) + (o.score != null ? ' · xavf balli ' + o.score : o.conf != null ? ' · moslik ' + o.conf + '%' : o.idx != null ? ' · indeks ' + o.idx : '') + '</div></div></div>' +
    '<div class="field"><label>Qaror asosi (izoh) <span class="req">*</span></label><textarea class="inp" id="revC" autofocus placeholder="' + (ok ? "Masalan: omillar tasdiqlandi, profilaktik suhbat rejalashtirildi..." : "Masalan: ma'lumot eskirgan, omillar tasdiqlanmadi...") + '"></textarea><span class="hint">Qaror, xodim identifikatori, sana va vaqt audit jurnaliga yoziladi.</span></div></div>' +
    '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn ' + (ok ? 'btn-ok' : 'btn-no') + '" data-act="revOk">' + (ok ? 'Tasdiqlash' : 'Rad etish') + '</button></div>');
};
GA.revOk = function () {
  var pr = S.pendingRev, c = document.getElementById('revC').value.trim();
  if (c.length < 10) { document.getElementById('revC').classList.add('err'); toast('Izoh kamida 10 belgidan iborat bo\'lishi kerak', 'err'); return; }
  var o = findObj(pr.kind, pr.id); o.status = pr.d; o.reviewer = me().user; o.reviewedAt = '01.12.2026'; o.comment = c;
  addAudit(pr.d === 'approved' ? 'Natijani tasdiqladi' : 'Natijani rad etdi', pr.id);
  closeOverlay(); toast(pr.d === 'approved' ? 'Natija tasdiqlandi va jurnalga yozildi' : 'Natija rad etildi va jurnalga yozildi'); renderShell();
  if (pr.drawer && pr.kind === 'person') GA.person({ dataset: { id: pr.id } });
};
GA.person = function (el) {
  var p = findObj('person', el.dataset.id); if (!p) return;
  addAudit("Shaxs profilini ko'rdi", p.id);
  var sum = p.base;
  openDrawer('<div class="modal-h">' + avatar(p.name, 44) + '<div><h3>' + esc(p.name) + '</h3><div class="small muted">' + p.id + ' · JShShIR ' + p.pinfl + '</div></div><button class="icon-btn" style="margin-left:auto" data-act="close">' + icon('x', 18) + '</button></div>' +
    '<div class="modal-b stack">' +
    '<div class="row" style="gap:16px"><div class="ring" style="--v:' + p.score + ';--c:' + LVL[lvl(p.score)].c + '"><div>' + p.score + '</div></div><div class="stack" style="gap:6px"><div class="row">' + riskPill(p.score) + revPill(p.status) + '<span class="pill p-gray nd">' + D.CATS[p.cat] + '</span></div><div class="small muted">' + p.age + ' yosh · ' + esc(D.RG[p.region].short) + ', ' + esc(p.district) + ' · yangilangan ' + p.updated + '</div></div></div>' +
    LEGAL_NOTE +
    '<div><div class="b" style="margin-bottom:10px">Ball qanday hisoblangan (izohlanuvchi model)</div><div class="hbars">' +
    '<div class="hbar"><span class="nm">Bazaviy daraja (hudud, yosh guruhi)</span>' + bar(p.base, 40, '#94A3B8') + '<span class="v">+' + p.base + '</span></div>' +
    p.factors.map(function (f) { sum += f.pts; return '<div class="hbar" data-tip="Manba: ' + esc(f.src) + '"><span class="nm">' + esc(f.k) + ' <span class="muted" style="font-weight:500">· ' + esc(f.v) + '</span></span>' + bar(Math.abs(f.pts), 40, f.pts < 0 ? '#16A36A' : LVL[lvl(p.score)].c) + '<span class="v ' + (f.pts < 0 ? 't-green' : '') + '">' + (f.pts > 0 ? '+' : '−') + Math.abs(f.pts) + '</span></div>'; }).join('') +
    '</div><div class="small muted" style="margin-top:8px">Omillar vazni model v1.3 bo\'yicha; yakuniy ball 0–100 shkalaga normallashtirilgan. Tibbiy ma\'lumotlar xavf balliga kiritilmaydi.</div></div>' +
    '<div><div class="b" style="margin-bottom:6px">Ma\'lumot manbalari</div><div class="row">' + p.factors.map(function (f) { return '<span class="tag">' + icon('db', 12) + esc(f.src) + '</span>'; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join('') + '</div></div>' +
    '<div><div class="b">12 oylik dinamika</div>' + lineChart({ labels: D.MLABELS, h: 180, min: 0, max: 100, series: [{ name: 'Xavf balli', values: p.trend, color: LVL[lvl(p.score)].c, dots: 1 }] }) + '</div>' +
    '<div class="card" style="box-shadow:none"><div class="card-b"><div class="b" style="margin-bottom:8px">Ko\'rib chiqish</div>' + (p.status === 'pending' ? '<div class="small muted" style="margin-bottom:10px">Natija hali mas\'ul xodim tomonidan ko\'rib chiqilmagan.</div>' + (canReview() ? '<div class="row"><button class="btn btn-ok" data-act="rev" data-kind="person" data-id="' + p.id + '" data-d="approved">' + icon('check', 15) + ' Tasdiqlash</button><button class="btn btn-no" data-act="rev" data-kind="person" data-id="' + p.id + '" data-d="rejected">' + icon('x', 15) + ' Rad etish</button></div>' : '<div class="note warn">' + icon('lock', 16) + '<div>Sizning rolingizda tasdiqlash huquqi yo\'q.</div></div>') :
      '<dl class="kv"><dt>Qaror</dt><dd>' + revPill(p.status) + '</dd><dt>Xodim</dt><dd>' + esc(p.reviewer) + '</dd><dt>Sana</dt><dd>' + p.reviewedAt + '</dd><dt>Izoh</dt><dd style="font-weight:500">' + esc(p.comment) + '</dd></dl>') + '</div></div>' +
    '<div class="small muted">Shikoyat tartibi amaldagi qonunchilik asosida. Asossiz yoki muddati o\'tgan yozuvlar ro\'yxatdan chiqariladi va bu haqda jurnalda yozuv qoldiriladi.</div>' +
    '</div>');
};

/* ---------------- GUMONLANUVCHILARNI ANIQLASH ---------------- */
/* Gumonlanuvchi dalil belgilari (Ishlar va Ish jildida umumiy) */
function susEv(s) {
  var ev = function (on, txt, ic) { return '<span class="ev ' + (on ? 'on' : '') + '">' + icon(ic, 12) + txt + '</span>'; };
  return '<div class="row" style="gap:4px">' + (s.face ? ev(1, 'Yuz ' + s.face + '%', 'face') : '') + ev(s.geo, 'Hududda', 'pin') + ev(s.mo >= 0.7, 'Usul ' + Math.round(s.mo * 100) + '%', 'target') + ev(s.links >= 3, 'Aloqa ' + s.links, 'share') + (s.wit ? ev(s.wit >= 0.6, 'Guvoh ' + Math.round(s.wit * 100) + '%', 'eye') : '') + (s.dig ? ev(s.dig >= 0.6, 'Raqamli iz ' + Math.round(s.dig * 100) + '%', 'phone') : '') + '</div>';
}
var CASE_STEPS = ["Ro'yxatga olindi", 'Aniqlov', 'Tergovga uzatildi', 'Ochildi'];
/* ISHLAR — Ish stolining kirish nuqtasi: faol ishlar ro'yxati; ish bosilganda Ish jildi ochiladi */
P.suspects = {
  g: 'persons', title: 'Ishlar', ic: 'folder',
  sub: "Faol jinoyat ishlari: chapdan ishni tanlang — markazda ish tafsilotlari, SI gumonlanuvchilar reytingi va xronologiya",
  sections: [['ikpi', "Ko'rsatkichlar"], ['cases', 'Faol ishlar'], ['case', 'Ish tafsilotlari'], ['sus', 'Gumonlanuvchilar'], ['chrono', 'Xronologiya'], ['ipend', 'Tasdiq kutmoqda']],
  render: function () {
    var st = S.f.iSt || 'all', q = (S.f.iQ || '').toLowerCase();
    var all = D.CASES, sus = [].concat.apply([], all.map(function (c) { return c.suspects.map(function (s) { return { c: c, s: s }; }); }));
    var pend = sus.filter(function (x) { return !x.s.status || x.s.status === 'pending'; });
    var list = all.filter(function (c) { return (st === 'all' || c.status === st) && (!q || (c.id + ' ' + c.type + ' ' + c.place + ' ' + D.RG[c.region].short + ' ' + c.district + ' ' + c.suspects.map(function (s) { return s.name; }).join(' ')).toLowerCase().indexOf(q) >= 0); });
    var c = all.filter(function (x) { return x.id === S.selCase; })[0] || list[0] || all[0]; S.selCase = c.id;
    var kp = '<section class="card" id="sec-ikpi"><div class="card-b"><div class="mini-kpis">' +
      miniKpi('folder', all.length, 'Faol ishlar', 'orange') +
      miniKpi('users', sus.length, 'Gumonlanuvchilar (SI reytingi)', 'blue') +
      miniKpi('face', sus.filter(function (x) { return lvl(x.s.conf) === 'high'; }).length, 'Yuqori moslik · 67% dan yuqori', 'red') +
      miniKpi('clock', pend.length, "Rahbar tasdig'ini kutmoqda", 'amber') + '</div></div></section>';
    var chips = '<div class="row" style="gap:6px;margin-bottom:10px">' + [['all', 'Barchasi']].concat(CASE_STEPS.map(function (x) { return [x, x]; })).map(function (x) { var n = x[0] === 'all' ? all.length : all.filter(function (k) { return k.status === x[0]; }).length; return n || x[0] === 'all' ? '<button class="chip ' + (st === x[0] ? 'on' : '') + '" data-act="iSt" data-v="' + esc(x[0]) + '">' + esc(x[1]) + ' <span class="cnt">' + n + '</span></button>' : ''; }).join('') + '</div>';
    var cases = card({ id: 'cases', ic: 'file', title: 'Faol ishlar', sub: list.length + ' ta', body: '<input class="inp" id="iQ" placeholder="Ish raqami, tur, joy yoki shaxs..." value="' + esc(S.f.iQ || '') + '" style="width:100%;margin-bottom:10px">' + chips +
      '<div class="stack" style="gap:10px">' + (list.map(function (x) { var top = x.suspects[0]; return '<div class="case-card ' + (x.id === c.id ? 'on' : '') + '" data-case="' + x.id + '"><div class="top"><span class="mono b">' + x.id + '</span>' + pill(x.status, STATUS_TONE[x.status]) + '</div><b>' + esc(x.type) + '</b><span class="small muted">' + esc(D.RG[x.region].short + ', ' + x.district) + ' · ' + x.time + '</span><div class="row small" style="flex-wrap:nowrap"><div class="fstack">' + x.suspects.slice(0, 4).map(function (s) { return '<span>' + faceThumb(s, 24) + '</span>'; }).join('') + '</div><div class="grow" style="flex:1;min-width:0" data-tip="Eng yuqori SI mosligi">' + riskBar(top.conf) + '</div>' + '</div></div>'; }).join('') || '<div class="muted small" style="padding:10px">Filtr bo\'yicha ish topilmadi</div>') + '</div>' });
    var si = CASE_STEPS.indexOf(c.status);
    var det = card({ id: 'case', ic: 'pin', title: esc(c.type), sub: c.id + ' · ' + esc(c.art), right: pill(c.status, STATUS_TONE[c.status]) + '<button class="btn btn-sm btn-pri" data-act="openCase" data-id="' + c.id + '">' + icon('folder', 14) + ' Ish jildini ochish</button>',
      body: '<div class="g g-11" style="gap:20px"><dl class="kv"><dt>JK moddasi</dt><dd>' + esc(c.art) + '</dd><dt>Joy</dt><dd>' + esc(D.RG[c.region].short + ', ' + c.district) + ' · ' + esc(c.place) + '</dd><dt>Vaqt</dt><dd>' + c.time + '</dd><dt>Manbalar</dt><dd>' + c.cams + ' kamera · ' + c.wit + ' guvoh · ' + c.appeals + ' murojaat</dd><dt>Mas\'ul xodim</dt><dd>' + esc(D.OFFICERS[hashCode(c.id) % D.OFFICERS.length]) + '</dd></dl>' +
        '<div><div class="small muted b" style="margin-bottom:4px">Hodisa tavsifi</div><p style="font-size:13.5px;margin:0 0 12px">' + esc(c.desc) + '</p><div class="small muted b" style="margin-bottom:6px">Ish bosqichi</div><div class="isteps">' + CASE_STEPS.map(function (x, i) { return '<i class="' + (i < si ? 'done' : i === si ? 'cur' : '') + '" data-tip="' + esc(x) + '"></i>'; }).join('') + '</div><div class="small" style="margin-top:4px">' + esc(c.status) + '</div></div></div>' });
    var rate = card({ id: 'sus', ic: 'users', title: 'Gumonlanuvchilar reytingi', sub: 'SI tomonidan shakllantirilgan · qatorni bosing — shaxs kartasi', flush: 1, body: table([{ t: '#' }, { t: 'Shaxs' }, { t: 'Moslik', w: '18%' }, { t: 'Dalillar' }, { t: 'Holat' }, { t: 'Amal' }],
      c.suspects.map(function (s, i) { return '<tr class="click" data-sus="' + s.id + '"><td class="b muted">' + (i + 1) + '</td><td><div class="lbl">' + faceThumb(s, 40) + '<div>' + esc(s.name) + '<span class="sub2">' + s.age + ' yosh · ' + esc(s.note) + '</span></div></div></td><td>' + riskBar(s.conf) + '</td><td>' + susEv(s) + '</td><td>' + revPill(s.status) + '</td><td><div class="row" style="flex-wrap:nowrap;gap:6px"><button class="btn btn-sm" data-act="openProfile" data-id="' + s.id + '" data-tip="To&#39;liq profil (ish jildida)">' + icon('user', 14) + '</button>' + reviewBtns('suspect', s.id, s.status) + '</div></td></tr>'; })) });
    var chr = '<div class="g g-11" id="sec-chrono">' +
      card({ ic: 'clock', title: 'Vaqt xronologiyasi', body: '<div class="timeline">' + c.chrono.map(function (t) { return '<div class="tl"><time>' + t[0] + '</time><span class="dot"></span><p>' + esc(t[1]) + '</p></div>'; }).join('') + '</div>' }) +
      card({ ic: 'route', title: c.path ? 'Hodisa joyi va harakat yo\'nalishi' : 'Raqamli izlar', body: c.path ? cityMap({ scene: [c.x, c.y], sceneTip: c.place, routes: [{ pts: c.path, color: '#2F6BF0', tip: 'Gumonlanuvchining taxminiy yo\'nalishi (kameralar asosida)' }], labels: true }) : '<div class="note">' + icon('info', 18) + '<div>Masofaviy jinoyat — joylashuv o\'rniga bank o\'tkazmalari va IMEI izlari tahlil qilinadi. Batafsil Ish jildidagi gumonlanuvchi profilida.</div></div>' }) + '</div>';
    var pd = card({ id: 'ipend', ic: 'check', title: 'Tasdiq kutayotgan natijalar', sub: 'barcha ishlar bo\'yicha · moslik kamayishi tartibida', flush: 1, body: pend.length ? table([{ t: 'Shaxs' }, { t: 'Ish' }, { t: 'Moslik', w: '16%' }, { t: 'Dalillar' }, { t: 'Amal' }],
      pend.sort(function (a, b) { return b.s.conf - a.s.conf; }).map(function (x) { return '<tr class="click" data-sus="' + x.s.id + '"><td><div class="lbl">' + faceThumb(x.s, 32) + '<div>' + esc(x.s.name) + '<span class="sub2">' + x.s.age + ' yosh</span></div></div></td><td><a class="b" data-act="iPick" data-id="' + x.c.id + '" style="cursor:pointer">' + x.c.id + '</a><span class="sub2" style="display:block">' + esc(x.c.type) + '</span></td><td>' + riskBar(x.s.conf) + '</td><td>' + susEv(x.s) + '</td><td>' + reviewBtns('suspect', x.s.id, x.s.status) + '</td></tr>'; })) : '<div class="muted" style="padding:20px">' + icon('check', 14) + ' Barcha natijalar ko\'rib chiqilgan</div>' });
    return pageHead(this, deskToggle() + '<button class="btn btn-pri" data-act="export" data-f="PDF">' + icon('download', 16) + ' Hisobot (PDF)</button>') + kp +
      '<div class="g g-side"><div class="stack">' + cases + '</div><div class="stack">' + det +
      '<div class="note warn">' + icon('info', 18) + '<div>SI reytingi <b>ehtimoliy</b> (confidence score). Gumonlanuvchiga nisbatan har qanday chora faqat mas\'ul xodim qarori va qonunda belgilangan tartibda ko\'riladi.</div></div>' +
      rate + chr + pd + '</div></div>';
  },
  act: function (a, el) {
    if (a === 'iSt') { S.f.iSt = el.dataset.v; rerender(); return true; }
    if (a === 'iPick') { S.selCase = el.dataset.id; rerender(); setTimeout(function () { var s = document.getElementById('sec-case'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); return true; }
  },
  input: function (el) { if (el.id === 'iQ') { S.f.iQ = el.value; rerender(); var i = document.getElementById('iQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } return true; } },
  click: function (e) { if (e.target.closest('button,a,[data-act],input')) return; var t = e.target.closest('[data-case]'); if (t) { S.selCase = t.dataset.case; rerender(); return true; } }
};

/* ---------------- XAVF RO'YXATLARI (profilaktika / kuzatuv / aholi) ---------------- */
P['risk-list'] = {
  g: 'persons', title: "Xavf ro'yxatlari", ic: 'shield',
  sub: "Profilaktik hisobdagilar, kuzatuvdagi shaxslar va aholi orasidagi model signallari — izohlanuvchi xavf balli bilan (TZ 4.2.3.2–4.2.3.4)",
  sections: [['legal', 'Huquqiy maqom'], ['rk', "Ko'rsatkichlar"], ['rl', "Ro'yxat"]],
  render: function () {
    var tab = S.f.rlTab || 'prof', f = S.f;
    var all = D.persons.filter(function (p) { return p.cat === tab; });
    var rows = all.filter(function (p) { return (!f.rlReg || f.rlReg === 'ALL' || p.region === f.rlReg) && (!f.rlLvl || f.rlLvl === 'ALL' || lvl(p.score) === f.rlLvl) && (!f.rlSt || f.rlSt === 'ALL' || p.status === f.rlSt); });
    var cnt = function (c) { return D.persons.filter(function (p) { return p.cat === c; }).length; };
    return pageHead(this, exportBtns()) +
      '<div id="sec-legal">' + LEGAL_NOTE + '</div>' +
      '<div class="mini-kpis" id="sec-rk">' + miniKpi('users', all.length, 'Jami (' + D.CATS[tab].toLowerCase() + ')', 'blue') + miniKpi('alert', all.filter(function (p) { return p.score >= 67; }).length, "Yuqori xavf (67–100)", 'red') + miniKpi('clock', all.filter(function (p) { return p.status === 'pending'; }).length, "Ko'rib chiqilmagan", 'amber') + miniKpi('check', all.filter(function (p) { return p.status === 'approved'; }).length, 'Tasdiqlangan (30 kun)', 'green') + '</div>' +
      '<section class="card" id="sec-rl"><div class="tabs">' + [['prof', 'Profilaktik hisob'], ['watch', 'Kuzatuvdagi shaxslar'], ['pop', 'Aholi (model signali)']].map(function (t) { return '<button class="tab ' + (tab === t[0] ? 'on' : '') + '" data-act="rlTab" data-t="' + t[0] + '">' + t[1] + ' <span class="cnt">' + cnt(t[0]) + '</span></button>'; }).join('') + '</div>' +
      '<div class="filters">' + selBox('Hudud', 'rlReg', regOpts(true), f.rlReg || 'ALL') + selBox('Daraja', 'rlLvl', [['ALL', 'Barchasi'], ['high', 'Yuqori'], ['mid', "O'rta"], ['low', 'Past']], f.rlLvl || 'ALL') + selBox('Holat', 'rlSt', [['ALL', 'Barchasi'], ['pending', "Ko'rib chiqilmoqda"], ['approved', 'Tasdiqlangan'], ['rejected', 'Rad etilgan']], f.rlSt || 'ALL') + '<span class="sp"></span><span class="muted small">' + rows.length + ' ta yozuv</span></div>' +
      table([{ t: 'Shaxs' }, { t: 'Yosh', num: 1 }, { t: 'Hudud' }, { t: 'Xavf balli', w: '16%' }, { t: 'Asosiy omillar' }, { t: 'Holat' }, { t: 'Amal' }],
        rows.map(function (p) {
          return '<tr class="click" data-person="' + p.id + '"><td><div class="lbl">' + avatar(p.name, 34) + '<div>' + esc(p.name) + '<span class="sub2 mono">' + p.id + ' · ' + p.pinfl + '</span></div></div></td><td class="num">' + p.age + '</td><td>' + esc(D.RG[p.region].short) + '<span class="sub2 muted small">' + esc(p.district) + '</span></td><td>' + riskBar(p.score) + '</td>' +
            '<td><div class="row" style="gap:4px">' + p.factors.filter(function (x) { return x.pts > 0; }).slice(0, 2).map(function (x) { return '<span class="tag">' + esc(x.k) + '</span>'; }).join('') + '</div></td><td>' + revPill(p.status) + '</td><td>' + reviewBtns('person', p.id, p.status) + '</td></tr>';
        })) + '</section>';
  },
  act: function (a, el) { if (a === 'rlTab') { S.f.rlTab = el.dataset.t; rerender(); return true; } },
  change: function (el) { if (['rlReg', 'rlLvl', 'rlSt'].indexOf(el.id) >= 0) { S.f[el.id] = el.value; rerender(); } },
  click: function (e) { if (e.target.closest('button')) return; var t = e.target.closest('[data-person]'); if (t) { GA.person({ dataset: { id: t.dataset.person } }); return true; } }
};

/* ---------------- KUZATUV VA XULQ-ATVOR ---------------- */
function egoGraph(p) {
  var W = 360, H = 260, cx = 180, cy = 130, n = 4 + p.newContacts, s = '';
  var kinds = [['Qarindosh', '#14A39A'], ['Telefon aloqa', '#94A3B8'], ['Sudlangan shaxs', '#E5484D'], ['Yangi aloqa', '#E0A21B']];
  for (var i = 0; i < n; i++) {
    var a = i / n * Math.PI * 2 - Math.PI / 2, r = 92 + (i % 2) * 18, x = cx + Math.cos(a) * r * 1.25, y = cy + Math.sin(a) * r * 0.85, k = i >= n - p.newContacts ? kinds[3] : kinds[i % 3];
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(0) + '" y2="' + y.toFixed(0) + '" stroke="' + k[1] + '" stroke-width="1.6"' + (k[0] === 'Yangi aloqa' ? ' stroke-dasharray="4 3"' : '') + '/><circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="9" fill="' + k[1] + '" stroke="var(--card)" stroke-width="2" data-tip="' + k[0] + '"/>';
  }
  s += '<circle cx="' + cx + '" cy="' + cy + '" r="20" fill="#E85A17" stroke="var(--card)" stroke-width="3"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">' + esc(p.name.split(' ')[1][0] + p.name[0]) + '</text>';
  return '<svg class="net" viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>' + legend(kinds.map(function (k) { return { c: k[1], t: k[0] }; }));
}
P.watch = {
  g: 'persons', title: 'Kuzatuv va xulq-atvor', ic: 'eye',
  sub: "Kuzatuvdagi shaxsning faolligi, yangi aloqalari, triggerlar va xulq-atvor yo'nalishi (TZ 4.2.3.4, 4.2.4.1)",
  sections: [['wp', 'Profil'], ['wt', 'Triggerlar'], ['wb', 'Xulq-atvor profili'], ['wa', 'Faollik va aloqalar']],
  render: function () {
    var list = D.persons.filter(function (p) { return p.cat === 'watch'; }), p = list.filter(function (x) { return x.id === S.watchId; })[0] || list[0]; S.watchId = p.id;
    return pageHead(this, '<button class="btn" data-act="person" data-id="' + p.id + '">' + icon('user', 16) + ' To\'liq profil</button>' + exportBtns()) +
      '<section class="card"><div class="filters">' + selBox('Kuzatuvdagi shaxs', 'watchId', list.map(function (x) { return [x.id, x.name + ' · ' + x.score]; }), p.id) + '<span class="sp"></span><span class="muted small">Ma\'lumot "so\'rov-javob" va real vaqt rejimida keladi · ruxsatnoma asosida</span></div></section>' +
      '<section class="card" id="sec-wp"><div class="card-b row" style="gap:18px">' + avatar(p.name, 56) + '<div><h2 style="font-size:19px">' + esc(p.name) + '</h2><div class="small muted">' + p.id + ' · ' + p.age + ' yosh · ' + esc(D.RG[p.region].short + ', ' + p.district) + '</div><div class="row" style="margin-top:6px">' + riskPill(p.score) + revPill(p.status) + '</div></div><div class="sp"></div>' +
      '<div style="text-align:center"><div class="small muted">Xavf balli</div><div class="big-num" style="color:' + LVL[lvl(p.score)].c + '">' + p.score + '<small>/100</small></div></div><div style="width:200px">' + lineChart({ labels: D.MLABELS, h: 90, w: 220, min: 0, max: 100, series: [{ name: 'Ball', values: p.trend, color: LVL[lvl(p.score)].c }] }).replace('class="chart"', 'class="chart" style="pointer-events:none"') + '</div></div></section>' +
      '<div class="g g-21">' +
      card({ id: 'wt', ic: 'zap', title: 'Real vaqt triggerlari', sub: p.triggers.length + ' ta', body: '<div class="alerts">' + p.triggers.map(function (t) { return '<div class="alert"><div class="a-ic ' + t.lvl + '">' + icon('radio', 16) + '</div><div class="a-t"><b>' + esc(t.k) + '</b><p>' + esc(t.d) + '</p></div><time>' + t.t + '</time></div>'; }).join('') + '</div>' }) +
      card({ id: 'wb', ic: 'route', title: "Xulq-atvor yo'nalishi", sub: '30 kun', body: '<div class="mini-kpis" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:14px">' + miniKpi('share', p.newContacts, 'yangi aloqa', 'amber') + miniKpi('pin', p.newPlaces, 'yangi joy', 'blue') + miniKpi('activity', '+' + (20 + p.score % 40) + '%', 'faollik', 'red') + '</div><div class="b" style="margin-bottom:10px">Keyingi 30 kun ssenariylari</div>' + hbars(p.scenario.map(function (s, i) { return { k: s.k, v: s.p, fv: s.p + '%', color: ['#16A36A', '#E0A21B', '#E5484D'][i] }; }), { max: 100 }) + '<div class="small muted" style="margin-top:10px">O\'xshash profillar asosidagi taxminiy ssenariylar; qaror qabul qilish uchun asos emas.</div>' }) +
      '</div><div class="g g-11" id="sec-wa">' +
      card({ ic: 'clock', title: 'Sutkalik faollik', sub: 'soatlar bo\'yicha · 30 kun', body: vbars({ labels: Array.from({ length: 24 }, function (_, i) { return String(i).padStart(2, '0'); }), values: p.activity, xEvery: 3, h: 230, color: function (v, i) { return i >= 22 || i <= 4 ? '#8B5CF6' : '#EE6A1F'; } }) + legend([{ c: '#EE6A1F', t: 'Kunduzgi' }, { c: '#8B5CF6', t: 'Tungi (22:00–05:00)' }]) }) +
      card({ ic: 'share', title: 'Aloqalar doirasi', sub: 'ego-graf', body: egoGraph(p) }) +
      '</div>';
  },
  change: function (el) { if (el.id === 'watchId') { S.watchId = el.value; rerender(); } }
};

/* ---------------- UYUSHGAN GURUHLAR ---------------- */
P.ocg = {
  g: 'groups', title: 'Uyushgan jinoiy guruhlar', ic: 'share',
  sub: "Graf tahlili: guruhlarni (Louvain/DBSCAN) va ehtimoliy rahbarlarni (betweenness centrality) aniqlash (TZ 4.2.3.5, 4.2.4.2)",
  sections: [['graph', 'Aloqalar grafi'], ['grp', 'Guruhlar'], ['mem', "A'zolar"], ['oreg', 'Hududiy ehtimol']],
  render: function () {
    var gsel = S.f.ocg || null, node = D.nodes.filter(function (n) { return n.id === S.selNode; })[0];
    var mem = D.nodes.filter(function (n) { return !gsel || n.g === gsel; }).sort(function (a, b) { return b.bc - a.bc; });
    return pageHead(this, exportBtns()) +
      '<div class="g g-21">' +
      card({ id: 'graph', ic: 'share', title: 'Aloqalar grafi', sub: D.nodes.length + ' shaxs · ' + D.edges.length + ' aloqa', right: '<button class="chip ' + (!gsel ? 'on' : '') + '" data-act="ocgG" data-g="">Barchasi</button>' + D.GROUPS.map(function (g) { return '<button class="chip ' + (gsel === g.id ? 'on' : '') + '" data-act="ocgG" data-g="' + g.id + '"><span class="dot" style="background:' + g.color + '"></span>' + g.id + '</button>'; }).join(''), body: network(D.nodes, D.edges, { group: gsel, sel: S.selNode }), foot: legend([{ c: '#E5484D', t: 'Birga jinoyat', line: 1 }, { c: '#94A3B8', t: 'Telefon aloqa', line: 1 }, { c: '#14A39A', t: 'Qarindoshlik', line: 1 }, { c: '#E0A21B', t: "Moliyaviy o'tkazma", line: 1 }]) + '<span class="sp"></span>Tugun o\'lchami — betweenness; punktir halqa — ehtimoliy rahbar' }) +
      '<div class="stack" id="sec-grp">' +
      (node ? card({ ic: 'user', title: esc(node.name), sub: node.g, right: '<button class="icon-btn" data-act="nodeX">' + icon('x', 16) + '</button>', body: '<dl class="kv"><dt>Roli</dt><dd>' + esc(node.role) + '</dd><dt>Yoshi</dt><dd>' + node.age + '</dd><dt>Betweenness</dt><dd>' + node.bc + '</dd><dt>Aloqalar soni</dt><dd>' + node.deg + '</dd><dt>Ishtirok etgan jinoyatlar</dt><dd>' + node.crimes + '</dd><dt>Xavf indeksi</dt><dd>' + riskBar(node.risk) + '</dd></dl>' }) : '') +
      D.GROUPS.map(function (g) { return '<div class="case-card ' + (gsel === g.id ? 'on' : '') + '" data-act="ocgG" data-g="' + g.id + '"><div class="top"><span class="row" style="gap:8px"><i style="width:10px;height:10px;border-radius:50%;background:' + g.color + '"></i><b class="mono">' + g.id + '</b></span>' + riskPill(g.risk) + '</div><b>' + esc(g.title) + '</b><span class="small muted">' + esc(D.RG[g.region].short) + ' · ' + g.n + ' a\'zo · ' + g.crimes + ' jinoyat · ' + g.since + 'dan</span><div class="row small"><span class="muted">Ehtimoliy rahbar:</span><b>' + esc(g.leader.name) + '</b></div><div class="row small"><span class="muted">Xavf indeksi</span>' + riskBar(g.risk) + '</div></div>'; }).join('') +
      '</div></div>' +
      card({ id: 'mem', ic: 'users', title: "A'zolar", sub: gsel || 'barcha guruhlar', flush: 1, body: table([{ t: 'Shaxs' }, { t: 'Guruh' }, { t: 'Roli' }, { t: 'Betweenness', w: '16%' }, { t: 'Aloqalar', num: 1 }, { t: 'Jinoyatlar', num: 1 }, { t: 'Xavf', w: '14%' }],
        mem.map(function (n) { var G = D.GROUPS.filter(function (g) { return g.id === n.g; })[0]; return '<tr class="click ' + (S.selNode === n.id ? 'sel' : '') + '" data-node="' + n.id + '"><td><div class="lbl">' + avatar(n.name, 30) + esc(n.name) + '</div></td><td><span class="pill nd" style="background:' + G.color + '22;color:' + G.color + '">' + n.g + '</span></td><td>' + (n.leader ? pill(n.role, 'p-red') : n.role === "Faol a'zo" ? pill(n.role, 'p-amber') : pill(n.role, 'p-gray')) + '</td><td><div class="barcell">' + bar(n.bcN * 100, 100, G.color) + '<b>' + n.bc + '</b></div></td><td class="num">' + n.deg + '</td><td class="num">' + n.crimes + '</td><td>' + riskBar(n.risk) + '</td></tr>'; })) }) +
      card({ id: 'oreg', ic: 'map', title: 'Hududda uyushgan jinoyat sodir bo\'lish ehtimoli', sub: 'klasterlash + aloqalar grafi + mobil faollik', body: '<div class="g g-21"><div>' + tileMap(function (r) { return r.ocgRisk; }, { tip: function (r) { return 'Ehtimollik balli: ' + r.ocgRisk; } }) + '</div><div class="stack" style="gap:10px"><div class="b">Asosiy signallar</div>' + [['Guruh yig\'ilishi qayd etildi', "UJG-022 · Sergeli, 3 a'zo bir nuqtada 40 daqiqa", 'red'], ["Faollik keskin o'zgardi", "UJG-014 · qo'ng'iroqlar soni 2.6×", 'amber'], ['Yangi hududda faollik', 'UJG-031 · Andijon v., 2 ta DRN', 'amber']].map(function (x) { return '<div class="alert"><div class="a-ic ' + x[2] + '">' + icon('radio', 15) + '</div><div class="a-t"><b>' + x[0] + '</b><p>' + x[1] + '</p></div></div>'; }).join('') + '</div></div>' });
  },
  act: function (a, el) { if (a === 'ocgG') { S.f.ocg = el.dataset.g || null; rerender(); return true; } if (a === 'nodeX') { S.selNode = null; rerender(); return true; } },
  click: function (e) { var t = e.target.closest('[data-node]'); if (t) { S.selNode = t.dataset.node; rerender(); return true; } }
};

/* ---------------- "ZAKLADCHIK"LAR ---------------- */
P.drugs = {
  g: 'groups', title: "Giyohvandlik: 'zakladchik'larni aniqlash", ic: 'pill',
  sub: "Geolokatsiya va harakat naqshlari (takroriy tashrif, qisqa to'xtash, tungi faollik) asosida ustuvorlik indeksi (TZ 4.2.3.6)",
  sections: [['dmap', 'Xavfli zonalar'], ['dobj', 'Belgilangan obyektlar'], ['dtbl', 'Harakat naqshlari']],
  render: function () {
    var top = D.DOBJ.slice(0, 3), colors = ['#E5484D', '#8B5CF6', '#2F6BF0'];
    return pageHead(this, exportBtns()) +
      '<div class="note">' + icon('lock', 18) + '<div>Obyektlar <b>anonim identifikator</b> bilan ko\'rsatiladi. Shaxsga bog\'lash faqat tegishli ruxsatnoma asosida, mas\'ul xodim tomonidan amalga oshiriladi.</div></div>' +
      '<div class="mini-kpis">' + miniKpi('flame', D.DZONES.length, 'faol "hot zone"', 'red') + miniKpi('pin', D.DPOINTS.length, 'aniqlangan nuqtalar (20 kun)', 'purple') + miniKpi('target', D.DOBJ.filter(function (o) { return o.idx >= 75; }).length, 'yuqori indeksli obyektlar', 'amber') + miniKpi('check', D.DOBJ.filter(function (o) { return o.status === 'checked'; }).length, 'tekshirilgan', 'green') + '</div>' +
      '<div class="g g-21">' +
      card({ id: 'dmap', ic: 'map', title: 'Xavfli zonalar va harakat yo\'nalishlari', sub: 'Toshkent sh.', body: cityMap({ hot: D.DZONES, hotGrad: 'hgP', points: D.DPOINTS.map(function (p) { return { x: p.x, y: p.y, color: '#E8467C', r: 3.6, tip: "'Zakladka' nuqtasi · ishonch " + p.conf + '%\n' + p.date }; }), routes: top.map(function (o, i) { return { pts: o.route, color: colors[i], tip: o.id + ' · indeks ' + o.idx }; }) }), foot: legend([{ c: '#E8467C', t: "Aniqlangan nuqta" }].concat(top.map(function (o, i) { return { c: colors[i], t: o.id + ' marshruti', line: 1 }; }))) }) +
      card({ id: 'dobj', ic: 'target', title: 'Belgilangan obyektlar', sub: 'indeks bo\'yicha', body: '<div class="stack" style="gap:10px">' + D.DOBJ.slice(0, 5).map(function (o) { return '<div class="case-card"><div class="top"><b class="mono">' + o.id + '</b>' + revPill(o.status) + '</div><span class="small muted">' + esc(o.zone) + '</span><div class="row small"><span class="muted">Indeks</span>' + riskBar(o.idx) + '</div></div>'; }).join('') + '</div>' }) +
      '</div>' +
      card({ id: 'dtbl', ic: 'route', title: 'Harakat naqshlari', sub: '14 kun · "Xavfsiz shahar" va geolokatsiya', flush: 1, body: table([{ t: 'Obyekt' }, { t: 'Zona' }, { t: 'Takroriy tashrif', num: 1 }, { t: "Qisqa to'xtash (<3 daq)", num: 1 }, { t: 'Tungi faollik', num: 1 }, { t: 'Chiziqli harakat', num: 1 }, { t: 'Indeks', w: '14%' }, { t: 'Holat' }, { t: 'Amal' }],
        D.DOBJ.map(function (o) { return '<tr><td class="mono b">' + o.id + '</td><td class="small">' + esc(o.zone) + '</td><td class="num">' + o.visits + '</td><td class="num">' + o.stops + '</td><td class="num ' + (o.night > 60 ? 't-red' : '') + '">' + o.night + '%</td><td class="num">' + o.linear + '%</td><td>' + riskBar(o.idx) + '</td><td>' + revPill(o.status) + '</td><td>' + (o.status === 'pending' ? (canReview() || S.role === 'tezkor' ? '<button class="btn btn-sm btn-soft" data-act="dobjChk" data-id="' + o.id + '">Tezkor guruhga</button>' : '<span class="muted small">—</span>') : '<span class="muted small">—</span>') + '</td></tr>'; })) });
  },
  act: function (a, el) { if (a === 'dobjChk') { var o = findObj('dobj', el.dataset.id); o.status = 'checked'; addAudit('Tezkor guruhga topshirdi', o.id); toast(o.id + ' tezkor guruhga topshirildi'); rerender(); return true; } }
};

/* ---------------- INTEGRATSIYA MONITORINGI ---------------- */
var SRC_ST = { ok: ['Vaqtida', 'p-green'], delay: ['Kechikish', 'p-amber'], down: ['Uzilish', 'p-red'] };
function agoTxt(m) { return m < 1 ? 'hozir' : m < 60 ? m + ' daq oldin' : m < 1440 ? Math.floor(m / 60) + ' soat ' + (m % 60) + ' daq oldin' : Math.floor(m / 1440) + ' kun ' + Math.floor(m % 1440 / 60) + ' soat oldin'; }
P.sources = {
  g: 'integration', title: 'Integratsiya monitoringi', ic: 'workflow',
  sub: "36 ta ichki va tashqi manba: reglament nazorati, kechikishlar, ETL bosqichlari va avtomatik reaksiya (TZ 4.2.1.1–4.2.1.2)",
  sections: [['sk', "Ko'rsatkichlar"], ['pipe', 'ETL bosqichlari'], ['flow', 'Oqim'], ['src', 'Manbalar']],
  render: function () {
    var S2 = D.SOURCES, ok = S2.filter(function (s) { return s.status === 'ok'; }).length, dl = S2.filter(function (s) { return s.status === 'delay'; }).length, dn = S2.filter(function (s) { return s.status === 'down'; }).length;
    var tab = S.f.srcTab || 'all', rows = S2.filter(function (s) { return tab === 'all' || (tab === 'i' && s.kind === 'Ichki') || (tab === 't' && s.kind === 'Tashqi') || (tab === 'bad' && s.status !== 'ok'); });
    var rec = S2.reduce(function (a, s) { return a + s.rec; }, 0);
    var hours = Array.from({ length: 24 }, function (_, i) { return String((10 + i + 1) % 24).padStart(2, '0'); }), vol = hours.map(function (h, i) { return Math.round(rec / 24 * (0.6 + 0.8 * Math.exp(-Math.pow((+h - 15) / 6, 2))) * (0.9 + (i * 37 % 20) / 100) / 1e6 * 10) / 10; });
    return pageHead(this, '<button class="btn" data-act="toastInfo" data-m="Qayta tekshiruv ishga tushirildi">' + icon('refresh', 16) + ' Tekshirish</button>' + exportBtns()) +
      '<div class="kpis" id="sec-sk">' + kpi({ color: 'navy', ic: 'db', v: S2.length, label: 'Ulangan manbalar', spark: [28, 30, 31, 31, 33, 34, 34, 35, 36, 36, 36, 36] }) + kpi({ color: 'green', ic: 'check', v: ok, label: 'Reglament bo\'yicha vaqtida', delta: (ok / 36 * 100).toFixed(1) + '%', deltaUp: true, spark: [34, 35, 35, 36, 34, 35, 36, 35, 34, 35, 34, ok] }) + kpi({ color: 'orange', ic: 'clock', v: dl, label: 'Kechikayotgan manbalar', spark: [1, 0, 2, 1, 1, 3, 2, 1, 2, 2, 1, dl] }) + kpi({ color: 'red', ic: 'alert', v: dn, label: 'Uzilish (avto qayta urinish)', spark: [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, dn] }) + kpi({ color: 'blue', ic: 'activity', v: fmt(rec / 1e6, 1), unit: 'mln', label: 'Bugun qabul qilingan yozuvlar', delta: '+6.2%', deltaUp: true, spark: vol }) + '</div>' +
      '<div class="g g-21">' +
      card({ id: 'pipe', ic: 'layers', title: 'ETL bosqichlari', sub: 'bugun', body: '<div class="pipeline">' + [['Landing (raw)', 'inbox', fmt(rec / 1e6, 1) + ' mln', "o'zgartirilmagan holda"], ['Staging (validated)', 'filter', fmt(rec * 0.9958 / 1e6, 1) + ' mln', 'validatsiya va tozalash'], ['Core (curated)', 'db', fmt(rec * 0.962 / 1e6, 1) + ' mln', "dublikatsiz, ID birlashtirilgan"], ['Karantin', 'alert', fmt(rec * 0.0042 / 1e3, 1) + ' ming', 'xatolar zonasi']].map(function (x, i) { return (i ? '<span class="arrow">' + icon('chevR', 22) + '</span>' : '') + '<div class="pl"><div class="pl-h">' + icon(x[1], 16) + x[0] + '</div><b>' + x[2] + '</b><small>' + x[3] + '</small></div>'; }).join('') + '</div>' +
        '<div class="row" style="margin-top:14px">' + ['Batch ETL: kunlik/oylik dump', 'Stream ETL: Kafka · lag 1.4 s', "Shaxs ID birlashtirish: JShShIR + pasport + telefon", 'Kelib chiqish (lineage) qayd etiladi'].map(function (t) { return '<span class="tag">' + icon('check', 12) + t + '</span>'; }).join('') + '</div>' }) +
      card({ id: 'flow', ic: 'activity', title: 'Yozuvlar oqimi', sub: 'mln / soat · 24 soat', body: vbars({ labels: hours, values: vol, xEvery: 3, h: 200, color: '#2F6BF0', yFmt: function (v) { return v.toFixed(1); } }) }) +
      '</div>' +
      '<section class="card" id="sec-src"><div class="card-h tint"><div class="ch-ic">' + icon('db', 17) + '</div><h3>Manbalar<span class="sub">TZ 1-ilova</span></h3><div class="right">' + legend([{ c: '#16A36A', t: 'Vaqtida' }, { c: '#E0A21B', t: 'Kechikish' }, { c: '#E5484D', t: 'Uzilish' }]) + '</div></div>' +
      '<div class="tabs">' + [['all', 'Barchasi', 36], ['i', 'Ichki (IIV)', 15], ['t', 'Tashqi', 21], ['bad', 'Muammoli', dl + dn]].map(function (t) { return '<button class="tab ' + (tab === t[0] ? 'on' : '') + '" data-act="srcTab" data-t="' + t[0] + '">' + t[1] + ' <span class="cnt">' + t[2] + '</span></button>'; }).join('') + '</div>' +
      table([{ t: 'Manba' }, { t: 'Egasi' }, { t: 'Protokol' }, { t: 'Reglament' }, { t: "Oxirgi ma'lumot" }, { t: 'Bugun', num: 1 }, { t: 'Xato %', num: 1 }, { t: 'Holat' }, { t: '' }],
        rows.map(function (s) {
          return '<tr><td><div class="lbl"><div class="lbl-ic" style="' + (s.kind === 'Ichki' ? '' : 'background:var(--blue-soft);color:var(--blue)') + '">' + icon(s.kind === 'Ichki' ? 'shield' : 'db', 15) + '</div><div>' + esc(s.name) + (s.restricted ? ' <span data-tip="Cheklangan kirish: alohida huquqiy asos va ruxsatnoma talab etiladi. Xavf balli hisobiga kiritilmaydi.">' + icon('lock', 13, 't-red') + '</span>' : '') + '<span class="sub2 mono">' + s.id + '</span></div></div></td><td class="small">' + esc(s.owner) + '</td><td><span class="tag">' + s.proto + '</span></td><td class="small">' + esc(s.reg) + '</td>' +
            '<td class="small nowrap">' + agoTxt(s.lastMin) + (s.delay ? '<span class="sub2 t-' + (s.status === 'down' ? 'red' : 'amber') + '">+' + s.delay + ' daq kechikish</span>' : '') + '</td><td class="num">' + fmt(s.rec) + '</td><td class="num ' + (s.err > 1 ? 't-red b' : '') + '">' + s.err.toFixed(2) + '</td><td>' + pill(SRC_ST[s.status][0], SRC_ST[s.status][1]) + (s.retry ? '<span class="sub2 small muted">urinish ' + s.retry + '</span>' : '') + '</td>' +
            '<td>' + (s.status !== 'ok' ? '<button class="btn btn-sm btn-soft" data-act="srcRetry" data-id="' + s.id + '">' + icon('refresh', 13) + ' Qayta</button>' : '') + '</td></tr>';
        })) + '</section>';
  },
  act: function (a, el) {
    if (a === 'srcTab') { S.f.srcTab = el.dataset.t; rerender(); return true; }
    if (a === 'srcRetry') { var s = D.SOURCES.filter(function (x) { return x.id === el.dataset.id; })[0]; el.disabled = true; el.innerHTML = icon('refresh', 13) + ' ...'; toast(esc(s.name) + ': qayta ulanish...', 'info'); setTimeout(function () { s.status = 'ok'; s.delay = 0; s.lastMin = 0; s.retry = null; s.rec = s.rec || 18420; addAudit('Integratsiya kanalini qayta ishga tushirdi', s.id); toast(esc(s.name) + ": ma'lumot qabul qilindi"); if (S.page === 'sources') rerender(); }, 1400); return true; }
  }
};

/* ---------------- MA'LUMOT SIFATI ---------------- */
P.quality = {
  g: 'integration', title: "Ma'lumot sifati", ic: 'filter',
  sub: "Validatsiya qoidalari, xatolar jurnali (Error Log) va karantin zonasi (TZ 4.2.1.1–4.2.1.2)",
  sections: [['qk', "Ko'rsatkichlar"], ['qd', 'Xato ulushi'], ['qr', 'Qoidalar'], ['ql', 'Xatolar jurnali']],
  render: function () {
    var tone = { 'Karantin': 'p-amber', 'Tuzatildi': 'p-green', 'Birlashtirildi': 'p-blue', 'Ogohlantirildi': 'p-amber', 'Eskalatsiya': 'p-red' };
    return pageHead(this, exportBtns()) +
      '<div class="mini-kpis" id="sec-qk">' + miniKpi('check', '99.2%', "To'liqlik (majburiy maydonlar)", 'green') + miniKpi('filter', '98.7%', "Format to'g'riligi", 'blue') + miniKpi('layers', '1.3%', 'Dublikatlar (birlashtirildi)', 'purple') + miniKpi('alert', '437', 'Karantinda', 'amber') + '</div>' +
      '<div class="g g-21">' +
      card({ id: 'qd', ic: 'activity', title: 'Validatsiyadan o\'tmagan yozuvlar ulushi', sub: '14 kun · %', body: lineChart({ labels: D.DAYLABELS.slice(16), h: 230, max: 1.5, threshold: 1, yFmt: function (v) { return v.toFixed(2); }, series: [{ name: 'Xato %', values: D.errDaily, color: '#E85A17', dots: 1 }] }) }) +
      card({ id: 'qr', ic: 'list', title: 'Validatsiya qoidalari', body: '<div class="list">' + [['Majburiy maydonlar', "JShShIR (14 raqam), sana, hudud kodi bo'sh bo'lmasligi"], ['Format', 'Sana: KK.OO.YYYY / YYYY-OO-KK, STIR 9 raqam'], ['Semantik', 'SOATO ↔ mahalla kodi mosligi, ma\'lumotnomalar bilan solishtirish'], ['Anomaliya', 'Mantiqan mos kelmaydigan qiymatlar (yosh, muddat, summa)'], ['Dublikat', 'Bir xil shaxs + hodisa + vaqt → birlashtirish']].map(function (r) { return '<div class="li"><div class="a-ic green">' + icon('check', 15) + '</div><div class="grow"><b>' + r[0] + '</b><small>' + r[1] + '</small></div></div>'; }).join('') + '</div>' }) +
      '</div>' +
      card({ id: 'ql', ic: 'alert', title: 'Xatolar jurnali', sub: 'bugun', flush: 1, body: table([{ t: 'Vaqt' }, { t: 'Manba' }, { t: 'Turi' }, { t: 'Maydon' }, { t: 'Tavsif' }, { t: 'Yozuvlar', num: 1 }, { t: 'Holat' }],
        D.ERRLOG.map(function (e) { return '<tr><td class="b">' + e[0] + '</td><td>' + esc(e[1]) + '</td><td><span class="tag">' + e[2] + '</span></td><td class="mono">' + e[3] + '</td><td class="small">' + esc(e[4]) + '</td><td class="num">' + fmt(e[5]) + '</td><td>' + pill(e[6], tone[e[6]]) + '</td></tr>'; })) });
  }
};

/* ---------------- HUJJAT AYLANISHI ---------------- */
P.docs = {
  g: 'docs', title: 'Hujjat aylanishi', ic: 'file',
  sub: "Hujjatlar, topshiriqlar va devonxona: yuborish, qabul qilish, ijro nazorati va arxiv (TZ 4.2.6.2)",
  sections: [['dt', "Bo'limlar"]],
  render: function () {
    var tab = S.f.docTab || 'doc', T = D.DOCS, body;
    if (tab === 'doc') body = table([{ t: 'Turi' }, { t: 'Raqami' }, { t: 'Mazmuni' }, { t: 'Sana' }, { t: 'Holat' }], T.doc.map(function (d) { return '<tr class="click" data-act="toastInfo" data-m="' + esc(d[1]) + ' hujjati ochildi (demo)"><td>' + pill(d[0], d[0] === 'Kiruvchi' ? 'p-blue' : d[0] === 'Chiquvchi' ? 'p-orange' : 'p-purple') + '</td><td class="mono b">' + d[1] + '</td><td>' + esc(d[2]) + '</td><td class="nowrap">' + d[3] + '</td><td>' + pill(d[4], d[4] === 'Imzolandi' || d[4] === 'Yuborildi' ? 'p-green' : 'p-amber') + '</td></tr>'; }));
    else if (tab === 'task') body = table([{ t: 'Topshiriq' }, { t: 'Ijrochi' }, { t: 'Muddat' }, { t: 'Bajarilish', w: '18%' }, { t: 'Holat' }], T.task.map(function (d) { return '<tr><td><b>' + esc(d[0]) + '</b></td><td><div class="lbl">' + avatar(d[1], 28) + esc(d[1]) + '</div></td><td class="nowrap">' + d[2] + '</td><td><div class="barcell">' + bar(d[4], 100, d[3] === 'Muddati bugun' ? '#E5484D' : '#16A36A') + '<b>' + d[4] + '%</b></div></td><td>' + pill(d[3], d[3] === 'Muddati bugun' ? 'p-red' : d[3] === 'Yangi' ? 'p-blue' : 'p-amber') + '</td></tr>'; }));
    else body = table([{ t: 'Jurnal / bo\'lim' }, { t: 'Yozuvlar', num: 1 }, { t: 'Davr' }], T.reg.map(function (d) { return '<tr><td><div class="lbl"><div class="lbl-ic">' + icon('book', 15) + '</div>' + esc(d[0]) + '</div></td><td class="num b">' + fmt(d[1]) + '</td><td>' + d[2] + '</td></tr>'; }));
    return pageHead(this, '<button class="btn btn-pri" data-act="newDoc">' + icon('plus', 16) + ' Yangi hujjat</button>') +
      '<div class="mini-kpis">' + miniKpi('inbox', 14, 'yangi kiruvchi', 'blue') + miniKpi('send', 9, 'yuborilgan (bugun)', 'orange') + miniKpi('clock', 3, 'muddati yaqin topshiriq', 'red') + miniKpi('check', '92%', 'o\'z vaqtida ijro', 'green') + '</div>' +
      '<section class="card" id="sec-dt"><div class="tabs">' + [['doc', 'Hujjat'], ['task', 'Topshiriq'], ['reg', 'Devonxona']].map(function (t) { return '<button class="tab ' + (tab === t[0] ? 'on' : '') + '" data-act="docTab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body + '</section>' +
      '<div class="note">' + icon('lock', 18) + '<div>Hujjatlar shifrlangan holda saqlanadi, <b>elektron raqamli imzo</b> bilan tasdiqlanadi va versiyalar kesimida yuritiladi.</div></div>';
  },
  act: function (a, el) {
    if (a === 'docTab') { S.f.docTab = el.dataset.t; rerender(); return true; }
    if (a === 'newDoc') { openModal(modalHead('Yangi hujjat', 'file') + '<div class="modal-b form"><div class="field"><label>Turi</label><select class="inp"><option>Chiquvchi</option><option>Ichki</option></select></div><div class="field"><label>Qabul qiluvchi</label><input class="inp" placeholder="Bo\'linma yoki tashkilot"></div><div class="field full"><label>Mazmuni</label><textarea class="inp" id="docTxt" autofocus></textarea></div><div class="field full"><label class="check" style="width:fit-content"><input type="checkbox" checked> ERI bilan imzolash</label></div></div><div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="docSave">Yuborish</button></div>'); return true; }
    if (a === 'docSave') { var t = (document.getElementById('docTxt').value || 'Yangi hujjat').trim(); D.DOCS.doc.unshift(['Chiquvchi', 'ICh-14/' + (2292 + D.DOCS.doc.length), t, '01.12.2026', 'Yuborildi']); addAudit('Hujjat yubordi', 'ICh-14/' + (2291 + D.DOCS.doc.length)); closeOverlay(); toast('Hujjat ERI bilan imzolanib yuborildi'); S.f.docTab = 'doc'; rerender(); return true; }
  }
};

/* ---------------- AI CHAT ---------------- */
function botAnswer(q) {
  q = q.toLowerCase(); var F = D.RG.FAR, top = D.REGIONS.slice().sort(function (a, b) { return b.risk - a.risk; });
  if (/norozil|qo'qon|qoqon|farg/.test(q)) return "<b>Farg'ona v.</b> bo'yicha norozilik indeksi: <b>" + F.protest + "</b> (chegara 65).<ul><li>Asosiy omil — kommunal xizmatlar: Qo'qon sh.da 3 kunlik gaz uzilishi (" + F.pf[2] + "/100)</li><li>Ijtimoiy tarmoqlarda mavzu tarqalishi 9.2× oshgan</li><li>7 kunlik o'zgarish: " + (F.protest7 > 0 ? '+' : '') + F.protest7 + "</li></ul>Tavsiya: mahalliy hokimlik va kommunal xizmatlar bilan muvofiqlashtirish, profilaktik tushuntirish ishlari.<div class='src'><span class='tag'>Norozilik indeksi v1.1</span><a data-go='protest'>Modulni ochish →</a></div>";
  if (/sergeli|o'g'ril|ogril|o'choq|ochoq/.test(q)) return "<b>Sergeli t.</b>da so'nggi 72 soatda o'g'riliklar <b>2.4×</b> me'yordan yuqori (19 ta, o'rtacha 8).<ul><li>O'choq: Sergeli dehqon bozori, 10:00–14:00</li><li>Patrul qamrovi: 38%</li><li>Prognoz (72 soat): ehtimol 78%</li></ul>Tavsiya: +1 piyoda patrul, bozor kameralari tahlilini kuchaytirish.<div class='src'><a data-go='monitoring'>Monitoring →</a></div>";
  if (/integr|manba|kechik|kelmadi/.test(q)) { var bad = D.SOURCES.filter(function (s) { return s.status !== 'ok'; }); return 'Hozir <b>' + (36 - bad.length) + '/36</b> manba reglament bo\'yicha ishlayapti.' + (bad.length ? '<ul>' + bad.map(function (s) { return '<li>' + esc(s.name) + ' — ' + SRC_ST[s.status][0].toLowerCase() + ' (+' + s.delay + ' daq)</li>'; }).join('') + '</ul>' : '') + "<div class='src'><a data-go='sources'>Integratsiya monitoringi →</a></div>"; }
  if (/hisobot|xulosa|haftalik|oylik|umumiy/.test(q)) return "<b>Haftalik qisqa xulosa (24–30.11.2026)</b><ul><li>Respublika bo'yicha jinoyatlar: " + fmt(D.totals.daily.slice(23).reduce(function (a, b) { return a + b; }, 0)) + " ta (−3.1% o'tgan haftaga)</li><li>Ochilish darajasi: " + D.totals.clear + "%</li><li>Eng yuqori xavf indeksi: " + top.slice(0, 3).map(function (r) { return r.short + ' (' + r.risk + ')'; }).join(', ') + "</li><li>Yangi SI signallari: 23 ta, shundan 14 tasi ko'rib chiqilmagan</li></ul>To'liq hisobotni PDF formatda yuklab olishingiz mumkin.<div class='src'><a data-act='export' data-f='PDF'>PDF yuklash →</a></div>";
  if (/uyushgan|ujg|guruh|rahbar/.test(q)) return 'Faol kuzatuvda <b>' + D.GROUPS.length + '</b> ta uyushgan guruh:<ul>' + D.GROUPS.map(function (g) { return '<li><b>' + g.id + '</b> — ' + esc(g.title) + ', ' + g.n + " a'zo, xavf " + g.risk + '</li>'; }).join('') + "</ul>UJG-022 va UJG-014 o'rtasida moliyaviy o'tkazma orqali yangi bog'lanish aniqlandi.<div class='src'><a data-go='ocg'>Graf tahlili →</a></div>";
  if (/kim|shaxs|xavfli|ro'yxat|royxat|jinoyat qil/.test(q)) return "Shaxslar bo'yicha ma'lumot faqat <b>Xavf ro'yxatlari</b> modulida, rolingizdagi ruxsatlar doirasida ko'rsatiladi. Xavf balli xizmat-tahliliy xususiyatga ega va har bir natija mas'ul xodim tomonidan ko'rib chiqiladi (TZ 4.1.14).<div class='src'><a data-go='risk-list'>Xavf ro'yxatlari →</a></div>";
  if (/salom|assalom/.test(q)) return "Assalomu alaykum! Men tizimning ichki SI yordamchisiman. Hududiy vaziyat, prognozlar, integratsiya holati yoki hisobotlar bo'yicha so'rashingiz mumkin.";
  return "So'rovingiz bo'yicha aniq ma'lumot topilmadi. Quyidagilarni so'rab ko'ring:<ul><li>Farg'onadagi norozilik indeksi qanday?</li><li>Sergelidagi o'g'riliklar o'chog'i</li><li>Haftalik xulosa tayyorla</li><li>Integratsiyada qaysi manbalar kechikyapti?</li></ul>";
}
P.chat = {
  g: 'ai', title: 'SI yordamchi', ic: 'sparkles',
  sub: "Yopiq tarmoq ichida ishlaydigan lokal til modeli: tabiiy tilda savol-javob, xulosa va hisobotlar (TZ 4.2.6.3)",
  sections: [['cs', 'Tavsiyalar'], ['cw', 'Suhbat']],
  render: function () {
    S.chat = S.chat || [{ me: 0, h: "Assalomu alaykum, <b>" + esc(me().user) + "</b>! Men Vulqon tizimining ichki SI yordamchisiman. Kriminogen vaziyat, prognozlar, integratsiya holati va hisobotlar bo'yicha yordam beraman." }];
    var sugg = ["Farg'onadagi norozilik indeksi qanday?", "Sergelidagi o'g'riliklar o'chog'i haqida", 'Haftalik xulosa tayyorla', 'Integratsiyada qaysi manbalar kechikyapti?', 'Uyushgan guruhlar bo\'yicha yangiliklar'];
    return pageHead(this, '<button class="btn" data-act="chatClear">' + icon('refresh', 16) + ' Yangi suhbat</button>') +
      '<div class="g g-12">' +
      '<div class="stack">' + card({ id: 'cs', ic: 'msg', title: 'Tez savollar', body: '<div class="sugg">' + sugg.map(function (s) { return '<button data-act="chatAsk" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>' }) +
      '<div class="note">' + icon('lock', 18) + '<div>Model <b>ichki SI serverida</b> ishlaydi; Internet va tashqi messenjerlarga ulanmaydi. Barcha so\'rovlar audit jurnaliga yoziladi.</div></div></div>' +
      '<section class="card chat" id="sec-cw"><div class="card-h tint"><div class="ch-ic">' + icon('sparkles', 17) + '</div><h3>Suhbat<span class="sub">Vulqon-LLM (lokal) · v0.9</span></h3><div class="right"><span class="pill p-green">faol</span></div></div>' +
      '<div class="msgs" id="msgs">' + S.chat.map(function (m) { return '<div class="msg ' + (m.me ? 'me' : 'bot') + '">' + m.h + '</div>'; }).join('') + '</div>' +
      '<form class="composer" id="chatForm"><input class="inp" id="chatInp" placeholder="Savolingizni yozing..." autocomplete="off"><button class="btn btn-pri" type="submit">' + icon('send', 16) + '</button></form></section></div>';
  },
  mount: function () { var m = document.getElementById('msgs'); if (m) m.scrollTop = m.scrollHeight; var f = document.getElementById('chatForm'); if (f) f.onsubmit = function (e) { e.preventDefault(); var v = document.getElementById('chatInp').value.trim(); if (v) P.chat.ask(v); }; },
  ask: function (q) {
    S.chat.push({ me: 1, h: esc(q) }); addAudit('SI yordamchiga so\'rov', q.slice(0, 40));
    var m = document.getElementById('msgs'); m.insertAdjacentHTML('beforeend', '<div class="msg me">' + esc(q) + '</div><div class="msg bot" id="typing"><span class="typing"><span></span><span></span><span></span></span></div>'); m.scrollTop = m.scrollHeight; document.getElementById('chatInp').value = '';
    setTimeout(function () { var a = botAnswer(q); S.chat.push({ me: 0, h: a }); var t = document.getElementById('typing'); if (t) { t.outerHTML = '<div class="msg bot">' + a + '</div>'; m.scrollTop = m.scrollHeight; } }, 700);
  },
  act: function (a, el) { if (a === 'chatAsk') { this.ask(el.dataset.q); return true; } if (a === 'chatClear') { S.chat = null; rerender(); return true; } }
};

/* ---------------- FOYDALANUVCHILAR VA ROLLAR ---------------- */
P.users = {
  g: 'admin', title: 'Foydalanuvchilar va rollar', ic: 'users',
  sub: "RBAC + ABAC: rollar, hududiy va vaqt bo'yicha cheklovlar, muddatli ruxsatlar, login/parol yoki USB-token (TZ 4.2.5.1)",
  sections: [['ut', "Bo'limlar"]],
  render: function () {
    var tab = S.f.uTab || 'list', body;
    var roleTone = { admin: 'p-red', rahbar: 'p-purple', analitik: 'p-blue', tezkor: 'p-orange', viewer: 'p-gray' };
    if (tab === 'list') body = table([{ t: 'Foydalanuvchi' }, { t: 'Rol' }, { t: 'Hudud (ABAC)' }, { t: 'Kirish usuli' }, { t: 'Holat' }, { t: 'Oxirgi kirish' }], D.USERS.map(function (u) { return '<tr><td><div class="lbl">' + avatar(u[0], 32) + esc(u[0]) + '</div></td><td>' + pill(u[1], roleTone[u[2]], true) + '</td><td>' + esc(u[3]) + '</td><td>' + pill(hashCode(u[0]) % 3 ? 'Login / parol' : 'USB-token (ERI)', hashCode(u[0]) % 3 ? 'p-gray' : 'p-blue', true) + '</td><td>' + pill(u[4], u[4] === 'faol' ? 'p-green' : u[4] === 'bloklangan' ? 'p-red' : 'p-amber') + '</td><td class="small muted nowrap">' + u[5] + '</td></tr>'; }));
    else if (tab === 'matrix') {
      var perms = [["Ma'lumot kiritish", 0, 0, 1, 1], ["Hududiy tahlil va dashboardlar", 1, 1, 1, 1], ["Shaxslar ro'yxatini ko'rish", 1, 1, 1, 1], ['Xavf natijasini tasdiqlash', 1, 1, 0, 0], ['Hisobot eksporti', 1, 1, 1, 0], ['Integratsiya monitoringi', 1, 0, 1, 0], ['Foydalanuvchi va rollar', 1, 0, 0, 0], ['Audit jurnalini ko\'rish', 1, 0, 0, 0]];
      var yes = '<span class="yes">' + icon('check', 17) + '</span>', no = '<span class="no">' + icon('x', 15) + '</span>';
      body = '<div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>Huquq</th><th>Administrator</th><th>Rahbar</th><th>Analitik</th><th>Tezkor xodim</th></tr></thead><tbody>' + perms.map(function (p) { return '<tr><td><b>' + p[0] + '</b></td>' + p.slice(1).map(function (v) { return '<td>' + (v ? yes : no) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    } else body = '<div class="card-b"><div class="list">' + [['Hududiy cheklov', "Masalan, Andijon v. xodimi boshqa viloyat ma'lumotlarini ko'ra olmaydi", 'map'], ["Vaqt bo'yicha cheklov", "Ish vaqtidan tashqari kirish faqat navbatchi rollar uchun", 'clock'], ['Jinoyat turi bo\'yicha', "Masalan, faqat iqtisodiy jinoyatlar ma'lumotlariga kirish", 'scale'], ['Muddatli ruxsat', 'Ruxsat ma\'lum muddatga (masalan, 3 oy) beriladi va avtomatik tugaydi', 'calendar'], ['Qurilma cheklovi', 'Faqat ro\'yxatdan o\'tgan ishchi stansiyalardan kirish', 'cpu'], ["Kirish urinishlari", "3 marta noto'g'ri parol → 15 daqiqaga bloklash", 'lock']].map(function (r) { return '<div class="li"><div class="lbl-ic">' + icon(r[2], 16) + '</div><div class="grow"><b>' + r[0] + '</b><small>' + r[1] + '</small></div>' + pill('Faol', 'p-green') + '</div>'; }).join('') + '</div></div>';
    return pageHead(this, '<button class="btn btn-pri" data-act="userAdd">' + icon('plus', 16) + ' Foydalanuvchi qo\'shish</button>') +
      '<div class="mini-kpis">' + miniKpi('users', D.USERS.length, 'foydalanuvchi (demo)', 'blue') + miniKpi('activity', '1 284', 'hozir onlayn', 'green') + miniKpi('lock', 1, 'bloklangan', 'red') + miniKpi('clock', 1, 'muddatli ruxsat', 'amber') + '</div>' +
      '<section class="card" id="sec-ut"><div class="tabs">' + [['list', 'Foydalanuvchilar'], ['matrix', 'Rollar matritsasi'], ['abac', 'Atribut cheklovlari (ABAC)']].map(function (t) { return '<button class="tab ' + (tab === t[0] ? 'on' : '') + '" data-act="uTab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + body + '</section>';
  },
  act: function (a, el) {
    if (a === 'uTab') { S.f.uTab = el.dataset.t; rerender(); return true; }
    if (a === 'userAdd') { openModal(modalHead("Yangi foydalanuvchi", 'user') + '<div class="modal-b form"><div class="field"><label>F.I.Sh. <span class="req">*</span></label><input class="inp" id="uName" autofocus placeholder="Masalan: R. Toshmatov"></div><div class="field"><label>Unvoni</label><input class="inp" placeholder="kapitan"></div><div class="field"><label>Lavozimi</label><input class="inp" placeholder="katta tezkor vakil"></div><div class="field"><label>Telefon</label><input class="inp" placeholder="+998"></div><div class="field"><label>Rol</label><select class="inp" id="uRole"><option value="tezkor">Tezkor qidiruv xodimi</option><option value="analitik">Analitik</option><option value="rahbar">Rahbar</option><option value="admin">Administrator</option></select></div><div class="field"><label>Hudud</label><select class="inp" id="uReg">' + D.REGIONS.map(function (r) { return '<option>' + esc(r.short) + '</option>'; }).join('') + '</select></div><div class="field"><label>Ruxsat muddati</label><select class="inp"><option>Muddatsiz</option><option>3 oy</option><option>6 oy</option></select></div><div class="field"><label>Kirish usuli</label><select class="inp"><option>Login / parol</option><option>USB-token (ERI)</option></select></div><div class="field full note">' + icon('info', 16) + '<div>Birinchi kirishda foydalanuvchi parolni xavfsizlik siyosatiga mos yangilashi talab etiladi (TZ, A1 ssenariy).</div></div></div><div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="userSave">Yaratish</button></div>'); return true; }
    if (a === 'userSave') { var n = document.getElementById('uName').value.trim(); if (!n) { document.getElementById('uName').classList.add('err'); return true; } var rs = document.getElementById('uRole'); D.USERS.unshift([n, rs.options[rs.selectedIndex].text, rs.value, document.getElementById('uReg').value, 'faol', '—']); addAudit("Foydalanuvchi yaratdi", n); closeOverlay(); toast(esc(n) + ' yaratildi · vaqtinchalik parol xavfsiz kanal orqali yuborildi'); S.f.uTab = 'list'; rerender(); return true; }
  }
};

/* ---------------- AUDIT JURNALI ---------------- */
P.audit = {
  g: 'admin', title: 'Audit jurnali', ic: 'book',
  sub: "Kim, qachon, qaysi ma'lumotni ko'rdi, qidirdi, o'zgartirdi yoki eksport qildi — o'zgartirib bo'lmaydigan jurnal (TZ 4.1.9)",
  sections: [['al', 'Jurnal']],
  render: function () {
    var q = (S.f.aq || '').toLowerCase(), res = S.f.ares || 'ALL';
    var rows = D.AUDIT.filter(function (a) { return (res === 'ALL' || a.res === res) && (!q || (a.user + a.act + a.obj).toLowerCase().indexOf(q) >= 0); });
    return pageHead(this, exportBtns()) +
      '<div class="note">' + icon('hash', 18) + '<div>Jurnal <b>faqat qo\'shish</b> rejimida (append-only) yuritiladi: har bir yozuv oldingisining xeshi bilan zanjirlangan, uni hech kim — hatto administrator ham — o\'chira yoki o\'zgartira olmaydi.</div></div>' +
      '<section class="card"><div class="filters"><div class="side-search" style="min-width:260px">' + icon('search', 16) + '<input id="aq" placeholder="Foydalanuvchi, amal, obyekt..." value="' + esc(S.f.aq || '') + '"></div>' + selBox('Natija', 'ares', [['ALL', 'Barchasi'], ['ok', 'Muvaffaqiyatli'], ['fail', 'Rad etilgan']], res) + '<span class="sp"></span><span class="muted small">' + rows.length + ' ta yozuv</span></div></section>' +
      card({ id: 'al', ic: 'list', title: 'Yozuvlar', sub: 'real vaqt', flush: 1, body: table([{ t: 'Vaqt' }, { t: 'Foydalanuvchi' }, { t: 'Amal' }, { t: 'Obyekt' }, { t: 'IP' }, { t: 'Natija' }, { t: 'Xesh' }],
        rows.map(function (a) { return '<tr><td class="small nowrap">' + a.t + '</td><td><div class="lbl">' + avatar(a.user, 28) + '<div>' + esc(a.user) + '<span class="sub2">' + esc(a.role) + '</span></div></div></td><td>' + esc(a.act) + '</td><td class="mono">' + esc(a.obj) + '</td><td class="mono muted">' + a.ip + '</td><td>' + (a.res === 'ok' ? pill('OK', 'p-green') : pill('Rad etildi', 'p-red')) + '</td><td class="mono muted">' + a.hash + '…</td></tr>'; })) });
  },
  change: function (el) { if (el.id === 'ares') { S.f.ares = el.value; rerender(); } },
  input: function (el) { if (el.id === 'aq') { S.f.aq = el.value; clearTimeout(this._t); this._t = setTimeout(function () { rerender(); var i = document.getElementById('aq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); } }
};

/* ---------------- MA'LUMOTNOMALAR ---------------- */
P.refs = {
  g: 'admin', title: "Ma'lumotnomalar va klassifikatorlar", ic: 'tree',
  sub: "Hududlar, jinoyat turlari (JK / ICCS), tashkilotlar — yagona markazdan, versiyalar bilan (TZ 4.2.6.1)",
  sections: [['rt', 'Hududlar'], ['rc', 'Jinoyat turlari']],
  render: function () {
    return pageHead(this, '<button class="btn" data-act="toastInfo" data-m="Import: CSV/JSON/Excel fayl tanlang (demo)">' + icon('upload', 16) + ' Import</button><button class="btn" data-act="export" data-f="JSON">' + icon('download', 16) + ' Eksport</button>') +
      '<div class="mini-kpis">' + miniKpi('book', 214, "ma'lumotnoma", 'blue') + miniKpi('layers', '386 412', 'qator', 'purple') + miniKpi('hash', 'v3.2', 'joriy versiya', 'orange') + miniKpi('refresh', '12.11.2026', 'oxirgi yangilanish', 'green') + '</div>' +
      '<div class="g g-12">' +
      card({ id: 'rt', ic: 'map', title: 'Hududlar klassifikatori', sub: 'SOATO', body: '<div class="tree"><details open><summary>' + icon('folder', 15) + ' O\'zbekiston Respublikasi <span class="code">1700</span></summary>' + D.REGIONS.map(function (r, i) { return '<details' + (r.id === 'TSH' ? ' open' : '') + '><summary>' + esc(r.name) + ' <span class="code">17' + String(i * 3 + 3).padStart(2, '0') + '</span></summary>' + r.d.map(function (d, k) { return '<div class="leaf">' + esc(d) + '<span class="code">17' + String(i * 3 + 3).padStart(2, '0') + String(k * 4 + 201) + '</span></div>'; }).join('') + '</details>'; }).join('') + '</details></div>' }) +
      card({ id: 'rc', ic: 'scale', title: 'Jinoyat turlari klassifikatori', sub: 'O\'zR JK moddalari + ICCS', right: '<span class="pill p-orange nd">v3.2</span>', flush: 1, body: table([{ t: 'Kod' }, { t: 'Nomi' }, { t: 'JK moddasi' }, { t: 'ICCS' }, { t: 'Versiya' }, { t: 'Holat' }], D.TYPES.map(function (t, i) { return '<tr><td class="mono">CR-' + String(i + 1).padStart(3, '0') + '</td><td><span class="row" style="gap:8px;flex-wrap:nowrap"><i style="width:9px;height:9px;border-radius:50%;background:' + t.color + '"></i><b>' + esc(t.name) + '</b></span></td><td>' + t.art + '</td><td class="mono">0' + (i % 9 + 1) + '0' + (i % 4 + 1) + '</td><td>' + (i === 2 ? 'v3.2' : 'v3.0') + '</td><td>' + pill('Faol', 'p-green') + '</td></tr>'; })) }) +
      '</div>';
  }
};

/* ---------------- TIZIM HOLATI ---------------- */
P.system = {
  g: 'admin', title: 'Tizim holati', ic: 'server',
  sub: "Serverlar, replikatsiya, zaxira nusxalar va SI modellari sifati (qabul mezonlari bilan)",
  sections: [['sk', "Ko'rsatkichlar"], ['srv', 'Serverlar'], ['bk', 'Zaxira'], ['ml', 'SI modellari']],
  render: function () {
    return pageHead(this, '<button class="btn" data-act="toastInfo" data-m="Diagnostika jurnali yuklab olindi (demo)">' + icon('download', 16) + ' Diagnostika jurnali</button>') +
      '<div class="kpis" id="sec-sk">' + kpi({ color: 'green', ic: 'activity', v: '99.94', unit: '%', label: 'Uptime · 30 kun (talab ≥99.1%)', spark: [99.9, 99.95, 100, 99.8, 100, 99.97, 100, 99.9, 100, 99.94] }) + kpi({ color: 'blue', ic: 'users', v: '1 284', unit: '/ 3 000', label: 'Bir vaqtdagi foydalanuvchilar', spark: [620, 880, 1100, 1240, 1310, 1190, 980, 1284] }) + kpi({ color: 'purple', ic: 'zap', v: '1.8', unit: 's', label: "So'rovlar p90 (talab ≤5 s)", spark: [2.1, 1.9, 2.4, 1.7, 1.8, 1.6, 1.9, 1.8] }) + kpi({ color: 'teal', ic: 'db', v: '4', unit: 'tugun', label: 'Replikatsiya · sinxron', spark: [4, 4, 4, 4, 4, 4, 4, 4] }) + kpi({ color: 'navy', ic: 'refresh', v: '03:00', label: 'Oxirgi zaxira nusxa · OK', spark: [1, 1, 1, 1, 1, 1, 1, 1] }) + '</div>' +
      card({ id: 'srv', ic: 'server', title: 'Serverlar', sub: 'Proxmox VE · Kubernetes', flush: 1, body: table([{ t: 'Server' }, { t: 'Vazifa' }, { t: 'CPU', w: '16%' }, { t: 'RAM', w: '16%' }, { t: 'Replikatsiya kechikishi' }, { t: 'Holat' }], D.SERVERS.map(function (s) { var c = function (v) { return v > 85 ? '#E5484D' : v > 70 ? '#E0A21B' : '#16A36A'; }; return '<tr><td class="mono b">' + s[0] + '</td><td>' + esc(s[1]) + '</td><td><div class="barcell">' + bar(s[2], 100, c(s[2])) + '<b>' + s[2] + '%</b></div></td><td><div class="barcell">' + bar(s[3], 100, c(s[3])) + '<b>' + s[3] + '%</b></div></td><td class="mono">' + s[5] + '</td><td>' + (s[4] === 'ok' ? pill('Ishlamoqda', 'p-green') : pill('Yuqori yuklama', 'p-amber')) + '</td></tr>'; })) }) +
      '<div class="g g-12">' +
      card({ id: 'bk', ic: 'refresh', title: 'Zaxira nusxalar', body: '<div class="list">' + [['Kunlik to\'liq zaxira', '01.12.2026 03:00 · 41.8 TB · 2 soat 14 daq', 'green'], ['Inkremental (har 15 daq)', '01.12.2026 10:30 · RPO 15 daq', 'green'], ['Oylik tashqi nusxa', '30.11.2026 · zaxira DC ga ko\'chirildi', 'green'], ['Tiklash testi', '24.11.2026 · 5 soat 40 daq (talab ≤8 soat)', 'blue']].map(function (b) { return '<div class="li"><div class="a-ic ' + b[2] + '">' + icon('check', 15) + '</div><div class="grow"><b>' + b[0] + '</b><small>' + b[1] + '</small></div></div>'; }).join('') + '</div>' }) +
      card({ id: 'ml', ic: 'cpu', title: 'SI modellari sifati', sub: 'qabul mezonlari bilan (TZ 6.1.1)', flush: 1, body: table([{ t: 'Model' }, { t: 'Versiya' }, { t: "Ko'rsatkich" }, { t: 'Talab' }, { t: 'Holat' }], D.MODELS.map(function (m) { return '<tr><td><b>' + esc(m[0]) + '</b><span class="sub2 small muted">o\'qitilgan: ' + m[5] + '</span></td><td class="mono">' + m[1] + '</td><td>' + esc(m[2]) + '</td><td class="muted">' + esc(m[3]) + '</td><td>' + (m[4] ? pill('Talabga mos', 'p-green') : pill("Qayta o'qitish kerak", 'p-red')) + '</td></tr>'; })) }) +
      '</div>';
  }
};
