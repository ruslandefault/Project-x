/* ==========================================================================
   TILLAR (i18n): O'zbekcha (lotin) — manba, O'zbekcha (kirill), Русский.
   Ilova matnlari o'zbek lotinida yoziladi; bu qatlam DOM ga tushgan matnni
   tanlangan tilga o'giradi (MutationObserver), shuning uchun sahifa kodlariga
   tegish shart emas.
     - uz   : o'zgarishsiz
     - uzc  : lotin → kirill transliteratsiyasi (qoidalar asosida)
     - ru   : I18N_RU lug'ati (js/i18n_ru.js) — avval to'liq jumla, keyin eng uzun
              ibora, qolgan so'zlar kichik lug'at yoki rus transliteratsiyasi bilan.
   Tarjima qilinmasin desangiz: elementga data-notr atributi.
   ========================================================================== */
(function () {
  var LANGS = {
    uz: { name: "Oʻzbekcha", sub: 'lotin', short: "Oʻzb", html: 'uz-Latn' },
    uzc: { name: 'Ўзбекча', sub: 'кирилл', short: 'Ўзб', html: 'uz-Cyrl' },
    ru: { name: 'Русский', sub: 'rus tili', short: 'Рус', html: 'ru' }
  };
  function getLang() { try { var v = localStorage.getItem('vulqon.lang'); return LANGS[v] ? v : 'uz'; } catch (e) { return 'uz'; } }
  var LANG = getLang();
  try { if (localStorage.getItem('vulqon.i18nDebug')) window.I18N_DEBUG = 1; } catch (e) { }

  /* ---------- Kirill yozuvida qoldirilmaydigan (lotincha qoladigan) so'zlar ---------- */
  var KEEP = {};
  ('JPG JPEG PNG MP4 MP3 GIS TRC20 ERC20 SRC APP SEC AUC-ROC PDF USB KPI CDC IP IMEI IMSI OSINT SIEM API GPS SMS HUMO UZCARD UzCard ID OCR ETL CPU RAM GPU LLM RBAC ABAC CSV XLSX XLS DOCX DOC JSON XML HTML HTTP HTTPS REST URL SQL DB VPN NFC SSD HDD LAN WAN TLS SSL AES RSA SHA MD5 Wi-Fi WiFi Bluetooth Telegram WhatsApp Instagram Facebook TikTok YouTube Kafka Select Alert PostgreSQL ClickHouse Kubernetes Docker Linux Windows Excel Word Esc Ctrl Shift Alt Enter Tab F CCTV QR DNA DNK MAC SIM eSIM ANPR LPR AI ML BI GIS PWA SSO LDAP OAuth JWT Grafana Prometheus Elastic Elasticsearch Neo4j Redis MinIO Nginx NVIDIA A100 H100 Llama Qwen Mistral GPT BERT XGBoost Prophet ARIMA LSTM SHAP AUC ROC F1 RMSE MAE MAPE R2 Vulqon').split(' ').forEach(function (w) { KEEP[w] = 1; });
  var KEEP_RU = {};

  /* ---------- Transliteratsiya ---------- */
  var AP = "'ʻʼ‘’`";
  function isAp(c) { return !!c && AP.indexOf(c) >= 0; }
  var VOW = 'aeiouAEIOUаеёиоуэюяўАЕЁИОУЭЮЯЎ';
  var MAP_UZ = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'ц', w: 'в' };
  var MAP_RU = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', c: 'ц', w: 'в' };
  function up(s) { return s.toUpperCase(); }
  /* bitta so'zni (faqat harf + tutuq belgisi) o'giradi */
  function translitWord(w, ru) {
    if (!/[A-Za-z]/.test(w)) return w;
    if (KEEP[w]) return ru && KEEP_RU[w] ? KEEP_RU[w] : w;
    // inglizcha so'zlar: o'zbek lotinida yolg'iz "c" (ch emas) yoki "w" bo'lmaydi
    if (/c(?!h)|w/i.test(w) || /^[a-z]+[A-Z]/.test(w)) return w; // + iPhone, eSIM kabi
    var M = ru ? MAP_RU : MAP_UZ, out = '', n = w.length, allUp = w.length > 1 && w === up(w) && /[A-Z]/.test(w);
    for (var i = 0; i < n; i++) {
      var c = w[i], lc = c.toLowerCase(), nx = (w[i + 1] || '').toLowerCase(), isU = c !== lc, r = null, step = 1;
      var prev = out ? out[out.length - 1] : '', atStart = !out || /[\s\-«"(]/.test(prev);
      if ((lc === 'o' || lc === 'g') && isAp(w[i + 1] || '')) { r = lc === 'o' ? (ru ? 'у' : 'ў') : (ru ? 'г' : 'ғ'); step = 2; }
      else if (lc === 's' && nx === 'h') { r = 'ш'; step = 2; }
      else if (lc === 'c' && nx === 'h') { r = 'ч'; step = 2; }
      else if (lc === 'y' && nx === 'o' && !isAp(w[i + 2] || '')) { r = 'ё'; step = 2; }
      else if (lc === 'y' && nx === 'u') { r = 'ю'; step = 2; }
      else if (lc === 'y' && nx === 'a') { r = 'я'; step = 2; }
      else if (lc === 'y' && nx === 'e') { r = 'е'; step = 2; }
      else if (lc === 't' && nx === 's' && /^(iya|ion|iy)/i.test(w.slice(i + 2))) { r = 'ц'; step = 2; }
      else if (lc === 's' && prev.toLowerCase() === 'к' && /^iya/i.test(w.slice(i + 1))) { r = 'ц'; }     // funksiya → функция
      else if (lc === 'e') { r = (atStart || VOW.indexOf(prev) >= 0) ? 'э' : 'е'; }
      else if (isAp(c)) { r = ru || /[A-Z]/.test(w[i - 1] || '') ? '' : (i > 0 && i < n - 1 ? 'ъ' : c); } // SI'dan → СИдан
      else r = M[lc] || c;
      if (isU && r) r = (allUp ? up(r) : (r.length > 1 ? r[0].toUpperCase() + r.slice(1) : up(r)));
      if (allUp && r) r = up(r);
      out += r; i += step - 1;
    }
    return out;
  }
  // so'z: harflar, ichida tutuq belgisi bo'lishi mumkin (o'zbek), raqamli tokenlar alohida
  var WORD_RE = /[A-Za-z0-9]+(?:['ʻʼ‘’`][A-Za-z]+)*(?:[-][A-Za-z0-9]+(?:['ʻʼ‘’`][A-Za-z]+)*)*/g;
  function translitToken(tok, ru) {
    // ID, kod, versiya (P-0012, v1.1, TSH-0398) o'zgarmaydi; raqamdan keyingi qo'shimcha o'giriladi: 169-m → 169-м, 2025-yil → 2025-йил
    if (/\d/.test(tok)) return tok.split('-').map(function (p, i, a) { return (i && /^\d+$/.test(a[i - 1]) && /^[a-z'ʻʼ‘’`]+$/.test(p)) || /^[A-Z][a-z'ʻʼ‘’`]{2,}$/.test(p) ? translitWord(p, ru) : p; }).join('-');
    if (/^[0-9a-f]{6,}$/.test(tok)) return tok;           // xesh
    if (KEEP[tok]) return ru && KEEP_RU[tok] ? KEEP_RU[tok] : tok;
    return tok.split('-').map(function (p) { return translitWord(p, ru); }).join('-');
  }
  function translitText(s, ru) {
    if (!/[A-Za-z]/.test(s)) return s;
    // URL, e-pochta, fayl yo'llari — o'zgartirilmaydi
    return s.replace(/\S+@\S+|https?:\/\/\S+|[\w\-]+\/[\w\-./]+\.\w+/g, function (m) { return '\u0000' + encodeURIComponent(m) + '\u0000'; })
      .replace(WORD_RE, function (t) { return translitToken(t, ru); })
      .replace(/\u0000([^\u0000]*)\u0000/g, function (_, m) { return decodeURIComponent(m); });
  }

  /* ---------- Rus tili: lug'at ---------- */
  var RU = null, RU_IDX = null, RU_W = null, RU_NUM = null, RU_SHORT = null, RU_ABBR = null, RU_CAP = null;
  function lowAp(s) { return s.toLowerCase().replace(/[ʻʼ‘’`]/g, "'"); }
  function normKey(s) { return lowAp(s).replace(/\s+/g, ' ').trim(); }
  var EDGE = /^[·—–\-,:;.\s)»"']+|[\s,:;.!?…(«")»]+$/g;
  function buildRU() {
    var src = window.I18N_RU || {}, words = window.I18N_RU_WORDS || {};
    RU = {}; RU_IDX = {}; RU_W = {}; RU_NUM = {}; RU_SHORT = {}; RU_ABBR = {}; RU_CAP = {};
    Object.keys(src).forEach(function (k) {
      var nk = normKey(k).replace(EDGE, ''); if (!nk) return;
      var v = src[k].replace(EDGE, '');
      if (/\{n\}/.test(nk)) { RU_NUM[nk] = v; return; }
      // qisqa kalitlar (Du, Sh, Ish ...) faqat butun matnga, katta-kichik harf bilan aniq mos kelsa
      if (nk.length <= 3) { RU_SHORT[k.replace(EDGE, '')] = v; return; }
      RU[nk] = v;
      // "Chilonzor t." / "Andijon v." — nuqta qisqartmaga tegishli: tarjimada o'zi bor
      if (/ (t|sh|v|vil|m|q|ko'ch)$/.test(nk)) RU_ABBR[nk] = src[k].replace(/^[·—–\-,:;\s]+|[\s,:;!?…]+$/g, '');
      // bosh harf bilan yozilgan yakka so'z (yorliq) gap ichidagi kichik harfli so'zga qo'llanmaydi: "O'g'li" ≠ "o'g'li"
      if (nk.indexOf(' ') < 0 && /^[A-Z]/.test(k.replace(EDGE, ''))) RU_CAP[nk] = 1;
      var fw = nk.match(/^[^\s]+/)[0];
      (RU_IDX[fw] = RU_IDX[fw] || []).push(nk);
    });
    Object.keys(RU_IDX).forEach(function (k) { RU_IDX[k].sort(function (a, b) { return b.length - a.length; }); });
    Object.keys(words).forEach(function (k) { RU_W[lowAp(k)] = words[k]; });
  }
  function capFirst(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }
  function isLetter(c) { return !!c && /[A-Za-z0-9'ʻʼ‘’`Ѐ-ӿ]/.test(c); }
  // "Chilonzor t." → "Chilonzor р-н", "Qo'qon sh." → "г. Qo'qon", "Andijon v." → "Andijon обл."
  var NM = "([A-Z][A-Za-z'ʻʼ‘’`\\-]+)";
  var GEO = [[new RegExp(NM + ' sh\\.', 'g'), 'г. $1'], [new RegExp(NM + ' t\\.', 'g'), '$1 р-н'], [new RegExp(NM + ' (?:v|vil)\\.', 'g'), '$1 обл.'], [new RegExp(NM + " ko'ch(?:asi|\\.)", 'g'), 'ул. $1']];
  // JK 166-m. 2-q. → УК ст. 166 ч. 2
  var LAW = [[/(\d+[¹²³⁴⁵⁶⁷⁸⁹⁰]*(?:–\d+[¹²³⁴⁵⁶⁷⁸⁹⁰]*)?)-m\./g, 'ст. $1'], [/(\d+)-q\./g, 'ч. $1'], [/(\d+)-(?:yil|y\.)/g, '$1 г.'], [/(\d+)-uy\b/g, 'дом $1'], [/(\d+)-mavze\b/g, '$1-й массив']];
  function translateRU(s) {
    if (!RU) buildRU();
    if (/-[mqyu]/.test(s)) LAW.forEach(function (g) { s = s.replace(g[0], g[1]); });
    if (!/[A-Za-z]/.test(s)) return s;
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
    var sk = core.replace(EDGE, '');
    if (RU_SHORT[sk] != null) return m[1] + core.replace(sk, RU_SHORT[sk]) + m[3];
    var k = normKey(core).replace(EDGE, '');
    var lead = core.match(/^[·—–\-,:;.\s)»"']*/)[0], trail = core.slice(lead.length).match(/[\s,:;.!?…(«")»]*$/)[0];
    if (RU_ABBR[k] != null && trail[0] === '.') return m[1] + lead + fixCase(core, RU_ABBR[k]) + trail.slice(1) + m[3];
    if (RU[k] != null) return m[1] + lead + fixCase(core, RU[k]) + trail + m[3];
    // raqamli shablon: "12 ta hodisa" → "{n} ta hodisa"
    var nums = [], nk = k.replace(/\d+(?:[.,]\d+)?/g, function (d) { nums.push(d); return '{n}'; });
    if (nums.length && RU_NUM[nk] != null) { var j = 0; return m[1] + lead + fixCase(core, RU_NUM[nk].replace(/\{n\}/g, function () { return nums[j++]; })) + trail + m[3]; }
    // 1-bosqich: har so'z boshida eng uzun mos iborani qidirish (tarjima \u0001..\u0002 bilan himoyalanadi)
    var low = lowAp(s), out = '', i = 0, n = s.length;
    while (i < n) {
      var c = s[i];
      if (/[A-Za-z]/.test(c) && !isLetter(s[i - 1])) {
        var wm = low.slice(i).match(/^[^\s]+/)[0], fw = wm.replace(/[,:;.!?…)»"]+$/, ''), cands = RU_IDX[fw] || RU_IDX[wm], hit = null;
        if (cands) for (var q = 0; q < cands.length; q++) { var key = cands[q]; if (low.substr(i, key.length) === key && !isLetter(s[i + key.length]) && !(RU_CAP[key] && c !== c.toUpperCase())) { hit = key; break; } }
        if (hit) {
          var ab = RU_ABBR[hit] != null && s[i + hit.length] === '.';
          out += '\u0001' + fixCase(s.substr(i, hit.length), ab ? RU_ABBR[hit] : RU[hit]) + '\u0002'; i += hit.length + (ab ? 1 : 0); continue;
        }
      }
      out += c; i++;
    }
    // 2-bosqich: geografik qisqartmalar
    GEO.forEach(function (g) { out = out.replace(g[0], g[1]); });
    // 3-bosqich: qolgan lotin so'zlar — kichik lug'at yoki rus transliteratsiyasi
    out = out.replace(/\u0001[^\u0002]*\u0002|[^\u0001]+/g, function (part) {
      if (part[0] === '\u0001') return part.slice(1, -1);
      return part.replace(WORD_RE, function (t) {
        var lw = lowAp(t); if (RU_W[lw] != null) return fixCase(t, RU_W[lw]);
        if (window.I18N_DEBUG && /[a-z]/.test(t)) (window.I18N_MISS = window.I18N_MISS || {})[t] = s; // lug'atda yo'q so'zlarni yig'ish (tekshiruv uchun)
        return translitToken(t, true);
      });
    });
    return out.replace(/ {2,}/g, ' ').replace(/ ([,.:;)])/g, '$1');
  }
  function fixCase(orig, tr) { if (!tr || /^[а-яё]{1,3}\.\s/.test(tr)) return tr; var o = orig.replace(/^[^A-Za-z]+/, ''); if (o && o[0] === o[0].toUpperCase() && o[0] !== o[0].toLowerCase()) return capFirst(tr); return tr; }

  /* ---------- Umumiy ---------- */
  var memo = {}, OUT = {};
  function T(s) {
    if (LANG === 'uz' || s == null) return s;
    s = String(s); if (!/[A-Za-z]/.test(s)) return s;
    if (OUT[s]) return s;                                  // allaqachon tarjima qilingan matn qayta o'girilmaydi
    if (/_/.test(s) && /^[\w\s,.-]+$/.test(s)) return s;  // kod/maydon nomlari: jazo_muddati
    var key = LANG + '\u0001' + s; if (memo[key] != null) return memo[key];
    var r = LANG === 'uzc' ? translitText(s, false) : s.split('\n').map(translateRU).join('\n');
    memo[key] = r; OUT[r] = 1; return r;
  }

  /* ---------- DOM ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, CODE: 1, KBD: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  function skipEl(el) { for (var e = el; e && e.nodeType === 1; e = e.parentNode) { if (SKIP[e.tagName] || e.hasAttribute('data-notr') || e.isContentEditable) return true; } return false; }
  function doText(t) { if (!t.parentNode || skipEl(t.parentNode)) return; var v = t.data, r = T(v); if (r !== v) t.data = r; }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) { var a = el.getAttribute(ATTRS[i]); if (a) { var r = T(a); if (r !== a) el.setAttribute(ATTRS[i], r); } }
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type) && el.value) el.value = T(el.value);
    else if (el.tagName === 'INPUT' && el.type === 'text' && / /.test(el.getAttribute('value') || '') && el.value === el.getAttribute('value')) el.value = T(el.value);
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skipEl(root)) return; doAttrs(root); }
    var tw = document.createTreeWalker(root, 5, null), n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else if (SKIP[n.tagName] || n.hasAttribute('data-notr')) { /* ichiga kirmaymiz */ var nx = n; while (nx && !nx.nextSibling && nx !== root) nx = nx.parentNode; if (!nx || nx === root) break; tw.currentNode = nx; }
      else doAttrs(n);
    }
  }
  var obs = null;
  function start() {
    if (LANG === 'uz' || !document.body) return;
    walk(document.body);
    if (!start.title) start.title = document.title;
    document.title = T(start.title);
    if (obs) return;
    obs = new MutationObserver(function (list) {
      if (LANG === 'uz') return;
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]); }
        else if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes' && !skipEl(m.target)) { var a = m.target.getAttribute(m.attributeName); if (a) { var r = T(a); if (r !== a) m.target.setAttribute(m.attributeName, r); } }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function applyHtmlLang() { document.documentElement.setAttribute('lang', LANGS[LANG].html); }

  window.I18N = {
    LANGS: LANGS,
    get lang() { return LANG; },
    t: T,
    translit: function (s) { return translitText(s, false); },
    /* Tilni almashtirish: saqlaydi va qayta chizish uchun callback chaqiradi */
    set: function (l, rerender) {
      if (!LANGS[l] || l === LANG) return;
      var wasUz = LANG === 'uz' || l === 'uz';
      try { localStorage.setItem('vulqon.lang', l); } catch (e) { }
      // lotinga qaytish yoki boshqa tilga o'tish: DOM manbadan qayta chiziladi, eng ishonchlisi — qayta yuklash
      if (wasUz && l !== 'uz' && rerender) { LANG = l; applyHtmlLang(); start(); rerender(); return; }
      location.reload();
    }
  };
  applyHtmlLang();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
