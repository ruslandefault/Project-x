/* ==========================================================================
   SI YORDAMCHI — interaktiv javoblar (P.chat ni qayta aniqlaydi)
   Javob = qadamlar (fikrlash jarayoni) + bloklar: matn, KPI, interaktiv
   diagramma (ustun / chiziq / jadval, saralash, qiymatlar, qatorni yashirish,
   bosib tanlash → tafsilot paneli), jadval, eslatma, manba, davomiy savollar,
   amallar (yuklab olish, mas'ulga yuborish, "Qanday hisoblandi?", baho).
   Suhbat konteksti (ko'rsatkich / hudud / davr) keyingi savollarda saqlanadi.
   ========================================================================== */
(function () {
  var CH = { n: 0, qn: 311, ctx: null, last: null };
  var CTX0 = { "Ko'rsatkich": '—', 'Hudud': '—', 'Davr': '—', 'Manba': '—', 'Modul': '—' };
  var AICH = {};
  var qid = function () { return 'SI-2026-1201-' + String(++CH.qn).padStart(4, '0'); };
  var sum = function (a) { return a.reduce(function (x, y) { return x + (y || 0); }, 0); };
  var COL = ['var(--pri)', 'var(--blue)', 'var(--purple)', 'var(--teal)', 'var(--red)', 'var(--amber)'];

  /* ---------------- Savol mazmunini aniqlash ---------------- */
  var norm = function (q) { return q.toLowerCase().replace(/[‘’ʻʼ`']/g, ''); };
  function regionOf(q) {
    var s = norm(q), f = function (fn) { return D.REGIONS.filter(function (r) { return s.indexOf(fn(norm(r.short))) >= 0; })[0]; };
    return f(function (x) { return x; }) || f(function (x) { return x.replace(/ (sh|v)\.$/, ''); }) || null;
  }
  function intentOf(q) {
    var s = norm(q), reg = regionOf(q);
    if (/salom|assalom/.test(s)) return 'hello';
    if (/\bkim\b|shaxs|ismi|familiya/.test(s)) return 'persons';
    if (/prognoz|kelgusi|keyingi|bashorat/.test(s)) return 'forecast';
    if (/taqqos|otgan yil|solishtir|2025/.test(s)) return 'compare';
    if (/norozil|qoqon/.test(s) || (reg && reg.id === 'FAR' && !/omil|batafsil/.test(s))) return 'protest';
    if (reg && /omil|batafsil|tahlil|sabab/.test(s)) return 'factors';
    if (/sergeli|ogril|ochoq/.test(s)) return 'sergeli';
    if (/integr|manba|kechik|kelmadi/.test(s)) return 'sources';
    if (/hisobot|xulosa|haftalik|umumiy holat/.test(s)) return 'summary';
    if (/uyushgan|ujg|guruh|tarmoq/.test(s)) return 'ocg';
    if (/turlar|turi|modda|qaysi jinoyat|tarkib/.test(s)) return 'types';
    if (/\btop\b|eng (kop|yuqori|xavfli)|5 ta/.test(s)) return 'top5';
    if (/xavf|indeks|hudud|viloyat/.test(s)) return 'risk';
    return 'clarify';
  }

  /* ---------------- Javob mexanizmi (demo) ----------------
     Haqiqiy tizimda: lokal LLM savoldan parametrlarni ajratadi → modullarga nazoratli
     (faqat o'qish) so'rov → hisob → javobdagi raqamlar bazaga solishtiriladi. */
  function chartB(o) { o.t = 'chart'; o.id = 'aich' + (++CH.n); o.st = { view: o.kind, sort: 0, vals: false, hidden: [], sel: null }; AICH[o.id] = o; return o; }
  function src(davr, modul, met) { return { t: 'src', davr: davr, modul: modul, met: met, id: qid() }; }

  function answer(q) {
    var it = intentOf(q), A = { steps: [], blocks: [], q: q }, R = D.REGIONS, B = A.blocks;
    var byRisk = R.slice().sort(function (a, b) { return b.risk - a.risk; });
    var avgRisk = Math.round(sum(R.map(function (r) { return r.risk; })) / R.length);
    if (it === 'risk') {
      var hi = R.filter(function (r) { return r.risk >= 70; }).length;
      A.steps = ["Savol mazmuni aniqlandi: hududiy xavf indeksi (sinonimlar: xavf, kriminogen daraja)", 'Parametrlar: Respublika · 14 hudud · 01.12.2026 holatiga', "Kriminogen tahlil moduliga nazoratli so'rov (faqat o'qish)", 'Komposit indeks: daraja 36% · og\'irlik 20% · retsidiv 22% · dinamika 12% · gumonlanuvchilar 10%', "Tekshiruv: javobdagi barcha raqamlar bazadagi yozuvlarga mos"];
      B.push({ t: 'text', h: "Respublika bo'yicha o'rtacha xavf indeksi <b>" + avgRisk + "</b>. Eng yuqori ko'rsatkich — <b>" + esc(byRisk[0].name) + '</b> (' + byRisk[0].risk + '), eng past — <b>' + esc(byRisk[13].name) + '</b> (' + byRisk[13].risk + "). <b>" + hi + ' ta</b> hudud "shoshilinch" darajada (≥70):' });
      B.push({ t: 'kpis', items: [['gauge', avgRisk, "O'rtacha indeks", 'orange'], ['alert', hi + ' ta', 'Shoshilinch (≥70)', 'red'], ['up', byRisk[0].risk, byRisk[0].short, 'amber'], ['shield', D.totals.clear + '%', 'Ochilish darajasi', 'green']] });
      B.push(chartB({ kind: 'bar', topic: 'xavf indeksini', unit: 'ball', threshold: 70, go: 'region', labels: byRisk.map(function (r) { return r.short; }), full: byRisk.map(function (r) { return r.name; }), rid: byRisk.map(function (r) { return r.id; }), series: [{ name: 'Xavf indeksi', data: byRisk.map(function (r) { return r.risk; }), color: 'var(--pri)' }] }));
      B.push(src('01.12.2026 holatiga', 'Kriminogen tahlil › Hudud xavfi', 'komposit indeks v2.3, 0–100 shkala'));
      B.push({ t: 'chips', items: ["Eng xavfli 5 ta hududni ko'rsat", "O'tgan yil bilan taqqosla", 'Kelgusi oylar uchun prognoz'] });
      B.push({ t: 'acts', go: 'region-risk' });
      A.ctx = { "Ko'rsatkich": 'Xavf indeksi', 'Hudud': 'Respublika (14 hudud)', 'Davr': '01.12.2026 holatiga', 'Manba': 'Barcha manbalar', 'Modul': 'Hudud xavfi' };
    } else if (it === 'top5') {
      var t5 = byRisk.slice(0, 5), tot = sum(R.map(function (r) { return r.ytd; }));
      A.steps = ["Kontekstdan olindi: ko'rsatkich = xavf indeksi, davr = 01.12.2026", 'Saralash: hududlar kamayish tartibida', "Ulush, ochilish darajasi va dinamika hisoblandi"];
      if (CH.last === 'risk') B.push({ t: 'note', tone: 'info', ic: 'info', h: "Oldingi so'rovdagi <b>ko'rsatkich va davr saqlandi</b> — qayta ko'rsatish shart emas." });
      B.push({ t: 'text', h: "Xavf indeksi eng yuqori 5 ta hudud:" });
      B.push({ t: 'table', head: ['#', 'Hudud', 'Xavf indeksi', "Jinoyatlar (yil boshidan)", 'Ulush', "O'tgan yilga"], num: [2, 3, 4, 5], rows: t5.map(function (r, i) { return [i + 1, '<a data-act="openRegion" data-id="' + r.id + '"><b>' + esc(r.name) + '</b></a>', riskBar(r.risk), fmt(r.ytd), fmt(r.ytd / tot * 100, 1) + '%', '<span class="' + (r.yoy > 0 ? 'ai-down' : 'ai-up') + '">' + sgn(r.yoy) + '%</span>']; }) });
      B.push(src('01.01.2026 – 01.12.2026', 'Hudud xavfi · Jinoyatlar statistikasi', "ro'yxatga olingan jinoyatlar, takroriylar birlashtirilgan"));
      B.push({ t: 'chips', items: ["O'tgan yil bilan taqqosla", "Farg'onadagi norozilik indeksi qanday?"] });
      B.push({ t: 'acts', go: 'region-risk' });
      A.ctx = mix({ 'Hudud': 'TOP-5 hudud', "Ko'rsatkich": 'Xavf indeksi' });
    } else if (it === 'compare') {
      var top = CH.ctx && /TOP-5/.test(CH.ctx['Hudud']), set = top ? byRisk.slice(0, 5) : R.slice().sort(function (a, b) { return b.ytd - a.ytd; }).slice(0, 8);
      var ly = set.map(function (r) { return Math.round(r.ytd / (1 + r.yoy / 100)); });
      A.steps = ['Kontekst: ' + (top ? 'TOP-5 hudud (oldingi savoldan)' : "jinoyatlar soni bo'yicha 8 ta yirik hudud"), "Qiyosiy davr: 2025 yan–noy (mos davr)", "Har hudud uchun farq va o'zgarish sur'ati hisoblandi", 'Ochilish darajasi dinamikasi bilan solishtirildi'];
      B.push({ t: 'text', h: (top ? 'Xuddi shu 5 ta hudud' : 'Yirik hududlar') + " bo'yicha ro'yxatga olingan jinoyatlar 2025-yilning mos davri bilan taqqoslandi:" });
      B.push(chartB({ kind: 'bar', topic: 'jinoyatlar sonini', unit: 'ta', go: 'region', labels: set.map(function (r) { return r.short; }), full: set.map(function (r) { return r.name; }), rid: set.map(function (r) { return r.id; }), series: [{ name: '2025 yan–noy', data: ly, color: 'var(--blue)' }, { name: '2026 yan–noy', data: set.map(function (r) { return r.ytd; }), color: 'var(--pri)' }] }));
      var worst = set.slice().sort(function (a, b) { return b.yoy - a.yoy; })[0];
      B.push({ t: 'table', head: ['Hudud', '2025', '2026', 'Farq', "O'zgarish"], num: [1, 2, 3, 4], rows: set.map(function (r, i) { return ['<b>' + esc(r.name) + '</b>', fmt(ly[i]), fmt(r.ytd), sgn(r.ytd - ly[i], 0), '<b class="' + (r.yoy > 0 ? 'ai-down' : 'ai-up') + '">' + sgn(r.yoy) + '%</b>']; }) });
      if (worst.yoy > 0) B.push({ t: 'note', tone: 'warn', ic: 'alert', h: '<b>' + esc(worst.name) + ':</b> jinoyatlar ' + sgn(worst.yoy) + "% oshgan, ochilish darajasi " + fmt(worst.clear, 1) + "%. Sababni aniqlash uchun omillar tahlili tavsiya etiladi (bu hali yakuniy xulosa emas)." });
      else B.push({ t: 'note', tone: 'info', ic: 'info', h: "Tanlangan hududlarning barchasida jinoyatlar soni o'tgan yilga nisbatan <b>kamaygan</b>." });
      B.push(src('2025 va 2026 yan–noy', 'Jinoyatlar statistikasi', "mos davrlar taqqoslanadi; qayta kvalifikatsiya o'z davriga biriktirilgan"));
      B.push({ t: 'chips', items: [worst.short + " bo'yicha omillar tahlili", 'Kelgusi oylar uchun prognoz'] });
      B.push({ t: 'acts', go: 'factors' });
      A.ctx = mix({ 'Davr': '2026 vs 2025 (yan–noy)', "Ko'rsatkich": 'Jinoyatlar soni' });
    } else if (it === 'factors') {
      var fr = regionOf(q), PN = [['rate', 'Jinoyatchilik darajasi', 36], ['grave', "Og'ir jinoyatlar ulushi", 20], ['recid', 'Retsidiv', 22], ['yoy', 'Dinamika (yillik)', 12], ['suspects', 'Gumonlanuvchilar faolligi', 10]];
      var pv = PN.map(function (p) { return fr.parts[p[0]]; }), avgP = PN.map(function (p) { return Math.round(sum(R.map(function (r) { return r.parts[p[0]]; })) / R.length); });
      var tp = PN.map(function (p, i) { return [p[1], pv[i] - avgP[i]]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
      A.steps = ['Hudud aniqlandi: ' + fr.name, "Xavf indeksi tarkibi: 5 omil, vaznlar metodikadan", "Respublika o'rtachasi bilan solishtirildi", "Eng katta hissa qo'shayotgan omil ajratildi"];
      B.push({ t: 'text', h: '<b>' + esc(fr.name) + '</b>: xavf indeksi <b>' + fr.risk + '</b> (' + esc(fr.priority) + "). O'rtachadan eng ko'p farq qiluvchi omil — <b>" + esc(tp[0]) + '</b> (' + sgn(tp[1], 0) + ' ball).' });
      B.push({ t: 'kpis', items: [['gauge', fr.risk, 'Xavf indeksi', fr.risk >= 70 ? 'red' : 'amber'], ['list', fmt(fr.ytd), 'Jinoyatlar (yil boshidan)', 'orange'], ['shield', fmt(fr.clear, 1) + '%', 'Ochilish darajasi', 'green'], ['refresh', fmt(fr.recid, 1) + '%', 'Retsidiv', 'purple']] });
      B.push(chartB({ kind: 'bar', topic: 'omilni', unit: 'ball', labels: PN.map(function (p) { return p[1].split(' ')[0]; }), full: PN.map(function (p) { return p[1] + ' (vazn ' + p[2] + '%)'; }), series: [{ name: "Respublika o'rtachasi", data: avgP, color: 'var(--blue)' }, { name: fr.short, data: pv, color: 'var(--pri)' }] }));
      B.push(src('01.12.2026 holatiga', 'Hudud xavfi · Omillar tahlili', 'normallashtirilgan omil qiymatlari (0–100)'));
      B.push({ t: 'chips', items: [fr.short + ' uchun prognoz', "O'tgan yil bilan taqqosla"] });
      B.push({ t: 'acts', go: 'factors' });
      A.ctx = mix({ "Ko'rsatkich": 'Xavf omillari', 'Hudud': fr.name, 'Davr': '01.12.2026 holatiga', 'Manba': 'Barcha manbalar', 'Modul': 'Omillar tahlili' });
    } else if (it === 'forecast') {
      var reg = regionOf(q) || (CH.ctx && D.REGIONS.filter(function (r) { return CH.ctx['Hudud'].indexOf(r.name) >= 0; })[0]) || byRisk[0];
      var lab = D.MLABELS.concat(['Dek', 'Yan 27', 'Fev 27']), act = reg.riskTrend.concat([null, null, null]);
      var fc = reg.riskTrend.map(function (v, i) { return i === 11 ? v : null; }).concat(reg.forecast.slice(1).concat([clamp(reg.forecast[2] + 2, 5, 99)]));
      A.steps = ['Hudud: ' + reg.name + (regionOf(q) ? '' : CH.ctx && CH.ctx['Hudud'].indexOf(reg.name) >= 0 ? ' (kontekstdan)' : ' (eng yuqori xavf)'), 'Tarixiy qator: 12 oylik xavf indeksi', "Model: gradient bust + mavsumiylik (qish oylari)", "Ishonch oralig'i: 90%", "Prognoz haqiqiy ma'lumotlardan alohida belgilandi"];
      B.push({ t: 'note', tone: 'warn', ic: 'activity', h: "<b>Taxminiy hisob-kitob.</b> Prognoz tarixiy ma'lumotlar va joriy omillar asosida hisoblangan; qaror qabul qilishda mas'ul xodim tomonidan tekshiriladi." });
      B.push({ t: 'text', h: '<b>' + esc(reg.name) + "</b> bo'yicha kelgusi 3 oy uchun xavf indeksi prognozi. Hozirgi qiymat <b>" + reg.risk + '</b>, fevral 2027 gacha <b>' + fc[fc.length - 1] + '</b> atrofida kutilmoqda.' });
      B.push(chartB({ kind: 'line', topic: 'xavf prognozini', unit: 'ball', forecastFrom: 11, threshold: 70, labels: lab, full: lab, series: [{ name: 'Haqiqiy', data: act, color: 'var(--pri)' }, { name: 'Prognoz', data: fc, color: 'var(--purple)', dash: true }] }));
      B.push(src('Tarix: Dek 2025 – Noy 2026 · Prognoz: Dek 2026 – Fev 2027', 'Prognoz modellari', 'XGBoost + mavsumiylik, MAPE 4.1%'));
      B.push({ t: 'chips', items: [reg.short + " bo'yicha omillar tahlili", 'Haftalik xulosa tayyorla'] });
      B.push({ t: 'acts', go: 'region-risk' });
      A.ctx = mix({ "Ko'rsatkich": 'Xavf indeksi (prognoz)', 'Hudud': reg.name, 'Davr': 'Dek 2026 – Fev 2027', 'Modul': 'Prognoz modellari' });
    } else if (it === 'protest') {
      var F = D.RG.FAR;
      A.steps = ["Savol mazmuni: ommaviy norozilik ehtimoli (faqat hududiy, agregatsiyalangan)", "Hudud: Farg'ona viloyati · so'nggi 12 hafta", 'Omillar: 6 guruh, vaznlar indeks metodikasidan', "OSINT va kommunal xizmatlar signallari birlashtirildi"];
      B.push({ t: 'text', h: "<b>Farg'ona viloyati</b> bo'yicha norozilik indeksi: <b>" + F.protest + "</b> (chegara 65). 7 kunlik o'zgarish: <b>" + sgn(F.protest7, 0) + '</b>.' });
      B.push({ t: 'kpis', items: [['megaphone', F.protest, 'Norozilik indeksi', F.protest >= 65 ? 'red' : 'amber'], ['zap', F.pf[2], 'Kommunal xizmatlar', 'red'], ['radio', '9.2×', 'Tarmoqda tarqalish', 'purple'], ['clock', '3 kun', "Gaz uzilishi (Qo'qon)", 'amber']] });
      B.push(chartB({ kind: 'line', topic: 'norozilik indeksini', unit: 'ball', threshold: 65, labels: F.protestW.map(function (_, i) { return (i - 11 || '') + (i === 11 ? 'Bu hafta' : ' h.'); }), full: F.protestW.map(function (_, i) { return i === 11 ? 'Joriy hafta' : (11 - i) + ' hafta oldin'; }), series: [{ name: 'Norozilik indeksi', data: F.protestW, color: 'var(--red)' }] }));
      B.push({ t: 'text', h: 'Omillar kesimi (0–100, bosib tanlang):' });
      B.push(chartB({ kind: 'bar', topic: 'omilni', unit: 'ball', labels: D.PF.map(function (p) { return p.k.split(' ')[0]; }), full: D.PF.map(function (p) { return p.k + ' (vazn ' + Math.round(p.w * 100) + '%)'; }), series: [{ name: 'Omil qiymati', data: F.pf, color: 'var(--amber)' }] }));
      B.push({ t: 'note', tone: 'warn', ic: 'alert', h: "<b>Tavsiya:</b> mahalliy hokimlik va kommunal xizmatlar bilan muvofiqlashtirish, profilaktik tushuntirish ishlari. Indeks shaxslarga emas, hududga tegishli." });
      B.push(src("So'nggi 12 hafta", 'Norozilik indeksi v1.1 · OSINT · Kommunal xizmatlar', "6 omil vaznli yig'indisi"));
      B.push({ t: 'chips', items: ["O'tgan yil bilan taqqosla", 'Kelgusi oylar uchun prognoz'] });
      B.push({ t: 'acts', go: 'protest' });
      A.ctx = { "Ko'rsatkich": 'Norozilik indeksi', 'Hudud': "Farg'ona viloyati", 'Davr': "So'nggi 12 hafta", 'Manba': 'OSINT + kommunal', 'Modul': 'Norozilik indeksi' };
    } else if (it === 'sergeli') {
      var days = ['24.11', '25.11', '26.11', '27.11', '28.11', '29.11', '30.11', '01.12'], v = [7, 8, 6, 9, 11, 15, 19, 17], base = [8, 8, 8, 8, 8, 8, 8, 8];
      A.steps = ["Savol mazmuni: o'g'riliklar o'chog'i (169-m.)", 'Hudud: Toshkent sh., Sergeli t. · so\'nggi 8 kun', "Fazoviy klasterlash (DBSCAN, 300 m)", 'Patrul marshrutlari qamrovi bilan solishtirildi'];
      B.push({ t: 'text', h: "<b>Sergeli t.</b>da so'nggi 72 soatda o'g'riliklar <b>2.4×</b> me'yordan yuqori (51 ta, me'yor 24). O'choq: <b>Sergeli dehqon bozori</b>, 10:00–14:00." });
      B.push({ t: 'kpis', items: [['flame', '2.4×', "Me'yordan yuqori", 'red'], ['target', '300 m', "O'choq radiusi", 'orange'], ['route', '38%', 'Patrul qamrovi', 'amber'], ['activity', '78%', 'Prognoz (72 soat)', 'purple']] });
      B.push(chartB({ kind: 'line', topic: "o'g'riliklarni", unit: 'ta', labels: days, full: days.map(function (d) { return d + '.2026'; }), series: [{ name: "O'g'riliklar", data: v, color: 'var(--red)' }, { name: "Me'yor (o'rtacha)", data: base, color: 'var(--muted)', dash: true }] }));
      B.push({ t: 'note', tone: 'info', ic: 'route', h: "<b>Tavsiya:</b> +1 piyoda patrul (10:00–14:00), bozor kameralari tahlilini kuchaytirish, savdogarlar bilan profilaktik suhbat." });
      B.push(src('24.11 – 01.12.2026', 'Monitoring · Jinoyatlar xaritasi', '169-m. bo\'yicha ro\'yxatga olinganlar'));
      B.push({ t: 'acts', go: 'monitoring' });
      A.ctx = { "Ko'rsatkich": "O'g'riliklar (169-m.)", 'Hudud': 'Toshkent sh., Sergeli t.', 'Davr': "So'nggi 8 kun", 'Manba': 'Jinoyatlar reyestri', 'Modul': 'Monitoring' };
    } else if (it === 'sources') {
      var bad = D.SOURCES.filter(function (s) { return s.status !== 'ok'; });
      A.steps = ["Integratsiya monitoringi: 36 manba holati so'raldi", 'Reglament jadvali bilan solishtirildi', "Kechikish va uzilishlar saralandi"];
      B.push({ t: 'text', h: 'Hozir <b>' + (36 - bad.length) + '/36</b> manba reglament bo\'yicha ishlayapti' + (bad.length ? ', <b>' + bad.length + ' tasida</b> muammo bor:' : '.') });
      if (bad.length) {
        B.push({ t: 'table', head: ['Manba', 'Holat', 'Kechikish'], num: [2], rows: bad.map(function (s) { return [esc(s.name), pill(SRC_ST[s.status][0], SRC_ST[s.status][1]), '+' + s.delay + ' daq']; }) });
        B.push(chartB({ kind: 'bar', topic: 'kechikishni', unit: 'daq', labels: bad.map(function (s, i) { return 'M' + (i + 1); }), full: bad.map(function (s) { return s.name; }), series: [{ name: 'Kechikish, daq', data: bad.map(function (s) { return s.delay; }), color: 'var(--amber)' }] }));
      }
      B.push(src('01.12.2026, real vaqt', 'Integratsiya monitoringi', 'reglament: har manba uchun alohida'));
      B.push({ t: 'acts', go: 'sources' });
      A.ctx = { "Ko'rsatkich": 'Manbalar holati', 'Hudud': 'Respublika', 'Davr': 'Real vaqt', 'Manba': '36 manba', 'Modul': 'Integratsiya' };
    } else if (it === 'summary') {
      var d = D.totals.daily, wk = sum(d.slice(23)), pw = sum(d.slice(16, 23)), ch = (wk / pw - 1) * 100;
      A.steps = ['Davr: 24–30.11.2026 (haftalik)', 'Jinoyatlar reyestri, Hudud xavfi va SI signallari moduliga so\'rov', "O'tgan hafta va o'tgan yilning mos kunlari bilan solishtirildi", "Xulosa matni shablon asosida tayyorlandi"];
      B.push({ t: 'text', h: "<b>Haftalik qisqa xulosa (24–30.11.2026).</b> Respublika bo'yicha <b>" + fmt(wk) + " ta</b> jinoyat ro'yxatga olindi (<b class=\"" + (ch > 0 ? 'ai-down' : 'ai-up') + '">' + sgn(ch) + "%</b> o'tgan haftaga). Eng yuqori xavf: " + byRisk.slice(0, 3).map(function (r) { return esc(r.short) + ' (' + r.risk + ')'; }).join(', ') + '.' });
      B.push({ t: 'kpis', items: [['list', fmt(wk), 'Jinoyatlar (hafta)', 'orange'], ['shield', D.totals.clear + '%', 'Ochilish darajasi', 'green'], ['sparkles', '23', 'Yangi SI signallari', 'purple'], ['clock', '14', "Ko'rib chiqilmagan", 'red']] });
      B.push(chartB({ kind: 'line', topic: 'kunlik dinamikani', unit: 'ta', labels: D.DAYLABELS, full: D.DAYLABELS, series: [{ name: '2026', data: d, color: 'var(--pri)' }, { name: "O'tgan yil", data: D.totals.dailyLY, color: 'var(--blue)', dash: true }] }));
      var ty = D.totals.byType.slice(0, 7);
      B.push(chartB({ kind: 'bar', topic: 'jinoyat turini', unit: 'ta', labels: ty.map(function (t) { return t.art; }), full: ty.map(function (t) { return t.name + ' (' + t.art + ')'; }), series: [{ name: 'Yil boshidan', data: ty.map(function (t) { return t.n; }), color: 'var(--purple)' }] }));
      B.push(src('24–30.11.2026', 'Jinoyatlar reyestri · Hudud xavfi · SI signallari', 'haftalik agregatsiya'));
      B.push({ t: 'acts', go: 'dashboard' });
      A.ctx = { "Ko'rsatkich": 'Haftalik xulosa', 'Hudud': 'Respublika', 'Davr': '24–30.11.2026', 'Manba': 'Barcha manbalar', 'Modul': 'Umumiy holat' };
    } else if (it === 'types') {
      var all = D.totals.byType;
      A.steps = ["Jinoyat turlari JK moddalari bo'yicha guruhlandi", 'Davr: 2026 yil boshidan', 'Ulushlar hisoblandi'];
      B.push({ t: 'text', h: "2026 yil boshidan ro'yxatga olingan jinoyatlar turlari kesimida (eng ko'pi — <b>" + esc(all[0].name) + '</b>):' });
      B.push(chartB({ kind: 'bar', topic: 'jinoyat turini', unit: 'ta', labels: all.map(function (t) { return t.art.replace('-m.', ''); }), full: all.map(function (t) { return t.name + ' (' + t.art + ')'; }), series: [{ name: 'Jinoyatlar soni', data: all.map(function (t) { return t.n; }), color: 'var(--blue)' }] }));
      B.push(src('01.01 – 01.12.2026', 'Jinoyatlar reyestri', 'asosiy kvalifikatsiya bo\'yicha'));
      B.push({ t: 'acts', go: 'crimes' });
      A.ctx = { "Ko'rsatkich": 'Jinoyat turlari', 'Hudud': 'Respublika', 'Davr': '2026 yil boshidan', 'Manba': 'Jinoyatlar reyestri', 'Modul': "Jinoyatlar ro'yxati" };
    } else if (it === 'ocg') {
      A.steps = ['Uyushgan guruhlar reyestri: faol kuzatuvdagilar', "Graf tahlili: yangi bog'lanishlar (so'nggi 7 kun)", 'Xavf balli bo\'yicha saralandi'];
      B.push({ t: 'text', h: 'Faol kuzatuvda <b>' + D.GROUPS.length + "</b> ta uyushgan guruh:" });
      B.push({ t: 'table', head: ['ID', 'Faoliyat', "A'zolar", 'Jinoyatlar', 'Xavf'], num: [2, 3], rows: D.GROUPS.map(function (g) { return ['<b>' + g.id + '</b>', esc(g.title), g.n, g.crimes, riskBar(g.risk)]; }) });
      B.push({ t: 'note', tone: 'warn', ic: 'share', h: "<b>UJG-022</b> va <b>UJG-014</b> o'rtasida moliyaviy o'tkazma orqali yangi bog'lanish aniqlandi (ishonch 81%)." });
      B.push(src("So'nggi 7 kun", 'Uyushgan guruhlar · Graf tahlili', 'Louvain klasterlash, markaziylik'));
      B.push({ t: 'acts', go: 'ocg' });
      A.ctx = { "Ko'rsatkich": 'Uyushgan guruhlar', 'Hudud': 'Respublika', 'Davr': "So'nggi 7 kun", 'Manba': 'Graf bazasi', 'Modul': 'Uyushgan guruhlar' };
    } else if (it === 'persons') {
      A.steps = ["So'rov shaxsga oid ma'lumotni talab qiladi", 'Rol ruxsatlari tekshirildi (TZ 4.1.14)'];
      B.push({ t: 'note', tone: 'info', ic: 'lock', h: "Shaxslar bo'yicha ma'lumot faqat <b>Xavf ro'yxatlari</b> modulida, rolingizdagi ruxsatlar doirasida ko'rsatiladi. SI yordamchi shaxslar haqida xulosa chiqarmaydi; xavf balli xizmat-tahliliy xususiyatga ega." });
      B.push({ t: 'acts', go: 'risk-list', mini: true });
    } else if (it === 'hello') {
      A.steps = ['Salomlashish'];
      B.push({ t: 'text', h: "Assalomu alaykum! Hududiy vaziyat, prognozlar, integratsiya holati yoki hisobotlar bo'yicha so'rashingiz mumkin:" });
      B.push({ t: 'chips', items: CHIPS0 });
    } else {
      A.steps = ["Savol mazmuni to'liq aniqlanmadi", "Muhim parametrlar yetishmayapti: ko'rsatkich, hudud yoki davr"];
      B.push({ t: 'text', h: "Aniq javob berish uchun savolni biroz aniqlashtirib bering: qaysi <b>ko'rsatkich</b>, <b>hudud</b> va <b>davr</b> kerak? Masalan:" });
      B.push({ t: 'chips', items: CHIPS0 });
      B.push({ t: 'note', tone: 'info', ic: 'info', h: "Ma'lumot yetarli bo'lmasa, SI taxmin qilmaydi va bu haqda ochiq aytadi." });
    }
    CH.last = it;
    if (A.ctx) CH.ctx = A.ctx;
    A.ctxSnap = CH.ctx;
    return A;
  }
  function mix(o) { var c = {}, k, b = CH.ctx || CTX0; for (k in b) c[k] = b[k]; for (k in o) c[k] = o[k]; return c; }
  var CHIPS0 = ["Hududlar bo'yicha xavf indeksini ko'rsat", "Farg'onadagi norozilik indeksi qanday?", 'Haftalik xulosa tayyorla', 'Integratsiyada qaysi manbalar kechikyapti?'];

  /* ---------------- Interaktiv diagramma ---------------- */
  function visSeries(b) { return b.series.map(function (s, k) { return { s: s, k: k }; }).filter(function (x) { return b.st.hidden.indexOf(x.k) < 0; }); }
  function order(b) {
    var idx = b.labels.map(function (_, i) { return i; }), vs = visSeries(b), key = vs[vs.length - 1].s.data;
    if (b.st.sort && !b.forecastFrom && b.kind === 'bar') idx.sort(function (x, y) { return b.st.sort * (key[y] - key[x]); });
    return idx;
  }
  function svgChart(b, big) {
    var st = b.st, vs = visSeries(b), idx = order(b), n = idx.length, m = vs.length;
    var W = big ? 860 : b.mini ? 440 : 640, H = big ? 360 : b.mini ? 220 : 230, pl = 44, pr = 12, pt = 18, pb = 30, iw = W - pl - pr, ih = H - pt - pb;
    var all = []; vs.forEach(function (x) { x.s.data.forEach(function (v) { if (v != null) all.push(v); }); });
    var top = Math.max.apply(0, all.concat([b.threshold || 0])), mx = b.unit === 'ball' && top <= 100 ? 100 : niceMax(top * 1.08), sy = function (v) { return pt + ih - v / mx * ih; };
    var act = function (i) { return big ? '' : ' data-act="aiPick" data-c="' + b.id + '" data-i="' + i + '"'; };
    var s = '', every = Math.ceil(n / (big ? 16 : b.mini ? 6 : 10)), selP = st.sel == null ? -1 : idx.indexOf(st.sel);
    for (var k = 0; k <= 4; k++) { var gv = mx * k / 4, y = sy(gv); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pl - 8) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + fmt(gv) + '</text>'; }
    var tip = function (i) { return esc(b.full[i] + '\n' + vs.map(function (x) { return x.s.name + ': ' + (x.s.data[i] == null ? '—' : fmt(x.s.data[i], x.s.data[i] % 1 ? 1 : 0)); }).join('\n')); };
    if (st.view === 'bar') {
      var gw = iw / n, bw = Math.min(34, gw * 0.72 / m);
      idx.forEach(function (i, p) {
        var x0 = pl + gw * p + (gw - bw * m) / 2;
        vs.forEach(function (x, j) {
          var v = x.s.data[i]; if (v == null) return;
          var bh = Math.max(1, v / mx * ih), bx = x0 + j * bw;
          s += '<rect class="ai-bar' + (selP >= 0 && selP !== p ? ' dim' : '') + '" x="' + bx.toFixed(1) + '" y="' + (pt + ih - bh).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + x.s.color + '"' + act(i) + ' data-tip="' + tip(i) + '"/>';
          if (st.vals) s += '<text class="lbl-pt" x="' + (bx + bw / 2 - 1).toFixed(1) + '" y="' + (pt + ih - bh - 5).toFixed(1) + '" text-anchor="middle">' + fmt(v) + '</text>';
        });
        if (p % every === 0) s += '<text x="' + (pl + gw * p + gw / 2) + '" y="' + (H - 9) + '" class="ax" text-anchor="middle">' + esc(b.labels[i]) + '</text>';
      });
    } else {
      var sx = function (p) { return pl + (n === 1 ? iw / 2 : p * iw / (n - 1)); }, cw = iw / Math.max(n - 1, 1);
      if (b.forecastFrom != null) { var fx = sx(b.forecastFrom); s += '<rect x="' + fx + '" y="' + pt + '" width="' + (W - pr - fx) + '" height="' + ih + '" class="ai-fc"/><text x="' + (fx + 6) + '" y="' + (pt + 12) + '" class="ax ai-fc-t">prognoz</text>'; }
      if (selP >= 0) s += '<rect class="ai-hl" x="' + (sx(selP) - 13) + '" y="' + (pt - 4) + '" width="26" height="' + (ih + 8) + '" rx="8"/>';
      vs.forEach(function (x, j) {
        var pts = []; idx.forEach(function (i, p) { var v = x.s.data[i]; if (v != null) pts.push([sx(p), sy(v), v, p]); }); if (!pts.length) return;
        var d = smooth(pts);
        if (j === 0 && !x.s.dash) s += '<path d="' + d + ' L' + pts[pts.length - 1][0] + ',' + (pt + ih) + ' L' + pts[0][0] + ',' + (pt + ih) + 'Z" fill="' + x.s.color + '" opacity=".1"/>';
        s += '<path d="' + d + '" fill="none" stroke="' + x.s.color + '" stroke-width="2.4"' + (x.s.dash ? ' stroke-dasharray="6 5"' : '') + ' stroke-linecap="round"/>';
        pts.forEach(function (q) {
          if (n <= 16 || q[3] === selP) s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (q[3] === selP ? 5 : 3) + '" fill="var(--card)" stroke="' + x.s.color + '" stroke-width="2"/>';
          if (st.vals && (n <= 16 || q[3] % every === 0)) s += '<text class="lbl-pt" x="' + q[0] + '" y="' + (q[1] - 9) + '" text-anchor="middle">' + fmt(q[2]) + '</text>';
        });
      });
      idx.forEach(function (i, p) {
        if (p % every === 0 || p === n - 1) s += '<text x="' + sx(p) + '" y="' + (H - 9) + '" class="ax" text-anchor="middle">' + esc(b.labels[i]) + '</text>';
        s += '<rect class="hv" x="' + (sx(p) - cw / 2) + '" y="' + pt + '" width="' + cw + '" height="' + ih + '" fill="transparent"' + act(i) + ' data-tip="' + tip(i) + '"/>';
      });
    }
    if (b.threshold != null) { var ty = sy(b.threshold); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + ty + '" y2="' + ty + '" stroke="var(--red)" stroke-dasharray="5 4" stroke-width="1.5" pointer-events="none"/><text x="' + (W - pr) + '" y="' + (ty - 6) + '" text-anchor="end" class="ax" style="fill:var(--red)">chegara ' + b.threshold + '</text>'; }
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>';
  }
  function tblChart(b) {
    var vs = visSeries(b), idx = order(b), mx = vs.map(function (x) { return Math.max.apply(0, x.s.data.filter(function (v) { return v != null; })); });
    return '<div class="tbl-wrap ai-tbl"><table class="tbl"><thead><tr><th>Nomi</th>' + vs.map(function (x) { return '<th>' + esc(x.s.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      idx.map(function (i) {
        return '<tr class="click' + (b.st.sel === i ? ' sel' : '') + '" data-act="aiPick" data-c="' + b.id + '" data-i="' + i + '"><td><b>' + esc(b.full[i]) + '</b></td>' + vs.map(function (x, k) {
          var v = x.s.data[i]; return '<td>' + (v == null ? '<span class="muted">—</span>' : '<div class="ai-cell"><span class="bar"><i style="width:' + Math.max(4, v / mx[k] * 100) + '%;background:' + x.s.color + '"></i></span><b>' + fmt(v, v % 1 ? 1 : 0) + '</b></div>') + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function lgChart(b) {
    if (b.series.length < 2) return '';
    return '<div class="ai-lg">' + b.series.map(function (s, k) { var off = b.st.hidden.indexOf(k) >= 0; return '<button class="ai-li' + (off ? ' off' : '') + '" data-act="aiLeg" data-c="' + b.id + '" data-k="' + k + '" data-tip="' + (off ? "Ko'rsatish" : 'Yashirish') + '"><i class="' + (s.dash ? 'dash' : '') + '" style="background:' + s.color + ';border-color:' + s.color + '"></i>' + esc(s.name) + '</button>'; }).join('') + '<span class="ai-lg-h">bosib yoqing / o\'chiring</span></div>';
  }
  function selPanel(b) {
    var i = b.st.sel; if (i == null) return '';
    var vs = visSeries(b), s0 = vs[vs.length - 1].s, vals = s0.data.filter(function (v) { return v != null; }), v0 = s0.data[i];
    var st = function (l, v, c) { return '<div class="ai-st"><span>' + l + '</span><b class="' + (c || '') + '">' + v + '</b></div>'; }, h = '';
    vs.forEach(function (x) { h += st('<i style="background:' + x.s.color + '"></i>' + esc(x.s.name), x.s.data[i] == null ? '—' : fmt(x.s.data[i], x.s.data[i] % 1 ? 1 : 0) + (b.unit ? ' ' + b.unit : '')); });
    if (v0 != null && b.forecastFrom == null) {
      var avg = sum(vals) / vals.length, rank = vals.filter(function (v) { return v > v0; }).length + 1, dv = (v0 / avg - 1) * 100;
      if (b.kind === 'bar') h += st('Ulushi', fmt(v0 / sum(vals) * 100, 1) + '%');
      h += st("O'rni", rank + ' / ' + vals.length) + st("O'rtachadan", sgn(dv) + '%', dv > 0 ? 'ai-down' : 'ai-up');
    }
    if (vs.length === 2 && vs[0].s.data[i] != null && vs[1].s.data[i] != null) { var dd = (vs[1].s.data[i] / vs[0].s.data[i] - 1) * 100; h += st(esc(vs[1].s.name) + ' / ' + esc(vs[0].s.name), sgn(dd) + '%', dd > 0 ? 'ai-down' : 'ai-up'); }
    if (b.forecastFrom != null && i > b.forecastFrom) h += st('Turi', 'Prognoz (taxminiy)', 'ai-fc-t');
    if (b.threshold != null && v0 != null) h += st('Chegaraga nisbatan', v0 >= b.threshold ? 'oshgan' : 'past', v0 >= b.threshold ? 'ai-down' : 'ai-up');
    var name = b.full[i], q = name + " bo'yicha " + (b.topic || s0.name.toLowerCase()) + ' batafsil tahlil qil';
    return '<div class="ai-sel-h"><span class="ai-dot" style="background:' + s0.color + '"></span><b>' + esc(name) + '</b><button class="icon-btn ai-x" data-act="aiUnsel" data-c="' + b.id + '" data-tip="Tanlovni bekor qilish">' + icon('x', 15) + '</button></div>' +
      '<div class="ai-sts">' + h + '</div><div class="ai-sel-a">' +
      (b.rid ? '<button class="btn btn-sm" data-act="openRegion" data-id="' + b.rid[i] + '">' + icon('map', 14) + ' Hudud xavfi sahifasi</button>' : '') +
      '<button class="btn btn-sm btn-soft" data-act="chatAsk" data-q="' + esc(q) + '">' + icon('sparkles', 14) + " SI'dan batafsil so'rash</button></div>";
  }
  function chartHTML(b) {
    var st = b.st, canBar = !b.series.some(function (s) { return s.data.some(function (v) { return v == null; }); });
    var vb = function (v, ic, t) { return '<button class="' + (st.view === v ? 'on' : '') + '" data-act="aiView" data-c="' + b.id + '" data-v="' + v + '" data-tip="' + t + " ko'rinishi\">" + icon(ic, 14) + '<span>' + t + '</span></button>'; };
    var sortT = st.sort > 0 ? 'Kamayish ↓' : st.sort < 0 ? "O'sish ↑" : 'Saralash';
    return '<div class="aich" id="' + b.id + '"><div class="aich-bar"><div class="ai-seg">' + (canBar ? vb('bar', 'grid', 'Ustun') : '') + vb('line', 'activity', 'Chiziq') + vb('table', 'list', 'Jadval') + '</div><span class="grow"></span>' +
      (b.kind === 'bar' ? '<button class="ai-tb' + (st.sort ? ' on' : '') + '" data-act="aiSort" data-c="' + b.id + '" data-tip="Qiymat bo\'yicha saralash">' + icon('sliders', 14) + '<span>' + sortT + '</span></button>' : '') +
      '<button class="ai-tb' + (st.vals ? ' on' : '') + '" data-act="aiVals" data-c="' + b.id + '"' + (st.view === 'table' ? ' disabled' : '') + ' data-tip="Qiymatlarni diagrammada ko\'rsatish">' + icon('hash', 14) + '<span>Qiymatlar</span></button>' +
      '<button class="ai-tb icon" data-act="aiBig" data-c="' + b.id + '" data-tip="Kattalashtirish">' + icon('layers', 14) + '</button>' +
      '<button class="ai-tb icon" data-act="aiPng" data-tip="Rasm (PNG) sifatida saqlash">' + icon('download', 14) + '</button></div>' +
      lgChart(b) + '<div class="ai-ch">' + (st.view === 'table' ? tblChart(b) : svgChart(b)) + '</div>' +
      (st.sel == null && st.view !== 'table' ? '<div class="ai-hint">' + icon('info', 13) + ' ' + (st.view === 'bar' ? 'Ustunni' : 'Nuqtani') + ' bosing — tafsilotlar ochiladi</div>' : '') +
      '<div class="ai-sel' + (st.sel == null ? '' : ' on') + '">' + selPanel(b) + '</div></div>';
  }
  function redraw(id) { var b = AICH[id], el = document.getElementById(id); if (b && el) el.outerHTML = chartHTML(b); }

  /* ---------------- Bloklar ---------------- */
  var TONE = { orange: ['var(--pri-soft)', 'var(--pri-text)'], red: ['var(--red-soft)', 'var(--red)'], amber: ['var(--amber-soft)', 'var(--amber-t)'], green: ['var(--green-soft)', 'var(--green)'], blue: ['var(--blue-soft)', 'var(--blue)'], purple: ['var(--purple-soft)', 'var(--purple)'] };
  function blocksHTML(A) {
    return A.blocks.map(function (b) {
      switch (b.t) {
        case 'text': return '<p class="ai-p">' + b.h + '</p>';
        case 'kpis': return '<div class="ai-kpis">' + b.items.map(function (k) { var t = TONE[k[3]] || TONE.orange; return '<div class="ai-kpi"><span class="ai-kic" style="background:' + t[0] + ';color:' + t[1] + '">' + icon(k[0], 15) + '</span><div><b>' + k[1] + '</b><span>' + esc(k[2]) + '</span></div></div>'; }).join('') + '</div>';
        case 'chart': AICH[b.id] = b; return chartHTML(b);
        case 'table': return '<div class="tbl-wrap ai-tbl"><table class="tbl"><thead><tr>' + b.head.map(function (h, i) { return '<th' + ((b.num || []).indexOf(i) >= 0 ? ' class="num"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + ((b.num || []).indexOf(i) >= 0 ? ' class="num"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
        case 'note': return '<div class="note ai-note ' + (b.tone || '') + '">' + icon(b.ic || 'info', 16) + '<div>' + b.h + '</div></div>';
        case 'src': return '<div class="ai-src">' + icon('db', 14) + '<span><b>Davr:</b> ' + b.davr + '</span><span><b>Manba:</b> ' + b.modul + '</span><span><b>Metodika:</b> ' + b.met + '</span><span><b>So\'rov ID:</b> <span class="mono" data-notr>' + b.id + '</span></span></div>';
        case 'chips': return '<div class="ai-chips">' + b.items.map(function (c) { return '<button class="ai-chip" data-act="chatAsk" data-q="' + esc(c) + '">' + icon('send', 13) + '<span>' + esc(c) + '</span></button>'; }).join('') + '</div>';
        case 'acts':
          var fb = A.fb || '';
          return '<div class="ai-acts">' + (b.mini ? '' : '<div class="ai-grp"><span class="ai-gl">' + icon('download', 13) + ' Yuklab olish</span>' +
            '<button class="ai-btn ai-xl" data-act="aiExp" data-f="Excel">' + icon('list', 14) + '<span>Excel</span></button>' +
            '<button class="ai-btn ai-pdf" data-act="aiExp" data-f="PDF">' + icon('file', 14) + '<span>PDF</span></button>' +
            '<button class="ai-btn ai-doc" data-act="aiExp" data-f="Word">' + icon('file', 14) + '<span>Word</span></button></div>' +
            '<div class="ai-grp"><button class="ai-btn" data-act="aiSend">' + icon('send', 14) + "<span>Mas'ulga yuborish</span></button>") +
            (b.go ? '<button class="ai-btn ai-main" data-go="' + b.go + '">' + icon(PAGE_IC[b.go] || 'grid', 14) + '<span>' + esc(PAGE_LBL[b.go] || 'Modul') + ' moduli</span></button>' : '') + (b.mini ? '' : '</div>') +
            '<span class="grow"></span><div class="ai-grp">' +
            (b.mini ? '' : '<button class="ai-btn ai-soft" data-act="aiHow" data-tip="Xulosa qaysi ma\'lumot va qoidalar asosida chiqqanini ko\'rsatish">' + icon('help', 14) + '<span>Qanday hisoblandi?</span></button>') +
            '<span class="ai-fb"><button class="' + (fb === 'up' ? 'on' : '') + '" data-act="aiFb" data-v="up" data-tip="To\'g\'ri javob">' + icon('check', 15) + '</button><button class="' + (fb === 'down' ? 'on' : '') + '" data-act="aiFb" data-v="down" data-tip="Noto\'g\'ri raqam yoki xulosa">' + icon('x', 15) + '</button></span></div></div>';
      }
      return '';
    }).join('');
  }
  function aiMsg(A, k, cv) {
    var sec = (0.8 + A.steps.length * 0.25).toFixed(1);
    return '<div class="ai-msg" data-k="' + k + '" data-cv="' + (cv || 'main') + '"><span class="ai-av">' + icon('sparkles', 16) + '</span><div class="ai-body">' +
      (A.steps.length > 1 ? '<details class="ai-steps"><summary>' + icon('check', 13) + ' ' + A.steps.length + ' ta qadam bajarildi · ' + sec + ' s</summary><ol>' + A.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details>' : '') +
      blocksHTML(A) + '</div></div>';
  }
  function meMsg(t) { return '<div class="ai-me"><div class="ai-bub">' + esc(t) + '</div></div>'; }

  /* ---------------- Suhbatlar: asosiy (chat sahifasi) va mini (suzuvchi oyna) ----------------
     Har biri o'z xabarlari, konteksti va "band" holatiga ega; javob mexanizmi umumiy. */
  var CV = { main: { ctx: null, last: null, busy: false }, mini: { ctx: null, last: null, busy: false, page: null } };
  function msgsOf(cv) { return cv === 'mini' ? S.chatMini : S.chat; }
  function ctxHTML() { var c = CV.main.ctx || CTX0; return Object.keys(c).map(function (k) { return '<div class="ai-ctx-r"><span>' + k + '</span><b>' + esc(c[k]) + '</b></div>'; }).join(''); }
  function answerIn(cv, q) {
    CH.ctx = CV[cv].ctx; CH.last = CV[cv].last;
    var A = answer(q);
    CV[cv].ctx = CH.ctx; CV[cv].last = CH.last;
    if (cv === 'mini') A.blocks.forEach(function (b) { if (b.t === 'chart') b.mini = true; });
    return A;
  }
  function boxOf(cv) { return document.getElementById(cv === 'mini' ? 'aiDockMsgs' : 'msgs'); }
  function inpOf(cv) { return document.getElementById(cv === 'mini' ? 'aiDockInp' : 'chatInp'); }

  function seed() {
    S.chat = [{ me: 0, A: { steps: [], blocks: [{ t: 'text', h: 'Assalomu alaykum, <b>' + esc(me().user) + "</b>! Men Vulqon tizimining ichki SI yordamchisiman. Javoblarim interaktiv: diagrammani bosib tafsilotni ko'rasiz, ko'rinishni almashtirasiz, natijani yuklab olasiz yoki mas'ulga yuborasiz. Masalan:" }, { t: 'chips', items: CHIPS0 }] } }];
    CV.main.ctx = null; CV.main.last = null;
  }

  /* Xabar yuborish: "fikrlash" qadamlari animatsiyasi bilan */
  function askIn(cv, q) {
    var C = CV[cv], m = boxOf(cv), inp = inpOf(cv), L = msgsOf(cv);
    if (C.busy || !m || !L) return;
    C.busy = true; L.push({ me: 1, t: q }); addAudit("SI yordamchiga so'rov", q.slice(0, 40));
    var A = answerIn(cv, q), k = L.length; L.push({ me: 0, A: A });
    if (inp) { inp.value = ''; inp.style.height = ''; }
    m.insertAdjacentHTML('beforeend', meMsg(q) + '<div class="ai-msg ai-thinking"><span class="ai-av">' + icon('sparkles', 16) + '</span><div class="ai-body"><div class="ai-think"></div></div></div>');
    m.scrollTop = m.scrollHeight;
    var holder = m.querySelector('.ai-thinking'), th = holder.querySelector('.ai-think'), i = 0;
    var tick = setInterval(function () {
      if (!th.isConnected) { clearInterval(tick); C.busy = false; return; }
      if (i < A.steps.length) {
        th.querySelectorAll('.ai-spin').forEach(function (s) { s.outerHTML = '<span class="ai-ok">' + icon('check', 13) + '</span>'; });
        th.insertAdjacentHTML('beforeend', '<div><span class="ai-spin"></span>' + A.steps[i] + '</div>'); i++; m.scrollTop = m.scrollHeight;
      } else {
        clearInterval(tick); C.busy = false;
        holder.outerHTML = aiMsg(A, k, cv);
        if (cv === 'main') { var c = document.getElementById('aiCtx'); if (c) c.innerHTML = ctxHTML(); }
        var last = m.lastElementChild; if (last) m.scrollTop = Math.max(m.scrollHeight - m.clientHeight - Math.max(0, last.offsetHeight - m.clientHeight + 40), 0);
      }
    }, 320);
  }
  function bindComposer(cv, form) {
    var inp = inpOf(cv); if (!inp) return;
    var send = function () { var v = inp.value.trim(); if (v) askIn(cv, v); };
    if (form) form.onsubmit = function (e) { e.preventDefault(); send(); };
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
    inp.oninput = function () { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 120) + 'px'; };
    return send;
  }

  /* ---------------- Suzuvchi SI yordamchi oynasi (har sahifada, sahifa kontekstiga mos) ---------------- */
  var PAGE_Q = {
    dashboard: ['Haftalik xulosa tayyorla', "Hududlar bo'yicha xavf indeksini ko'rsat", 'Integratsiyada qaysi manbalar kechikyapti?'],
    'region-risk': ["Hududlar bo'yicha xavf indeksini ko'rsat", "Eng xavfli 5 ta hududni ko'rsat", 'Kelgusi oylar uchun prognoz'],
    monitoring: ["Sergelidagi o'g'riliklar o'chog'i haqida", "Hududlar bo'yicha xavf indeksini ko'rsat", 'Haftalik xulosa tayyorla'],
    factors: ["Samarqand viloyati bo'yicha xavf indeksini batafsil tahlil qil", "O'tgan yil bilan taqqosla", 'Kelgusi oylar uchun prognoz'],
    protest: ["Farg'onadagi norozilik indeksi qanday?", "Farg'ona uchun prognoz", "Hududlar bo'yicha xavf indeksini ko'rsat"],
    crimes: ['Jinoyat turlari tarkibi', "O'tgan yil bilan taqqosla", "Sergelidagi o'g'riliklar o'chog'i haqida"],
    'crime-new': ['Jinoyat turlari tarkibi', 'Haftalik xulosa tayyorla'],
    inquiry: ['Jinoyat turlari tarkibi', "Sergelidagi o'g'riliklar o'chog'i haqida"],
    ocg: ["Uyushgan guruhlar bo'yicha yangiliklar", "Hududlar bo'yicha xavf indeksini ko'rsat"],
    drugs: ["Uyushgan guruhlar bo'yicha yangiliklar", 'Jinoyat turlari tarkibi'],
    sources: ['Integratsiyada qaysi manbalar kechikyapti?', 'Haftalik xulosa tayyorla'],
    quality: ['Integratsiyada qaysi manbalar kechikyapti?', 'Haftalik xulosa tayyorla']
  };
  function pageLbl() { return (typeof PAGE_LBL !== 'undefined' && PAGE_LBL[S.page]) || 'Tizim'; }
  function seedMini() {
    S.chatMini = [{ me: 0, A: { steps: [], blocks: [{ t: 'text', h: "Salom! Men <b>" + esc(pageLbl()) + "</b> sahifasi va butun tizim ma'lumotlari bo'yicha javob beraman. Javoblarim interaktiv — diagrammani bosib tafsilotni ko'ring. Masalan:" }, { t: 'chips', items: PAGE_Q[S.page] || CHIPS0 }] } }];
    CV.mini.ctx = null; CV.mini.last = null; CV.mini.page = S.page;
  }
  function dockEl() { return document.getElementById('aiDock'); }
  function dockMsgsHTML() { return S.chatMini.map(function (m, k) { return m.me ? meMsg(m.t) : aiMsg(m.A, k, 'mini'); }).join(''); }
  function openDock() {
    if (!S.authed) return;
    if (!allowed('chat')) { toast("SI yordamchi rolingiz uchun ochiq emas", 'info'); return; }
    if (S.page === 'chat') { var ci = inpOf('main'); if (ci) ci.focus(); return; }
    if (!S.chatMini || (S.chatMini.length === 1 && CV.mini.page !== S.page)) seedMini();
    var d = dockEl();
    if (!d) { d = document.createElement('div'); d.id = 'aiDock'; d.className = 'ai-dock'; d.setAttribute('role', 'dialog'); document.body.appendChild(d); }
    d.innerHTML = '<div class="ai-dock-h"><span class="ai-av">' + icon('sparkles', 16) + '</span><div class="ai-dock-t"><b>SI yordamchi</b><small>Sahifa konteksti: <span id="aiDockPg">' + esc(pageLbl()) + '</span></small></div>' +
      '<button class="icon-btn" data-act="aiDockClear" data-tip="Yangi suhbat">' + icon('refresh', 16) + '</button>' +
      '<button class="icon-btn" data-act="aiDockFull" data-tip="To\'liq chatda davom ettirish">' + icon('layers', 16) + '</button>' +
      '<button class="icon-btn" data-act="aiDockClose" data-tip="Yopish (Esc)">' + icon('x', 17) + '</button></div>' +
      '<div class="ai-msgs ai-dock-m" id="aiDockMsgs">' + dockMsgsHTML() + '</div>' +
      '<div class="ai-dock-c"><textarea class="inp" id="aiDockInp" rows="1" placeholder="Savolingizni yozing..." autocomplete="off"></textarea><button class="btn btn-pri" data-act="aiDockSend" data-tip="Yuborish">' + icon('send', 16) + '</button></div>';
    d.classList.add('on'); document.body.classList.add('ai-dock-on');
    var m = boxOf('mini'); m.scrollTop = m.scrollHeight;
    CV.mini.send = bindComposer('mini');
    setTimeout(function () { var i = inpOf('mini'); if (i) i.focus(); }, 60);
  }
  function closeDock() { var d = dockEl(); if (d) { d.classList.remove('on'); d.innerHTML = ''; } document.body.classList.remove('ai-dock-on'); CV.mini.busy = false; }
  window.addEventListener('hashchange', function () {
    var d = dockEl(); if (!d || !d.classList.contains('on')) return;
    setTimeout(function () {
      if (S.page === 'chat' || !S.authed) { closeDock(); return; }
      if (S.chatMini && S.chatMini.length === 1 && CV.mini.page !== S.page) { seedMini(); boxOf('mini').innerHTML = dockMsgsHTML(); }
      var pg = document.getElementById('aiDockPg'); if (pg) pg.textContent = pageLbl();
    }, 0);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && dockEl() && dockEl().classList.contains('on') && !document.getElementById('overlay').classList.contains('on')) closeDock(); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-act="logout"]')) closeDock(); }, true);

  /* ---------------- Amallar (asosiy chat va mini oyna uchun umumiy) ---------------- */
  function aiAct(a, el) {
    var b = el.dataset.c ? AICH[el.dataset.c] : null, msg = el.closest('.ai-msg'), cvn = el.closest('#aiDock') ? 'mini' : 'main', L = msg && msgsOf(msg.dataset.cv), M = L && L[+msg.dataset.k];
    if (a === 'chatAsk') { askIn(cvn, el.dataset.q); return true; }
    if (a === 'chatClear') { S.chat = null; CV.main.busy = false; rerender(); return true; }
    if (a === 'aiDock') { var d = dockEl(); if (d && d.classList.contains('on')) closeDock(); else openDock(); return true; }
    if (a === 'aiDockClose') { closeDock(); return true; }
    if (a === 'aiDockSend') { if (CV.mini.send) CV.mini.send(); return true; }
    if (a === 'aiDockClear') { seedMini(); boxOf('mini').innerHTML = dockMsgsHTML(); return true; }
    if (a === 'aiDockFull') {
      if (!S.chat) seed();
      S.chatMini.slice(1).forEach(function (x) { if (!x.me) x.A.blocks.forEach(function (bb) { if (bb.t === 'chart') bb.mini = false; }); S.chat.push(x); });
      if (S.chatMini.length > 1) { CV.main.ctx = CV.mini.ctx; CV.main.last = CV.mini.last; }
      seedMini(); closeDock(); go('chat'); return true;
    }
    if (b && a === 'aiView') { b.st.view = el.dataset.v; redraw(b.id); return true; }
    if (b && a === 'aiSort') { b.st.sort = b.st.sort === 0 ? 1 : b.st.sort === 1 ? -1 : 0; redraw(b.id); return true; }
    if (b && a === 'aiVals') { b.st.vals = !b.st.vals; redraw(b.id); return true; }
    if (b && a === 'aiPick') { var i = +el.dataset.i; b.st.sel = b.st.sel === i ? null : i; redraw(b.id); return true; }
    if (b && a === 'aiUnsel') { b.st.sel = null; redraw(b.id); return true; }
    if (b && a === 'aiLeg') {
      var k = +el.dataset.k, h = b.st.hidden;
      if (h.indexOf(k) >= 0) h.splice(h.indexOf(k), 1);
      else { if (h.length >= b.series.length - 1) { toast("Kamida bitta qator ko'rinib turishi kerak", 'info'); return true; } h.push(k); }
      redraw(b.id); return true;
    }
    if (b && a === 'aiBig') {
      openModal(modalHead((b.topic ? b.topic.replace(/(ni|ini)$/, '').replace(/^./, function (c) { return c.toUpperCase(); }) : 'Diagramma') + '<span class="sub">SI javobidagi diagramma · kattalashtirilgan</span>', 'activity') +
        '<div class="modal-b">' + lgChart(b).replace(/data-act="aiLeg"/g, 'disabled') + (b.st.view === 'table' ? tblChart(b) : svgChart(b, true)) + '</div>', { wide: true });
      var md = document.querySelector('#overlay .modal'); if (md) md.classList.add('ai-big');
      return true;
    }
    if (a === 'aiPng') { toast('Diagramma PNG rasm sifatida saqlandi (demo)'); return true; }
    if (a === 'aiExp') { toast(el.dataset.f + ' fayl tayyorlandi (demo)'); addAudit('SI javobini eksport qildi', el.dataset.f); return true; }
    if (a === 'aiSend') {
      openModal(modalHead("Javobni mas'ulga yuborish", 'send') + '<div class="modal-b form"><div class="field full"><label>Qabul qiluvchi</label><select class="inp"><option>Navbatchi qism boshlig\'i</option><option>Tahliliy bo\'linma</option><option>Hududiy bo\'lim rahbari</option></select></div><div class="field full"><label>Izoh</label><textarea class="inp" placeholder="Qisqa izoh (ixtiyoriy)"></textarea></div><div class="field full"><div class="note">' + icon('info', 16) + '<div>Javob so\'rov ID, manbalar va hisob qadamlari bilan birga ichki hujjat aylanishi orqali yuboriladi.</div></div></div></div>' +
        '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="aiSendOk">' + icon('send', 15) + ' Yuborish</button></div>');
      return true;
    }
    if (a === 'aiSendOk') { closeOverlay(); toast("Javob mas'ul xodimga yuborildi"); addAudit("SI javobini mas'ulga yubordi", ''); return true; }
    if (a === 'aiHow') { var dt = msg && msg.querySelector('details.ai-steps'); if (dt) { dt.open = true; dt.classList.add('flash'); setTimeout(function () { dt.classList.remove('flash'); }, 1400); dt.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return true; }
    if (a === 'aiFb' && M) {
      M.A.fb = el.dataset.v;
      el.parentElement.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === el); });
      if (el.dataset.v === 'up') toast('Rahmat! Baho sifat nazorati jurnaliga yozildi');
      else openModal(modalHead('Javobda xatolik haqida xabar berish', 'alert') + '<div class="modal-b"><div class="ai-errs">' + ["Noto'g'ri raqam", "Noto'g'ri davr yoki hudud", "Manba noto'g'ri", "Savol noto'g'ri tushunilgan"].map(function (c, i) { return '<label class="check"><input type="checkbox"' + (i ? '' : ' checked') + '> ' + c + '</label>'; }).join('') + '</div><div class="field full" style="margin-top:12px"><label>Izoh</label><textarea class="inp" placeholder="Qaysi raqam yoki xulosa noto\'g\'ri? To\'g\'ri qiymat qanday bo\'lishi kerak?"></textarea></div></div>' +
        '<div class="modal-f"><button class="btn" data-act="close">Bekor qilish</button><button class="btn btn-pri" data-act="aiFbOk">' + icon('send', 15) + ' Yuborish</button></div>');
      return true;
    }
    if (a === 'aiFbOk') { closeOverlay(); toast('Xabar sifat guruhiga yuborildi'); return true; }
  }
  /* Boshqa sahifalarda data-act avval sahifaning act() iga, so'ng GA ga tushadi */
  ['chatAsk', 'aiDock', 'aiDockClose', 'aiDockSend', 'aiDockClear', 'aiDockFull', 'aiView', 'aiSort', 'aiVals', 'aiPick', 'aiUnsel', 'aiLeg', 'aiBig', 'aiPng', 'aiExp', 'aiSend', 'aiSendOk', 'aiHow', 'aiFb', 'aiFbOk'].forEach(function (n) { GA[n] = function (el) { aiAct(n, el); }; });

  var SUGG = [
    ['gauge', 'Hududlar', ["Hududlar bo'yicha xavf indeksini ko'rsat", "Eng xavfli 5 ta hududni ko'rsat", "O'tgan yil bilan taqqosla", 'Kelgusi oylar uchun prognoz']],
    ['megaphone', 'Vaziyat', ["Farg'onadagi norozilik indeksi qanday?", "Sergelidagi o'g'riliklar o'chog'i haqida", 'Jinoyat turlari tarkibi']],
    ['file', 'Hisobot va tizim', ['Haftalik xulosa tayyorla', 'Integratsiyada qaysi manbalar kechikyapti?', "Uyushgan guruhlar bo'yicha yangiliklar"]]
  ];

  P.chat = {
    g: 'ai', title: 'SI yordamchi', ic: 'sparkles',
    sub: "Yopiq tarmoq ichida ishlaydigan lokal til modeli: tabiiy tilda savol-javob, interaktiv tahlil, xulosa va hisobotlar (TZ 4.2.6.3)",
    sections: [['cs', 'Tez savollar'], ['cx', 'Suhbat konteksti'], ['cw', 'Suhbat']],
    render: function () {
      if (!S.chat || S.chat[0].h) seed();
      return pageHead(this, '<button class="btn" data-act="chatClear">' + icon('refresh', 16) + ' Yangi suhbat</button>') +
        '<div class="g ai-grid"><div class="stack">' +
        card({ id: 'cs', ic: 'msg', title: 'Tez savollar', body: SUGG.map(function (g) { return '<div class="ai-sg"><div class="ai-sg-h">' + icon(g[0], 13) + ' ' + g[1] + '</div><div class="sugg">' + g[2].map(function (s) { return '<button data-act="chatAsk" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></div>'; }).join('') }) +
        card({ id: 'cx', ic: 'layers', title: 'Suhbat konteksti', sub: 'keyingi savollarda saqlanadi', body: '<div id="aiCtx">' + ctxHTML() + '</div>' }) +
        '<div class="note">' + icon('lock', 18) + '<div>Model <b>ichki SI serverida</b> ishlaydi; Internet va tashqi messenjerlarga ulanmaydi. Barcha so\'rovlar audit jurnaliga yoziladi.</div></div></div>' +
        '<section class="card chat ai-chat" id="sec-cw"><div class="card-h tint"><div class="ch-ic">' + icon('sparkles', 17) + '</div><h3>Suhbat<span class="sub">Vulqon-LLM (lokal) · v1.0</span></h3><div class="right"><span class="pill p-green">faol</span></div></div>' +
        '<div class="msgs ai-msgs" id="msgs">' + S.chat.map(function (m, k) { return m.me ? meMsg(m.t) : aiMsg(m.A, k, 'main'); }).join('') + '</div>' +
        '<form class="composer ai-comp" id="chatForm"><textarea class="inp" id="chatInp" rows="1" placeholder="Savolingizni yozing... (Enter — yuborish, Shift+Enter — yangi qator)" autocomplete="off"></textarea><button class="btn btn-pri" type="submit" data-tip="Yuborish">' + icon('send', 16) + '</button></form></section></div>';
    },
    mount: function () {
      closeDock();
      var m = document.getElementById('msgs'); if (m) m.scrollTop = m.scrollHeight;
      bindComposer('main', document.getElementById('chatForm'));
    },
    ask: function (q) { askIn('main', q); },
    act: aiAct
  };
  window.AIDOCK = { open: openDock, close: closeDock, ask: function (q) { askIn('mini', q); } };
})();
