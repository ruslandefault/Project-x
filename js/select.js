/* ==========================================================================
   Chiroyli select (butun tizim uchun): har bir oddiy <select> yoniga uslubli
   tugma va ochiluvchi ro'yxat qo'yiladi. Asl <select> DOM da qoladi (yashirin) —
   qiymat, id, data-k va 'change'/'input' hodisalari avvalgidek ishlaydi, shuning
   uchun sahifa kodlarini o'zgartirish shart emas.
     - Sahifa qayta chizilganda yangi selectlar MutationObserver bilan topiladi
     - 8 tadan ko'p variantda — qidiruv maydoni
     - Klaviatura: ↑ ↓ Enter Esc, Tab
   Kerak bo'lmasa: <select data-native> — asl ko'rinishda qoladi.
   ========================================================================== */
(function () {
  var SEARCH_MIN = 8, pop = null, cur = null, act = -1;
  var CHEV = '<svg class="xs-chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  function escH(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function skip(sel) { return sel.multiple || sel.size > 1 || sel.hasAttribute('data-native') || sel.closest('[data-native]'); }
  function labelOf(sel) { var o = sel.options[sel.selectedIndex]; return o ? o.textContent : ''; }

  function enhance(sel) {
    if (sel._xs || skip(sel)) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'xs-btn' + (sel.classList.contains('inp') ? ' inp' : '') + (sel.classList.contains('err') ? ' err' : '') + (sel.closest('.selbox') ? ' xs-bare' : '');
    if (sel.style.cssText) b.style.cssText = sel.style.cssText;
    b.setAttribute('aria-haspopup', 'listbox');
    b.setAttribute('aria-expanded', 'false');
    if (sel.hasAttribute('data-notr')) b.setAttribute('data-notr', '');
    b.innerHTML = '<span class="xs-val"></span>' + CHEV;
    b._sel = sel; sel._xs = b;
    sel.classList.add('xs-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    sel.parentNode.insertBefore(b, sel.nextSibling);
    sync(sel);
    sel.addEventListener('focus', function () { b.focus(); });
  }
  function sync(sel) {
    var b = sel._xs; if (!b) return;
    var t = labelOf(sel), v = b.firstChild;
    if (v.textContent !== t) v.textContent = t;
    var empty = sel.value === '' && sel.selectedIndex <= 0;
    b.classList.toggle('xs-ph', empty);
    b.classList.toggle('err', sel.classList.contains('err'));
    b.disabled = sel.disabled;
  }
  function scan(root) {
    var list = (root || document).querySelectorAll ? (root || document).querySelectorAll('select') : [];
    for (var i = 0; i < list.length; i++) { if (list[i]._xs) sync(list[i]); else enhance(list[i]); }
  }

  /* ---------- Ochiluvchi ro'yxat ---------- */
  function items() { return pop ? Array.prototype.slice.call(pop.querySelectorAll('.xs-opt:not(.hide)')) : []; }
  function setAct(i, scroll) {
    var it = items(); if (!it.length) { act = -1; return; }
    act = (i + it.length) % it.length;
    it.forEach(function (x, k) { x.classList.toggle('act', k === act); });
    if (scroll !== false) it[act].scrollIntoView({ block: 'nearest' });
  }
  function place() {
    if (!pop || !cur) return;
    var r = cur.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var w = Math.max(r.width, 200); pop.style.minWidth = w + 'px'; pop.style.maxWidth = Math.max(w, Math.min(420, vw - 16)) + 'px';
    var below = vh - r.bottom - 10, above = r.top - 10, up = below < 220 && above > below;
    var maxH = Math.min(340, (up ? above : below) - 6); pop.style.maxHeight = Math.max(140, maxH) + 'px';
    var left = Math.min(r.left, vw - pop.offsetWidth - 8); pop.style.left = Math.max(8, left) + 'px';
    if (up) { pop.style.top = ''; pop.style.bottom = (vh - r.top + 6) + 'px'; } else { pop.style.bottom = ''; pop.style.top = (r.bottom + 6) + 'px'; }
    pop.classList.toggle('up', up);
  }
  function open(b) {
    var sel = b._sel; if (!sel || b.disabled) return;
    close();
    cur = b; b.setAttribute('aria-expanded', 'true'); b.classList.add('open');
    pop = document.createElement('div');
    pop.className = 'xs-pop'; pop.setAttribute('role', 'listbox');
    if (b.hasAttribute('data-notr')) pop.setAttribute('data-notr', '');
    var n = 0, h = '';
    Array.prototype.forEach.call(sel.children, function (ch) {
      if (ch.tagName === 'OPTGROUP') { h += '<div class="xs-grp">' + escH(ch.label) + '</div>'; Array.prototype.forEach.call(ch.children, function (o) { h += opt(o); n++; }); }
      else if (ch.tagName === 'OPTION') { h += opt(ch); n++; }
    });
    function opt(o) { var on = o.index === sel.selectedIndex; return '<div class="xs-opt' + (on ? ' on' : '') + (o.disabled ? ' dis' : '') + (o.value === '' ? ' xs-empty' : '') + '" role="option" aria-selected="' + on + '" data-i="' + o.index + '"><span>' + escH(o.textContent) + '</span>' + (on ? TICK : '') + '</div>'; }
    pop.innerHTML = (n > SEARCH_MIN ? '<div class="xs-q">' + '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' + '<input type="text" placeholder="Qidirish..." autocomplete="off"></div>' : '') + '<div class="xs-list">' + h + '<div class="xs-none hide">Hech narsa topilmadi</div></div>';
    document.body.appendChild(pop);
    place();
    var it = items(), si = -1; it.forEach(function (x, k) { if (x.classList.contains('on')) si = k; });
    setAct(si < 0 ? 0 : si);
    var q = pop.querySelector('.xs-q input');
    if (q) { q.focus(); q.addEventListener('input', function () { filter(q.value); }); }
    pop.addEventListener('mousedown', function (e) { if (!e.target.closest('input')) e.preventDefault(); });
    pop.addEventListener('mousemove', function (e) { var o = e.target.closest('.xs-opt'); if (o && !o.classList.contains('act')) setAct(items().indexOf(o), false); });
    pop.addEventListener('click', function (e) { var o = e.target.closest('.xs-opt'); if (o && !o.classList.contains('dis')) pick(+o.dataset.i); e.stopPropagation(); });
  }
  function filter(q) {
    q = q.trim().toLowerCase();
    var any = false;
    pop.querySelectorAll('.xs-opt').forEach(function (o) { var hit = !q || o.textContent.toLowerCase().indexOf(q) >= 0; o.classList.toggle('hide', !hit); if (hit) any = true; });
    pop.querySelectorAll('.xs-grp').forEach(function (g) { g.classList.toggle('hide', !!q); });
    pop.querySelector('.xs-none').classList.toggle('hide', any);
    setAct(0);
  }
  function close(refocus) {
    if (pop) { pop.remove(); pop = null; }
    if (cur) { cur.setAttribute('aria-expanded', 'false'); cur.classList.remove('open'); if (refocus && document.body.contains(cur)) cur.focus(); }
    cur = null; act = -1;
  }
  function pick(idx) {
    var b = cur, sel = b && b._sel; close(true);
    if (!sel || sel.selectedIndex === idx) return;
    sel.selectedIndex = idx; sync(sel);
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------- Hodisalar ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.xs-btn');
    if (b) { if (cur === b) close(true); else open(b); return; }
    if (pop && !e.target.closest('.xs-pop')) close();
  }, true);
  document.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('.xs-btn');
    if (!pop) {
      if (b && /^(ArrowDown|ArrowUp|Enter| )$/.test(e.key)) { e.preventDefault(); open(b); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setAct(act + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(act - 1); }
    else if (e.key === 'Home' && !e.target.closest('.xs-q')) { e.preventDefault(); setAct(0); }
    else if (e.key === 'End' && !e.target.closest('.xs-q')) { e.preventDefault(); setAct(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); var it = items()[act]; if (it && !it.classList.contains('dis')) pick(+it.dataset.i); }
    else if (e.key === 'Tab') close();
  }, true);
  window.addEventListener('resize', function () { close(); });
  document.addEventListener('scroll', function (e) { if (pop && !(e.target.closest && e.target.closest('.xs-pop'))) close(); }, true);
  document.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT' && e.target._xs) sync(e.target); }, true);

  function boot() {
    scan();
    // MutationObserver o'zi mikrovazifa — darhol skanerlaymiz (rAF yashirin oynada to'xtab qoladi)
    new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.target.closest && m.target.closest('.xs-pop, .xs-btn')) continue;
        if (cur && !document.body.contains(cur)) close();
        scan(); return;
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'disabled'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.XSelect = { scan: scan, sync: sync, close: close };
})();
