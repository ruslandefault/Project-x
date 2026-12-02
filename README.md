# Vulqon — demo prototip

TZ ("Tezkor qidiruv maxsus axborot tizimi") asosida qilingan interaktiv prototip. Dizayni "E-moliyaviy monitoring" uslubida.
**Barcha shaxslar, hodisalar va raqamlar to'qima** — faqat namoyish uchun.

## Ishga tushirish
- Eng oddiy yo'li: `index.html` faylini brauzerda ochish (server shart emas).
- Yoki lokal server orqali:
  ```powershell
  python -m http.server 5178 --directory prototype
  ```
  so'ng brauzerda http://localhost:5178 manzilini oching.
- Tashqi kutubxona ishlatilmagan, shuning uchun yopiq tarmoqda ham ishlaydi. Faqat shrift Google Fonts'dan yuklanadi; Internet bo'lmasa tizim shrifti ishlatiladi.

## Demo ssenariy
1. **Kirish**: login/parol yoki USB-token → "Kirish" (OTP bosqichi yo'q).
2. **Rolni almashtirish**: yon paneldagi ↻ tugmasi yoki yuqori o'ngdagi foydalanuvchi nomi. 4 ta rol bor: Administrator, Rahbar, Analitik, Tezkor xodim. Har bir rolga menyu va huquqlar alohida.
3. **Tezkor xodim**: Kiritish → Dastlabki ma'lumot (xaritada nuqta belgilanadi) → Jinoyatlar ro'yxati → Aniqlov.
4. **Analitik**: Vaziyat → Monitoring / Hudud xavfi / Norozilik indeksi / Omillar tahlili. "Agar shunday bo'lsa?" slayderlarini sinab ko'ring.
5. **Rahbar**: Shaxslar → Xavf ro'yxatlari → shaxsni oching → izohlanuvchi ball → Tasdiqlash yoki Rad etish (izoh majburiy, natija audit jurnaliga yoziladi).
6. **Administrator**: Integratsiya (36 manba, "Qayta" tugmasi) → Boshqaruv (rollar matritsasi, audit, tizim holati, SI modellari).
7. "/" tugmasi — global qidiruv; oy ikonkasi — tungi rejim.
8. **Ish jildi**: Shaxslar → Gumonlanuvchilar → "Ish jildini ochish" → gumonlanuvchi yorlig'i (asos ko'rsatiladi) → to'liq profil; "Solishtirish" yorlig'ida yonma-yon jadval.
9. **Qo'llanma**: chap pastdagi "Yordam" — barcha sahifalarning ma'lumotlari, ishlatish jarayoni va foydasi. Har bir sahifada "Sahifa haqida" tugmasi ham bor.

## Tuzilma
- `js/data.js` — demo ma'lumotlar generatori (deterministik)
- `js/ui.js` — komponentlar va SVG grafiklar
- `js/pages1.js`, `js/pages2.js` — 21 ta sahifa
- `js/case.js` — Ish jildi va gumonlanuvchi profili
- `js/guide.js` — sahifalar qo'llanmasi (ma'lumot / jarayon / foyda)
- `js/app.js` — shell, router, rollar, kirish oynasi

## Demo media
- `assets/faces/` — SI yaratgan, real bo'lmagan odamlarning yuzlari (thispersondoesnotexist.com).
- `assets/audio/` — ovozli xabar uchun o'zbekcha ovozli yozuvlar (Wikimedia Commons, CC BY-SA 4.0).
- Manbalar va mualliflar: [assets/CREDITS.md](assets/CREDITS.md).
