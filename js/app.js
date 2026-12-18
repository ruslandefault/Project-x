/* ==========================================================================
   Shell: navigatsiya, rollar, router, kirish oynasi, global hodisalar
   ========================================================================== */
var ROLES = {
  admin: { name: 'Tizim administratori', short: 'ADM', user: 'A. Qodirov', pos: 'Administrator', chips: ["To'liq huquq", '14 hudud'] },
  rahbar: { name: 'Rahbar', short: 'RHB', user: 'B. Sultonov', pos: 'Departament boshlig\'i o\'rinbosari', chips: ['Tasdiqlash huquqi', '14 hudud'] },
  analitik: { name: 'Analitik', short: 'ANL', user: 'D. Rahimova', pos: 'Bosh analitik', chips: ["Tahlil + eksport", 'Toshkent sh.'] },
  tezkor: { name: 'Tezkor qidiruv xodimi', short: 'TQX', user: 'J. Nazarov', pos: 'Katta tezkor vakil', chips: ['Kiritish + qidiruv', 'Chilonzor t.'] }
};
var GROUPS_NAV = [
  { id: 'home', label: 'Umumiy holat', ic: 'grid', pages: ['dashboard'], roles: ['admin', 'rahbar', 'analitik'] },
  { id: 'persons', label: 'Ish stoli', ic: 'users', pages: ['suspects', 'case', 'risk-list', 'watch'], roles: ['admin', 'rahbar', 'analitik', 'tezkor'] },
  { id: 'input', label: 'Jinoyatlar', ic: 'clip', pages: ['crimes', 'crime-new', 'inquiry'], roles: ['admin', 'rahbar', 'tezkor'] },
  { id: 'situation', label: 'Tahlil', ic: 'activity', pages: ['monitoring', 'region-risk', 'protest', 'factors'], roles: ['admin', 'rahbar', 'analitik'] },
  { id: 'groups', label: 'Tarmoqlar', ic: 'share', pages: ['ocg', 'drugs'], roles: ['admin', 'rahbar', 'analitik', 'tezkor'] },
  { id: 'integration', label: 'Manbalar', ic: 'workflow', pages: ['sources', 'quality'], roles: ['admin', 'analitik'] },
  { id: 'docs', label: 'Hujjatlar', ic: 'file', pages: ['docs'], roles: ['admin', 'rahbar', 'analitik', 'tezkor'] },
  { id: 'ai', label: 'SI yordamchi', ic: 'sparkles', pages: ['chat'], roles: ['admin', 'rahbar', 'analitik', 'tezkor'] },
  { id: 'admin', label: 'Boshqaruv', ic: 'sliders', pages: ['users', 'audit', 'refs', 'system', 'appearance'], roles: ['admin'] },
  { id: 'help', label: "Qo'llanma", ic: 'help', pages: ['guide'], roles: ['admin', 'rahbar', 'analitik', 'tezkor'], bottom: true }
];
P.guide.sections = GROUPS_NAV.filter(function (g) { return !g.bottom; }).map(function (g) { return [g.id, g.label]; });
var GTITLE = { home: 'Umumiy holat', input: 'Jinoyatlar va hodisalar', situation: 'Kriminogen tahlil', persons: 'Inspektor ish stoli', groups: 'Jinoiy tarmoqlar', integration: "Ma'lumot manbalari", docs: 'Hujjat aylanishi', ai: 'SI yordamchi', admin: 'Tizim boshqaruvi', help: "Qo'llanma" };
var PAGE_LBL = { dashboard: 'Umumiy holat', 'crime-new': 'Dastlabki ma\'lumot', inquiry: 'Aniqlov', crimes: "Jinoyatlar ro'yxati", monitoring: 'Monitoring', 'region-risk': 'Hudud xavfi', protest: 'Norozilik indeksi', factors: 'Omillar tahlili', suspects: 'Ishlar', case: 'Ish jildi', 'risk-list': "Xavf ro'yxatlari", watch: 'Kuzatuv va xulq-atvor', ocg: 'Uyushgan guruhlar', drugs: 'Zakladchiklar', sources: 'Manbalar monitoringi', quality: "Ma'lumot sifati", docs: 'Hujjat aylanishi', chat: 'SI yordamchi', users: 'Foydalanuvchilar', audit: 'Audit jurnali', refs: "Ma'lumotnomalar", system: 'Tizim holati', appearance: "Ko'rinish", guide: "Qo'llanma" };
var PAGE_IC = { dashboard: 'grid', 'crime-new': 'plus', inquiry: 'search', crimes: 'list', monitoring: 'activity', 'region-risk': 'gauge', protest: 'megaphone', factors: 'scale', suspects: 'folder', case: 'folder', 'risk-list': 'shield', watch: 'eye', ocg: 'share', drugs: 'pill', sources: 'workflow', quality: 'filter', docs: 'file', chat: 'sparkles', users: 'users', audit: 'book', refs: 'tree', system: 'server', appearance: 'sun', guide: 'book' };

function store(k, v) { try { if (v === undefined) return localStorage.getItem('vulqon.' + k); localStorage.setItem('vulqon.' + k, v); } catch (e) { return null; } }
var S = window.S = { role: store('role') || 'admin', page: 'dashboard', theme: store('theme') || 'light', collapsed: store('collapsed') === '1', f: {}, authed: store('authed') === '1' };
try { S.acct = JSON.parse(store('acct') || 'null'); } catch (e) { S.acct = null; }
/* Joriy foydalanuvchi: demo rol yoki administrator yaratgan hisob (js/accounts_ext.js) */
function me() { var r = ROLES[S.role]; if (!S.acct || S.acct.role !== S.role) return r; var o = {}; for (var k in r) o[k] = r[k]; o.user = S.acct.name; o.pos = S.acct.pos || r.pos; return o; }
function groupOf(page) { return GROUPS_NAV.filter(function (g) { return g.pages.indexOf(page) >= 0; })[0]; }
function allowed(page) { var g = groupOf(page); return g && g.roles.indexOf(S.role) >= 0; }
// Rolning boshlang'ich sahifasi: Umumiy holat yopiq bo'lsa (tezkor xodim) — Ish stoli (3D stol) yoki birinchi ruxsat etilgan sahifa
function homePage() { if (allowed('dashboard')) return 'dashboard'; if (allowed('suspects')) return 'suspects'; var g = GROUPS_NAV.filter(function (x) { return x.roles.indexOf(S.role) >= 0; })[0]; return g ? g.pages[0] : 'guide'; }
function go(page) { location.hash = '#/' + page; }
function addAudit(act, obj) {
  var n = new Date(), t = D.dstr(n) + ' ' + D.tstr(n) + ':' + String(n.getSeconds()).padStart(2, '0');
  D.AUDIT.unshift({ t: t, user: me().user, role: me().name, act: act, obj: obj || '—', ip: '10.12.31.' + (40 + Object.keys(ROLES).indexOf(S.role)), res: 'ok', hash: Math.random().toString(16).slice(2, 10) });
}
function pendingCount() { return D.persons.filter(function (p) { return p.status === 'pending' && p.score >= 60; }).length; }

/* ---------------- Shell ---------------- */
function renderShell() {
  document.documentElement.setAttribute('data-theme', S.theme);
  var app = document.getElementById('app');
  if (!S.authed) { app.className = ''; app.innerHTML = loginView(); return; }
  var g = groupOf(S.page), p = P[S.page], R = me();
  /* Yagona yon panel: guruh sarlavhasi (GROUPS_NAV.label) va uning ostida har bir sahifa alohida */
  var navLink = function (id) {
    var c = id === 'risk-list' ? pendingCount() : id === 'sources' ? D.SOURCES.filter(function (s) { return s.status !== 'ok'; }).length : 0;
    return '<a class="nav-a' + (id === S.page ? ' on' : '') + '" href="#/' + id + '" data-tip="' + esc(PAGE_LBL[id]) + '">' + icon(PAGE_IC[id], 18) + '<span class="nav-t">' + PAGE_LBL[id] + '</span>' + (c ? '<span class="nav-c">' + c + '</span>' : '') + '</a>';
  };
  var navGroup = function (x) { return '<div class="nav-g"><div class="nav-h">' + esc(x.label) + '</div>' + x.pages.map(navLink).join('') + '</div>'; };
  var mine = GROUPS_NAV.filter(function (x) { return x.roles.indexOf(S.role) >= 0; });
  var side = '<aside class="nav"><div class="nav-top"><div class="logo" data-go="' + homePage() + '" data-tip="Lava">' + lavaLogo(22) + '</div><div class="nav-brand"><b>Lava</b><small>TQ maxsus AT</small></div></div>' +
    '<nav class="nav-list">' + mine.filter(function (x) { return !x.bottom; }).map(navGroup).join('') + '<div class="nav-sp"></div>' + mine.filter(function (x) { return x.bottom; }).map(navGroup).join('') + '</nav>' +
    '<div class="nav-foot"><div><span class="nav-live"></span><span class="nav-t">Ma\'lumot yangilandi: <b>10:39</b></span></div><div class="nav-t">Integratsiya: <b>' + D.SOURCES.filter(function (s) { return s.status === 'ok'; }).length + ' / 36</b> manba</div></div></aside>';
  var top = '<div class="tb-wrap"><header class="topbar"><button class="icon-btn" data-act="collapse" data-tip="Yon panel">' + icon('panel', 19) + '</button>' +
    '<div class="crumbs"><span class="c-ic">' + icon(g.ic, 16) + '</span><span class="cm">Lava</span><span class="sep">' + icon('chevR', 14) + '</span><span class="cm">' + esc(GTITLE[g.id]) + '</span><span class="sep">' + icon('chevR', 14) + '</span><b>' + esc(p.title) + '</b></div>' +
    '<div class="tb-right"><span class="badge-demo" data-tip="Barcha shaxslar va raqamlar to\'qima — faqat namoyish uchun">' + icon('info', 14) + "<span>Demo ma'lumotlar</span></span>" +
    '<a class="btn-ai" href="#/chat">' + icon('sparkles', 15) + "<span>SI'dan so'rash</span></a>" +
    '<button class="icon-btn" data-act="palette" data-tip="Qidiruv (/)">' + icon('search', 19) + '</button>' +
    '<button class="icon-btn" data-act="bell" data-tip="Bildirishnomalar">' + icon('bell', 19) + '<span class="notif">' + (pendingCount() + D.ANOMALIES.length) + '</span></button>' +
    '<button class="icon-btn" data-act="theme" data-tip="' + (S.theme === 'dark' ? 'Yorug\' rejim' : 'Tungi rejim') + '">' + icon(S.theme === 'dark' ? 'sun' : 'moon', 19) + '</button>' +
    langSwitch() +
    '<div class="user" data-act="roleMenu">' + avatarRole() + '<div><b>' + esc(R.user) + '</b><small>' + esc(R.pos) + '</small></div>' + icon('chevD', 15) + '</div>' +
    '<button class="icon-btn" data-act="logout" data-tip="Chiqish" aria-label="Chiqish">' + icon('logout', 19) + '</button></div></header>' + tabsBar() + '</div>';
  app.className = 'app' + (S.collapsed ? ' collapsed' : '');
  app.innerHTML = side + '<main class="main">' + top + '<div class="page" id="page"></div></main><button class="fab" data-act="aiDock" aria-label="SI yordamchi">' + icon('sparkles', 18) + '<span>SI yordamchi</span></button>';
  tabsReveal();
  renderPage();
}
function avatarRole() { var u = me().user; return '<div class="avatar" style="background:linear-gradient(135deg,#F7883A,#14A39A)">' + esc((u.split(' ')[1] || u)[0] + u[0]) + '</div>'; }
function renderPage() {
  var el = document.getElementById('page'); if (!el) return;
  el.innerHTML = P[S.page].render();
  if (P[S.page].mount) P[S.page].mount(el);
}
function rerender() { renderPage(); }


/* ---------------- Kirish oynasi (A1 ssenariy) ---------------- */
function loginView() {
  var tok = (S.loginMode || 'pw') === 'token';
  return '<div class="login"><div class="login-l"><div class="row" style="position:relative;gap:12px"><div class="logo" style="margin:0;background:rgba(255,255,255,.2);box-shadow:none">' + lavaLogo(28) + '</div><b style="font-size:18px">Lava</b><span class="bchip">DEMO</span></div>' +
    '<div><h1>Zudlik bilan izlash<br>maxsus axborot tizimi</h1><p>Kriminogen vaziyatni real vaqtda tahlil qilish, xavflarni oldindan aniqlash va qaror qabul qilishni qo\'llab-quvvatlovchi yagona platforma.</p></div>' +
    '<div class="login-feats">' + [['activity', 'Real vaqt monitoringi'], ['sparkles', 'SI tahlili va prognoz'], ['workflow', '36 ta manba integratsiyasi'], ['shield', 'Yopiq kontur va audit']].map(function (f) { return '<div>' + icon(f[0], 18) + f[1] + '</div>'; }).join('') + '</div></div>' +
    '<div class="login-r">' + langSwitch('login-lang') + '<form class="login-box" id="loginForm">' +
    '<div><h2>Tizimga kirish</h2><p class="muted">Administrator bergan login va parol yoki USB-token (ERI)</p></div>' + seg('loginMode', [['pw', 'Login / parol'], ['token', 'USB-token (ERI)']], tok ? 'token' : 'pw') +
    ACC.loginBody(tok) +
    '<button class="btn btn-pri" type="submit" style="padding:12px">Kirish ' + icon('chevR', 16) + '</button>' +
    '<div class="note warn" style="font-size:12px">' + icon('lock', 16) + '<div>Faqat ruxsat etilgan ishchi stansiyalardan. 3 marta noto\'g\'ri urinishdan so\'ng 15 daqiqaga bloklanadi. Barcha harakatlar jurnalga yoziladi.</div></div>' +
    '</form></div></div>';
}
function finishLogin() { S.authed = true; store('authed', '1'); addAudit((S.loginMode === 'token' ? 'Kirish (USB-token)' : 'Kirish (login/parol)'), 'Tizim'); if (!allowed(S.page)) { go(homePage()); return toast('Xush kelibsiz, ' + esc(me().user) + '!'); } renderShell(); toast('Xush kelibsiz, ' + esc(me().user) + '!'); }

/* ---------------- Global amallar ---------------- */
GA.close = function () { closeOverlay(); };
GA.export = function (el) { var f = el.dataset.f || 'PDF'; addAudit('Hisobot eksporti (' + f + ')', P[S.page].title); toast(esc(P[S.page].title) + ': ' + f + ' hisobot tayyorlanmoqda… (demo)', 'info'); };
GA.toastInfo = function (el) { toast(esc(el.dataset.m), 'info'); };
GA.theme = function () { S.theme = S.theme === 'dark' ? 'light' : 'dark'; store('theme', S.theme); renderShell(); };
GA.collapse = function () { S.collapsed = !S.collapsed; store('collapsed', S.collapsed ? '1' : '0'); renderShell(); };
/* Til tanlash (js/i18n.js): O'zbekcha lotin / O'zbekcha kirill / Русский */
var LANG_SUB = { uz: 'Lotin yozuvi', uzc: 'Кирилл ёзуви', ru: 'Русский язык' }, LANG_CODE = { uz: 'UZ', uzc: 'ЎЗ', ru: 'RU' };
function langSwitch(cls) {
  var L = I18N.LANGS, cur = I18N.lang;
  return '<div class="lang-wrap ' + (cls || '') + '" data-notr><button type="button" class="lang" data-act="lang" aria-haspopup="true" title="Til / Тил / Язык">' + icon('globe', 16) + '<span>' + L[cur].short + '</span>' + icon('chevD', 14) + '</button>' +
    '<div class="lang-menu" role="menu">' + Object.keys(L).map(function (k) { return '<button type="button" role="menuitemradio" aria-checked="' + (k === cur) + '" class="lang-opt' + (k === cur ? ' on' : '') + '" data-act="setLang" data-l="' + k + '"><span class="lang-code">' + LANG_CODE[k] + '</span><span class="lang-nm"><b>' + L[k].name + '</b><small>' + LANG_SUB[k] + '</small></span>' + (k === cur ? '<span class="lang-ck">' + icon('check', 16) + '</span>' : '') + '</button>'; }).join('') + '</div></div>';
}
GA.lang = function (el) { var w = el.closest('.lang-wrap'); var open = !w.classList.contains('open'); document.querySelectorAll('.lang-wrap.open').forEach(function (x) { x.classList.remove('open'); }); if (open) w.classList.add('open'); };
GA.setLang = function (el) { var l = el.dataset.l; el.closest('.lang-wrap').classList.remove('open'); if (l === I18N.lang) return; if (S.authed) addAudit('Interfeys tili almashtirildi', I18N.LANGS[l].name); I18N.set(l, renderShell); };
GA.help = function () { openModal(modalHead('Yordam', 'help') + '<div class="modal-b stack"><p>Bu <b>demo prototip</b> — TZ asosidagi asosiy oqimlarni ko\'rsatadi. Barcha ma\'lumotlar to\'qima.</p><div class="list">' + [['Rolni almashtirish', "Yon paneldagi ↻ tugmasi yoki yuqori o'ngdagi foydalanuvchi nomi"], ['Tezkor qidiruv', '"/" tugmasi yoki 🔍 ikonkasi'], ['Tungi rejim', 'Oy ikonkasi'], ['Tasdiqlash oqimi', "Shaxslar → Xavf ro'yxatlari (Rahbar yoki Administrator roli)"]].map(function (x) { return '<div class="li"><div class="grow"><b>' + x[0] + '</b><small>' + x[1] + '</small></div></div>'; }).join('') + '</div></div>'); };
GA.logout = function () { S.authed = false; store('authed', '0'); S.acct = null; store('acct', ''); closeOverlay(); renderShell(); };
GA.roleMenu = function () {
  openModal(modalHead('Rolni tanlang (demo)', 'users') + '<div class="modal-b stack" style="gap:10px"><p class="muted small">Har bir rol uchun menyu, ruxsatlar va tasdiqlash huquqlari o\'zgaradi (RBAC).</p>' +
    Object.keys(ROLES).map(function (k) { var r = ROLES[k]; return '<div class="role-opt ' + (k === S.role ? 'on' : '') + '" data-act="setRole" data-r="' + k + '"><div class="role-badge" style="background:var(--pri-grad);color:#fff">' + r.short + '</div><div><b>' + r.name + '</b><div class="small muted">' + r.user + ' · ' + r.chips.join(' · ') + '</div></div>' + (k === S.role ? '<span style="margin-left:auto" class="t-pri">' + icon('check', 18) + '</span>' : '') + '</div>'; }).join('') + '</div>');
};
GA.setRole = function (el) { S.role = el.dataset.r; store('role', S.role); S.acct = null; store('acct', ''); closeOverlay(); addAudit('Rol almashtirildi (demo)', ROLES[S.role].name); if (!allowed(S.page)) { go(homePage()); } renderShell(); toast('Rol: ' + ROLES[S.role].name); };
GA.bell = function () {
  var items = [{ t: pendingCount() + " ta xavf natijasi tasdiq kutmoqda", g: 'risk-list', c: 'amber', ic: 'users' }].concat(D.ANOMALIES.map(function (a) { return { t: a.where + ': ' + a.title, g: a.go, c: a.lvl, ic: 'alert' }; })).concat([{ t: "Majburiy ijro byurosi: ma'lumot kelmayapti", g: 'sources', c: 'red', ic: 'workflow' }]);
  openModal(modalHead('Bildirishnomalar', 'bell') + '<div class="modal-b"><div class="alerts">' + items.map(function (i) { return '<div class="alert" data-go="' + i.g + '"><div class="a-ic ' + i.c + '">' + icon(i.ic, 16) + '</div><div class="a-t"><b>' + esc(i.t) + '</b></div>' + icon('chevR', 16, 'muted') + '</div>'; }).join('') + '</div></div>', { top: 1 });
};
GA.palette = function () {
  openModal('<div class="modal-h">' + icon('search', 19, 'muted') + '<input class="palette-inp" id="palQ" placeholder="Sahifa, shaxs (P-…), ish (J-…) yoki hudud..." autofocus><span class="kbd">Esc</span></div><div class="modal-b" id="palR" style="padding:8px"></div>', { top: 1 });
  palRender('');
};
function palRender(q) {
  q = q.toLowerCase(); var res = [];
  Object.keys(PAGE_LBL).forEach(function (id) { if (allowed(id) && (!q || (PAGE_LBL[id] + ' ' + P[id].title + ' ' + I18N.t(PAGE_LBL[id] + ' · ' + P[id].title)).toLowerCase().indexOf(q) >= 0)) res.push('<div class="pal-item" data-go="' + id + '">' + icon(PAGE_IC[id], 17) + esc(P[id].title) + '<small>' + esc(GTITLE[groupOf(id).id]) + '</small></div>'); });
  if (q.length >= 2) {
    D.persons.filter(function (p) { return (p.name + ' ' + p.id).toLowerCase().indexOf(q) >= 0; }).slice(0, 5).forEach(function (p) { res.push('<div class="pal-item" data-act="person" data-id="' + p.id + '">' + avatar(p.name, 26) + esc(p.name) + '<small>' + p.id + ' · ball ' + p.score + '</small></div>'); });
    D.CASES.filter(function (c) { return (c.id + ' ' + c.type).toLowerCase().indexOf(q) >= 0; }).forEach(function (c) { res.push('<div class="pal-item" data-act="openCase" data-id="' + c.id + '">' + icon('file', 17) + c.id + ' · ' + esc(c.type) + '<small>ish</small></div>'); });
    D.REGIONS.filter(function (r) { return r.name.toLowerCase().indexOf(q) >= 0; }).forEach(function (r) { res.push('<div class="pal-item" data-act="openRegion" data-id="' + r.id + '">' + icon('map', 17) + esc(r.name) + '<small>xavf indeksi ' + r.risk + '</small></div>'); });
    if (q.length >= 2) addAuditDebounced(q);
  }
  document.getElementById('palR').innerHTML = res.slice(0, 14).join('') || '<div class="muted" style="padding:14px">Hech narsa topilmadi</div>';
}
var _aT; function addAuditDebounced(q) { clearTimeout(_aT); _aT = setTimeout(function () { addAudit('Qidiruv', q); }, 900); }
GA.openCase = function (el) { S.selCase = el.dataset.id; S.caseTab = 'overview'; closeOverlay(); go('case'); };
GA.openRegion = function (el) { S.selRegion = el.dataset.id; closeOverlay(); go('region-risk'); };

/* ---------------- Hodisalar ---------------- */
document.addEventListener('click', function (e) {
  var t = e.target;
  if (t.id === 'overlay') { closeOverlay(); return; }
  if (!t.closest('.lang-wrap')) document.querySelectorAll('.lang-wrap.open').forEach(function (x) { x.classList.remove('open'); });
  var segBtn = t.closest('[data-seg] button');
  if (segBtn) {
    var sid = segBtn.closest('[data-seg]').dataset.seg;
    if (sid === 'loginMode') { S.loginMode = segBtn.dataset.v; renderShell(); return; }
    if (P[S.page].act && P[S.page].act('seg', segBtn, e)) return;
  }
  var a = t.closest('[data-act]');
  if (a && !a.disabled) {
    var name = a.dataset.act, pg = P[S.page];
    if (!(S.authed && pg.act && pg.act(name, a, e))) { if (GA[name]) GA[name](a, e); }
    return;
  }
  var gEl = t.closest('[data-go]');
  if (gEl) { closeOverlay(); var to = gEl.dataset.go; if (to === S.page) rerender(); else go(to); return; }
  var anc = t.closest('[data-anchor]');
  if (anc) { var sec = document.getElementById('sec-' + anc.dataset.anchor); if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (S.authed && P[S.page] && P[S.page].click) P[S.page].click(e);
});
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.id === 'palQ') { palRender(t.value); return; }
  if (S.authed && P[S.page] && P[S.page].input) P[S.page].input(t);
});
document.addEventListener('change', function (e) { if (S.authed && P[S.page] && P[S.page].change) P[S.page].change(e.target); });
document.addEventListener('submit', function (e) {
  if (e.target.id === 'loginForm') { e.preventDefault(); ACC.submit(); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { document.querySelectorAll('.lang-wrap.open').forEach(function (x) { x.classList.remove('open'); }); closeOverlay(); return; }
  if (e.key === 'Enter' && document.getElementById('palQ') === document.activeElement) { var first = document.querySelector('#palR .pal-item'); if (first) first.click(); return; }
  if (e.key === '/' && S.authed && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); GA.palette(); }
});
/* Yashirin «Korleone oilasi» iyerarxiyasi — katta modal ichida ierarxiya.html (iframe, ?embed=1). */
GA.hierarchy = function () {
  openModal(modalHead('Ierarxiya doskalari', 'tree') + '<iframe class="hz-frame" src="ierarxiya.html?embed=1&v=6" title="Ierarxiya doskalari"></iframe>', {});
  var m = document.querySelector('#overlay .modal'); if (m) m.classList.add('xl');
};
/* Yashirin tugma: Ctrl ni bosib turib O ni 3 marta bosish → Korleone oilasi iyerarxiyasi modalda.
   e.code — klaviatura tili (lotin/kirill) farq qilmaydi; brauzerning "Fayl ochish" oynasi bloklanadi. */
(function () {
  var n = 0, last = 0;
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'KeyO' || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (e.repeat) return;
    var now = Date.now();
    n = (now - last < 1500) ? n + 1 : 1; last = now;
    if (n >= 3) { n = 0; GA.hierarchy(); }
  }, true);
})();

/* ---------------- Ochiq sahifalar: brauzerdagidek yorliqlar ----------------
   Kirilgan har bir sahifa yuqoridagi yorliqlar qatorida qoladi (vulqon.tabs), yangisi joriy yorliqdan
   keyin ochiladi. × yoki sichqonchaning o'rta tugmasi yopadi; 12 tadan oshsa eng uzoq ko'rilmagani yopiladi. */
var TAB_MAX = 12, TAB_SEEN = {};
try { S.tabs = JSON.parse(store('tabs') || '[]'); } catch (e) { S.tabs = []; }
if (!Array.isArray(S.tabs)) S.tabs = [];
function tabsClean() { S.tabs = S.tabs.filter(function (t, i, a) { return P[t] && allowed(t) && a.indexOf(t) === i; }); }
function tabsSave() { store('tabs', JSON.stringify(S.tabs)); }
function tabsOpen(id, prev) {
  tabsClean(); TAB_SEEN[id] = Date.now();
  if (S.tabs.indexOf(id) < 0) {
    var at = S.tabs.indexOf(prev);
    if (at >= 0) S.tabs.splice(at + 1, 0, id); else S.tabs.push(id);
    while (S.tabs.length > TAB_MAX) {
      var old = null; S.tabs.forEach(function (t) { if (t !== id && (old === null || (TAB_SEEN[t] || 0) < (TAB_SEEN[old] || 0))) old = t; });
      S.tabs.splice(S.tabs.indexOf(old), 1);
    }
  }
  tabsSave();
}
function tabsBar() {
  if (S.tabs.indexOf(S.page) < 0) tabsOpen(S.page); else tabsClean();
  return '<div class="ptabs" role="tablist" aria-label="Ochiq sahifalar">' + S.tabs.map(function (id) {
    var on = id === S.page, g = groupOf(id);
    return '<div class="ptab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + on + '" data-tab="' + id + '"' + (on ? '' : ' data-go="' + id + '"') + ' data-tip="' + esc(GTITLE[g.id] + '\n' + P[id].title) + '">' +
      icon(PAGE_IC[id], 15) + '<span class="ptab-t">' + esc(PAGE_LBL[id]) + '</span>' +
      (S.tabs.length > 1 ? '<button type="button" class="ptab-x" data-act="tabClose" data-id="' + id + '" aria-label="Yopish">' + icon('x', 13) + '</button>' : '') + '</div>';
  }).join('') + (S.tabs.length > 1 ? '<button type="button" class="ptabs-all" data-act="tabCloseOthers" data-tip="Boshqalarini yopish" aria-label="Boshqalarini yopish">' + icon('x', 14) + '</button>' : '') + '</div>';
}
/* Faol yorliq ko'rinmay qolsa, qatorni unga suradi */
function tabsReveal() {
  var bar = document.querySelector('.ptabs'), a = bar && bar.querySelector('.ptab.on'); if (!a) return;
  if (S.tabsScroll != null) bar.scrollLeft = S.tabsScroll;
  if (a.offsetLeft < bar.scrollLeft || a.offsetLeft + a.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = a.offsetLeft - bar.clientWidth / 2 + a.offsetWidth / 2;
  bar.addEventListener('scroll', function () { S.tabsScroll = bar.scrollLeft; });
  bar.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { bar.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
}
function tabsPaint() { var bar = document.querySelector('.ptabs'); if (bar) { bar.outerHTML = tabsBar(); tabsReveal(); } }
GA.tabClose = function (el) {
  var id = el.dataset.id, i = S.tabs.indexOf(id); if (i < 0 || S.tabs.length < 2) return;
  S.tabs.splice(i, 1); tabsSave(); document.getElementById('tip').classList.remove('on');
  if (id === S.page) go(S.tabs[i] || S.tabs[i - 1]); else tabsPaint();
};
GA.tabCloseOthers = function () { S.tabs = [S.page]; tabsSave(); document.getElementById('tip').classList.remove('on'); tabsPaint(); };
document.addEventListener('auxclick', function (e) {
  var t = e.button === 1 && e.target.closest('.ptab'); if (!t) return;
  e.preventDefault(); GA.tabClose({ dataset: { id: t.dataset.tab } });
});
document.addEventListener('mousedown', function (e) { if (e.button === 1 && e.target.closest('.ptab')) e.preventDefault(); });

/* ---------------- Router ---------------- */
function route() {
  var id = (location.hash.replace(/^#\/?/, '') || 'dashboard').split('?')[0];
  if (!P[id]) id = 'dashboard';
  if (S.authed && !allowed(id)) { if (location.hash && id !== 'dashboard') toast("Bu sahifa sizning rolingiz uchun yopiq", 'err'); id = homePage(); history.replaceState(null, '', '#/' + id); }
  var changed = S.page !== id, prev = S.page; S.page = id;
  if (S.authed) tabsOpen(id, prev);
  if (changed) closeOverlay();
  renderShell(); if (changed) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
