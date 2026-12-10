# Vulqon (Project X) — tezkor qidiruv AT demo prototipi

Statik demo: HTML + CSS + vanilla JS, build yo'q, framework yo'q, tashqi kutubxona yo'q (faqat Google Fonts).
Yopiq tarmoqda ham ishlashi kerak. Barcha shaxslar, hodisalar va raqamlar to'qima (`js/data.js` generatori).
Demo ssenariy va rollar: `README.md`.

## Ishga tushirish
- `index.html` ni brauzerda ochish kifoya yoki: `python3 -m http.server 5178` (repo ildizida) → http://localhost:5178
- README'dagi `--directory prototype` eskirgan: `prototype/` papkasi yo'q, fayllar repo ildizida.
- Test, lint, build yo'q — tekshiruv brauzerda: sahifani ochib, kerakli rol bilan ssenariyni bosib ko'rish, konsolda xato yo'qligi.

## Tuzilma
```
index.html          # yagona kirish: skriptlar TARTIB bilan ulanadi (oxirgisi app.js)
css/style.css       # barcha uslub; ranglar CSS o'zgaruvchilarida (--pri, --text, ...), [data-theme] bilan tungi rejim
js/i18n.js          # tillar: uz (lotin, manba) / uzc (kirill, avtomatik transliteratsiya) / ru (lug'at) — DOM ni MutationObserver bilan o'giradi
js/i18n_ru.js       # rus lug'ati: window.I18N_RU (ibora → tarjima) + I18N_RU_WORDS (yakka so'zlar)
js/icons.js         # icon(name, size) — SVG ikonlar
js/data.js          # window.D — deterministik demo ma'lumot (seed), NOW = 01.12.2026
js/ui.js            # umumiy komponentlar, SVG grafiklar, esc()
js/select.js        # barcha <select> larni uslubli ochiluvchi ro'yxatga aylantiradi (asl select yashirin qoladi; o'chirish: data-native)
js/pages1.js, pages2.js  # asosiy sahifalar: global P obyektiga P.<id> = { title, sections, render, ... }
js/*_ext.js, case.js, unify.js, portrait.js  # keyingi qo'shimchalar: P.<id> ni qayta aniqlaydi yoki kengaytiradi
js/guide.js         # Qo'llanma (har sahifa: ma'lumot / jarayon / foyda)
js/desk3d.js, desk_atm.js  # Ish stoli 3D sahnasi va atmosferasi
js/app.js           # shell: ROLES, GROUPS_NAV (menyu + rol huquqlari), router (#/<page>), kirish oynasi
ierarxiya.html      # alohida, o'zi to'liq sahifa (ichki <style>/<script>); app.js'dan yashirin modalda iframe (?embed=1)
assets/             # faces/ (SI yuzlar), cast/, audio/, pc/ — manbalar assets/CREDITS.md da
```

## Qoidalar
- Global skript uslubi (ES modul emas): har fayl `window`/global o'zgaruvchilarni ishlatadi, shuning uchun
  `index.html` dagi ulash tartibi muhim — yangi fayl o'zi tayangan fayllardan keyin, `app.js` dan oldin qo'shiladi.
- Yangi sahifa: `P['<id>'] = {...}` + `app.js` da `GROUPS_NAV` (qaysi guruh, qaysi rollar), `PAGE_LBL`, `PAGE_IC`,
  va `guide.js` dagi qo'llanma matni.
- Kesh: `index.html` da barcha `?v=N` bir xil raqam. Har JS/CSS o'zgarishida hammasini birga bittaga oshiring.
  `ierarxiya.html` o'zgarsa — `app.js` dagi iframe `src` dagi `v=` ni oshiring.
- Foydalanuvchiga ko'rinadigan matn o'zbekcha (lotin). HTML ga qo'yiladigan ma'lumot `esc()` orqali.
- Tillar: kodda faqat lotin matn yoziladi, `js/i18n.js` uni tanlangan tilga o'giradi (kalit `vulqon.lang`).
  Yangi matn qo'shsangiz — ruscha tarjimasini `js/i18n_ru.js` ga juftlik qilib qo'shing (kirill avtomatik).
  Tarjima qilinmasligi kerak bo'lgan element: `data-notr`. Kodda matnni kesish/qayta ishlashdan oldin `I18N.t(matn)`.
  Lug'atda yo'q so'zlarni topish: `localStorage['vulqon.i18nDebug']='1'`, sahifalarni aylanib, `window.I18N_MISS`.
- Rang qo'lda yozilmaydi — `css/style.css` dagi `var(--...)` o'zgaruvchilari; ikkala tema (yorug'/tungi) tekshiriladi.
- `localStorage` kalitlari `vulqon.` prefiksi bilan (`store()` orqali).
- Yangi rasm/audio faqat erkin litsenziyali yoki SI yaratgan, real bo'lmagan odamlar; manbasi `assets/CREDITS.md` ga yoziladi.

## Git
- `main` ga to'g'ridan-to'g'ri commit qilingan; commit xabari o'zbekcha: `<Bo'lim>: nima o'zgardi (v=N)`.
