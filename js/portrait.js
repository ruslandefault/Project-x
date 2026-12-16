/* ==========================================================================
   Sintetik portret generatori (SVG). Real shaxslar emas — har bir demo
   shaxs uchun kalit asosida deterministik chizilgan "pasport fotosi" va
   "Xavfsiz shahar" kamera kadri.
   ========================================================================== */
var _pid = 0;
function _mix(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; var f = function (v) { return Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); }; return '#' + [f(r), f(g), f(b)].map(function (v) { return v.toString(16).padStart(2, '0'); }).join(''); }
function _prng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* Bosh va yelka qismi (300x380 koordinatada) */
function _faceG(key, o) {
  var R = _prng(hashCode(key)), pick = function (a) { return a[Math.floor(R() * a.length)]; }, ri = function (a, b) { return Math.floor(a + R() * (b - a + 1)); };
  var id = 'pt' + (++_pid), fem = !!o.female, age = o.age || 30;
  var skin = pick(['#F2CDAA', '#EBBC97', '#E0A982', '#D4996F', '#C4855C', '#A86C47']), sh = _mix(skin, -0.14), sh2 = _mix(skin, -0.28);
  var hair = pick(['#1C1715', '#2A201B', '#38281E', '#4A3426', '#151312', '#5A4433']); if (age > 45) hair = _mix(hair, 0.35); if (o.hair) hair = o.hair; // fotorobot: belgilar tashqaridan berilishi mumkin
  var cloth = pick(['#2F3B52', '#3E4A5E', '#4B5563', '#1F2937', '#334155', '#1E3A5F', '#3F3F46']);
  var cx = 150, cy = 168, rx = 60 + ri(-3, 6), ry = 78 + ri(-3, 5), ey = cy + 4, my = cy + 50;
  var s = '';
  // uzun soch (ayollar) — orqa qatlam
  if (fem || o.style === 'long') s += '<path d="M' + (cx - rx - 16) + ',' + (cy - 20) + ' C' + (cx - rx - 34) + ',' + (cy + 120) + ' ' + (cx - rx - 12) + ',300 ' + (cx - 54) + ',330 L' + (cx + 54) + ',330 C' + (cx + rx + 12) + ',300 ' + (cx + rx + 34) + ',' + (cy + 120) + ' ' + (cx + rx + 16) + ',' + (cy - 20) + ' C' + (cx + rx) + ',' + (cy - ry - 34) + ' ' + (cx - rx) + ',' + (cy - ry - 34) + ' ' + (cx - rx - 16) + ',' + (cy - 20) + 'Z" fill="' + hair + '"/>';
  // gavda
  s += '<path d="M8,380 C18,306 88,280 150,280 C212,280 282,306 292,380Z" fill="' + cloth + '"/>';
  // bo'yin
  s += '<path d="M' + (cx - 25) + ',' + (cy + ry - 24) + ' L' + (cx - 27) + ',290 Q150,306 ' + (cx + 27) + ',290 L' + (cx + 25) + ',' + (cy + ry - 24) + 'Z" fill="' + sh + '"/>';
  // yoqa
  s += fem ? '<path d="M110,284 Q150,330 190,284 L182,281 Q150,312 118,281Z" fill="' + _mix(cloth, 0.25) + '"/>' : '<path d="M118,282 L150,322 L182,282 L170,278 L150,302 L130,278Z" fill="#F1F5F9"/>' + (R() < 0.4 ? '<path d="M146,304 L154,304 L158,350 L150,362 L142,350Z" fill="' + _mix(cloth, -0.35) + '"/>' : '');
  // quloqlar
  [-1, 1].forEach(function (d) { s += '<ellipse cx="' + (cx + d * (rx - 1)) + '" cy="' + (ey + 4) + '" rx="11" ry="17" fill="' + skin + '"/><ellipse cx="' + (cx + d * (rx + 1)) + '" cy="' + (ey + 5) + '" rx="5" ry="9" fill="' + sh + '"/>'; });
  // yuz shakli
  s += '<path d="M' + (cx - rx) + ',' + (cy - 10) + ' C' + (cx - rx) + ',' + (cy + ry * 0.55) + ' ' + (cx - rx * 0.55) + ',' + (cy + ry) + ' ' + cx + ',' + (cy + ry) + ' C' + (cx + rx * 0.55) + ',' + (cy + ry) + ' ' + (cx + rx) + ',' + (cy + ry * 0.55) + ' ' + (cx + rx) + ',' + (cy - 10) + ' C' + (cx + rx) + ',' + (cy - ry * 1.06) + ' ' + (cx - rx) + ',' + (cy - ry * 1.06) + ' ' + (cx - rx) + ',' + (cy - 10) + 'Z" fill="' + skin + '"/>';
  s += '<path d="M' + (cx - rx * 0.62) + ',' + (cy + ry * 0.78) + ' Q' + cx + ',' + (cy + ry + 6) + ' ' + (cx + rx * 0.62) + ',' + (cy + ry * 0.78) + '" fill="none" stroke="' + sh + '" stroke-width="3" opacity=".35"/>';
  if (age > 40) s += '<path d="M' + (cx - 30) + ',' + (cy - 46) + ' Q' + cx + ',' + (cy - 52) + ' ' + (cx + 30) + ',' + (cy - 46) + 'M' + (cx - 24) + ',' + (cy - 37) + ' Q' + cx + ',' + (cy - 42) + ' ' + (cx + 24) + ',' + (cy - 37) + '" stroke="' + sh + '" stroke-width="1.6" fill="none" opacity=".5"/>';
  // soch (tepa qism)
  var style = fem ? 'fem' : pick(['short', 'short', 'side', 'buzz', 'curly', age > 38 ? 'bald' : 'short']); if (o.style && !fem) style = o.style === 'long' ? 'side' : o.style;
  if (style === 'fem') s += '<path d="M' + (cx - rx - 5) + ',' + (cy + 12) + ' C' + (cx - rx - 9) + ',' + (cy - ry - 28) + ' ' + (cx + rx + 9) + ',' + (cy - ry - 28) + ' ' + (cx + rx + 5) + ',' + (cy + 12) + ' C' + (cx + rx - 4) + ',' + (cy - ry + 34) + ' ' + (cx - 6) + ',' + (cy - ry + 18) + ' ' + (cx - rx + 8) + ',' + (cy - 2) + 'Z" fill="' + hair + '"/>';
  else if (style === 'bald') [-1, 1].forEach(function (d) { s += '<path d="M' + (cx + d * (rx + 1)) + ',' + (cy - 4) + ' Q' + (cx + d * (rx + 6)) + ',' + (cy - 40) + ' ' + (cx + d * (rx - 14)) + ',' + (cy - 56) + ' L' + (cx + d * (rx - 6)) + ',' + (cy - 6) + 'Z" fill="' + hair + '" opacity=".9"/>'; });
  else {
    var top = cy - ry - 18 - (style === 'curly' ? 10 : 0), line = cy - ry + (style === 'side' ? 14 : 22);
    s += '<path d="M' + (cx - rx - 3) + ',' + (cy - 2) + ' C' + (cx - rx - 7) + ',' + top + ' ' + (cx + rx + 7) + ',' + top + ' ' + (cx + rx + 3) + ',' + (cy - 2) + ' L' + (cx + rx - 3) + ',' + (cy - 16) + ' C' + (cx + rx - 10) + ',' + (line - 2) + ' ' + (cx + rx * 0.2) + ',' + (line - 6) + ' ' + (cx - rx * 0.25) + ',' + (line + (style === 'side' ? 8 : 0)) + ' C' + (cx - rx + 8) + ',' + (line + 4) + ' ' + (cx - rx + 3) + ',' + (cy - 26) + ' ' + (cx - rx + 3) + ',' + (cy - 16) + 'Z" fill="' + hair + '"' + (style === 'buzz' ? ' opacity=".72"' : '') + '/>';
    if (style === 'curly') for (var k = 0; k < 9; k++) s += '<circle cx="' + (cx - rx + 10 + k * (rx * 2 - 20) / 8) + '" cy="' + (top + 26 + (k % 2) * 6) + '" r="11" fill="' + hair + '"/>';
    if (style === 'side') s += '<path d="M' + (cx - 22) + ',' + (line + 4) + ' Q' + (cx - 18) + ',' + (top + 22) + ' ' + (cx - 6) + ',' + (top + 14) + '" stroke="' + _mix(hair, 0.18) + '" stroke-width="2" fill="none"/>';
  }
  // qoshlar
  var bw = fem ? 3 : 5;
  [-1, 1].forEach(function (d) { s += '<path d="M' + (cx + d * 40) + ',' + (ey - 13) + ' Q' + (cx + d * 27) + ',' + (ey - 21) + ' ' + (cx + d * 12) + ',' + (ey - 15) + '" stroke="' + hair + '" stroke-width="' + bw + '" fill="none" stroke-linecap="round"/>'; });
  // ko'zlar
  var iris = pick(['#2B1D14', '#3A2A1F', '#2F3A2F', '#3B3027']);
  [-1, 1].forEach(function (d) { var ex = cx + d * 26; s += '<ellipse cx="' + ex + '" cy="' + ey + '" rx="10" ry="5.6" fill="#fff"/><circle cx="' + ex + '" cy="' + ey + '" r="4.4" fill="' + iris + '"/><circle cx="' + (ex + 1.4) + '" cy="' + (ey - 1.4) + '" r="1.3" fill="#fff"/><path d="M' + (ex - 11) + ',' + (ey - 1) + ' Q' + ex + ',' + (ey - 9) + ' ' + (ex + 11) + ',' + (ey - 1) + '" stroke="' + sh2 + '" stroke-width="' + (fem ? 2.4 : 1.6) + '" fill="none"/>'; });
  var gl = R() < 0.15; if (o.glasses != null) gl = !!o.glasses;
  if (gl) s += '<rect x="' + (cx - 41) + '" y="' + (ey - 11) + '" width="30" height="22" rx="7" fill="none" stroke="#1F2937" stroke-width="2.4"/><rect x="' + (cx + 11) + '" y="' + (ey - 11) + '" width="30" height="22" rx="7" fill="none" stroke="#1F2937" stroke-width="2.4"/><path d="M' + (cx - 11) + ',' + ey + ' Q' + cx + ',' + (ey - 4) + ' ' + (cx + 11) + ',' + ey + '" stroke="#1F2937" stroke-width="2.2" fill="none"/>';
  // burun va lab
  s += '<path d="M' + (cx - 2) + ',' + (ey + 6) + ' Q' + (cx - 5) + ',' + (ey + 26) + ' ' + (cx - 11) + ',' + (ey + 31) + ' Q' + cx + ',' + (ey + 37) + ' ' + (cx + 11) + ',' + (ey + 31) + '" stroke="' + sh2 + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  var lip = fem ? '#B5534A' : _mix(skin, -0.35);
  s += '<path d="M' + (cx - 17) + ',' + my + ' Q' + cx + ',' + (my + (R() < 0.5 ? 3 : 0)) + ' ' + (cx + 17) + ',' + my + '" stroke="' + lip + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M' + (cx - 10) + ',' + (my + 5) + ' Q' + cx + ',' + (my + 10) + ' ' + (cx + 10) + ',' + (my + 5) + '" stroke="' + lip + '" stroke-width="2" fill="none" opacity=".5"/>';
  // soqol / mo'ylov
  if (!fem) {
    var b = R(), bd = o.beard; // bd: 'none' | 'stub' | 'full' | 'must'
    if (bd ? bd === 'full' || bd === 'stub' : b < 0.5) s += '<path d="M' + (cx - rx + 3) + ',' + (cy + 8) + ' C' + (cx - rx + 6) + ',' + (cy + ry * 0.82) + ' ' + (cx - 30) + ',' + (cy + ry + 8) + ' ' + cx + ',' + (cy + ry + 10) + ' C' + (cx + 30) + ',' + (cy + ry + 8) + ' ' + (cx + rx - 6) + ',' + (cy + ry * 0.82) + ' ' + (cx + rx - 3) + ',' + (cy + 8) + ' L' + (cx + rx - 13) + ',' + (cy + 24) + ' C' + (cx + rx - 20) + ',' + (cy + 58) + ' ' + (cx + 22) + ',' + (my + 4) + ' ' + cx + ',' + (my + 8) + ' C' + (cx - 22) + ',' + (my + 4) + ' ' + (cx - rx + 20) + ',' + (cy + 58) + ' ' + (cx - rx + 13) + ',' + (cy + 24) + 'Z" fill="' + hair + '" opacity="' + (bd ? (bd === 'full' ? 0.9 : 0.3) : b < 0.22 ? 0.9 : 0.28) + '"/>';
    if (bd ? bd === 'full' || bd === 'must' : b < 0.35 || R() < 0.2) s += '<path d="M' + (cx - 21) + ',' + (my - 5) + ' Q' + cx + ',' + (my - 15) + ' ' + (cx + 21) + ',' + (my - 5) + ' Q' + cx + ',' + (my - 8) + ' ' + (cx - 21) + ',' + (my - 5) + 'Z" fill="' + hair + '"/>';
  }
  return { id: id, g: s };
}

/* Pasport uslubidagi portret */
function portrait(key, o) {
  o = o || {}; var f = _faceG(key, o), R = _prng(hashCode(key + 'bg'));
  var bg = [['#E8EEF6', '#CFDAE8'], ['#EEF1F4', '#D9E0E8'], ['#F1EEE9', '#DED6CB'], ['#E6F0EE', '#CBDDD9']][Math.floor(R() * 4)];
  return '<svg viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%"><defs><linearGradient id="' + f.id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bg[0] + '"/><stop offset="1" stop-color="' + bg[1] + '"/></linearGradient></defs><rect width="300" height="380" fill="url(#' + f.id + 'b)"/>' + f.g + '</svg>';
}

/* "Xavfsiz shahar" kamera kadri (oq-qora, shovqin, vaqt belgisi, yuz ramkasi) */
function cctvFrame(key, o) {
  o = o || {}; var f = _faceG(key, o), id = f.id;
  var box = '<g stroke="' + (o.match >= 85 ? '#22C55E' : '#F59E0B') + '" stroke-width="3" fill="none"><path d="M92,52 h-14 v14 M208,52 h14 v14 M92,244 h-14 v-14 M208,244 h14 v-14"/></g>';
  return '<svg viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice" style="display:block;width:100%;height:100%"><defs>' +
    '<filter id="' + id + 'f"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="-.08"/><feFuncG type="linear" slope="1.25" intercept="-.08"/><feFuncB type="linear" slope="1.25" intercept="-.08"/></feComponentTransfer><feGaussianBlur stdDeviation=".9"/></filter>' +
    '<filter id="' + id + 'n"><feTurbulence baseFrequency=".9" numOctaves="2" seed="' + (hashCode(key) % 97) + '"/><feColorMatrix type="saturate" values="0"/></filter>' +
    '<pattern id="' + id + 's" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1.3" fill="#000" opacity=".35"/></pattern></defs>' +
    '<rect width="300" height="240" fill="#3A3F45"/><g filter="url(#' + id + 'f)"><rect width="300" height="240" fill="#6B7280"/><rect x="0" y="150" width="300" height="90" fill="#4B5563"/><g transform="translate(18,-34) scale(.88)">' + f.g + '</g></g>' +
    '<rect width="300" height="240" filter="url(#' + id + 'n)" opacity=".16"/><rect width="300" height="240" fill="url(#' + id + 's)"/>' + box +
    '<rect x="0" y="0" width="300" height="20" fill="rgba(0,0,0,.55)"/><text x="8" y="14" fill="#E5E7EB" font-size="11" font-family="Consolas,monospace">' + esc(o.cam || 'CAM') + '  ● REC</text>' +
    '<rect x="0" y="220" width="300" height="20" fill="rgba(0,0,0,.55)"/><text x="8" y="234" fill="#E5E7EB" font-size="11" font-family="Consolas,monospace">' + esc(o.stamp || '') + '</text>' +
    (o.match ? '<rect x="226" y="58" width="62" height="20" rx="4" fill="' + (o.match >= 85 ? '#16A34A' : '#D97706') + '"/><text x="257" y="72" fill="#fff" font-size="12" font-weight="700" text-anchor="middle" font-family="Consolas,monospace">' + o.match + '%</text>' : '') + '</svg>';
}

function isFemale(name) { return /a$/.test(String(name).split(' ')[0]); }
function faceThumb(s, w) { w = w || 36; return '<div class="face-thumb" style="width:' + w + 'px;height:' + Math.round(w * 1.25) + 'px">' + portrait(s.id + s.name, { female: isFemale(s.name), age: s.age }) + '</div>'; }
