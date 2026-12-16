/* ==========================================================================
   UMUMIY HOLAT: jonli efir va "Katta ekran" (vaziyat markazi)
   P.dashboard ni kengaytiradi (render/mount o'raladi, asl kod o'zgarmaydi).
   - Jonli efir: har 12–25 s da yangi hodisa (demo taqlid) — jadval, xarita, KPI.
   - Katta ekran: to'liq ekranli tungi rejim, 8 ta ma'lumot slaydi (har 8 s),
     soat va jonli lenta — navbatchilik xonasi / videodevor uchun.
   ========================================================================== */
(function () {
  var LIVE = { on: store0('live') !== '0', last: 0, lastTxt: '', timer: null, next: 0, seq: 0 };
  function store0(k, v) { try { if (v === undefined) return localStorage.getItem('vulqon.' + k); localStorage.setItem('vulqon.' + k, v); } catch (e) { return null; } }
  var p2 = function (n) { return String(n).padStart(2, '0'); };
  function hhmm(d) { return p2(d.getHours()) + ':' + p2(d.getMinutes()); }

  // Umumiy vaziyat darajasi: yuqori xavfli hududlar soni + norozilik chegarasi
  function level() {
    var hi = D.REGIONS.filter(function (r) { return r.risk >= 70; }).length, far = D.RG.FAR.protest >= 65;
    var lv = far && hi >= 2 ? 2 : far || hi ? 1 : 0;
    return [['Barqaror', 'green', 'shield'], ['Diqqat', 'amber', 'alert'], ['Shoshilinch', 'red', 'flame']][lv].concat([lv]);
  }
  // Tanlangan filtr bo'yicha asosiy raqamlar (katta ekran uchun)
  function stats() {
    var F = dashFilter(), R = F.R, sumS = sumArr(F.series), sumLY = sumArr(F.ly);
    return {
      F: F, R: R, place: R ? R.name : 'Respublika', sumS: sumS, dl: (sumS - sumLY) / (sumLY || 1) * 100,
      clr: sumS ? sumArr(F.clr) / sumS * 100 : 0,
      pend: D.persons.filter(function (p) { return p.status === 'pending' && p.score >= 60 && (!R || p.region === R.id); }).length,
      bad: D.SOURCES.filter(function (s) { return s.status !== 'ok'; }).length
    };
  }

  /* ---------------- Jonli efir ---------------- */
  function liveHTML() {
    return '<span class="dlive' + (LIVE.on ? ' on' : '') + '" id="dashLive"><i></i><b>' + (LIVE.on ? 'JONLI' : "TO'XTATILGAN") + '</b><span class="dlive-t" id="dashLiveT">' + liveText() + '</span>' +
      '<button class="icon-btn" data-act="dashLive" data-tip="' + (LIVE.on ? "Jonli efirni to'xtatish" : 'Jonli efirni yoqish') + '">' + icon(LIVE.on ? 'x' : 'refresh', 13) + '</button></span>';
  }
  function ago() { var s = Math.max(0, Math.round((Date.now() - LIVE.last) / 1000)); return s < 60 ? s + ' s oldin' : Math.floor(s / 60) + ' daq oldin'; }
  function liveText() { return LIVE.last ? 'oxirgi: ' + LIVE.lastTxt + ' · ' + ago() : 'yangi hodisalar kutilmoqda…'; }
  function wpick(arr, key) { var t = sumArr(arr.map(function (x) { return x[key]; })), r = Math.random() * t; for (var i = 0; i < arr.length; i++) { r -= arr[i][key]; if (r <= 0) return arr[i]; } return arr[0]; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function newCrime() {
    var reg = wpick(D.REGIONS, 'pop'), ty = wpick(D.TYPES, 'w'), n = new Date(), dist = pick(reg.d);
    var maxId = Math.max.apply(0, D.crimes.slice(0, 20).map(function (c) { return +c.id.split('-')[2]; }));
    var c = { id: 'J-2026-' + (maxId + 3), when: n, date: D.dstr(D.NOW), time: D.tstr(n), mins: 0, region: reg.id, district: dist, type: ty.id, status: "Ro'yxatga olindi", officer: pick(D.OFFICERS), priv: Math.random() < 0.7 ? D.PRIV[0] : D.PRIV[1], live: 1 };
    if (reg.id === 'TSH' && D.TSH_D[dist]) { c.x = D.TSH_D[dist][0] + (Math.random() - .5) * 40; c.y = D.TSH_D[dist][1] + (Math.random() - .5) * 30; }
    return c;
  }
  var SEVERE = ['murder', 'assault', 'robbery', 'injury'];
  function onLive() {
    var c = newCrime(); D.crimes.unshift(c); LIVE.seq++;
    LIVE.last = Date.now(); LIVE.lastTxt = c.district + ', ' + D.TY[c.type].name.toLowerCase();
    var F = dashFilter(), match = (!F.R || c.region === F.reg) && (!F.types || F.types.indexOf(c.type) >= 0);
    if (S.page === 'dashboard') {
      var tile = document.querySelector('#sec-map:not(.tm-card) [data-region="' + c.region + '"]'); // vaqt mashinasi rejimida o'z animatsiyasi bor
      if (tile) { tile.classList.remove('ping'); void tile.offsetWidth; tile.classList.add('ping'); }
      if (match) {
        var tb = document.querySelector('#sec-feed tbody');
        if (tb) { tb.insertAdjacentHTML('afterbegin', crimeRow(c).replace('<tr class="click', '<tr class="live-new click')); while (tb.children.length > 8) tb.lastElementChild.remove(); }
        var kv = document.querySelector('#sec-kpi .kpi .k-v');
        if (kv && kv.firstChild && kv.firstChild.nodeType === 3) { var v = parseInt(kv.firstChild.data.replace(/\D/g, ''), 10); if (!isNaN(v)) { kv.firstChild.data = fmt(v + 1); kv.classList.remove('bump'); void kv.offsetWidth; kv.classList.add('bump'); } }
        if (SEVERE.indexOf(c.type) >= 0) {
          var al = document.querySelector('#sec-alerts .alerts');
          if (al) al.insertAdjacentHTML('afterbegin', '<div class="alert live-new" data-crime="' + c.id + '"><div class="a-ic red">' + icon('alert', 17) + '</div><div class="a-t"><b>' + esc(D.RG[c.region].short + ', ' + c.district + ': ' + D.TY[c.type].name) + '</b><p>' + esc("Yangi og'ir jinoyat · tezkor guruh yo'naltirildi · " + c.officer) + '</p></div><time>' + c.time + '</time></div>');
        }
      }
    }
    wallTick(c);
  }
  function scheduleNext() { LIVE.next = Date.now() + (12 + Math.random() * 13) * 1000; }
  function ensureTimer() {
    if (LIVE.timer) return;
    scheduleNext();
    LIVE.timer = setInterval(function () {
      var onDash = S.authed && S.page === 'dashboard', wall = !!document.getElementById('wall');
      if (!onDash && !wall) { clearInterval(LIVE.timer); LIVE.timer = null; return; }
      if (LIVE.on && Date.now() >= LIVE.next && !document.hidden) { onLive(); scheduleNext(); }
      var t = document.getElementById('dashLiveT'); if (t) t.textContent = I18N.t(liveText());
      wallClock();
    }, 1000);
  }

  /* ---------------- Katta ekran ---------------- */
  var W = { i: 0, n: 8, t0: 0, paused: false, dur: 8000 };
  var SLIDES = [['grid', "Asosiy ko'rsatkichlar"], ['map', 'Hududlar'], ['bell', 'SI ogohlantirishlari'], ['activity', 'Dinamika va turlar'],
    ['users', 'Yuqori xavf'], ['share', 'Guruhlar va norozilik'], ['clock', 'Vaqt va integratsiya'], ['file', "So'nggi hodisalar"]];
  function wl(title, body, cls) { return '<div class="w-list' + (cls ? ' ' + cls : '') + '"><h3>' + title + '</h3>' + body + '</div>'; }
  function wbar(v, max, col) { return '<span class="w-bar"><i style="width:' + clamp(v / (max || 100) * 100, 2, 100) + '%;background:' + col + '"></i></span>'; }
  var ST_PILL = { pending: ['Kutilmoqda', 'p-amber'], approved: ['Tasdiqlangan', 'p-green'], rejected: ['Rad etilgan', 'p-gray'] };
  function slideHTML(i) {
    var b = stats(), F = b.F, R = b.R;
    if (i === 0) {
      var grp = D.GROUPS.filter(function (g) { return !R || g.region === R.id; });
      var dobj = D.DOBJ.filter(function (o) { return o.status === 'pending'; }).length;
      var today = (R ? R.daily : D.totals.daily).slice(-1)[0];
      var prt = R ? R.protest : Math.max.apply(0, D.REGIONS.map(function (r) { return r.protest; }));
      var kp = [
        ['file', fmt(b.sumS), "Ro'yxatga olingan jinoyatlar", F.plabel + ' · ' + sgn(b.dl) + '%', 'blue'],
        ['calendar', fmt(today), 'Oxirgi sutkada', 'jinoyatlar soni', 'blue'],
        ['check', b.clr.toFixed(1) + '%', 'Ochilish darajasi', F.plabel, 'green'],
        ['search', fmt(R ? R.active : D.totals.active), 'Faol qidiruv ishlari', 'tezkor nazoratda', 'purple'],
        ['alert', b.pend, 'Tasdiq kutayotgan xavf natijalari', 'yuqori ball (60+)', 'orange'],
        ['share', grp.length + ' / ' + sumArr(grp.map(function (g) { return g.n; })), 'Uyushgan guruhlar / a\'zolar', 'faol kuzatuvda', 'purple'],
        ['megaphone', prt, 'Norozilik indeksi (eng yuqori)', 'chegara 65', prt >= 65 ? 'red' : 'orange'],
        ['workflow', (36 - b.bad) + ' / 36', 'Integratsiya manbalari', b.bad + ' ta kechikish · ' + dobj + " ta 'zakladka' obyekti", 'green']
      ];
      return '<div class="w-kpis">' + kp.map(function (k) { return '<div class="w-kpi k-' + k[4] + '"><span>' + icon(k[0], 20) + '</span><b>' + k[1] + '</b><div>' + k[2] + '<small>' + k[3] + '</small></div></div>'; }).join('') + '</div>' +
        '<div class="w-chart w-grow"><h3>Kunlik dinamika · ' + esc(b.place) + ' · ' + F.plabel + '</h3>' + lineChart({ labels: F.labels, xEvery: F.xEvery, w: 1000, h: 230, series: [{ name: '2026', values: F.series, color: '#EE6A1F' }, { name: '2025', values: F.ly, color: '#94A3B8', dash: '5 5', width: 2 }, { name: 'Ochilgan', values: F.clr, color: '#16A36A', width: 2 }] }) + '</div>';
    }
    if (i === 1) {
      var rows = D.REGIONS.slice().sort(function (a, c) { return c.risk - a.risk; });
      return '<div class="w-2 w-wide"><div class="w-map">' + uzMap(function (r) { return r.risk; }, { small: function (r) { return r.priority; } }) + '<div class="scale">Past <span class="grad"></span> Yuqori · xavf indeksi</div></div>' +
        wl('Hududlar reytingi', '<table class="w-tbl"><thead><tr><th>#</th><th>Hudud</th><th>Xavf</th><th>Yillik o\'zg.</th><th>Ochilish</th></tr></thead><tbody>' + rows.map(function (r, k) {
          return '<tr><td>' + (k + 1) + '</td><td><b>' + esc(r.short) + '</b></td><td>' + wbar(r.risk, 100, heatColor(r.risk)) + ' <em>' + r.risk + '</em></td><td class="' + (r.yoy > 0 ? 'w-dn' : 'w-up') + '">' + sgn(r.yoy) + '%</td><td>' + r.clear.toFixed(1) + '%</td></tr>';
        }).join('') + '</tbody></table>') + '</div>';
    }
    if (i === 2) {
      var al = document.querySelector('#sec-alerts .alerts');
      var have = al ? al.textContent : '';
      var an = D.ANOMALIES.filter(function (a) { return have.indexOf(a.title) < 0; }).map(function (a) { return '<div class="alert"><div class="a-ic ' + (a.lvl === 'red' ? 'red' : 'amber') + '">' + icon('flame', 17) + '</div><div class="a-t"><b>' + esc(a.where + ': ' + a.title) + '</b><p>' + esc(a.desc) + '</p></div><time>' + a.t + '</time></div>'; }).join('');
      var sev = D.crimes.filter(function (c) { return SEVERE.indexOf(c.type) >= 0 && (!R || c.region === R.id) && have.indexOf(c.district + ': ' + D.TY[c.type].name) < 0; }).slice(0, 12).map(function (c) {
        return '<div class="alert"><div class="a-ic red">' + icon('alert', 17) + '</div><div class="a-t"><b>' + esc(D.RG[c.region].short + ', ' + c.district + ': ' + D.TY[c.type].name) + '</b><p>' + esc(c.id + ' · ' + c.status + ' · ' + c.officer) + '</p></div><time>' + c.time + '</time></div>';
      });
      var n0 = (al ? al.children.length : 0) + (an.match(/class="alert"/g) || []).length;
      return '<div class="w-alerts">' + (al ? al.innerHTML : '') + an + sev.slice(0, Math.max(0, 15 - n0)).join('') + '</div>';
    }
    if (i === 3) {
      return '<div class="w-2"><div class="w-chart"><h3>Jinoyatlar dinamikasi · ' + esc(b.place) + '</h3>' + lineChart({ labels: F.labels, xEvery: F.xEvery, h: 280, series: [{ name: '2026', values: F.series, color: '#EE6A1F' }, { name: '2025', values: F.ly, color: '#94A3B8', dash: '5 5', width: 2 }, { name: 'Ochilgan', values: F.clr, color: '#16A36A', width: 2 }] }) + legend([{ c: '#EE6A1F', t: '2026', line: 1 }, { c: '#94A3B8', t: '2025 (shu davr)', line: 1 }, { c: '#16A36A', t: 'Ochilgan', line: 1 }]) +
        '<h3 style="margin-top:14px">Oylar kesimida · 2026</h3>' + vbars({ labels: D.MLABELS.slice(1), values: D.MLABELS.slice(1).map(function (_, k) { return sumArr((R ? [R] : D.REGIONS).map(function (r) { return r.monthly[k + 1]; })); }), h: 170, color: 'var(--pri)' }) + '</div>' +
        wl('Jinoyat turlari', '<div class="w-donut">' + donut(F.byType.slice(0, 8).map(function (t) { return { label: t.name, v: t.n, color: t.color }; }), { size: 170, center: fmt(F.typeTotal), sub: 'jami' }) + '</div>' +
          F.byType.slice(0, 8).map(function (t) { return '<div class="w-row"><i class="w-dot" style="background:' + t.color + '"></i><b>' + esc(t.name) + '</b><span class="muted">' + (t.n / (F.typeTotal || 1) * 100).toFixed(1) + '%</span><em>' + fmt(t.n) + '</em></div>'; }).join('')) + '</div>';
    }
    if (i === 4) {
      var ps = D.persons.filter(function (p) { return !R || p.region === R.id; }).sort(function (a, c) { return c.score - a.score; }).slice(0, 14);
      var ob = D.DOBJ.slice().sort(function (a, c) { return c.idx - a.idx; }).slice(0, 9);
      return '<div class="w-2">' + wl('Yuqori xavf ballidagi shaxslar', '<table class="w-tbl"><thead><tr><th>Shaxs</th><th>Hudud</th><th>Toifa</th><th>Ball</th><th>Holat</th></tr></thead><tbody>' + ps.map(function (p) {
        var st = ST_PILL[p.status] || [p.status, 'p-gray'];
        return '<tr><td><b>' + esc(p.name) + '</b><small class="muted"> · ' + p.age + '</small></td><td>' + esc(D.RG[p.region].short) + '</td><td class="muted">' + esc(D.CATS[p.cat] || '') + '</td><td>' + wbar(p.score, 100, heatColor(p.score)) + ' <em>' + p.score + '</em></td><td>' + pill(st[0], st[1]) + '</td></tr>';
      }).join('') + '</tbody></table>') +
        wl("'Zakladka' ehtimoli yuqori obyektlar", ob.map(function (o) { return '<div class="w-row"><span class="w-n">' + icon('pill', 13) + '</span><b>' + esc(o.id + ' · ' + o.zone) + '</b><span class="muted">tun ' + o.night + '%</span>' + wbar(o.idx, 100, heatColor(o.idx)) + '<em>' + o.idx + '</em></div>'; }).join('')) + '</div>';
    }
    if (i === 5) {
      var pr = D.REGIONS.slice().sort(function (a, c) { return c.protest - a.protest; });
      return '<div class="w-2">' + wl('Uyushgan jinoyatchi guruhlar', D.GROUPS.map(function (g) {
        return '<div class="w-grp" style="--gc:' + g.color + '"><div class="w-gi"><b>' + esc(g.id) + '</b> <span class="muted">' + esc(D.RG[g.region].short) + ' · ' + esc(g.since) + ' dan</span><p>' + esc(g.title) + '</p></div>' +
          '<div class="w-mem">' + (D.nodes || []).filter(function (m) { return m.g === g.id; }).sort(function (a, c) { return c.risk - a.risk; }).slice(0, 4).map(function (m) { return '<span' + (m.leader ? ' class="ld"' : '') + '>' + esc(m.short) + ' <em>' + m.risk + '</em></span>'; }).join('') + '</div>' +
          '<div class="w-gs"><span><em>' + g.n + "</em>a'zo</span><span><em>" + g.crimes + '</em>jinoyat</span><span><em style="color:' + heatColor(g.risk) + '">' + g.risk + '</em>xavf</span></div></div>';
      }).join('')) +
        wl('Norozilik indeksi · hududlar', pr.map(function (r) { return '<div class="w-row w-sm"><b>' + esc(r.short) + '</b>' + wbar(r.protest, 100, r.protest >= 65 ? 'var(--red)' : r.protest >= 50 ? 'var(--amber)' : 'var(--green)') + '<em>' + r.protest + '</em></div>'; }).join('') + '<div class="muted small">Chegara: 65 · manba: ijtimoiy tarmoqlar monitoringi</div>') + '</div>';
    }
    if (i === 6) {
      var mx = Math.max.apply(0, D.heat.map(function (r) { return Math.max.apply(0, r); }));
      var hm = '<div class="w-heat"><span></span>' + D.heat[0].map(function (_, h) { return '<span class="w-hh">' + (h % 3 ? '' : p2(h)) + '</span>'; }).join('') +
        D.heat.map(function (row, d) { return '<span class="w-hd">' + D.WDAYS[d] + '</span>' + row.map(function (v, h) { return '<i style="background:' + heatColor(v / mx * 100) + ';opacity:' + (0.25 + 0.75 * v / mx).toFixed(2) + '" data-tip="' + D.WDAYS[d] + ' ' + p2(h) + ':00 · ' + v + '"></i>'; }).join(''); }).join('') + '</div>';
      var src = D.SOURCES.map(function (s) { return '<i class="w-src ' + s.status + '" data-tip="' + esc(s.name) + '"></i>'; }).join('');
      var badL = D.SOURCES.filter(function (s) { return s.status !== 'ok'; }).map(function (s) { return '<div class="w-row w-sm"><span class="w-src ' + s.status + '"></span><b>' + esc(s.name) + '</b><span class="muted">' + esc(s.owner) + '</span><em>' + (s.status === 'down' ? 'uzilgan' : 'kechikish') + '</em></div>'; }).join('');
      return wl('Jinoyatlar vaqt bo\'yicha · hafta kuni × soat', hm + '<div class="muted small">Eng xavfli vaqt: juma–shanba 19:00–22:00</div>', 'w-heatbox') +
        '<div class="w-2 w-even">' + wl('Integratsiya manbalari · ' + (36 - b.bad) + ' / 36 onlayn', '<div class="w-srcs">' + src + '</div>') + wl('Muammoli manbalar', badL) + '</div>';
    }
    var last = D.crimes.filter(function (c) { return !R || c.region === R.id; }).slice(0, 12);
    return '<div class="w-list"><table class="w-tbl w-big"><thead><tr><th>Vaqt</th><th>ID</th><th>Hudud</th><th>Jinoyat turi</th><th>Holat</th><th>Xodim</th></tr></thead><tbody>' + last.map(function (c) {
      var t = D.TY[c.type];
      return '<tr' + (c.live ? ' class="live-new"' : '') + '><td><b>' + c.time + '</b> <span class="muted">' + c.date + '</span></td><td class="mono">' + c.id + '</td><td>' + esc(D.RG[c.region].short) + ' <span class="muted">' + esc(c.district) + '</span></td><td><i class="w-dot" style="background:' + t.color + ';display:inline-block"></i> ' + esc(t.name) + '</td><td>' + pill(c.status, STATUS_TONE[c.status]) + '</td><td class="muted">' + esc(c.officer) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function tickerItem(c) { return '<span class="w-ti' + (c.live ? ' new' : '') + '"><i style="background:' + D.TY[c.type].color + '"></i><b>' + c.time + '</b> ' + esc(D.RG[c.region].short + ', ' + c.district) + ' — ' + esc(D.TY[c.type].name) + '</span>'; }
  function openWall() {
    if (document.getElementById('wall')) return;
    var lv = level(), w = document.createElement('div');
    w.id = 'wall'; w.className = 'wall'; w.setAttribute('data-theme', 'dark'); w.setAttribute('role', 'dialog');
    w.innerHTML = '<header class="w-h"><span class="w-logo">' + lavaLogo(26) + '</span><div><b>Lava · Vaziyat markazi</b><small>' + esc(stats().place) + '</small></div>' +
      '<span class="w-lv lv-' + lv[1] + '">' + icon(lv[2], 16) + ' Vaziyat: ' + lv[0] + '</span><span class="sp"></span>' +
      '<span class="dlive on"><i></i><b>JONLI</b></span><div class="w-clock"><b id="wClock">--:--:--</b><small>' + D.dstr(D.NOW) + '</small></div>' +
      '<button class="w-x" data-act="dashWallClose" data-tip="Chiqish (Esc)">' + icon('x', 20) + '</button></header>' +
      '<nav class="w-dots">' + SLIDES.map(function (s, i) { return '<button data-act="dashWallGo" data-i="' + i + '">' + icon(s[0], 15) + '<span>' + s[1] + '</span><i></i></button>'; }).join('') + '<span class="sp"></span><span class="w-hint">← → almashtirish · Bo\'sh joy — pauza · Esc — chiqish</span></nav>' +
      '<main class="w-stage" id="wStage"></main>' +
      '<footer class="w-tick"><span class="w-tl">' + icon('clock', 15) + " So'nggi hodisalar</span><div class=\"w-tw\"><div class=\"w-tr\" id=\"wTick\">" + D.crimes.slice(0, 14).map(tickerItem).join('') + '</div></div></footer>';
    document.body.appendChild(w); document.body.classList.add('wall-on');
    var el = document.documentElement; if (el.requestFullscreen) el.requestFullscreen().catch(function () { });
    addAudit('Katta ekran rejimi', 'Umumiy holat');
    W.i = 0; W.paused = false; showSlide(0); ensureTimer(); wallClock();
  }
  function closeWall() {
    var w = document.getElementById('wall'); if (!w) return;
    w.remove(); document.body.classList.remove('wall-on');
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () { });
  }
  function showSlide(i) {
    W.i = (i + W.n) % W.n; W.t0 = Date.now();
    var st = document.getElementById('wStage'); if (!st) return;
    st.innerHTML = '<div class="w-slide"><h2>' + icon(SLIDES[W.i][0], 22) + ' ' + SLIDES[W.i][1] + '</h2>' + slideHTML(W.i) + '</div>';
    document.querySelectorAll('.w-dots [data-i]').forEach(function (b) { b.classList.toggle('on', +b.dataset.i === W.i); var i2 = b.querySelector('i'); if (i2) i2.style.width = '0'; });
  }
  function wallClock() {
    var c = document.getElementById('wClock'); if (!c) return;
    var n = new Date(); c.textContent = hhmm(n) + ':' + p2(n.getSeconds());
    if (W.paused) W.t0 += 1000; // pauzada vaqt "to'xtaydi"
    var el = Date.now() - W.t0, bar = document.querySelector('.w-dots button.on i');
    if (bar) bar.style.width = Math.min(100, el / W.dur * 100) + '%';
    if (el >= W.dur) showSlide(W.i + 1);
  }
  function wallTick(c) {
    var t = document.getElementById('wTick'); if (!t) return;
    t.insertAdjacentHTML('afterbegin', tickerItem(c)); while (t.children.length > 16) t.lastElementChild.remove();
    var tile = document.querySelector('#wall [data-region="' + c.region + '"]'); if (tile) { tile.classList.remove('ping'); void tile.offsetWidth; tile.classList.add('ping'); }
  }
  document.addEventListener('keydown', function (e) {
    if (!document.getElementById('wall')) return;
    if (e.key === 'Escape') { e.stopPropagation(); closeWall(); }
    else if (e.key === 'ArrowRight') showSlide(W.i + 1);
    else if (e.key === 'ArrowLeft') showSlide(W.i - 1);
    else if (e.key === ' ') { e.preventDefault(); W.paused = !W.paused; document.getElementById('wall').classList.toggle('paused', W.paused); }
  }, true);
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && document.getElementById('wall') && W.fs) closeWall(); W.fs = !!document.fullscreenElement; });

  /* ---------------- P.dashboard ni kengaytirish ---------------- */
  var D0 = P.dashboard, _render = D0.render, _mount = D0.mount, _act = D0.act;
  D0.render = function () {
    var h = _render.call(this);
    h = h.replace('<button class="btn" data-act="export" data-f="Excel">', '<button class="btn" data-act="dashWall" data-tip="To\'liq ekranli vaziyat markazi (videodevor uchun)">' + icon('panel', 16) + ' Katta ekran</button><button class="btn" data-act="export" data-f="Excel">');
    var at = h.indexOf('</div></section>'); // filtrlar paneli oxiri
    return at < 0 ? h : h.slice(0, at) + '<span class="dlive-wrap">' + liveHTML() + '</span>' + h.slice(at);
  };
  D0.mount = function (el) { if (_mount) _mount.call(this, el); ensureTimer(); };
  D0.act = function (a, el, e) {
    if (a === 'dashLive') { LIVE.on = !LIVE.on; store0('live', LIVE.on ? '1' : '0'); if (LIVE.on) scheduleNext(); var l = document.getElementById('dashLive'); if (l) l.outerHTML = liveHTML(); toast(LIVE.on ? 'Jonli efir yoqildi' : "Jonli efir to'xtatildi", 'info'); return true; }
    if (a === 'dashWall') { openWall(); return true; }
    if (a === 'dashWallClose') { closeWall(); return true; }
    if (a === 'dashWallGo') { showSlide(+el.dataset.i); return true; }
    return _act ? _act.call(this, a, el, e) : undefined;
  };
  /* Katta ekran ichidagi tugmalar sahifadan tashqarida ham ishlashi uchun */
  GA.dashWallClose = function () { closeWall(); };
  GA.dashWallGo = function (el) { showSlide(+el.dataset.i); };
  document.addEventListener('click', function (e) { var w = e.target.closest && e.target.closest('#wall [data-go], #wall [data-crime], #wall [data-region]'); if (w) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
