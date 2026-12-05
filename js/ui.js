/* ==========================================================================
   UI yordamchilari, komponentlar va SVG grafiklar (tashqi kutubxonasiz —
   yopiq tarmoqda ham ishlaydi)
   ========================================================================== */
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var fmt = function (n, d) { if (n == null || isNaN(n)) return '—'; var s = Number(n).toFixed(d || 0).split('.'); return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (s[1] ? '.' + s[1] : ''); };
var sgn = function (n, d) { return (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), d == null ? 1 : d); };
var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

var LVL = {
  high: { c: '#E5484D', t: 'Yuqori', p: 'p-red' },
  mid: { c: '#E0A21B', t: "O'rta", p: 'p-amber' },
  low: { c: '#16A36A', t: 'Past', p: 'p-green' }
};
var lvl = function (v) { return v >= 67 ? 'high' : v >= 34 ? 'mid' : 'low'; };
function lerp(a, b, t) { return a + (b - a) * t; }
function heatColor(v) { // 0..100 -> yashil -> sariq -> qizil
  var s = [[0, [34, 192, 138]], [50, [245, 184, 61]], [100, [239, 78, 78]]];
  v = clamp(v, 0, 100); var i = v <= 50 ? 0 : 1, t = (v - s[i][0]) / 50;
  var c = s[i][1].map(function (x, k) { return Math.round(lerp(x, s[i + 1][1][k], t)); });
  return 'rgb(' + c.join(',') + ')';
}
function hashCode(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
var AV_GRAD = ['linear-gradient(135deg,#F7883A,#E85A17)', 'linear-gradient(135deg,#3B7BF6,#1D4ED8)', 'linear-gradient(135deg,#27C08A,#0E9F6E)', 'linear-gradient(135deg,#A16BFA,#7C3AED)', 'linear-gradient(135deg,#25C2B5,#0F9488)', 'linear-gradient(135deg,#26387F,#141E4B)', 'linear-gradient(135deg,#F2645F,#D93A3F)'];
function avatar(name, size) {
  size = size || 34; var p = String(name).split(' ');
  var ini = (p[1] ? p[1][0] : '') + (p[0] ? p[0][0] : '');
  return '<div class="avatar" style="width:' + size + 'px;height:' + size + 'px;border-radius:' + Math.round(size * .3) + 'px;font-size:' + Math.round(size * .36) + 'px;background:' + AV_GRAD[hashCode(name) % AV_GRAD.length] + '">' + esc(ini.toUpperCase()) + '</div>';
}

/* ---------------- Komponentlar ---------------- */
function pageHead(p, actions) {
  return '<div class="ph"><div class="ph-ic">' + icon(p.ic, 22) + '</div><div><h1>' + esc(p.title) + '</h1><p>' + p.sub + '</p></div><div class="ph-act">' + (typeof PAGE_INFO !== 'undefined' && PAGE_INFO[S.page] ? '<button class="btn btn-soft" data-act="pageInfo" data-tip="Ma&#39;lumotlar, ishlatish jarayoni va foydasi">' + icon('info', 16) + ' Sahifa haqida</button>' : '') + (actions || '') + '</div></div>';
}
function card(o) {
  return '<section class="card ' + (o.cls || '') + '"' + (o.id ? ' id="sec-' + o.id + '"' : '') + '>' +
    '<div class="card-h ' + (o.tint === false ? '' : 'tint') + '">' + (o.ic ? '<div class="ch-ic">' + icon(o.ic, 17) + '</div>' : '') +
    '<h3>' + o.title + (o.sub ? '<span class="sub">' + o.sub + '</span>' : '') + '</h3><div class="right">' + (o.right || '') + '</div></div>' +
    (o.flush ? o.body : '<div class="card-b">' + o.body + '</div>') + (o.foot ? '<div class="card-f">' + o.foot + '</div>' : '') + '</section>';
}
function kpi(o) {
  var d = o.delta == null ? '' : '<div class="k-d">' + icon(o.deltaUp ? 'up' : 'down', 12) + esc(o.delta) + '</div>';
  return '<div class="kpi k-' + o.color + '"' + (o.go ? ' data-go="' + o.go + '"' : '') + (o.id ? ' id="' + o.id + '"' : '') + '><div class="k-ic">' + icon(o.ic, 20) + '</div>' + d +
    '<div class="k-v">' + o.v + (o.unit ? '<small>' + o.unit + '</small>' : '') + '</div><div class="k-l">' + o.label + '</div>' + (o.spark ? spark(o.spark) : '') + '</div>';
}
function miniKpi(ic, val, label, tone) {
  var t = { red: ['var(--red-soft)', 'var(--red)'], amber: ['var(--amber-soft)', 'var(--amber-t)'], green: ['var(--green-soft)', 'var(--green)'], blue: ['var(--blue-soft)', 'var(--blue)'], purple: ['var(--purple-soft)', 'var(--purple)'], orange: ['var(--pri-soft)', 'var(--pri)'], teal: ['var(--teal-soft)', 'var(--teal)'] }[tone || 'orange'];
  return '<div class="mk"><div class="mk-ic" style="background:' + t[0] + ';color:' + t[1] + '">' + icon(ic, 19) + '</div><div><b>' + val + '</b><span>' + label + '</span></div></div>';
}
function pill(text, tone, nd) { return '<span class="pill ' + (tone || 'p-gray') + (nd ? ' nd' : '') + '">' + esc(text) + '</span>'; }
function riskPill(v) { var l = LVL[lvl(v)]; return pill(l.t, l.p); }
function riskBar(v, wide) { var c = LVL[lvl(v)].c; return '<div class="barcell"' + (wide ? ' style="min-width:160px"' : '') + '><div class="bar"><i style="width:' + clamp(v, 2, 100) + '%;background:' + c + '"></i></div><b style="color:' + c + '">' + v + '</b></div>'; }
function bar(v, max, color) { return '<div class="bar"><i style="width:' + clamp(v / (max || 100) * 100, 1, 100) + '%;background:' + (color || 'var(--pri)') + '"></i></div>'; }
function selBox(label, id, opts, val) {
  return '<div class="selbox"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>';
}
function seg(id, opts, val) { return '<div class="seg" data-seg="' + id + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<button type="button" data-v="' + esc(v) + '" class="' + (v === val ? 'on' : '') + '">' + esc(t) + '</button>'; }).join('') + '</div>'; }
function table(cols, rows, o) {
  o = o || {};
  return '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + cols.map(function (c) { return '<th' + (c.num ? ' class="num"' : '') + (c.w ? ' style="width:' + c.w + '"' : '') + '>' + c.t + '</th>'; }).join('') + '</tr></thead><tbody>' +
    (rows.length ? rows.join('') : '<tr><td colspan="' + cols.length + '" class="muted" style="text-align:center;padding:28px">Ma\'lumot topilmadi</td></tr>') + '</tbody></table></div>';
}
function hbars(items, o) {
  o = o || {}; var mx = o.max || Math.max.apply(0, items.map(function (x) { return x.v; }));
  return '<div class="hbars">' + items.map(function (x) {
    return '<div class="hbar"' + (x.tip ? ' data-tip="' + esc(x.tip) + '"' : '') + '><span class="nm">' + (x.dot ? '<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + x.color + ';margin-right:8px"></i>' : '') + esc(x.k) + '</span>' + bar(x.v, mx, x.color) + '<span class="v">' + (x.fv || fmt(x.v)) + (x.sub ? '<small>' + x.sub + '</small>' : '') + '</span></div>';
  }).join('') + '</div>';
}
function legend(items) { return '<div class="legend">' + items.map(function (x) { return '<span><i class="' + (x.line ? 'ln' : '') + '" style="background:' + x.c + '"></i>' + esc(x.t) + '</span>'; }).join('') + '</div>'; }
function stepper(steps, cur) {
  return '<div class="steps">' + steps.map(function (s, i) { var cls = i < cur ? 'done' : i === cur ? 'cur' : ''; return (i ? '<div class="step-line ' + (i <= cur ? 'done' : '') + '"></div>' : '') + '<div class="step ' + cls + '"><span class="n">' + (i < cur ? icon('check', 14) : i + 1) + '</span>' + esc(s) + '</div>'; }).join('') + '</div>';
}

/* ---------------- SVG grafiklar ---------------- */
function smooth(p) {
  if (!p.length) return ''; var d = 'M' + p[0][0].toFixed(1) + ',' + p[0][1].toFixed(1);
  for (var i = 0; i < p.length - 1; i++) {
    var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2, t = 0.18;
    var c1 = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t], c2 = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += ' C' + c1[0].toFixed(1) + ',' + c1[1].toFixed(1) + ' ' + c2[0].toFixed(1) + ',' + c2[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
  }
  return d;
}
function spark(vals, o) {
  o = o || {}; var w = o.w || 300, h = o.h || 46, mn = Math.min.apply(0, vals), mx = Math.max.apply(0, vals);
  var pts = vals.map(function (v, i) { return [i * (w / (vals.length - 1)), h - 5 - (v - mn) / ((mx - mn) || 1) * (h * 0.6)]; }), d = smooth(pts);
  var stroke = o.color || 'rgba(255,255,255,.95)', fill = o.fill || 'rgba(255,255,255,.16)';
  return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"' + (o.style ? ' style="' + o.style + '"' : '') + '><path d="' + d + ' L' + w + ',' + h + ' L0,' + h + 'Z" fill="' + fill + '"/><path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
}
function inlineSpark(vals, color) { return '<span style="display:inline-block;width:90px;height:26px;vertical-align:middle">' + spark(vals, { w: 90, h: 26, color: color, fill: 'transparent', style: 'position:static;height:26px;width:90px' }) + '</span>'; }
function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }
var _gid = 0;
function lineChart(o) {
  var w = o.w || 720, h = o.h || 260, pad = { l: 44, r: 14, t: 16, b: 28 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  var all = []; o.series.forEach(function (s) { s.values.forEach(function (v) { if (v != null) all.push(v); }); });
  var mx = o.max || niceMax(Math.max.apply(0, all.concat([o.threshold || 0])) * 1.08), mn = o.min != null ? o.min : 0;
  var n = o.labels.length, sx = function (i) { return pad.l + (n === 1 ? iw / 2 : i * iw / (n - 1)); }, sy = function (v) { return pad.t + ih - (v - mn) / (mx - mn) * ih; };
  var yf = o.yFmt || function (v) { return fmt(v); }, xe = o.xEvery || 1, s = '';
  for (var k = 0; k <= 4; k++) { var v = mn + (mx - mn) * k / 4, y = sy(v); s += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pad.l - 8) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + yf(v) + '</text>'; }
  o.labels.forEach(function (l, i) { if (i % xe === 0 || (i === n - 1 && (n - 1) % xe >= xe / 2)) s += '<text x="' + sx(i) + '" y="' + (h - 8) + '" class="ax" text-anchor="middle">' + esc(l) + '</text>'; });
  if (o.forecastFrom != null) { var fx = sx(o.forecastFrom); s += '<rect x="' + fx + '" y="' + pad.t + '" width="' + (w - pad.r - fx) + '" height="' + ih + '" fill="rgba(139,92,246,.07)"/><text x="' + (fx + 6) + '" y="' + (pad.t + 12) + '" class="ax" fill="#8B5CF6">prognoz</text>'; }
  o.series.forEach(function (se, si) {
    var pts = []; se.values.forEach(function (v, i) { if (v != null) pts.push([sx(i), sy(v)]); }); if (!pts.length) return; var d = smooth(pts);
    if (si === 0 && o.area !== false) { var id = 'lg' + (++_gid); s += '<defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + se.color + '" stop-opacity=".22"/><stop offset="1" stop-color="' + se.color + '" stop-opacity="0"/></linearGradient></defs><path d="' + d + ' L' + pts[pts.length - 1][0] + ',' + (pad.t + ih) + ' L' + pts[0][0] + ',' + (pad.t + ih) + 'Z" fill="url(#' + id + ')"/>'; }
    s += '<path d="' + d + '" fill="none" stroke="' + se.color + '" stroke-width="' + (se.width || 2.4) + '"' + (se.dash ? ' stroke-dasharray="' + se.dash + '"' : '') + ' stroke-linecap="round"/>';
    if (se.dots) pts.forEach(function (p) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="var(--card)" stroke="' + se.color + '" stroke-width="2"/>'; });
  });
  if (o.threshold != null) { var ty = sy(o.threshold); s += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + ty + '" y2="' + ty + '" stroke="#E5484D" stroke-dasharray="5 4" stroke-width="1.5"/><text x="' + (w - pad.r) + '" y="' + (ty - 6) + '" text-anchor="end" class="ax" style="fill:#E5484D">chegara ' + yf(o.threshold) + '</text>'; }
  var cw = iw / Math.max(n - 1, 1);
  o.labels.forEach(function (l, i) { var tip = l + '\n' + o.series.map(function (se) { return se.name + ': ' + (se.values[i] == null ? '—' : yf(se.values[i])); }).join('\n'); s += '<rect class="hv" x="' + (sx(i) - cw / 2) + '" y="' + pad.t + '" width="' + cw + '" height="' + ih + '" fill="transparent" data-tip="' + esc(tip) + '"/>'; });
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>';
}
function vbars(o) {
  var w = o.w || 720, h = o.h || 240, pad = { l: 40, r: 10, t: 14, b: 30 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b, n = o.labels.length;
  var mx = niceMax(Math.max.apply(0, o.values) * 1.08), bw = iw / n * 0.62, s = '';
  for (var k = 0; k <= 4; k++) { var v = mx * k / 4, y = pad.t + ih - ih * k / 4; s += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pad.l - 8) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + (o.yFmt ? o.yFmt(v) : fmt(v)) + '</text>'; }
  o.values.forEach(function (v, i) { var x = pad.l + iw / n * i + (iw / n - bw) / 2, bh = v / mx * ih, c = typeof o.color === 'function' ? o.color(v, i) : o.color || 'var(--pri)'; s += '<rect x="' + x + '" y="' + (pad.t + ih - bh) + '" width="' + bw + '" height="' + Math.max(bh, 1) + '" rx="4" fill="' + c + '" data-tip="' + esc(o.labels[i] + ': ' + (o.yFmt ? o.yFmt(v) : fmt(v))) + '"/>'; if (i % (o.xEvery || 1) === 0) s += '<text x="' + (x + bw / 2) + '" y="' + (h - 9) + '" class="ax" text-anchor="middle">' + esc(o.labels[i]) + '</text>'; });
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>';
}
function donut(segs, o) {
  o = o || {}; var size = o.size || 170, th = o.th || 22, r = (size - th) / 2, c = 2 * Math.PI * r, off = 0, tot = segs.reduce(function (a, x) { return a + x.v; }, 0);
  var arcs = segs.map(function (x) { var len = x.v / tot * c, el = '<circle r="' + r + '" cx="' + size / 2 + '" cy="' + size / 2 + '" fill="none" stroke="' + x.color + '" stroke-width="' + th + '" stroke-dasharray="' + Math.max(len - 2, 0.5) + ' ' + (c - len + 2) + '" stroke-dashoffset="' + (-off) + '" data-tip="' + esc(x.label + ': ' + fmt(x.v) + ' (' + (x.v / tot * 100).toFixed(1) + '%)') + '"/>'; off += len; return el; }).join('');
  return '<div class="donut-w" style="width:' + size + 'px;height:' + size + 'px"><svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" style="transform:rotate(-90deg)"><circle r="' + r + '" cx="' + size / 2 + '" cy="' + size / 2 + '" fill="none" stroke="var(--track)" stroke-width="' + th + '"/>' + arcs + '</svg><div class="donut-c"><div><b>' + (o.center || '') + '</b><span>' + (o.sub || '') + '</span></div></div></div>';
}
function scatter(o) {
  var w = o.w || 640, h = o.h || 300, pad = { l: 48, r: 16, t: 14, b: 40 }, iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  var xs = o.pts.map(function (p) { return p.x; }), ys = o.pts.map(function (p) { return p.y; });
  var x0 = Math.floor(Math.min.apply(0, xs) - 1), x1 = Math.ceil(Math.max.apply(0, xs) + 1), y0 = Math.floor(Math.min.apply(0, ys) * 0.9 / 10) * 10, y1 = Math.ceil(Math.max.apply(0, ys) * 1.05 / 10) * 10;
  var sx = function (v) { return pad.l + (v - x0) / (x1 - x0) * iw; }, sy = function (v) { return pad.t + ih - (v - y0) / (y1 - y0) * ih; }, s = '';
  for (var k = 0; k <= 4; k++) { var yv = y0 + (y1 - y0) * k / 4, y = sy(yv); s += '<line x1="' + pad.l + '" x2="' + (w - pad.r) + '" y1="' + y + '" y2="' + y + '" class="gl"/><text x="' + (pad.l - 8) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + fmt(yv) + '</text>'; }
  for (var xv = x0; xv <= x1; xv++) s += '<text x="' + sx(xv) + '" y="' + (h - 20) + '" class="ax" text-anchor="middle">' + xv + '</text>';
  s += '<text x="' + (pad.l + iw / 2) + '" y="' + (h - 3) + '" class="ax" text-anchor="middle">' + esc(o.xl) + '</text>';
  // OLS
  var n = xs.length, mxv = xs.reduce(function (a, b) { return a + b; }, 0) / n, myv = ys.reduce(function (a, b) { return a + b; }, 0) / n, num = 0, den = 0;
  xs.forEach(function (x, i) { num += (x - mxv) * (ys[i] - myv); den += (x - mxv) * (x - mxv); }); var b = num / den, a = myv - b * mxv;
  s += '<line x1="' + sx(x0) + '" y1="' + sy(a + b * x0) + '" x2="' + sx(x1) + '" y2="' + sy(a + b * x1) + '" stroke="var(--pri)" stroke-width="2" stroke-dasharray="6 5"/>';
  o.pts.forEach(function (p) { s += '<circle cx="' + sx(p.x) + '" cy="' + sy(p.y) + '" r="6" fill="' + (p.color || 'var(--blue)') + '" stroke="var(--card)" stroke-width="2" data-tip="' + esc(p.label + '\n' + o.xl + ': ' + p.x + '\n' + o.yl + ': ' + p.y) + '"/><text x="' + (sx(p.x) + 9) + '" y="' + (sy(p.y) + 4) + '" class="lbl-pt">' + esc(p.label) + '</text>'; });
  return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>';
}
function heatGrid(m, rows, cols) {
  var mx = Math.max.apply(0, m.map(function (r) { return Math.max.apply(0, r); }));
  var h = '<div class="hgrid" style="grid-template-columns:30px repeat(' + cols.length + ',minmax(0,1fr))"><div></div>' + cols.map(function (c, i) { return '<div class="hx">' + (i % 3 === 0 ? c : '') + '</div>'; }).join('');
  m.forEach(function (row, r) { h += '<div class="hy">' + rows[r] + '</div>' + row.map(function (v, c) { return '<div class="hc" style="background:rgba(232,90,23,' + (0.06 + v / mx * 0.9).toFixed(2) + ')" data-tip="' + esc(rows[r] + ', ' + cols[c] + ':00–' + cols[c] + ':59\n' + v + ' ta hodisa') + '"></div>'; }).join(''); });
  return h + '</div>';
}
function tileMap(valFn, o) {
  o = o || {};
  return '<div class="tmap">' + D.REGIONS.map(function (r) {
    var v = valFn(r), col = o.color ? o.color(v, r) : heatColor(v);
    return '<div class="tile' + (o.sel === r.id ? ' sel' : '') + '" data-region="' + r.id + '" style="grid-column:' + r.c + ';grid-row:' + r.r + ';background:' + col + '" data-tip="' + esc(r.name + '\n' + (o.tip ? o.tip(r) : v)) + '"><b>' + esc(r.short) + '</b><div><span>' + (o.fv ? o.fv(v, r) : v) + '</span>' + (o.small ? '<br><small>' + o.small(r) + '</small>' : '') + '</div></div>';
  }).join('') + '</div>';
}
var TSH_LBL = [['Olmazor', 215, 115], ['Yunusobod', 360, 70], ["Mirzo Ulug'bek", 470, 122], ['Shayxontohur', 285, 178], ['Uchtepa', 112, 218], ['Chilonzor', 200, 286], ['Yakkasaroy', 335, 244], ['Mirobod', 400, 200], ['Yashnobod', 495, 222], ['Sergeli', 300, 362], ['Yangihayot', 160, 352], ['Bektemir', 552, 318]];
function cityMap(o) {
  o = o || {}; var W = 640, H = 400, s = '';
  s += '<defs><radialGradient id="hgR"><stop offset="0" stop-color="#EF4444" stop-opacity=".55"/><stop offset=".55" stop-color="#F97316" stop-opacity=".22"/><stop offset="1" stop-color="#F97316" stop-opacity="0"/></radialGradient><radialGradient id="hgP"><stop offset="0" stop-color="#E8467C" stop-opacity=".5"/><stop offset=".6" stop-color="#A855F7" stop-opacity=".18"/><stop offset="1" stop-color="#A855F7" stop-opacity="0"/></radialGradient><pattern id="mgrid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" class="m-grid"/></pattern></defs>';
  s += '<rect width="' + W + '" height="' + H + '" rx="14" class="m-bg"/><rect width="' + W + '" height="' + H + '" rx="14" fill="url(#mgrid)"/>';
  s += '<rect x="420" y="58" width="74" height="42" rx="14" class="m-park"/><rect x="232" y="198" width="48" height="34" rx="12" class="m-park"/><rect x="74" y="282" width="62" height="38" rx="14" class="m-park"/><rect x="520" y="150" width="50" height="30" rx="12" class="m-park"/>';
  s += '<ellipse cx="330" cy="210" rx="268" ry="176" class="m-road w"/><ellipse cx="330" cy="205" rx="128" ry="88" class="m-road"/>';
  [[330, 205, 20, 20], [330, 205, 640, 50], [330, 205, 640, 390], [330, 205, 20, 395], [330, 205, 330, 0], [330, 205, 330, 400], [330, 205, 0, 210], [330, 205, 640, 215]].forEach(function (l) { s += '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" class="m-road"/>'; });
  s += '<path d="M248 0 C 272 80, 236 140, 300 200 S 342 320, 362 400" class="m-river"/><path d="M592 0 C 560 100, 604 200, 562 400" class="m-river thin"/><path d="M0 120 C 80 130, 120 90, 190 100" class="m-river thin"/>';
  if (o.labels !== false) TSH_LBL.forEach(function (d) { s += '<text x="' + d[1] + '" y="' + d[2] + '" class="m-lbl" text-anchor="middle">' + esc(d[0]) + '</text>'; });
  (o.hot || []).forEach(function (h) { s += '<circle cx="' + h.x + '" cy="' + h.y + '" r="' + h.r + '" fill="url(#' + (o.hotGrad || 'hgR') + ')" data-tip="' + esc(h.name + '\n' + (h.n != null ? h.n + ' ta hodisa (7 kun)' : '') + (h.cover != null ? '\nPatrul qamrovi: ' + h.cover + '%' : '')) + '"/>'; });
  (o.routes || []).forEach(function (r) {
    s += '<polyline points="' + r.pts.map(function (p) { return p[0].toFixed(0) + ',' + p[1].toFixed(0); }).join(' ') + '" fill="none" stroke="' + r.color + '" stroke-width="' + (r.w || 2.5) + '" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round" opacity="' + (r.op || 1) + '"/>';
    var e = r.pts[r.pts.length - 1]; s += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="5" fill="' + r.color + '" stroke="#fff" stroke-width="2"' + (r.tip ? ' data-tip="' + esc(r.tip) + '"' : '') + '/>';
  });
  (o.points || []).forEach(function (p) { s += '<circle class="m-pt" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (p.r || 4.2) + '" fill="' + p.color + '" stroke="#fff" stroke-width="1.3"' + (p.tip ? ' data-tip="' + esc(p.tip) + '"' : '') + '/>'; });
  if (o.scene) s += '<g transform="translate(' + o.scene[0] + ',' + o.scene[1] + ')" data-tip="' + esc(o.sceneTip || 'Hodisa joyi') + '"><circle r="16" fill="rgba(232,90,23,.18)"/><path d="M0 0 C -9 -12 -12 -17 -12 -23 a12 12 0 0 1 24 0 c0 6 -3 11 -12 23z" fill="#E85A17" stroke="#fff" stroke-width="2"/><circle cy="-23" r="4.5" fill="#fff"/></g>';
  if (o.marker) s += '<g transform="translate(' + o.marker[0] + ',' + o.marker[1] + ')"><circle r="18" fill="rgba(47,107,240,.18)"/><circle r="7" fill="#2F6BF0" stroke="#fff" stroke-width="3"/></g>';
  return '<svg class="citymap' + (o.clickable ? ' clickmap' : '') + '" viewBox="0 0 ' + W + ' ' + H + '"' + (o.clickable ? ' data-clickmap="1"' : '') + '>' + s + '</svg>';
}
function network(nodes, edges, o) {
  o = o || {}; var W = 760, H = 460, by = {}, s = '';
  nodes.forEach(function (n) { by[n.id] = n; });
  var EC = { co: '#E5484D', ph: '#94A3B8', kin: '#14A39A', fin: '#E0A21B' };
  edges.forEach(function (e) { var a = by[e.s], b = by[e.t], dim = o.group && a.g !== o.group && b.g !== o.group; s += '<line class="edge" x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '" stroke="' + EC[e.type] + '" opacity="' + (dim ? .1 : .6) + '"' + (e.type === 'ph' ? ' stroke-dasharray="4 3"' : '') + ' data-tip="' + esc(a.name + ' — ' + b.name + '\n' + D.ETYPES[e.type]) + '"/>'; });
  nodes.forEach(function (n) {
    var G = D.GROUPS.filter(function (g) { return g.id === n.g; })[0], dim = o.group && n.g !== o.group, r = 6 + n.bcN * 13, sel = o.sel === n.id;
    s += '<g class="node" data-node="' + n.id + '" opacity="' + (dim ? .22 : 1) + '" data-tip="' + esc(n.name + ' (' + n.age + ' yosh)\n' + n.role + ' · ' + n.g + '\nBetweenness: ' + n.bc + ' · aloqalar: ' + n.deg) + '">' +
      (n.leader ? '<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + (r + 6) + '" fill="none" stroke="' + G.color + '" stroke-width="2" stroke-dasharray="3 3"/>' : '') +
      (sel ? '<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + (r + 9) + '" fill="' + G.color + '" opacity=".18"/>' : '') +
      '<circle cx="' + n.x.toFixed(1) + '" cy="' + n.y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + G.color + '" stroke="var(--card)" stroke-width="2"/>' +
      ((n.leader || n.bcN > 0.33 || sel) ? '<text x="' + n.x.toFixed(1) + '" y="' + (n.y + r + 14).toFixed(1) + '" text-anchor="middle">' + esc(n.short) + '</text>' : '') + '</g>';
  });
  return '<svg class="net" viewBox="0 0 ' + W + ' ' + H + '">' + s + '</svg>';
}

/* ---------------- Overlay: modal, drawer, toast, tooltip ---------------- */
function openModal(html, o) {
  o = o || {}; var ov = document.getElementById('overlay');
  ov.className = 'on' + (o.top ? ' top' : '');
  ov.innerHTML = '<div class="modal ' + (o.wide ? 'wide' : '') + '" role="dialog">' + html + '</div>';
  var f = ov.querySelector('[autofocus]'); if (f) setTimeout(function () { f.focus(); }, 30);
}
function openDrawer(html) { var ov = document.getElementById('overlay'); ov.className = 'on drawer'; ov.innerHTML = '<div class="drawer-p" role="dialog">' + html + '</div>'; }
function closeOverlay() { var ov = document.getElementById('overlay'); ov.className = ''; ov.innerHTML = ''; }
function modalHead(title, ic) { return '<div class="modal-h">' + (ic ? '<div class="ch-ic">' + icon(ic, 17) + '</div>' : '') + '<h3>' + title + '</h3><button class="icon-btn" style="margin-left:auto" data-act="close">' + icon('x', 18) + '</button></div>'; }
function toast(msg, kind) {
  var t = document.createElement('div'); t.className = 'toast ' + (kind === 'err' ? 'err' : '');
  t.innerHTML = icon(kind === 'err' ? 'alert' : kind === 'info' ? 'info' : 'check', 17) + '<span>' + msg + '</span>';
  document.getElementById('toasts').appendChild(t);
  setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 320); }, 3200);
}
(function () {
  var tip = null;
  document.addEventListener('mouseover', function (e) {
    tip = tip || document.getElementById('tip'); if (!tip) return;
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (el && el.getAttribute('data-tip')) { tip.textContent = el.getAttribute('data-tip'); tip.classList.add('on'); } else tip.classList.remove('on');
  });
  document.addEventListener('mousemove', function (e) {
    if (!tip || !tip.classList.contains('on')) return;
    var x = e.clientX + 14, y = e.clientY + 14, r = tip.getBoundingClientRect();
    if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14;
    var z = parseFloat(document.documentElement.style.zoom) || 1; // shrift masshtabi (Ko'rinish sozlamalari)
    tip.style.left = x / z + 'px'; tip.style.top = y / z + 'px';
  });
  document.addEventListener('scroll', function () { if (tip) tip.classList.remove('on'); }, true);
})();
