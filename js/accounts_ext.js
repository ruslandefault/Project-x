/* ==========================================================================
   HISOBLAR: foydalanuvchi yaratish (login/parol yoki ERI), kirish, birinchi
   kirishda parolni almashtirish (TZ 4.2.5.1, A1 ssenariy).
   - Administrator yaratgan foydalanuvchilar localStorage'da (vulqon.users) saqlanadi.
   - Parol ochiq saqlanmaydi: tuz + SHA-256 xesh (demo darajasida).
   - ERI: tokendagi sertifikat (to'qima) JShShIR orqali foydalanuvchiga biriktiriladi;
     kirishda imzo → sertifikat muddati → CRL → JShShIR bo'yicha foydalanuvchi tekshiriladi.
   Barcha ism, JShShIR va sertifikatlar to'qima.
   ========================================================================== */
var ACC = (function () {
  var KEY = 'vulqon.users', NOWD = D.NOW;
  var ISSUER = "ERI kalitlarini ro'yxatga olish markazi (demo)";
  var DEMO_PW = 'demo-parol';
  /* Tizimga oldindan kiritilgan demo hisoblar (4 rol) */
  var BUILTIN = [
    { login: 'a.qodirov', role: 'admin', name: 'A. Qodirov' },
    { login: 'b.sultonov', role: 'rahbar', name: 'B. Sultonov' },
    { login: 'd.rahimova', role: 'analitik', name: 'D. Rahimova' },
    { login: 'j.nazarov', role: 'tezkor', name: 'J. Nazarov' }
  ];
  function digits(seed, n) { var s = '', h = hashCode(seed); for (var i = 0; i < n; i++) { h = (h * 1103515245 + 12345) & 0x7fffffff; s += h % 10; } return s; }
  function mkJsh(seed) { return String(3 + hashCode(seed) % 4) + digits(seed + 'j', 13); }
  function mkSerial(seed) { var h = '', x = hashCode(seed + 's'); for (var i = 0; i < 8; i++) { x = (x * 1664525 + 1013904223) >>> 0; h += ('0' + (x >>> 24).toString(16)).slice(-2); } return h.toUpperCase().replace(/(.{4})(?=.)/g, '$1 '); }
  function mkCert(cn, jsh, o) { o = o || {}; return { cn: cn, jsh: jsh, serial: mkSerial(jsh), issuer: ISSUER, from: o.from || '15.03.2025', to: o.to || '15.03.2027', revoked: !!o.revoked }; }
  BUILTIN.forEach(function (b) { b.cert = mkCert(b.name, mkJsh(b.login)); });
  /* Kirish oynasida "aniqlangan" qo'shimcha tokenlar: tekshiruvlar qanday ishlashini ko'rsatish uchun */
  var EXTRA_CERTS = [
    mkCert('S. Karimov', mkJsh('s.karimov')),                                   // hech kimga biriktirilmagan
    mkCert('O. Yusupov', mkJsh('o.yusupov'), { from: '10.02.2024', to: '10.11.2026' }) // muddati tugagan
  ];

  /* ---------- saqlash ---------- */
  function created() { return D.USERS.filter(function (u) { return u[6] && u[6].created; }); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(created())); } catch (e) { } }
  try { JSON.parse(localStorage.getItem(KEY) || '[]').reverse().forEach(function (u) { if (u && u[6]) D.USERS.unshift(u); }); } catch (e) { }

  /* ---------- izlash ---------- */
  function norm(s) { return String(s || '').trim().toLowerCase(); }
  function builtinByLogin(l) { return BUILTIN.filter(function (b) { return b.login === norm(l); })[0]; }
  function userByLogin(l) { return D.USERS.filter(function (u) { return u[6] && u[6].login === norm(l); })[0]; }
  function loginTaken(l) { return !!(builtinByLogin(l) || userByLogin(l)); }
  function byJsh(j) {
    var b = BUILTIN.filter(function (x) { return x.cert.jsh === j; })[0]; if (b) return { builtin: b };
    var u = D.USERS.filter(function (x) { return x[6] && x[6].cert && x[6].cert.jsh === j; })[0]; return u ? { user: u } : null;
  }
  function userMeta(u) { var b = BUILTIN.filter(function (x) { return x.name === u[0]; })[0]; return u[6] || (b ? { login: b.login, auth: hashCode(u[0]) % 3 ? 'pw' : 'eri', cert: b.cert } : null); }
  function isEri(u) { var m = userMeta(u); return m && m.auth ? m.auth === 'eri' : !(hashCode(u[0]) % 3); }
  function allCerts() {
    var c = BUILTIN.map(function (b) { return b.cert; });
    D.USERS.forEach(function (u) { if (u[6] && u[6].cert) c.push(u[6].cert); });
    return c.concat(EXTRA_CERTS);
  }

  /* ---------- parol ---------- */
  var RULES = [['8 ta belgidan kam emas', function (p) { return p.length >= 8; }], ['Harf', function (p) { return /[A-Za-z]/.test(p); }], ['Raqam', function (p) { return /\d/.test(p); }], ['Maxsus belgi', function (p) { return /[^A-Za-z0-9]/.test(p); }]];
  function pwOk(p) { return RULES.every(function (r) { return r[1](p); }); }
  function pwScore(p) { if (!p) return 0; var s = RULES.filter(function (r) { return r[1](p); }).length; if (p.length >= 12 && s === 4) s = 5; return s; }
  function genPw() {
    var sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '!@#$%&*?-_'], all = sets.join(''), out = [], r = new Uint32Array(14);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach(function (_, i) { r[i] = Math.floor(Math.random() * 4294967295); });
    for (var i = 0; i < 14; i++) out.push(i < 4 ? sets[i][r[i] % sets[i].length] : all[r[i] % all.length]);
    for (var j = out.length - 1; j > 0; j--) { var k = r[j] % (j + 1), t = out[j]; out[j] = out[k]; out[k] = t; }
    return out.join('');
  }
  function rndSalt() { var a = new Uint8Array(8); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 8; i++) a[i] = Math.random() * 256; return Array.from(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function sha(s) {
    if (window.crypto && crypto.subtle) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.from(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    var h1 = 0x811c9dc5, h2 = 0; for (var i = 0; i < s.length; i++) { h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0; h2 = (h2 * 31 + s.charCodeAt(i)) >>> 0; }
    return Promise.resolve('f' + h1.toString(16) + h2.toString(16)); // xavfsiz kontekst bo'lmasa (demo zaxira)
  }
  function hashPw(p) { var salt = rndSalt(); return sha(salt + ':' + p).then(function (h) { return { s: salt, h: h }; }); }
  function checkPw(rec, p) { return sha(rec.s + ':' + p).then(function (h) { return h === rec.h; }); }
  function meterHTML(p) {
    var s = pwScore(p), lv = [['', ''], ['Juda zaif', 'red'], ['Zaif', 'red'], ["O'rtacha", 'amber'], ['Yaxshi', 'green'], ['Kuchli', 'green']][s];
    return '<div class="acc-meter"><span class="acc-bars">' + [1, 2, 3, 4, 5].map(function (i) { return '<i class="' + (i <= s ? 'on t-' + lv[1] : '') + '"></i>'; }).join('') + '</span><b class="t-' + lv[1] + '">' + lv[0] + '</b></div>' +
      '<div class="acc-rules">' + RULES.map(function (r) { var ok = p && r[1](p); return '<span class="' + (ok ? 'ok' : '') + '">' + icon(ok ? 'check' : 'x', 12) + r[0] + '</span>'; }).join('') + '</div>';
  }
  function pwField(id, label, gen) {
    return '<div class="field"><label>' + label + ' <span class="req">*</span></label><div class="acc-pw"><input class="inp" id="' + id + '" type="password" autocomplete="new-password" data-notr data-pw="1">' +
      '<button type="button" class="icon-btn" data-act="accPwEye" data-for="' + id + '" data-tip="Ko\'rsatish / yashirish">' + icon('eye', 16) + '</button>' +
      (gen ? '<button type="button" class="icon-btn" data-act="accPwGen" data-for="' + id + '" data-tip="Kuchli parol yaratish">' + icon('refresh', 16) + '</button>' : '') + '</div><div class="acc-m" data-meter="' + id + '">' + meterHTML('') + '</div></div>';
  }
  function loginFromName(n) {
    var w = String(n || '').replace(/[‘’ʻʼ`']/g, '').toLowerCase().replace(/[^a-z.\s-]/g, '').split(/\s+/).filter(Boolean), base;
    if (!w.length) return '';
    if (w.length === 1) base = w[0].replace(/\./g, '');
    else if (/\.$/.test(w[0])) base = w[0].replace(/\./g, '')[0] + '.' + w[1].replace(/\./g, '');
    else base = w[1][0] + '.' + w[0].replace(/\./g, '');
    var l = base, i = 2; while (loginTaken(l)) l = base + (i++);
    return l;
  }
  var LOGIN_RE = /^[a-z][a-z0-9._-]{2,31}$/;

  /* ---------- Foydalanuvchi qo'shish modali ---------- */
  var F = {};
  function fieldMsg(id, msg) {
    var el = document.getElementById(id); if (!el) return; var f = el.closest('.field'), m = f.querySelector('.acc-err');
    el.classList.toggle('err', !!msg);
    if (!msg) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement('div'); m.className = 'acc-err'; f.appendChild(m); }
    m.innerHTML = icon('alert', 12) + ' ' + msg;
  }
  function authBox() {
    if (F.auth === 'eri') return '<div class="acc-sec"><div class="acc-sec-h">' + icon('key', 15) + ' ERI (USB-token) bilan kirish</div><div class="form">' +
      '<div class="field"><label>JShShIR <span class="req">*</span></label><input class="inp" id="uJsh" inputmode="numeric" maxlength="14" placeholder="14 ta raqam" autocomplete="off" data-notr value="' + esc(F.jsh || '') + '"><div class="hint">Shaxsiy identifikatsiya raqami — sertifikatdagi bilan solishtiriladi</div></div>' +
      '<div class="field"><label>Sertifikat</label><button type="button" class="btn" data-act="accReadCert" id="uReadBtn">' + icon('key', 15) + " Tokendan sertifikatni o'qish</button><div class=\"hint\">Token foydalanuvchi ishchi stansiyasiga ulangan bo'lishi kerak</div></div>" +
      '<div class="field full" id="uCert">' + (F.cert ? certCard(F.cert) : '') + '</div></div>' +
      '<div class="note">' + icon('info', 16) + '<div>Kirishda token <b>PIN-kodi</b> so\'raladi. Tizim tasodifiy so\'rovga qo\'yilgan imzoni, sertifikat muddati va bekor qilinmaganini tekshiradi, so\'ng <b>JShShIR</b> bo\'yicha shu foydalanuvchini topadi. Parol yaratilmaydi.</div></div></div>';
    return '<div class="acc-sec"><div class="acc-sec-h">' + icon('lock', 15) + ' Login va vaqtinchalik parol</div><div class="form">' +
      '<div class="field"><label>Login <span class="req">*</span></label><input class="inp" id="uLogin" autocomplete="off" data-notr placeholder="r.toshmatov" value="' + esc(F.login || '') + '"><div class="hint">F.I.Sh.dan avtomatik to\'ldiriladi, o\'zgartirish mumkin</div></div>' +
      pwField('uPw', 'Vaqtinchalik parol', true) +
      '<div class="field full"><label class="check acc-must"><input type="checkbox" checked disabled> Birinchi kirishda parolni almashtirish majburiy</label></div></div>' +
      '<div class="note">' + icon('info', 16) + '<div>Parol ochiq holda saqlanmaydi va hech qayerda ko\'rsatilmaydi (xabar, kartochka, audit). Foydalanuvchiga xavfsiz kanal orqali yetkaziladi; birinchi kirishda u parolni o\'zi yangilaydi.</div></div></div>';
  }
  function certCard(c, o) {
    o = o || {};
    var exp = isExpired(c), st = c.revoked ? ['Bekor qilingan', 'p-red'] : exp ? ['Muddati tugagan', 'p-red'] : ['Amal qilmoqda', 'p-green'];
    return '<div class="acc-cert' + (o.compact ? ' compact' : '') + '"><div class="acc-cert-h">' + icon('shield', 16) + '<b>ERI sertifikati</b>' + pill(st[0], st[1]) + '</div><dl class="kv">' +
      '<dt>Egasi (F.I.Sh.)</dt><dd>' + esc(c.cn) + '</dd><dt>JShShIR</dt><dd class="mono" data-notr>' + esc(o.mask ? maskJsh(c.jsh) : c.jsh) + '</dd>' +
      '<dt>Seriya raqami</dt><dd class="mono" data-notr>' + esc(c.serial) + '</dd><dt>Bergan markaz</dt><dd>' + esc(c.issuer) + '</dd><dt>Amal qilish muddati</dt><dd>' + c.from + ' – ' + c.to + '</dd></dl></div>';
  }
  function maskJsh(j) { return j.slice(0, 4) + '•••••••' + j.slice(-3); }
  function pd(s) { var p = s.split('.'); return new Date(+p[2], +p[1] - 1, +p[0]); }
  function isExpired(c) { return pd(c.to) < NOWD || pd(c.from) > NOWD; }
  function openAdd() {
    F = { auth: 'pw', loginEdited: false, cert: null };
    openModal(modalHead('Yangi foydalanuvchi', 'user') + '<div class="modal-b"><div class="form">' +
      '<div class="field"><label>F.I.Sh. <span class="req">*</span></label><input class="inp" id="uName" autofocus placeholder="Masalan: R. Toshmatov" autocomplete="off"></div>' +
      '<div class="field"><label>Unvoni</label><input class="inp" id="uRank" placeholder="kapitan"></div>' +
      '<div class="field"><label>Lavozimi</label><input class="inp" id="uPos" placeholder="katta tezkor vakil"></div>' +
      '<div class="field"><label>Telefon</label><input class="inp" id="uTel" placeholder="+998" inputmode="tel"></div>' +
      '<div class="field"><label>Rol</label><select class="inp" id="uRole"><option value="tezkor">Tezkor qidiruv xodimi</option><option value="analitik">Analitik</option><option value="rahbar">Rahbar</option><option value="admin">Administrator</option></select></div>' +
      '<div class="field"><label>Hudud</label><select class="inp" id="uReg"><option>Respublika</option>' + D.REGIONS.map(function (r) { return '<option>' + esc(r.short) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label>Ruxsat muddati</label><select class="inp" id="uTerm"><option>Muddatsiz</option><option>3 oy</option><option>6 oy</option></select></div>' +
      '<div class="field"><label>Kirish usuli</label><select class="inp" id="uAuth"><option value="pw">Login / parol</option><option value="eri">USB-token (ERI)</option></select></div>' +
      '</div><div id="uAuthBox">' + authBox() + '</div></div>' +
      '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="userSave" id="uSaveBtn">' + icon('check', 15) + ' Yaratish</button></div>', { wide: true });
  }
  function rerenderAuth() {
    var lg = document.getElementById('uLogin'), js = document.getElementById('uJsh');
    if (lg) F.login = lg.value; if (js) F.jsh = js.value;
    document.getElementById('uAuthBox').innerHTML = authBox();
    if (F.auth === 'pw' && !F.loginEdited) autoLogin();
  }
  function autoLogin() { var n = document.getElementById('uName'), l = document.getElementById('uLogin'); if (n && l && !F.loginEdited) { l.value = loginFromName(n.value); F.login = l.value; fieldMsg('uLogin', ''); } }
  function readCert(btn) {
    var n = document.getElementById('uName').value.trim(), j = document.getElementById('uJsh').value.trim();
    var bad = false;
    if (!n) { fieldMsg('uName', "Avval F.I.Sh. ni kiriting"); bad = true; }
    if (!/^\d{14}$/.test(j)) { fieldMsg('uJsh', "JShShIR 14 ta raqamdan iborat bo'lishi kerak"); bad = true; }
    else if (!/^[3-6]/.test(j)) { fieldMsg('uJsh', "JShShIR 3, 4, 5 yoki 6 raqami bilan boshlanadi"); bad = true; }
    if (bad) return;
    var own = byJsh(j); if (own) { fieldMsg('uJsh', 'Bu JShShIR boshqa foydalanuvchiga biriktirilgan: ' + esc(own.builtin ? own.builtin.name : own.user[0])); return; }
    btn.disabled = true; btn.innerHTML = '<span class="ai-spin"></span> Token o\'qilmoqda…';
    setTimeout(function () {
      if (!btn.isConnected) return;
      F.cert = mkCert(n, j); F.jsh = j;
      document.getElementById('uCert').innerHTML = certCard(F.cert);
      btn.disabled = false; btn.innerHTML = icon('refresh', 15) + " Qayta o'qish";
      toast("Sertifikat o'qildi · seriya " + F.cert.serial.slice(0, 9) + '…');
    }, 800);
  }
  function addMonths(m) { var d = new Date(NOWD); d.setMonth(d.getMonth() + m); return D.dstr(d); }
  function saveUser(btn) {
    var v = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
    var n = v('uName'), ok = true;
    ['uName', 'uLogin', 'uPw', 'uJsh'].forEach(function (id) { fieldMsg(id, ''); });
    if (!n) { fieldMsg('uName', 'F.I.Sh. kiritilishi shart'); ok = false; }
    var meta = { created: 1, auth: F.auth, rank: v('uRank'), pos: v('uPos'), tel: v('uTel'), term: v('uTerm'), at: D.dstr(new Date()) };
    if (meta.term !== 'Muddatsiz') meta.until = addMonths(parseInt(meta.term, 10));
    if (F.auth === 'pw') {
      var l = norm(v('uLogin')), p = document.getElementById('uPw').value;
      if (!l) { fieldMsg('uLogin', 'Login kiritilishi shart'); ok = false; }
      else if (!LOGIN_RE.test(l)) { fieldMsg('uLogin', "Faqat lotin kichik harflar, raqam va . _ - (3–32 belgi, harf bilan boshlanadi)"); ok = false; }
      else if (loginTaken(l)) { fieldMsg('uLogin', 'Bu login band'); ok = false; }
      if (!p) { fieldMsg('uPw', 'Vaqtinchalik parolni kiriting yoki yarating'); ok = false; }
      else if (!pwOk(p)) { fieldMsg('uPw', "Parol siyosatga mos emas: ≥8 belgi, harf, raqam va maxsus belgi"); ok = false; }
      meta.login = l; meta.must = true;
    } else {
      var j = v('uJsh');
      if (!/^\d{14}$/.test(j)) { fieldMsg('uJsh', "JShShIR 14 ta raqamdan iborat bo'lishi kerak"); ok = false; }
      else if (!F.cert) { fieldMsg('uJsh', "Tokendan sertifikatni o'qing"); ok = false; }
      else if (F.cert.jsh !== j) { fieldMsg('uJsh', "JShShIR o'zgartirildi — sertifikatni qayta o'qing"); ok = false; }
      else if (F.cert.cn !== n) { fieldMsg('uName', "Sertifikatdagi F.I.Sh. («" + esc(F.cert.cn) + "») formadagi ism bilan mos emas — sertifikatni qayta o'qing"); ok = false; }
      else if (isExpired(F.cert)) { fieldMsg('uJsh', "Sertifikat muddati tugagan"); ok = false; }
      meta.cert = F.cert; meta.login = loginFromName(n);
    }
    if (!ok) { var first = document.querySelector('#overlay .inp.err'); if (first) first.focus(); return; }
    var rs = document.getElementById('uRole'), status = meta.until ? 'vaqtincha · ' + meta.until + ' gacha' : 'faol';
    var finish = function () {
      D.USERS.unshift([n, rs.options[rs.selectedIndex].text, rs.value, v('uReg'), status, '—', meta]); save();
      addAudit('Foydalanuvchi yaratdi', n + ' · ' + (meta.auth === 'eri' ? 'ERI' : 'login ' + meta.login));
      closeOverlay();
      toast(meta.auth === 'eri' ? esc(n) + ' yaratildi · ERI sertifikati biriktirildi' : esc(n) + ' yaratildi · login: ' + esc(meta.login) + ' · birinchi kirishda parolni almashtiradi');
      S.f.uRole = 'all'; rerender();
    };
    if (meta.auth === 'pw') { btn.disabled = true; hashPw(document.getElementById('uPw').value).then(function (rec) { meta.pw = rec; finish(); }); }
    else finish();
  }
  /* modal ichidagi maydonlar */
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.id || !t.closest('#overlay')) return;
    if (t.id === 'uName') { fieldMsg('uName', ''); if (F.auth === 'pw') autoLogin(); }
    else if (t.id === 'uLogin') { F.loginEdited = !!t.value; var l = norm(t.value); fieldMsg('uLogin', l && !LOGIN_RE.test(l) ? "Faqat lotin kichik harflar, raqam va . _ -" : l && loginTaken(l) ? 'Bu login band' : ''); if (!t.value) autoLogin(); }
    else if (t.id === 'uJsh') { t.value = t.value.replace(/\D/g, '').slice(0, 14); fieldMsg('uJsh', ''); }
    if (t.dataset.pw) { var m = document.querySelector('[data-meter="' + t.id + '"]'); if (m) m.innerHTML = meterHTML(t.value); if (t.id !== 'npw2') fieldMsg(t.id, ''); }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'uAuth') { F.auth = e.target.value; rerenderAuth(); } });

  /* ---------- Kirish oynasi ---------- */
  var FAILS = {};
  function loginBody(tok) {
    if (!tok) {
      var b = BUILTIN.filter(function (x) { return x.role === S.role; })[0] || BUILTIN[0];
      return '<div class="field"><label>Login</label><input class="inp" id="lgU" value="' + b.login + '" autocomplete="username" data-notr></div>' +
        '<div class="field"><label>Parol</label><div class="acc-pw"><input class="inp" id="lgP" type="password" value="' + DEMO_PW + '" autocomplete="current-password" data-notr><button type="button" class="icon-btn" data-act="accPwEye" data-for="lgP" data-tip="Ko\'rsatish / yashirish">' + icon('eye', 16) + '</button></div></div>' +
        '<div id="lgErr"></div><div class="small muted acc-demo">' + icon('info', 13) + ' Demo: ' + BUILTIN.map(function (x) { return '<span class="mono" data-notr>' + x.login + '</span>'; }).join(', ') + " · parol <span class=\"mono\" data-notr>" + DEMO_PW + '</span>, yoki administrator yaratgan foydalanuvchi</div>';
    }
    var certs = allCerts();
    return '<div class="field"><label>Aniqlangan sertifikatlar</label><select class="inp" id="lgCert">' + certs.map(function (c, i) { return '<option value="' + i + '">' + esc(c.cn) + ' · ' + c.serial.slice(0, 9) + '…</option>'; }).join('') + '</select></div>' +
      '<div id="lgCertBox">' + certCard(certs[0], { mask: true, compact: true }) + '</div>' +
      '<div class="field"><label>Token PIN-kodi</label><div class="acc-pw"><input class="inp" id="lgPin" type="password" inputmode="numeric" maxlength="8" placeholder="••••••" autocomplete="off" data-notr><button type="button" class="icon-btn" data-act="accPwEye" data-for="lgPin">' + icon('eye', 16) + '</button></div><div class="hint">PIN tokendan tashqariga chiqmaydi · demo: istalgan 6–8 xonali raqam</div></div>' +
      '<div id="lgErr"></div><div id="lgSteps" class="acc-steps"></div>';
  }
  document.addEventListener('change', function (e) { if (e.target.id === 'lgCert') { var c = allCerts()[+e.target.value], b = document.getElementById('lgCertBox'); if (b && c) b.innerHTML = certCard(c, { mask: true, compact: true }); } });
  function lgErr(msg) { var e = document.getElementById('lgErr'); if (e) e.innerHTML = msg ? '<div class="note warn acc-lgerr">' + icon('alert', 16) + '<div>' + msg + '</div></div>' : ''; }
  function busy(on) { var b = document.querySelector('#loginForm [type=submit]'); if (b) b.disabled = on; }
  function complete(acct, how) {
    S.role = acct.role; store('role', S.role);
    S.acct = acct.user ? { role: acct.role, name: acct.user[0], pos: (acct.user[6] && (acct.user[6].pos || acct.user[6].rank)) || acct.user[1], login: acct.login } : null;
    store('acct', S.acct ? JSON.stringify(S.acct) : '');
    if (acct.user) { var n = new Date(); acct.user[5] = D.dstr(n).slice(0, 5) + ' ' + D.tstr(n); save(); }
    S.loginMode = how; finishLogin();
  }
  function accessErr(u) {
    if (u[4] === 'bloklangan') return 'Hisob bloklangan. Administratorga murojaat qiling.';
    var m = u[6]; if (m && m.until && pd(m.until) < NOWD) return 'Ruxsat muddati tugagan (' + m.until + ').';
    return '';
  }
  function submitPw() {
    var l = norm((document.getElementById('lgU') || {}).value), p = (document.getElementById('lgP') || {}).value || '';
    lgErr('');
    if (!l || !p) return lgErr('Login va parolni kiriting');
    var f = FAILS[l]; if (f && f.until > Date.now()) return lgErr('Hisob ' + Math.ceil((f.until - Date.now()) / 60000) + ' daqiqaga bloklangan (3 marta noto\'g\'ri urinish).');
    var fail = function () {
      f = FAILS[l] = FAILS[l] && FAILS[l].until > Date.now() ? FAILS[l] : { n: (FAILS[l] || {}).n || 0, until: 0 }; f.n++;
      addAudit('Kirish rad etildi (login/parol)', l);
      if (f.n >= 3) { f.until = Date.now() + 15 * 60000; f.n = 0; return lgErr("3 marta noto'g'ri urinish — hisob 15 daqiqaga bloklandi."); }
      lgErr("Login yoki parol noto'g'ri. Qolgan urinishlar: " + (3 - f.n));
    };
    var b = builtinByLogin(l);
    if (b) { if (p !== DEMO_PW) return fail(); delete FAILS[l]; return complete({ role: b.role }, 'pw'); }
    var u = userByLogin(l); if (!u || !u[6].pw) return fail();
    busy(true);
    checkPw(u[6].pw, p).then(function (ok) {
      busy(false);
      if (!ok) return fail();
      delete FAILS[l];
      var ae = accessErr(u); if (ae) return lgErr(ae);
      if (u[6].must) return openChange(u, p);
      complete({ role: u[2], user: u, login: l }, 'pw');
    });
  }
  function submitToken() {
    var c = allCerts()[+(document.getElementById('lgCert') || {}).value || 0], pin = (document.getElementById('lgPin') || {}).value || '', box = document.getElementById('lgSteps');
    lgErr(''); box.innerHTML = '';
    if (!/^\d{6,8}$/.test(pin)) return lgErr('PIN-kod 6–8 ta raqamdan iborat');
    var who = byJsh(c.jsh);
    var steps = [
      ["Token bilan aloqa o'rnatildi, sertifikat o'qildi", ''],
      ['PIN tasdiqlandi — tasodifiy so\'rov tokenda imzolandi', ''],
      ['Imzo sertifikatdagi ochiq kalit bilan tekshirildi', ''],
      ['Sertifikat ishonchli markaz tomonidan berilgan, muddati: ' + c.to, isExpired(c) ? 'Sertifikat muddati tugagan (' + c.to + ')' : '', 'Sertifikat muddati tugagan'],
      ["Bekor qilingan sertifikatlar ro'yxati (CRL) tekshirildi", c.revoked ? 'Sertifikat bekor qilingan' : '', "Sertifikat bekor qilinganlar ro'yxatida"],
      ['JShShIR bo\'yicha foydalanuvchi topildi', who ? '' : "Sertifikat egasi (JShShIR " + maskJsh(c.jsh) + ") tizimda hech bir foydalanuvchiga biriktirilmagan", 'JShShIR bo\'yicha foydalanuvchi topilmadi']
    ];
    var u = who && who.user; if (u && !steps[5][1]) { var ae = accessErr(u); if (ae) { steps[5][1] = ae; steps[5][2] = 'Foydalanuvchiga kirish ruxsati yo\'q'; } }
    busy(true); var i = 0;
    var tick = setInterval(function () {
      if (!box.isConnected) { clearInterval(tick); return; }
      box.querySelectorAll('.ai-spin').forEach(function (s) { s.outerHTML = '<span class="ai-ok">' + icon('check', 13) + '</span>'; });
      if (i > 0 && steps[i - 1][1]) {
        clearInterval(tick); busy(false);
        var last = box.lastElementChild; last.classList.add('bad'); last.innerHTML = '<span class="t-red">' + icon('x', 13) + '</span>' + steps[i - 1][2];
        addAudit('Kirish rad etildi (USB-token)', c.cn); return lgErr(steps[i - 1][1]);
      }
      if (i >= steps.length) { clearInterval(tick); busy(false); addAudit('ERI tekshiruvi muvaffaqiyatli', c.serial.slice(0, 9)); return complete(who.builtin ? { role: who.builtin.role } : { role: u[2], user: u, login: u[6].login }, 'token'); }
      box.insertAdjacentHTML('beforeend', '<div><span class="ai-spin"></span>' + steps[i][0] + '</div>'); i++;
    }, 380);
  }

  /* ---------- Birinchi kirishda parolni almashtirish ---------- */
  var CH = null;
  function openChange(u, oldPw) {
    CH = { u: u, old: oldPw };
    openModal(modalHead('Parolni yangilang', 'key') + '<div class="modal-b stack"><div class="note">' + icon('info', 16) + '<div><b>' + esc(u[0]) + '</b>, bu birinchi kirish. Administrator bergan vaqtinchalik parolni o\'zingizning yangi parolingizga almashtiring.</div></div>' +
      '<div class="form">' + pwField('npw1', 'Yangi parol', true) +
      '<div class="field"><label>Yangi parolni takrorlang <span class="req">*</span></label><div class="acc-pw"><input class="inp" id="npw2" type="password" autocomplete="new-password" data-notr data-pw="1"><button type="button" class="icon-btn" data-act="accPwEye" data-for="npw2">' + icon('eye', 16) + '</button></div></div></div></div>' +
      '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="accPwChange">' + icon('check', 15) + ' Saqlash va kirish</button></div>');
  }
  function doChange(btn) {
    var p1 = document.getElementById('npw1').value, p2 = document.getElementById('npw2').value;
    fieldMsg('npw1', ''); fieldMsg('npw2', '');
    if (!pwOk(p1)) return fieldMsg('npw1', "Parol siyosatga mos emas: ≥8 belgi, harf, raqam va maxsus belgi");
    if (p1 === CH.old) return fieldMsg('npw1', 'Yangi parol vaqtinchalik paroldan farq qilishi kerak');
    if (p1 !== p2) return fieldMsg('npw2', 'Parollar mos kelmadi');
    btn.disabled = true;
    hashPw(p1).then(function (rec) {
      var u = CH.u; u[6].pw = rec; u[6].must = false; save(); closeOverlay();
      complete({ role: u[2], user: u, login: u[6].login }, 'pw');
      addAudit('Parol yangilandi (birinchi kirish)', u[6].login);
      toast('Parol yangilandi');
    });
  }

  /* ---------- Amallar (GA: kirish oynasida ham ishlaydi) ---------- */
  GA.accPwEye = function (el) { var i = document.getElementById(el.dataset.for); if (!i) return; i.type = i.type === 'password' ? 'text' : 'password'; el.classList.toggle('on', i.type === 'text'); };
  GA.accPwGen = function (el) { var i = document.getElementById(el.dataset.for); if (!i) return; i.value = genPw(); i.type = 'text'; i.dispatchEvent(new Event('input', { bubbles: true })); var eye = i.parentNode.querySelector('[data-act=accPwEye]'); if (eye) eye.classList.add('on'); };
  GA.accReadCert = function (el) { readCert(el); };
  GA.accPwChange = function (el) { doChange(el); };

  /* Foydalanuvchilar sahifasi: qo'shish/saqlash shu modulda */
  var _act = P.users.act;
  P.users.act = function (a, el, e) {
    if (a === 'userAdd') { openAdd(); return true; }
    if (a === 'userSave') { saveUser(el); return true; }
    return _act.call(this, a, el, e);
  };

  return {
    BUILTIN: BUILTIN, loginBody: loginBody, isEri: isEri, userMeta: userMeta, certCard: certCard, maskJsh: maskJsh,
    submit: function () { if ((S.loginMode || 'pw') === 'token') submitToken(); else submitPw(); }
  };
})();
