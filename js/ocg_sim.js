/* ==========================================================================
   UYUSHGAN GURUHLAR — "Agar X ushlansa?" tarmoq barqarorligi simulyatsiyasi.
   Grafdagi a'zo bosilsa, u "ushlangan" deb modellashtiriladi: uning aloqalari
   uziladi, qolgan tarmoq bo'laklarga ajraladi, vositachilik qayta hisoblanadi
   (Brandes) va yangi markaz aniqlanadi. Optimal uchlik — barcha 3 talik
   kombinatsiyalar ichidan eng katta bo'lakni eng kichik qiladigani.
   Faqat tahliliy modellashtirish; ma'lumotlar to'qima.
   ========================================================================== */
var SIM_C = ['var(--blue)', 'var(--teal)', 'var(--amber)', 'var(--purple)', 'var(--green)', 'var(--red)'];

/* ---------------- Hisob ---------------- */
var SIM_NET = {};
function simNet(G) {
  if (SIM_NET[G.id]) return SIM_NET[G.id];
  var mem = D.nodes.filter(function (n) { return n.g === G.id; }), adj = {}, pairs = {}, edges = [];
  mem.forEach(function (n) { adj[n.id] = {}; });
  D.edges.forEach(function (e) {
    if (!adj[e.s] || !adj[e.t] || e.s === e.t) return;
    adj[e.s][e.t] = 1; adj[e.t][e.s] = 1;
    var k = e.s < e.t ? e.s + '|' + e.t : e.t + '|' + e.s;
    if (!pairs[k]) { pairs[k] = 1; edges.push(e); }
  });
  return (SIM_NET[G.id] = { mem: mem, adj: adj, edges: edges, n: mem.length });
}
function simLocked(n) { return /Qamoqda/.test(n.status || ''); }
// Qolgan a'zolarning bog'langan komponentlari (kattasidan kichigiga)
function simComps(N, out) {
  var seen = {}, comps = [];
  N.mem.forEach(function (n) {
    if (out[n.id] || seen[n.id]) return;
    var c = [], q = [n.id]; seen[n.id] = 1;
    while (q.length) { var v = q.shift(); c.push(v); Object.keys(N.adj[v]).forEach(function (w) { if (!out[w] && !seen[w]) { seen[w] = 1; q.push(w); } }); }
    comps.push(c);
  });
  return comps.sort(function (a, b) { return b.length - a.length; });
}
// Vositachilik (betweenness) — Brandes, faqat qolgan a'zolar orasida
function simBC(N, out) {
  var ids = N.mem.map(function (n) { return n.id; }).filter(function (id) { return !out[id]; }), bc = {};
  ids.forEach(function (i) { bc[i] = 0; });
  ids.forEach(function (s) {
    var St = [], Pr = {}, sg = {}, d = {}, dl = {}, Q = [s];
    ids.forEach(function (v) { Pr[v] = []; sg[v] = 0; d[v] = -1; dl[v] = 0; });
    sg[s] = 1; d[s] = 0;
    while (Q.length) {
      var v = Q.shift(); St.push(v);
      Object.keys(N.adj[v]).forEach(function (w) { if (out[w]) return; if (d[w] < 0) { d[w] = d[v] + 1; Q.push(w); } if (d[w] === d[v] + 1) { sg[w] += sg[v]; Pr[w].push(v); } });
    }
    while (St.length) { var w = St.pop(); Pr[w].forEach(function (v) { dl[v] += sg[v] / sg[w] * (1 + dl[w]); }); if (w !== s) bc[w] += dl[w]; }
  });
  ids.forEach(function (i) { bc[i] = +(bc[i] / 2).toFixed(1); });
  return bc;
}
function simEdges(N, out) { return N.edges.filter(function (e) { return !out[e.s] && !out[e.t]; }).length; }
function simSet(ids) { var o = {}; ids.forEach(function (id) { o[id] = 1; }); return o; }
function simEval(G, M, ids) {
  var N = simNet(G), out = simSet(ids), comps = simComps(N, out), largest = comps.length ? comps[0].length : 0;
  var r = { N: N, out: out, k: ids.length, comps: comps, largest: largest, share: Math.round(largest / N.n * 100), e0: N.edges.length, e1: simEdges(N, out) };
  r.isolated = comps.filter(function (c) { return c.length === 1; }).length;
  var tot = 0, cut = 0; M.flows.forEach(function (f) { tot += f.sum; if (out[f.from.id] || out[f.to.id]) cut += f.sum; });
  r.fin = tot ? Math.round(cut / tot * 100) : 0;
  var lead = G.leader;
  r.leadOut = !!out[lead.id];
  r.cutLead = r.leadOut ? 0 : comps.filter(function (c) { return c.indexOf(lead.id) < 0; }).reduce(function (a, c) { return a + c.length; }, 0);
  // Yangi markaz: eng katta bo'lakdagi eng yuqori vositachilik
  var bc0 = simBC(N, {}), bc1 = simBC(N, out);
  // Yangi markaz: kamida 3 kishilik eng katta bo'lakda, qamoqda bo'lmagan, vositachiligi eng yuqori a'zo
  var byId = function (id) { return D.nodes.filter(function (x) { return x.id === id; })[0]; };
  var cand = comps.length && comps[0].length >= 3 ? comps[0].filter(function (id) { return !simLocked(byId(id)) && bc1[id] > 0; }) : [];
  if (cand.length) {
    var ctr = cand.sort(function (a, b) { return bc1[b] - bc1[a]; })[0];
    var mx = function (n) { return Math.max(1, (n - 1) * (n - 2) / 2); }; // vositachilik ulushi: bo'lak o'lchamiga nisbatan
    r.center = { n: byId(ctr), bc0: Math.round(bc0[ctr] / mx(N.n) * 100), bc1: Math.round(bc1[ctr] / mx(comps[0].length) * 100) };
  }
  return r;
}
// Har bir a'zoni yakka ushlash ta'siri (yaxlitlik qancha tushadi)
function simRank(G, M) {
  var N = simNet(G);
  return N.mem.filter(function (n) { return !simLocked(n); }).map(function (n) {
    var o = {}; o[n.id] = 1; var c = simComps(N, o);
    return { n: n, drop: Math.round((1 - (c.length ? c[0].length : 0) / N.n) * 100), comps: c.length, e: simEdges(N, o) };
  }).sort(function (a, b) { return b.drop - a.drop || b.comps - a.comps || a.e - b.e; });
}
// Optimal uchlik: eng katta bo'lakni eng kichik qiladigan 3 ta a'zo (to'liq saralash)
var SIM_BEST = {};
function simBest(G) {
  if (SIM_BEST[G.id]) return SIM_BEST[G.id];
  var N = simNet(G), c = N.mem.filter(function (n) { return !simLocked(n); }).map(function (n) { return n.id; }), best = null;
  for (var i = 0; i < c.length; i++) for (var j = i + 1; j < c.length; j++) for (var k = j + 1; k < c.length; k++) {
    var o = simSet([c[i], c[j], c[k]]), cs = simComps(N, o), sc = (cs.length ? cs[0].length : 0) * 1e4 - cs.length * 100 + simEdges(N, o);
    if (!best || sc < best.sc) best = { ids: [c[i], c[j], c[k]], sc: sc, largest: cs.length ? cs[0].length : 0 };
  }
  best.drop = Math.round((1 - best.largest / N.n) * 100);
  return (SIM_BEST[G.id] = best);
}

/* ---------------- Vizual ---------------- */
function simSvg(G, R) {
  var N = R.N, W = 640, H = 420, s = '<defs>', st = S.sim, gc = G.color;
  var xs = N.mem.map(function (n) { return n.x; }), ys = N.mem.map(function (n) { return n.y; }), x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
  var Q = {}; N.mem.forEach(function (n) { Q[n.id] = { x: 60 + (n.x - x0) / ((x1 - x0) || 1) * (W - 120), y: 50 + (n.y - y0) / ((y1 - y0) || 1) * (H - 110), n: n }; });
  // komponent ranglari: eng kattasi — guruh rangi, qolganlari — palitra
  var col = {}, cur = {};
  R.comps.forEach(function (c, i) { c.forEach(function (id) { var iso = c.length === 1 && R.comps.length > 1; col[id] = iso ? 'var(--muted)' : i === 0 ? gc : SIM_C[(i - 1) % SIM_C.length]; cur[id] = iso ? 'iso' : i === 0 ? 'm' : 'c' + i; }); });
  var rOf = function (n) { return 17 + n.bcN * 13; };
  N.mem.forEach(function (n) { var q = Q[n.id]; s += '<clipPath id="sc-' + n.id + '"><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="' + (rOf(n) - 3).toFixed(1) + '"/></clipPath>'; });
  s += '</defs>';
  N.edges.forEach(function (e) {
    var a = Q[e.s], b = Q[e.t], cut = R.out[e.s] || R.out[e.t], snap = cut && (e.s === st.last || e.t === st.last);
    s += '<line class="' + (cut ? 'sim-cut' : '') + (snap ? ' sim-snap' : '') + '" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + (cut ? 'var(--red)' : col[e.s]) + '" stroke-width="' + (cut ? 1.6 : 2.4) + '"' + (cut ? ' stroke-dasharray="5 5"' : '') + ' data-tip="' + esc(a.n.name + ' — ' + b.n.name + '\n' + D.ETYPES[e.type] + (cut ? '\nAloqa uzildi' : '')) + '"/>';
  });
  N.mem.forEach(function (n) {
    var q = Q[n.id], r = rOf(n), x = q.x.toFixed(1), y = q.y.toFixed(1), out = R.out[n.id], lock = simLocked(n), ctr = R.center && R.center.n === n && (R.leadOut || n !== G.leader) && R.k;
    var moved = R.k && !out && st.prev[n.id] && st.prev[n.id] !== cur[n.id];
    var tip = n.name + '\n' + n.role + (lock ? '\nAllaqachon qamoqda — modellashtirilmaydi' : out ? '\nUshlangan (model) — qaytarish uchun bosing' : '\nUshlangan deb modellashtirish uchun bosing');
    s += '<g class="sim-n' + (out ? ' sim-out' : '') + (lock ? ' sim-lock' : '') + (out && st.last === n.id ? ' sim-just' : '') + (moved ? ' sim-moved' : '') + '"' + (lock ? '' : ' data-simnode="' + n.id + '"') + ' data-tip="' + esc(tip) + '">';
    if (ctr) s += '<circle class="sim-ctr" cx="' + x + '" cy="' + y + '" r="' + (r + 9) + '" fill="none" stroke="var(--amber)" stroke-width="3" stroke-dasharray="7 5"/>';
    s += '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 3).toFixed(1) + '" fill="' + (out ? 'var(--red)' : col[n.id]) + '"/>';
    if (NFACE[n.id]) s += '<image href="' + NFACE[n.id] + '" x="' + (q.x - r).toFixed(1) + '" y="' + (q.y - r * 1.15).toFixed(1) + '" width="' + (r * 2).toFixed(1) + '" height="' + (r * 2.5).toFixed(1) + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#sc-' + n.id + ')"/>';
    if (n.leader) s += '<g transform="translate(' + (q.x + r * .72).toFixed(1) + ',' + (q.y - r * .9).toFixed(1) + ')"><circle r="10" fill="var(--amber)" stroke="var(--card)" stroke-width="2"/><path d="M-5,2.3 L-5,-2.7 L-2.4,-0.3 L0,-4.5 L2.4,-0.3 L5,-2.7 L5,2.3 Z" fill="#fff"/></g>';
    if (out) s += '<g transform="translate(' + x + ',' + y + ')"><g class="sim-badge"><circle r="' + (r - 2).toFixed(1) + '" fill="var(--red)" opacity=".28"/><path d="M-9,-9 L9,9 M9,-9 L-9,9" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></g>';
    if (lock) s += '<g transform="translate(' + (q.x - r * .75).toFixed(1) + ',' + (q.y - r * .85).toFixed(1) + ')"><circle r="9" fill="var(--muted)" stroke="var(--card)" stroke-width="2"/><path d="M-3.5,-1 v-2 a3.5,3.5 0 0 1 7,0 v2 M-4.5,-1 h9 v6 h-9 Z" fill="none" stroke="#fff" stroke-width="1.6"/></g>';
    s += '<text x="' + x + '" y="' + (q.y + r + 15).toFixed(1) + '" text-anchor="middle">' + esc(n.short) + '</text>';
    if (ctr) s += '<text class="sim-ctr-t" x="' + x + '" y="' + (q.y - r - 15).toFixed(1) + '" text-anchor="middle">YANGI MARKAZ</text>';
    s += '</g>';
  });
  S.sim.prev = cur;
  return '<svg class="net sim-g" viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>';
}
function simStat(lbl, a, b, tone) { return '<div class="sim-st"><span>' + lbl + '</span><b class="' + (tone || '') + '">' + a + (b != null ? '<i>' + icon('chevR', 12) + '</i>' + b : '') + '</b></div>'; }

function ocgSim(G, M) {
  if (!S.sim || S.sim.g !== G.id) S.sim = { g: G.id, out: [], last: null, prev: {} };
  var st = S.sim, R = simEval(G, M, st.out), rank = simRank(G, M).slice(0, 5), best = simBest(G), N = R.N;
  var tone = !R.k ? '' : R.share <= 45 ? 'red' : R.share <= 75 ? 'amber' : 'blue';
  var vt = !R.k ? ['target', "Tugunni bosing", "A'zo «ushlangan» deb modellashtiriladi: uning aloqalari uziladi va tarmoq qanday parchalanishi ko'rinadi. Qayta bossangiz — qaytariladi."] :
    R.share <= 45 ? ['zap', 'Tarmoq parchalanadi', "Guruh mustaqil bo'laklarga bo'linadi; muvofiqlashtirilgan faoliyatni davom ettirish qiyinlashadi."] :
      R.share <= 75 ? ['alert', 'Tarmoq jiddiy zaiflashadi', "Asosiy bo'lak saqlanib qoladi, lekin aloqa va pul oqimlarining bir qismi uziladi."] :
        ['refresh', 'Tarmoq tez tiklanadi', "Qolgan zvenolar aloqani saqlab qoladi — bu a'zolarning ushlanishi tuzilmani buzmaydi."];
  var verdict = '<div class="sim-v ' + tone + '"><div class="sim-v-ic">' + icon(vt[0], 18) + '</div><div><b>' + vt[1] + '</b><span>' + vt[2] + '</span></div></div>';
  var meter = '<div class="sim-m"><div class="row" style="flex-wrap:nowrap"><span class="small muted b">TARMOQ YAXLITLIGI</span><span class="sp"></span><b class="sim-m-v ' + tone + '">' + R.share + '%</b></div><div class="sim-bar"><i style="width:' + R.share + '%;background:' + (tone ? 'var(--' + tone + ')' : G.color) + '"></i></div><div class="small muted">Eng katta bog\'langan bo\'lakdagi a\'zolar ulushi</div></div>';
  var stats = '<div class="sim-sts">' +
    simStat('Ushlangan (model)', R.k + ' / ' + N.n) +
    simStat("Bo'laklar", 1, R.comps.length, R.comps.length > 1 ? 't-red' : '') +
    simStat("Eng katta bo'lak", N.n, R.largest, R.share <= 45 ? 't-red' : '') +
    simStat('Ichki aloqalar', R.e0, R.e1) +
    simStat("Moliyaviy oqim uzildi", R.fin + '%', null, R.fin >= 50 ? 't-red' : '') +
    simStat('Rahbardan uzildi', R.leadOut ? 'rahbar ushlangan' : R.cutLead + " a'zo", null, R.leadOut || R.cutLead ? 't-red' : '') + '</div>';
  var iso = R.comps.filter(function (c) { return c.length === 1; }).length, grp = R.comps.filter(function (c) { return c.length > 1; });
  var parts = R.k && R.comps.length > 1 ? '<div class="sim-parts">' + grp.map(function (c, i) { return '<span class="sim-part"><i style="background:' + (i === 0 ? G.color : SIM_C[(i - 1) % SIM_C.length]) + '"></i>' + (i === 0 ? "Asosiy bo'lak" : "Bo'lak") + ' · ' + c.length + '</span>'; }).join('') + (iso ? '<span class="sim-part"><i style="background:var(--muted)"></i>Yakka qolgan · ' + iso + '</span>' : '') + '</div>' : '';
  var ctr = R.k && R.center && (R.leadOut || R.center.n !== G.leader) ? '<div class="sim-c">' + nodePhoto(R.center.n, 44) + '<div style="min-width:0;flex:1"><div class="small muted b">YANGI MARKAZ EHTIMOLI</div><b>' + esc(R.center.n.name) + '</b><div class="small muted">Vositachilik ulushi: ' + R.center.bc0 + '% → <b class="t-amber">' + R.center.bc1 + '%</b></div></div></div>' : '';
  var rk = '<div class="sim-rk"><div class="row" style="flex-wrap:nowrap"><span class="small muted b">ENG TA\'SIRLI ZVENOLAR</span><span class="sp"></span><span class="small muted">yakka ushlansa</span></div>' + rank.map(function (x) { var on = st.out.indexOf(x.n.id) >= 0; return '<div class="sim-ri' + (on ? ' on' : '') + '" data-simnode="' + x.n.id + '">' + nodePhoto(x.n, 28) + '<div class="sim-ri-m"><div class="row" style="flex-wrap:nowrap;gap:6px"><b class="small">' + esc(x.n.short) + '</b>' + (x.n.leader ? '<span class="pill p-red nd">rahbar</span>' : '') + '<span class="sp"></span><b class="small">−' + x.drop + '%</b></div>' + bar(x.drop, 100, 'var(--red)') + '</div></div>'; }).join('') + '</div>';
  var bl = best.ids.map(function (id) { return D.nodes.filter(function (n) { return n.id === id; })[0]; });
  var opt = '<div class="sim-o"><div class="small muted b">OPTIMAL UCHLIK</div><div class="row" style="gap:6px;margin:6px 0">' + bl.map(function (n) { return '<span class="whochip">' + nodePhoto(n, 20) + esc(n.short) + '</span>'; }).join('') + '<span class="sp"></span><b class="t-red">−' + best.drop + '%</b></div>' +
    (bl.indexOf(G.leader) < 0 ? '<div class="small muted">Rahbar uchlikka kirmaydi: tuzilmani vositachilar ushlab turadi.</div>' : '<div class="small muted">Rahbar va asosiy vositachilar birgalikda.</div>') + '</div>';
  var right = '<button class="btn btn-soft btn-sm" data-act="simPreset" data-v="best">' + icon('sparkles', 14) + ' Optimal uchlik</button><button class="btn btn-soft btn-sm" data-act="simPreset" data-v="lead">' + icon('target', 14) + ' Faqat rahbar</button>' + (R.k ? '<button class="btn btn-soft btn-sm" data-act="simPreset" data-v="reset">' + icon('refresh', 14) + ' Tozalash</button>' : '');
  return card({ id: 'gsim', ic: 'target', title: 'Agar X ushlansa?', sub: 'tarmoq barqarorligi simulyatsiyasi', right: right,
    body: '<div class="sim">' + '<div>' + simSvg(G, R) + parts + '</div><div class="sim-p">' + verdict + meter + stats + ctr + rk + opt + '</div></div>',
    foot: legend([{ c: G.color, t: "Asosiy bo'lak" }, { c: 'var(--blue)', t: "Ajralgan bo'lak" }, { c: 'var(--red)', t: 'Ushlangan / uzilgan aloqa', line: 1 }, { c: 'var(--amber)', t: 'Yangi markaz' }]) + '<span class="sp"></span>Faqat tahliliy modellashtirish: tadbirlar qonunda belgilangan tartibda, mas\'ul xodim qarori bilan' });
}

/* ---------------- Amallar ---------------- */
function simRefresh() {
  var el = document.getElementById('sec-gsim'), G = D.GROUPS.filter(function (g) { return g.id === S.f.ocg; })[0];
  if (!el || !G) return rerender();
  var t = document.createElement('div'); t.innerHTML = ocgSim(G, groupMeta(G)); el.replaceWith(t.firstChild);
}
function simToggle(id) {
  var st = S.sim, i = st.out.indexOf(id), n = D.nodes.filter(function (x) { return x.id === id; })[0];
  if (!n || simLocked(n)) return;
  if (i >= 0) { st.out.splice(i, 1); st.last = null; } else { st.out.push(id); st.last = id; }
  addAudit(i >= 0 ? 'Tarmoq simulyatsiyasi: a\'zo qaytarildi' : 'Tarmoq simulyatsiyasi: a\'zo ushlangan deb modellashtirildi', n.g + ' · ' + n.name);
  simRefresh();
}
GA.simPreset = function (el) {
  var G = D.GROUPS.filter(function (g) { return g.id === S.f.ocg; })[0]; if (!G) return;
  var v = el.dataset.v, ids = v === 'best' ? simBest(G).ids.slice() : v === 'lead' ? [G.leader.id] : [];
  S.sim.out = ids; S.sim.last = ids[ids.length - 1] || null;
  if (ids.length) addAudit('Tarmoq simulyatsiyasi: ' + (v === 'best' ? 'optimal uchlik' : 'rahbar') + ' modellashtirildi', G.id);
  simRefresh();
};
(function () {
  var c0 = P.ocg.click;
  P.ocg.click = function (e) { var s = e.target.closest('[data-simnode]'); if (s) { simToggle(s.dataset.simnode); return true; } return c0.call(this, e); };
})();
