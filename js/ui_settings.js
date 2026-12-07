/* ==========================================================================
   KO'RINISH SOZLAMALARI (Boshqaruv): rang palitrasi, shrift o'lchami, fon uslubi.
   Sozlamalar brauzerda saqlanadi va butun platformaga darhol qo'llanadi.
   ========================================================================== */
var UI_PAL = {
  olov: { n: 'Olovli', d: 'Standart · zarg\'aldoq', c: ['#F7883A', '#E85A17'], pri: '#EE6A1F', text: '#D9560F', dtext: '#FF9A5C' },
  kok: { n: 'Davlat ko\'ki', d: 'Rasmiy · ishonch', c: ['#3B82F6', '#1D4ED8'], pri: '#2563EB', text: '#1D4ED8', dtext: '#93B4FF' },
  zumrad: { n: 'Zumrad', d: 'Tinch · ko\'z uchun yengil', c: ['#22C3A6', '#0F8F7E'], pri: '#109C8A', text: '#0B7C6E', dtext: '#5EE0CB' },
  binafsha: { n: 'Binafsha', d: 'Analitik · zamonaviy', c: ['#A16BFA', '#6D28D9'], pri: '#7C3AED', text: '#6D28D9', dtext: '#C4A5FF' },
  bordo: { n: 'Bordo', d: 'Qat\'iy · jiddiy', c: ['#E2475C', '#9F1239'], pri: '#C81E45', text: '#A3153A', dtext: '#FF8FA3' },
  grafit: { n: 'Grafit', d: 'Neytral · minimal', c: ['#64748B', '#1E293B'], pri: '#475569', text: '#334155', dtext: '#CBD5E1' }
};
var UI_FONT = [['s', 'Kichik', 0.9, 'Ko\'proq ma\'lumot bir ekranda'], ['m', 'Standart', 1, 'Tavsiya etiladi'], ['l', 'Katta', 1.1, 'O\'qish oson'], ['xl', 'Juda katta', 1.2, 'Katta monitor yoki ko\'rish uchun qulay']];
var UI_BG = {
  flat: { n: 'Oddiy', d: 'Bir tekis fon' },
  glow: { n: 'Nur', d: 'Asosiy rangdagi yumshoq nur' },
  grid: { n: 'Setka', d: 'Texnik katakchalar' },
  dots: { n: 'Nuqtalar', d: 'Yengil nuqtali naqsh' },
  girih: { n: 'Girih', d: 'Milliy geometrik naqsh' }
};
function uiGet() { var d = { pal: 'olov', font: 'm', bg: 'flat', atm: 'full', deskStart: 'list', dkFs: 'normal', dkOff: 'pc,parallax' }; try { var s = JSON.parse(localStorage.getItem('vulqon.ui') || '{}'); Object.keys(d).forEach(function (k) { if (s[k]) d[k] = s[k]; }); } catch (e) { } return d; }
function uiSet(k, v) { var u = uiGet(); u[k] = v; try { localStorage.setItem('vulqon.ui', JSON.stringify(u)); } catch (e) { } applyUI(); }
function applyUI() {
  var u = uiGet(), P0 = UI_PAL[u.pal] || UI_PAL.olov, F = UI_FONT.filter(function (f) { return f[0] === u.font; })[0] || UI_FONT[1];
  var el = document.getElementById('uiVars'); if (!el) { el = document.createElement('style'); el.id = 'uiVars'; document.head.appendChild(el); }
  el.textContent = ':root{--pri:' + P0.pri + ';--pri-grad:linear-gradient(135deg,' + P0.c[0] + ' 0%,' + P0.c[1] + ' 100%);--pri-soft:color-mix(in srgb,' + P0.pri + ' 9%,#fff);--pri-soft-2:color-mix(in srgb,' + P0.pri + ' 20%,#fff);--pri-text:' + P0.text + '}' +
    '[data-theme="dark"]{--pri-soft:color-mix(in srgb,' + P0.pri + ' 15%,transparent);--pri-soft-2:color-mix(in srgb,' + P0.pri + ' 30%,transparent);--pri-text:' + P0.dtext + '}';
  document.documentElement.style.zoom = F[2] === 1 ? '' : F[2];
  document.body.setAttribute('data-bg', u.bg);
}
applyUI();

/* ---------------- Kichik namunalar ---------------- */
function bgSample(k) { return '<div class="bgs" data-bg="' + k + '"><div class="bgs-c"></div><div class="bgs-c s"></div></div>'; }

P.appearance = {
  g: 'admin', title: "Ko'rinish sozlamalari", ic: 'sun',
  sub: "Platformaning rang palitrasi, shrift o'lchami va fon uslubi — o'zgarish darhol butun tizimga qo'llanadi (TZ 4.1.10, ergonomika)",
  sections: [['appal', 'Rang palitrasi'], ['apfont', "Shrift o'lchami"], ['apbg', 'Fon uslubi'], ['apatm', 'Ish stoli (3D)'], ['apprev', 'Namuna']],
  render: function () {
    var u = uiGet(), F = UI_FONT.filter(function (f) { return f[0] === u.font; })[0];
    var pal = card({ id: 'appal', ic: 'layers', title: 'Rang palitrasi', sub: "tugmalar, faol menyu, grafiklar va urg'ular rangi", body: '<div class="palg">' + Object.keys(UI_PAL).map(function (k) { var p = UI_PAL[k]; return '<button class="palc ' + (u.pal === k ? 'on' : '') + '" data-ui="pal" data-v="' + k + '" style="--pc:' + p.pri + '"><div class="palc-sw" style="background:linear-gradient(135deg,' + p.c[0] + ',' + p.c[1] + ')">' + (u.pal === k ? icon('check', 22) : '') + '</div><div class="palc-dots"><i style="background:' + p.c[0] + '"></i><i style="background:' + p.pri + '"></i><i style="background:' + p.c[1] + '"></i><i style="background:color-mix(in srgb,' + p.pri + ' 14%,#fff)"></i></div><b>' + esc(p.n) + '</b><span>' + esc(p.d) + '</span></button>'; }).join('') + '</div>' });
    var font = card({ id: 'apfont', ic: 'file', title: "Shrift o'lchami", sub: 'butun interfeys masshtabi · hozir ' + Math.round(F[2] * 100) + '%', body: '<div class="fontg">' + UI_FONT.map(function (f) { return '<button class="fontc ' + (u.font === f[0] ? 'on' : '') + '" data-ui="font" data-v="' + f[0] + '"><span class="fontc-aa" style="font-size:' + Math.round(22 * f[2]) + 'px">Aa</span><b>' + f[1] + '</b><span>' + Math.round(f[2] * 100) + '% · ' + esc(f[3]) + '</span></button>'; }).join('') + '</div>' +
      '<div class="fontprev"><div class="small muted b">Namuna matn</div><p style="font-size:14px">Toshkent sh. bo\'yicha jinoyatlar oktabrga nisbatan <b>−4.2%</b> kamaygan, ammo Sergeli va Chilonzor tumanlarida o\'sish kuzatildi.</p></div>' });
    var bg = card({ id: 'apbg', ic: 'grid', title: 'Fon uslubi', sub: 'sahifa orqa foni · kartochkalar o\'zgarmaydi', right: '<span class="small muted">Tungi rejim: yuqori paneldagi ' + icon('moon', 13) + ' tugmasi</span>', body: '<div class="bgg">' + Object.keys(UI_BG).map(function (k) { var b = UI_BG[k]; return '<button class="bgc ' + (u.bg === k ? 'on' : '') + '" data-ui="bg" data-v="' + k + '">' + bgSample(k) + '<b>' + esc(b.n) + '</b><span>' + esc(b.d) + '</span></button>'; }).join('') + '</div>' });
    var atm = card({ id: 'apatm', ic: 'folder', title: 'Ish stoli (3D)', sub: "boshlang'ich ko'rinish, atmosfera va stoldagi elementlar", body: dkSettingsBody() });
    var prev = card({ id: 'apprev', ic: 'eye', title: 'Namuna', sub: 'tanlangan sozlamalar bilan komponentlar', body: '<div class="stack" style="gap:14px"><div class="row" style="gap:8px"><button class="btn btn-pri">' + icon('download', 15) + ' Asosiy tugma</button><button class="btn btn-soft">Ikkinchi darajali</button><span class="pill p-orange">Faol holat</span><span class="chip on">Tanlangan filtr</span></div>' +
      '<div class="kpis k4" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + kpi({ color: 'orange', ic: 'activity', v: '1 284', label: 'Asosiy rangdagi KPI', spark: [3, 5, 4, 6, 7, 6, 8, 9] }) + kpi({ color: 'navy', ic: 'db', v: '36', label: 'Neytral KPI', spark: [5, 5, 6, 6, 6, 7, 7, 7] }) + '</div>' +
      '<div class="row" style="gap:14px;flex-wrap:nowrap"><div class="ring" style="--v:72"><div>72%</div></div><div class="grow" style="flex:1">' + hbars([{ k: 'Ko\'rsatkich A', v: 82, color: 'var(--pri)' }, { k: 'Ko\'rsatkich B', v: 54, color: 'var(--pri)' }, { k: 'Ko\'rsatkich C', v: 31, color: 'var(--pri)' }], { max: 100 }) + '</div></div></div>' });
    return pageHead(this, '<button class="btn" data-act="uiReset">' + icon('refresh', 16) + ' Standartga qaytarish</button>') +
      '<div class="g g-21"><div class="stack">' + pal + font + bg + atm + '</div><div class="stack">' + prev +
      '<div class="note">' + icon('info', 18) + '<div>Demo rejimida sozlamalar shu brauzerda saqlanadi. Real tizimda administrator <b>butun platforma uchun</b> standart ko\'rinishni belgilaydi, har bir foydalanuvchi esa shrift o\'lchamini o\'zi uchun o\'zgartira oladi. O\'zgartirish audit jurnaliga yoziladi.</div></div></div></div>';
  },
  click: function (e) { var b = e.target.closest('[data-ui]'); if (!b) return; uiSet(b.dataset.ui, b.dataset.v); addAudit("Ko'rinish sozlamasini o'zgartirdi", b.dataset.ui + ' → ' + b.dataset.v); rerender(); return true; },
  act: function (a) { if (a === 'uiReset') { try { localStorage.removeItem('vulqon.ui'); } catch (e) { } applyUI(); addAudit("Ko'rinish sozlamalarini standartga qaytardi"); toast('Standart ko\'rinish tiklandi'); rerender(); return true; } }
};
PAGE_INFO.appearance = {
  who: ['Administrator'], tz: '4.1.10',
  goal: "Platformaning tashqi ko'rinishini tashkilot talablari va foydalanuvchilar qulayligiga moslashtiradi: rang palitrasi, shrift o'lchami va fon uslubi.",
  data: ['6 ta rang palitrasi (tugmalar, faol menyu, KPI, urg\'ular)', "4 ta shrift o'lchami (90% – 120%)", '5 ta fon uslubi, shu jumladan milliy "girih" naqshi', 'Yorug\' va tungi rejim bilan birga ishlaydi'],
  flow: ['Rang palitrasini tanlang — butun interfeys darhol yangilanadi', "Shrift o'lchamini monitor va ko'rish qulayligiga qarab tanlang", 'Fon uslubini tanlang', 'O\'ngdagi namunada natijani tekshiring; kerak bo\'lsa "Standartga qaytarish"'],
  benefit: ["Uzoq ishlashda ko'z charchashi kamayadi", 'Katta monitor va proyektorlarda o\'qish oson', 'Tizim tashkilot uslubiga moslashadi']
};
