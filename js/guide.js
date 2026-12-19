/* ==========================================================================
   Qo'llanma: har bir sahifaning ma'lumotlari, ishlatish jarayoni va foydasi.
   Har bir sahifadagi "Sahifa haqida" tugmasi va "Qo'llanma" sahifasi
   shu ma'lumotlardan foydalanadi.
   ========================================================================== */
var PAGE_INFO = {
  dashboard: {
    who: ['Administrator', 'Rahbar', 'Analitik'], tz: '4.2.5.2',
    goal: "Tizimga kirgan zahoti umumiy vaziyatni bir qarashda ko'rsatadi.",
    data: ["Jinoyatlar bazasi (CDC orqali real vaqtda): 24 soatlik soni, 30 kunlik dinamika, o'tgan yil bilan solishtirish", "Ochilish darajasi va faol qidiruv ishlari soni", "SI modellari signallari: anomaliyalar, norozilik indeksi, uyushgan guruhlar, 'zakladka' obyektlari", "Integratsiya holati: 36 manbadan nechtasi onlayn", "14 hudud bo'yicha xavf indeksi, 100 ming aholiga jinoyat, ochilish foizi", "Jinoyat turlari taqsimoti (JK moddalari bo'yicha)"],
    flow: ["'JONLI' belgisi: yangi hodisalar jadvalga, xaritaga va KPI ga avtomatik tushadi (to'xtatish mumkin)", "Xaritada 'Hodisalar (48 soat)' rejimi (vaqt mashinasi) — slayderni suring yoki 'ijro' tugmasini bosing: so'nggi 48 soat hodisalari xaritada, ko'rsatkichlarda va ro'yxatda qayta o'ynaladi, holatlar (Aniqlov → Ochildi) o'sha paytdagidek ko'rinadi; shkaladagi belgilar — SI ogohlantirishlari, bosilsa o'sha paytga o'tadi", "'Katta ekran' — navbatchilik xonasi yoki videodevor uchun to'liq ekranli vaziyat markazi: 8 ta slayd har 8 soniyada almashadi, ← → almashtirish, bo'sh joy — pauza, Esc — chiqish", "Davr va hududni tanlang (Respublika yoki viloyat)", "KPI kartochkalarini ko'ring; kartochka bosilsa tegishli modulga o'tadi", "SI ogohlantirishlari ro'yxatidan muhim signalni bosib, batafsil sahifaga o'ting", "Xaritada ko'rsatkichni almashtiring (xavf / 100 ming aholiga / ochilish % / hodisalar 48 soat) va hududni bosing — sahifa almashmaydi, yon panelda o'sha hudud ma'lumotlari chiqadi", "'Jinoyat turlari' plitkalarida (maydoni — soni) turni bosing: yon panelda sutka davomidagi faollik, eng ko'p hududlar, ochilish va yillik o'zgarish chiqadi; 'Ro'yxatda ko'rish' — shu tur bo'yicha filtrlangan ro'yxat", "Kerak bo'lsa hisobotni Excel yoki PDF ga eksport qiling"],
    benefit: ["Rahbar 1 daqiqada butun respublika holatini ko'radi — qog'oz hisobotlarni kutish shart emas", "Smena almashganda navbatchi o'tgan tunni 30 soniyada ko'rib chiqadi: nima, qayerda va qaysi tartibda sodir bo'lgani", "Muammoli hududlar va signallar birinchi o'rinda chiqadi, e'tibor to'g'ri yo'naltiriladi", "Statistikani shakllantirishda inson omili kamayadi"]
  },
  'crime-new': {
    who: ['Tezkor qidiruv xodimi', 'Rahbar', 'Administrator'], tz: '4.2.1.3',
    goal: "Voqea joyiga kelgan tezkor xodim jinoyatni standart shaklda darhol ro'yxatga oladi.",
    data: ["Sana va vaqt", "Joy: hudud, tuman, ko'cha/uy, xaritadan GPS koordinata", "Jinoyat turi — JK moddalari klassifikatoridan", "Qisqa tavsif (1000 belgigacha)", "Qo'shimcha holatlar: qurol, jarohat, moddiy zarar, transport, voyaga yetmagan, guruh", "Ilovalar: foto, video, audio, hujjat", "Maxfiylik darajasi: Ochiq / Faqat xizmat uchun / Maxfiy"],
    flow: ["Sana, vaqt, hudud va tumanni kiriting", "Xaritada voqea joyini bosing — GPS avtomatik to'ladi", "Jinoyat turini klassifikatordan tanlang va qisqa tavsif yozing", "Qo'shimcha holatlarni belgilang, foto/videolarni biriktiring", "Maxfiylik darajasini tanlab, 'Saqlash va ro'yxatga olish'ni bosing", "Tizim ID beradi (J-2026-…), yozuv markaziy bazaga tushadi va audit jurnaliga yoziladi"],
    benefit: ["Ma'lumot voqea joyidan bir marta kiritiladi, keyin qayta yozilmaydi", "Yagona format — keyinchalik SI tahlili uchun toza ma'lumot", "Majburiy maydonlar va klassifikatorlar xatolarni kamaytiradi", "Planshet va telefonda ham ishlaydi"]
  },
  inquiry: {
    who: ['Tezkor qidiruv xodimi', 'Rahbar', 'Administrator'], tz: '4.2.1.4',
    goal: "Jinoyatdan keyingi aniqlov jarayonini elektron hujjatlashtiradi va holatini kuzatadi.",
    data: ["Jinoyat ishi ID va JK moddasi", "Aniqlov boshlangan vaqt, sababi va asosi", "Voqea joyida kuzatilgan holatlar", "Ashyoviy dalillar va obyektlar (manbasi, holati)", "Ko'rsatma beruvchilar: guvoh, jabrlanuvchi, ekspert", "Ish holati: Ro'yxatga olindi → Aniqlov → Tergovga uzatildi → Ochildi"],
    flow: ["Yuqoridan jinoyat ishini tanlang", "Aniqlov asosi va voqea joyi holatlarini to'ldiring", "Dalillarni qo'shing (masalan: kamera yozuvi, izlar)", "Guvoh va jabrlanuvchilarni ro'yxatga kiriting", "'Saqlash' — o'zgarish jurnalga yoziladi; 'Tergovga uzatish' — ish keyingi bosqichga o'tadi"],
    benefit: ["Har bir ish bo'yicha to'liq elektron tarix — hech narsa yo'qolmaydi", "Rahbar qaysi ish qaysi bosqichda ekanini ko'radi", "To'plangan ma'lumot gumonlanuvchini aniqlash modeli uchun kirish bo'ladi"]
  },
  crimes: {
    who: ['Tezkor qidiruv xodimi', 'Rahbar', 'Administrator'], tz: '4.2.1.3',
    goal: "Kiritilgan barcha hodisalarni qidirish, filtrlash va eksport qilish.",
    data: ["Hodisa ID, sana va vaqt", "Hudud va tuman", "Jinoyat turi va JK moddasi", "Holat va maxfiylik darajasi", "Mas'ul xodim"],
    flow: ["Qidiruv maydoniga ID, tuman, tur yoki xodim ismini yozing", "Qatorni bosing — ruxsat bo'lsa shu hodisaning Ish jildi ochiladi; qulf belgili (Maxfiy) jildlarni faqat mas'ul xodim va rahbariyat ochadi, boshqalar 'Ruxsat so\'rash' orqali so'rov yuboradi", "Hudud, tur va holat bo'yicha filtrlang", "Kerakli ro'yxatni Word, Excel yoki PDF ga eksport qiling", "'Ish jild qo'shish' tugmasi: Manual — Dastlabki ma'lumot shakli (yangi hodisani qo'lda kiritish), Select — ro'yxatga olingan hodisani tanlab Aniqlov sahifasini ochish"],
    benefit: ["Kerakli hodisa soniyalarda topiladi", "Hisobotlar qo'lda yig'ilmaydi — filtr + eksport", "Eksport kim tomonidan qilingani audit jurnalida qoladi"]
  },
  monitoring: {
    who: ['Analitik', 'Rahbar', 'Administrator'], tz: '4.2.2.1',
    goal: "Hudud ichida jinoyat o'choqlarini, anomaliyalarni va qisqa muddatli xavfni ko'rsatadi.",
    data: ["Jinoyatlar nuqtalari (GPS, vaqt, tur) — jinoyatlar bazasi va 'Xavfsiz shahar'", "O'choqlar: hodisalar zichligi va patrul qamrovi", "Soat × hafta kuni bo'yicha hodisalar matritsasi", "Infratuzilma obyektlari bilan korrelyatsiya (do'konlar, bekatlar, bozorlar)", "ML prognozi: keyingi 72 soatda xavfli nuqtalar", "SI tomonidan tayyorlangan oylik xulosa"],
    flow: ["Davrni (24 soat / 7 kun / 30 kun) va jinoyat turlarini tanlang", "Xaritada o'choqlar va nuqtalarni ko'ring, ustiga olib borib tafsilotni o'qing", "Anomaliyalar ro'yxatini tekshiring (avtomatik 'Alert')", "Soat × kun jadvalidan eng xavfli vaqtni aniqlang", "Prognoz jadvalidagi tavsiyalar asosida patrul kuchlarini qayta taqsimlang", "Oylik hisobotni SI xulosasi bilan yuklab oling"],
    benefit: ["Patrul kuchlari jinoyat ko'p bo'ladigan joy va vaqtga yo'naltiriladi", "Me'yordan oshgan holatlar darhol aniqlanadi, kech qolinmaydi", "Profilaktika uchun aniq manzil va vaqt beriladi"]
  },
  'region-risk': {
    who: ['Analitik', 'Rahbar', 'Administrator'], tz: '4.2.2.2',
    goal: "Viloyat va tumanlarni yagona xavf indeksi (0–100) bo'yicha baholaydi va ustuvorlik beradi.",
    data: ["100 ming aholiga jinoyatlar soni", "Og'ir jinoyatlar ulushi", "Retsidiv darajasi", "O'tgan yilga nisbatan dinamika", "Gumonlanuvchilar zichligi (tezkor-qidiruv ma'lumoti)", "12 oylik indeks tarixi va 2 oylik ML prognozi"],
    flow: ["Xaritada yoki reyting jadvalida hududni tanlang", "O'ng tomonda indeks va uni tashkil etgan 5 ta omilni ko'ring", "Ustuvorlikni tekshiring: Monitoring / Diqqat / Shoshilinch", "Dinamika grafigida trend va keyingi 2 oy prognozini baholang", "Reyting jadvalini hisobotga eksport qiling"],
    benefit: ["Hududlarni xolis, bir xil mezon bilan solishtirish", "Resurslar va profilaktika eng xavfli hududlarga yo'naltiriladi", "Indeks nimadan tashkil topgani ko'rinadi — qaror asoslangan bo'ladi"]
  },
  protest: {
    who: ['Analitik', 'Rahbar', 'Administrator'], tz: '4.2.2.3',
    goal: "Hududlarda ommaviy norozilik yuzaga kelish ehtimolini oldindan ko'rsatadi.",
    data: ["Ijtimoiy-iqtisodiy omillar: ishsizlik, inflyatsiya, daromad, kambag'allik", "Ijtimoiy kayfiyat: OAV va ijtimoiy tarmoqlardagi mavzular (OSINT segmenti orqali)", "Kommunal xizmatlar: elektr, gaz, suv uzilishlari", "Narx shoklari va ma'muriy o'zgarishlar", "Tarixiy va geografik omillar", "Trigger hodisalar (red flags)"],
    flow: ["Ogohlantirish chegarasini sozlang (masalan, 65)", "Xaritada indeksi yuqori hududni tanlang", "Qaysi omil indeksni ko'tarayotganini ko'ring", "12 haftalik dinamikani va trigger hodisalarni tekshiring", "Chegaradan oshgan hududlar bo'yicha mas'ul xodimlarga avtomatik ogohlantirish ketadi"],
    benefit: ["Muammo norozilikka aylanmasdan oldin aniqlanadi", "Sababi ko'rinadi (masalan, gaz uzilishi) — hokimlik va xizmatlar bilan oldindan ishlash mumkin", "Faqat hududiy agregat ma'lumot — alohida fuqarolar profillanmaydi"]
  },
  factors: {
    who: ['Analitik', 'Rahbar', 'Administrator'], tz: '4.2.2.4',
    goal: "Jinoyatchilikka qaysi ijtimoiy omillar ta'sir qilishini aniqlaydi.",
    data: ["Hududlar bo'yicha ishsizlik, migratsiya, ajrimlar, daromad, aholi zichligi, yoshlar ulushi", "Giyohvandlik va profilaktik hisobdagilar soni", "Jinoyatlar statistikasi (hudud va vaqt kesimida)", "Korrelyatsiya koeffitsiyentlari va regressiya modeli natijalari"],
    flow: ["Korrelyatsiya grafigida eng kuchli bog'liq omillarni ko'ring", "Regressiya jadvalida qaysi omil statistik ahamiyatli ekanini tekshiring", "Tarqalish diagrammasida hududlarni solishtiring", "'Agar shunday bo'lsa?' bo'limida hududni tanlab, omil slayderlarini o'zgartiring", "Prognoz qilingan jinoyatchilik darajasi va yillik ta'sirni baholang"],
    benefit: ["Profilaktika dasturlari sababga qaratiladi, oqibatga emas", "Masalan, ishsizlikni 10% kamaytirish qancha jinoyatni kamaytirishini oldindan hisoblash mumkin", "Boshqa idoralar bilan hamkorlik uchun raqamli asos"]
  },
  suspects: {
    who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.1',
    goal: "Ish stolining kirish nuqtasi: barcha faol jinoyat ishlarini bir ekranda ko'rsatadi va kerakli Ish jildini ochadi.",
    data: ["Ish kartochkasi: raqam, tur, JK moddasi, joy, vaqt, mas'ul xodim", "Gumonlanuvchilar yuzlari va eng yuqori SI moslik balli", "Manbalar: kamera, guvoh, murojaat soni", "Ish bosqichi: ro'yxatga olish → aniqlov → tergov → ochildi", "Rahbar tasdig'ini kutayotgan natijalar (barcha ishlar bo'yicha)"],
    flow: ["Gipotezalar doskasiga o'z materialingizni qo'shing: 'Fayl / rasm' tugmasi bilan kompyuterdan tanlang, nusxalangan rasmni Ctrl+V bilan qo'ying yoki faylni doskaga sudrab tashlang — rasm surat kartasiga, boshqa fayl hujjat kartasiga aylanadi va ularni ham ip bilan bog'lash mumkin", "'Stol (3D)' rejimida ishlar stol ustidagi papkalar ko'rinishida: papkani bosing — u ochiladi, varaqlarni ← → yoki varaq ustiga bosib aylantiring, Esc — stolga qaytarish", "Telefon jiringlasa (qizil chiroq) — go'shakni bosing: kuzatuvdagi shaxs bo'yicha yangi SI signali ochiladi, undan kuzatuv kartasiga o'tish mumkin", "Devordagi probka doska — Gipotezalar doskasi: bosing — katta doska ochiladi. Ish materiallaridan (gumonlanuvchilar, dalillar, guvohlar, vaqt, joy) kartalar qo'shing, ularni sudrab joylashtiring. Kartaning qizil nuqtasini, so'ng boshqa kartaning qizil nuqtasini bossangiz — ip ulanadi; ipni bosib rangini o'zgartiring yoki o'chiring. Kartani tanlab stiker yopishtiring (ASOSIY VERSIYA, TASDIQLANDI, ALIBI…), 'Eslatma' bilan o'z fikringizni yozing. Har ish uchun doska avtomatik saqlanadi", "Gumonlanuvchi kartasiga TASDIQLANDI stikeri yopishtirilsa, 'Ish ochildi' tugmasi faollashadi: tasdiqlangandan so'ng papka muqovasiga OCHILDI muhri bosiladi va amal audit jurnaliga yoziladi", "'Sozlash' tugmasi (yoki Boshqaruv → Ko'rinish): kirishda Stol (3D) yoki Jadval ochilishi, deraza va stol ustidagi IIV logotipli Kompyuter (bosilsa SI yordamchi), atmosfera (To'liq / Yengil / O'chiq) va stoldagi 10 ta elementni yoqish yoki o'chirish", "'Ro'yxat' rejimida chapda faol ishlar kartochkalari, ishni bosing — markazda ish tafsiloti, gumonlanuvchilar reytingi va xronologiya; 'Ish jildini ochish' — to'liq jild", "Kuzatuvdagilar fotosini bosing — stolda kuzatuv kartasi ochiladi: shaxs ma'lumotlari, ruxsatnoma, so'nggi qayd etilish va triggerlar; ← → bilan keyingi shaxsga o'ting", "Stikerlar tasdiq kutayotganlar va xavf ro'yxatini ochadi; tepadagi lampochkani bosib chiroqni yoqish yoki o'chirish mumkin", "'Ro'yxat' rejimida holat bo'yicha filtrlang yoki ish raqami, joy yoki shaxs ismi bo'yicha qidiring", "Ish kartochkasini bosing — Ish jildi ochiladi", "Rahbar 'Tasdiq kutayotgan natijalar' jadvalida natijalarni izoh bilan tasdiqlaydi yoki rad etadi", "Hisobotni PDF formatda yuklab oling"],
    benefit: ["Ishlar holati bir qarashda ko'rinadi", "Ro'yxat va jild ajratilgan — takrorlanish yo'q", "Gipotezalar doskasi versiyalarni ko'rgazmali solishtirishga va jamoa bilan muhokama qilishga yordam beradi", "Yakuniy qaror doim mas'ul xodimda — avtomatik ayblov yo'q"]
  },
  'case': {
    who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.1 (taklif etilgan kengaytma)',
    goal: "Bitta jinoyat ishi bo'yicha barcha materiallar va har bir gumonlanuvchining to'liq profilini bir joyda yig'adi.",
    data: ["Ish materiallari: tur, joy, vaqt, dalillar, guvohlar, xronologiya", "Shaxsga oid: pasport, 'Raqamli hukumat', FHDYo, manzil, bandlik, tashqi belgilar", "Huquqiy tarix: sudlanganlik, qidiruv, profilaktik hisob, ma'muriy huquqbuzarliklar", "Harakatlar: 'Xavfsiz shahar' (yuz, DRN), chegarani kesib o'tish, E-mehmon", "Oila a'zolari: ota-ona, turmush o'rtog'i, farzandlar, aka-uka va opa-singillar (FHDYo, 'Onlayn Mahalla')", "Chegarani kesib o'tish (DXX) va ichki safarlar: poyezd, ichki avia reyslar", "Ko'chmas mulk (kadastr): turi, maydoni, kadastr raqami, ulushi, cheklovlar", "Nomidagi bizneslar: YaTT/MChJ, STIR, OKED, roli, aylanmasi, soliq qarzi", "Telefon aloqalari: qo'ng'iroqlar, SMS matni, ovozli xabarlar (prokuror sanksiyasi bilan), eng ko'p aloqa qilganlar", "Transport va MIB qarzlari", "Aloqalar: IMEI qurilmalar, yaqin aloqalar, boshqa ishlardagi ishtiroki", "Shu ishga bog'liqlik: moslik balli tarkibi", "Xodim izohlari va yuborilgan so'rovlar", "Tibbiy ma'lumotlar — faqat alohida ruxsat bilan (odatda yopiq)"],
    flow: ["Profilda 'Alibi tekshiruvi': gumonlanuvchining so'roqdagi da'vosi ('19:50 dan 23:20 gacha uyda edim') 'Manbalarni tekshirish' tugmasi bilan uy interneti, telefon, kameralar, bank kartasi va taksi qaydlari bilan bitta vaqt chizig'ida solishtiriladi — ✓ mos, ~ noaniq, ✗ zid; ko'rsatma o'zgargan bo'lsa, 1- va 2-so'roq versiyalarini almashtirib ko'ring; 'Doskaga yuborish' — natija stikeri va asosiy topilmalar Gipotezalar doskasiga iplar bilan tushadi; 'Guvohlik tafsilotlari' — ko'rsatmadagi mayda gap uni mustaqil biladigan manba bilan tekshiriladi: teleko'rsatuv — efir jadvali va uy IPTV pristavkasi; ovqat buyurtmasi — yetkazib berish xizmati, ilova geolokatsiyasi va kuryer; onlayn o'yin — o'yin serveri sessiyalari (faol / AFK / oflayn) va provayder IP-manzili; ob-havo — tumanlar kesimidagi meteo arxiv; sport uchrashuvi — liga protokoli (hisob, lahzalar) va so'roq uchun nazorat savoli; 'So'roq yordamchisi' — savollar bo'yicha javoblar yoziladi, har javob darhol manbalar bilan tekshiriladi, nazorat savollari taklif qilinadi, yakunda yangi so'roq versiyasi va bayonnoma hosil bo'ladi; 'Guvohni so'roq qilish' va 'Ko'rsatmalar solishtirmasi' — ikki ko'rsatma (turli so'roqlar yoki gumonlanuvchi ↔ guvoh) joy, vaqt va faoliyatlar bo'yicha jihatma-jihat taqqoslanadi", "'Guvoh tavsifi → fotorobot': yuz antropometriyasining 20 ta belgisi 5 bo'limga ajratilgan (yuz tuzilishi, ko'z va qosh, burun va lab, iyak va quloq, soch va belgilar) — har belgida variantni rasmi bo'yicha tanlang yoki 'Guvoh ko'rsatmasini o'qish' ni bosing; yuz FACES/E-FIT kabi qismlardan yig'iladi — soch, qosh, ko'z, burun, og'iz va iyak SI yaratgan turli suratlardan olinib, tanlangan shaklga moslanadi; har tanlovda faqat o'sha qism o'zgaradi (rangli yoki oq-qora fotorobot ko'rinishi), bazadagi shaxslar moslik foizi bo'yicha saralanadi (✓ mos, ~ qisman, ✗ mos emas); qo'shimcha belgilarni izohga yozing, 'Ishga biriktirish' — fotorobot jildga saqlanadi", "Ishlar sahifasida kerakli ish kartochkasini bosing", "'Umumiy' yorlig'ida SI reytingi (dalil belgilari bilan), dalillar va xronologiyani ko'ring", "Jild sarlavhasi ixcham: ish bosqichi, muddat halqasi va manbalar soni bir joyda — raqamni (kamera, guvoh, dalil...) bosing, tegishli bo'limga o'tadi; pastga tushganda yorliqlar paneli ish raqami bilan yuqorida yopishib turadi", "Huquqiy tarix bir qarashda: sudlanganlik, qidiruv, profilaktik hisob va ma'muriy jarimalar plitkalarda, yozuvlar vaqt chizig'ida, yillar shkalasida esa jazo muddati va hisob davri ko'rinadi", "Gumonlanuvchi yorlig'ini tanlang va profilni ochish asosini ko'rsating", "Profil bo'limlarini o'rganing: shaxs, huquqiy tarix, harakatlar, mulk, aloqalar", "Izoh qo'shing yoki so'rovlar holatini kuzating", "'Solishtirish' yorlig'ida gumonlanuvchilarni yonma-yon ko'ring", "Rahbar natijani tasdiqlaydi yoki rad etadi; profil yoki jildni PDF ga chiqaring"],
    benefit: ["Alibini tekshirish uchun 5 ta idoraga alohida so'rov va qo'lda solishtirish o'rniga — bir daqiqada ziddiyatlar, ma'lumot bo'shliqlari va masofa grafigi", "Guvoh ko'rsatmasi daqiqalar ichida aniq nomzodlar ro'yxatiga aylanadi — qaysi belgi mos, qaysi biri mos emasligi ochiq ko'rinadi", "Xodim 36 ta manbani alohida qidirmaydi — hammasi bitta profilda, manbasi bilan", "Bir nechta gumonlanuvchini bir jadvalda solishtirib, asosiy versiyani tez aniqlash", "Har bir profilni ochish asos bilan jurnalga yoziladi — suiiste'mollik oldi olinadi", "Tibbiy ma'lumotlar himoyalangan holda qoladi"]
  },
  'risk-list': {
    who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.2 – 4.2.3.4, 4.1.14',
    goal: "Profilaktik hisobdagilar, kuzatuvdagilar va model signallari bo'yicha izohlanuvchi xavf ro'yxati.",
    data: ["Shaxs: F.I.Sh., yoshi, hududi (JShShIR yashirilgan)", "Xavf balli (0–100) va 12 oylik dinamikasi", "Ballni tashkil etgan omillar: sudlanganlik, ma'muriy huquqbuzarliklar, aloqalar, ishsizlik va h.k. (ijobiy omillar ballni kamaytiradi)", "Har bir omilning manbasi (qaysi tizimdan kelgani)", "Ko'rib chiqish holati: kim, qachon, qanday izoh bilan tasdiqlagan yoki rad etgan"],
    flow: ["Yorliqni tanlang: Profilaktik hisob / Kuzatuvdagilar / Aholi (model signali)", "Hudud, daraja va holat bo'yicha filtrlang", "Shaxs qatorini bosing — o'ng panelda ball qanday hisoblangani chiqadi", "Rahbar izoh yozib natijani tasdiqlaydi yoki rad etadi", "Qaror audit jurnaliga yoziladi; asossiz yozuvlar ro'yxatdan chiqariladi"],
    benefit: ["Profilaktik ish eng ko'p e'tibor talab qiladigan shaxslarga qaratiladi", "Ball shaffof — har bir omil va manba ko'rinadi", "TZ 4.1.14 talablari bajariladi: inson nazorati, jurnal, shikoyat tartibi"]
  },
  watch: {
    who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.4, 4.2.4.1',
    goal: "Kuzatuvdagi shaxsning xulq-atvoridagi o'zgarishlarni real vaqtda kuzatadi.",
    data: ["Xavf balli va uning dinamikasi", "Real vaqt triggerlari: yangi aloqa, odatiy bo'lmagan hudud, tungi faollik, aloqa uzilishi, DRN qayd etilishi", "Yangi aloqalar va yangi joylar soni (30 kun)", "Sutkalik faollik (soatlar bo'yicha)", "Aloqalar doirasi (ego-graf)", "Keyingi 30 kun ssenariylari ehtimoli"],
    flow: ["Ro'yxatdan kuzatuvdagi shaxsni tanlang", "Profil va xavf balli o'zgarishini ko'ring", "Triggerlar lentasini tekshiring", "Faollik grafigi va aloqalar doirasini tahlil qiling", "Kerak bo'lsa 'To'liq profil' orqali ball asoslarini oching"],
    benefit: ["Muhim o'zgarish darhol ko'rinadi, xodim qo'lda kuzatib o'tirmaydi", "Yangi va shubhali aloqalar avtomatik aniqlanadi", "Ma'lumotlar faqat ruxsatnoma asosida olinadi"]
  },
  ocg: {
    who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.5, 4.2.4.2',
    goal: "Shaxslar orasidagi aloqalardan uyushgan guruhlarni va ularning ehtimoliy rahbarlarini aniqlaydi.",
    data: ["Jinoyat ishlari va birga ishtirok etish holatlari", "Telefon aloqalari, qarindoshlik, moliyaviy o'tkazmalar", "Graf ko'rsatkichlari: betweenness (vositachilik), aloqalar soni", "Guruh bo'yicha jinoyatlar soni va xavf indeksi", "Hududda uyushgan jinoyat sodir bo'lish ehtimoli"],
    flow: ["Aloqalar grafida guruhni tanlang (UJG-014, UJG-022…)", "Tugunni bosing — shaxsning roli va ko'rsatkichlari chiqadi", "Punktir halqali tugun — ehtimoliy rahbar", "A'zolar jadvalida vositachilik va xavf bo'yicha saralang", "Hududiy ehtimol xaritasi va signallarni ko'ring"],
    benefit: ["Yashirin rahbarlar ham aniqlanadi (o'zi jinoyatda qatnashmasa ham)", "Guruhlar orasidagi bog'lanishlar ko'rinadi", "Tezkor tadbirlar guruhning asosiy bo'g'inlariga qaratiladi"]
  },
  drugs: {
    who: ['Tezkor qidiruv xodimi', 'Analitik', 'Rahbar', 'Administrator'], tz: '4.2.3.6',
    goal: "Harakat naqshlari orqali giyohvand vositalarni 'zakladka' usulida tarqatuvchilarni aniqlaydi.",
    data: ["'Hot zone'lar — giyohvandlik bo'yicha xavfli hududlar", "Aniqlangan 'zakladka' nuqtalari bazasi", "Geolokatsiya naqshlari: takroriy tashriflar, qisqa to'xtashlar, tungi faollik, chiziqli harakat", "Obyektlar bo'yicha ustuvorlik indeksi (0–100)", "Obyektlar anonim ID bilan (OB-…)"],
    flow: ["Xaritada xavfli zonalar va nuqtalarni ko'ring", "Eng yuqori indeksli obyektlar marshrutini kuzating", "Naqshlar jadvalida ko'rsatkichlarni solishtiring", "Shubhali obyektni 'Tezkor guruhga' topshiring — jurnalga yoziladi", "Shaxsga bog'lash faqat ruxsatnoma asosida"],
    benefit: ["Tarqatuvchilar tarmog'i nuqtalar va marshrutlar orqali ochiladi", "Tezkor guruh aniq hudud va vaqtga yuboriladi", "Anonimlashtirish shaxsiy ma'lumotlarni himoya qiladi"]
  },
  sources: {
    who: ['Administrator', 'Analitik'], tz: '4.2.1.1 – 4.2.1.2',
    goal: "36 ta ichki va tashqi manbadan ma'lumot kelishini uzluksiz nazorat qiladi.",
    data: ["Manba, egasi, protokoli (CDC, REST, Kafka, SFTP) va reglamenti", "Oxirgi ma'lumot vaqti va kechikish", "Bugungi yozuvlar soni va xato foizi", "ETL bosqichlari: Landing → Staging → Core → Karantin", "Soatbay yozuvlar oqimi", "Cheklangan kirishli manbalar (tibbiy ma'lumotlar) belgisi"],
    flow: ["'Manba uzilsa nima bo'ladi?' — manbalarni o'chiring yoki tayyor ssenariyni (masalan, \"Xavfsiz shahar\") tanlang, uzilish davomiyligini belgilang: 13 ta tizim imkoniyatidan qaysilari to'xtashi yoki pasayishi, bog'liqlik grafi va avtomatik choralar rejasi ko'rinadi", "KPI kartochkalarida umumiy holatni ko'ring (vaqtida / kechikish / uzilish)", "'Muammoli' yorlig'ida faqat kechikayotgan manbalarni oching", "'Qayta' tugmasi bilan kanalni qayta ulang", "ETL bosqichlarida yozuvlar qayerda qolayotganini tekshiring", "Kechikish 5 / 30 / 60 daqiqadan oshsa, mas'ul xodimga avtomatik xabar ketadi"],
    benefit: ["Har bir manbaning qiymati oldindan ko'rinadi: qaysi kanal uzilsa qaysi xizmat to'xtashi ma'lum — zaxira va SLA kelishuvlari asosli tuziladi", "Ma'lumot kelmay qolsa darhol bilinadi — tahlillar eskirgan ma'lumotga tayanmaydi", "Har bir manba uchun reglament bajarilishi nazorat qilinadi", "Idoralar bilan muammoni aniq raqamlar bilan hal qilish mumkin"]
  },
  quality: {
    who: ['Administrator', 'Analitik'], tz: '4.2.1.1 – 4.2.1.2',
    goal: "Kelayotgan ma'lumotlar sifatini tekshiradi va xatolarni jurnalga yozadi.",
    data: ["To'liqlik, format to'g'riligi, dublikatlar foizi", "Karantindagi yozuvlar soni", "14 kunlik xato ulushi dinamikasi", "Validatsiya qoidalari (JShShIR 14 raqam, sana formati, SOATO kodi va h.k.)", "Xatolar jurnali: vaqt, manba, xato turi, maydon, holat"],
    flow: ["Sifat ko'rsatkichlarini ko'ring", "Xato ulushi 1% chegaradan oshganini grafikda tekshiring", "Xatolar jurnalida manba va maydonni aniqlang", "Karantindagi yozuvlarni tuzatish uchun manba egasiga yuboring"],
    benefit: ["SI modellari toza ma'lumotda o'qitiladi — natijalar aniqroq", "Bitta shaxs bir necha marta yozilib qolmaydi", "Xato manbasi aniq ko'rinadi"]
  },
  docs: {
    who: ['Barcha rollar'], tz: '4.2.6.2',
    goal: "Bo'linmalar va tashkilotlar o'rtasidagi hujjatlar va topshiriqlarni elektron yuritadi.",
    data: ["Kiruvchi, chiquvchi va ichki hujjatlar", "Topshiriqlar: ijrochi, muddat, bajarilish foizi", "Devonxona jurnallari, nomenklatura, ijro nazorati, arxiv"],
    flow: ["'Hujjat' yorlig'ida hujjatlarni ko'ring", "'Yangi hujjat' — mazmunni yozing, ERI bilan imzolab yuboring", "'Topshiriq' yorlig'ida muddat va bajarilishni nazorat qiling", "'Devonxona' — jurnallar va arxiv"],
    benefit: ["Qog'oz aylanishi va kuryer vaqti tejaladi", "Har bir hujjatning tarixi va versiyasi saqlanadi", "Muddati o'tayotgan topshiriqlar ko'rinib turadi"]
  },
  chat: {
    who: ['Barcha rollar'], tz: '4.2.6.3',
    goal: "Tizim ma'lumotlari bo'yicha oddiy tilda savol berish va tezkor xulosa olish.",
    data: ["Tizimdagi tahliliy natijalar: hududlar, prognozlar, integratsiya holati, guruhlar", "Lokal til modeli (yopiq tarmoq ichida)", "So'rovlar tarixi (audit jurnalida)"],
    flow: ["Tez savollardan birini tanlang yoki o'z savolingizni yozing", "Javobda diagramma ko'rinishini almashtiring (ustun / chiziq / jadval), saralang, ustun yoki nuqtani bosib tafsilotni oching", "Davomiy savollarni bosing — hudud, ko'rsatkich va davr suhbat kontekstida saqlanadi", "'Qanday hisoblandi?' — hisob qadamlari; javobni Excel / PDF / Word ga yuklang yoki mas'ulga yuboring"],
    benefit: ["Jadval va filtrlarni bilmagan rahbar ham kerakli raqamni tez oladi", "Hisobot uchun qisqa xulosa bir necha soniyada tayyor", "Shaxslar haqidagi so'rovlarga ruxsat va TZ 4.1.14 qoidalari bo'yicha javob beradi"]
  },
  users: {
    who: ['Administrator'], tz: '4.2.5.1, 4.2.5.3–4.2.5.4',
    goal: "Foydalanuvchilar, rollar va kirish huquqlarini boshqaradi.",
    data: ["Foydalanuvchi: F.I.Sh., unvon, lavozim, telefon, hudud", "Rol: Administrator, Rahbar, Analitik, Tezkor xodim", "Kirish usuli: login/parol yoki USB-token (ERI)", "Rollar matritsasi (kim nima qila oladi)", "ABAC cheklovlari: hudud, vaqt, jinoyat turi, muddat, qurilma"],
    flow: ["'Foydalanuvchi qo'shish' — ma'lumotlar, rol, hudud va ruxsat muddatini kiriting", "Login / parol: login F.I.Sh.dan avtomatik to'ldiriladi, vaqtinchalik parolni kiriting yoki kuchlisini yarating — birinchi kirishda foydalanuvchi uni almashtiradi", "USB-token (ERI): JShShIR kiriting va tokendan sertifikatni o'qing — kirishda imzo, sertifikat muddati va JShShIR tekshiriladi", "'Rollar matritsasi'da huquqlarni tekshiring", "'Atribut cheklovlari'da hudud va vaqt cheklovlarini sozlang"],
    benefit: ["Har bir xodim faqat o'z vazifasiga tegishli ma'lumotni ko'radi", "Muddatli ruxsatlar avtomatik tugaydi", "Maxfiy ma'lumotning sizib chiqish xavfi kamayadi"]
  },
  audit: {
    who: ['Administrator'], tz: '4.1.9',
    goal: "Tizimdagi barcha harakatlarni o'zgartirib bo'lmaydigan jurnalda saqlaydi.",
    data: ["Vaqt, foydalanuvchi va uning roli", "Amal: kirish, ko'rish, qidiruv (DRN, IMEI), tahrir, eksport, tasdiqlash", "Obyekt, IP manzil, natija (OK / rad etildi)", "Xesh zanjiri — yozuvni o'zgartirib bo'lmasligi kafolati"],
    flow: ["Foydalanuvchi, amal yoki obyekt bo'yicha qidiring", "Natija bo'yicha filtrlang (masalan, faqat rad etilgan urinishlar)", "Shubhali faollikni aniqlab, jurnalni eksport qiling"],
    benefit: ["Kim qaysi shaxs ma'lumotini ko'rgani doim aniq", "Suiiste'mollik va ruxsatsiz kirish urinishlari aniqlanadi", "Tekshiruvlar uchun ishonchli dalil"]
  },
  refs: {
    who: ['Administrator'], tz: '4.2.6.1',
    goal: "Tizimdagi barcha ma'lumotnoma va klassifikatorlarni yagona markazdan yuritadi.",
    data: ["Hududlar klassifikatori (SOATO): respublika → viloyat → tuman", "Jinoyat turlari: JK moddalari va ICCS kodlari", "Tashkilotlar, lavozimlar, fuqarolik va boshqa ma'lumotnomalar", "Versiyalar tarixi"],
    flow: ["Daraxt ko'rinishida hududlarni oching", "Jinoyat turlari jadvalida kod va versiyani tekshiring", "Yangi versiyani Import (CSV/JSON/Excel) orqali yuklang", "Eksport bilan boshqa tizimlarga bering"],
    benefit: ["36 manbadan kelgan ma'lumotlar bir xil kodlarga keltiriladi", "Har bir o'zgarish versiyalanadi, kerak bo'lsa orqaga qaytariladi", "Hisobotlarda turli nomlanish chalkashligi bo'lmaydi"]
  },
  system: {
    who: ['Administrator'], tz: '4.1.7 – 4.1.8, 6.1.1',
    goal: "Tizimning texnik holatini va SI modellari sifatini nazorat qiladi.",
    data: ["Uptime, bir vaqtdagi foydalanuvchilar, so'rovlar javob vaqti", "Serverlar: CPU, RAM, replikatsiya kechikishi", "Zaxira nusxalar va tiklash testi natijasi", "SI modellari: versiya, aniqlik ko'rsatkichlari (precision, recall, F1, AUC) va TZ talabi"],
    flow: ["KPIlarda TZ talablariga moslikni tekshiring (99.1%, 5 s, 3000 foydalanuvchi)", "Yuklama yuqori serverni aniqlang", "Zaxira va tiklash testini nazorat qiling", "Talabga mos kelmagan modelni qayta o'qitishga yuboring"],
    benefit: ["Nosozlik foydalanuvchilar sezmasdan oldin aniqlanadi", "Qabul mezonlari bajarilishi doim ko'rinib turadi", "SI natijalarining ishonchliligi nazorat ostida"]
  }
};

/* "Sahifa haqida" paneli */
function infoBlock(id, compact) {
  var I = PAGE_INFO[id]; if (!I) return '';
  var lst = function (arr, ic, tone) { return '<div class="list">' + arr.map(function (x) { return '<div class="li" style="align-items:flex-start;padding:8px 0"><div class="a-ic ' + tone + '" style="width:26px;height:26px;border-radius:8px">' + icon(ic, 13) + '</div><div class="grow" style="font-size:13.5px">' + esc(x) + '</div></div>'; }).join('') + '</div>'; };
  var steps = '<div class="timeline" style="margin-top:4px">' + I.flow.map(function (x, i) { return '<div class="tl" style="grid-template-columns:24px 18px 1fr"><time>' + (i + 1) + '</time><span class="dot"></span><p>' + esc(x) + '</p></div>'; }).join('') + '</div>';
  return '<p style="font-size:14px;margin-bottom:12px">' + esc(I.goal) + '</p><div class="row" style="margin-bottom:14px">' + I.who.map(function (w) { return '<span class="pill p-orange nd">' + esc(w) + '</span>'; }).join('') + '<span class="pill p-gray nd">TZ ' + esc(I.tz) + '</span></div>' +
    '<div class="b" style="display:flex;gap:8px;align-items:center;margin:6px 0 2px">' + icon('db', 16, 't-blue') + "Qanday ma'lumotlar ishlatiladi</div>" + lst(I.data, 'db', 'blue') +
    '<div class="b" style="display:flex;gap:8px;align-items:center;margin:14px 0 6px">' + icon('route', 16, 't-pri') + 'Ishlatish jarayoni</div>' + steps +
    '<div class="b" style="display:flex;gap:8px;align-items:center;margin:8px 0 2px">' + icon('check', 16, 't-green') + 'Foydasi</div>' + lst(I.benefit, 'check', 'green');
}
GA.pageInfo = function (el) {
  var id = (el && el.dataset.id) || S.page, p = P[id];
  openDrawer('<div class="modal-h"><div class="ch-ic">' + icon(p.ic, 17) + '</div><div><h3>' + esc(p.title) + '</h3><div class="small muted">Sahifa haqida</div></div><button class="icon-btn" style="margin-left:auto" data-act="close">' + icon('x', 18) + '</button></div><div class="modal-b">' + infoBlock(id) +
    (id !== S.page ? '<div style="margin-top:16px"><button class="btn btn-pri" data-go="' + id + '">' + icon('chevR', 16) + ' Sahifani ochish</button></div>' : '') + '</div>');
};

/* Qo'llanma sahifasi */
P.guide = {
  g: 'help', title: "Qo'llanma", ic: 'book',
  sub: "Har bir sahifa: qanday ma'lumot ishlatadi, qanday ishlatiladi va qanday foyda beradi",
  sections: [],
  render: function () {
    var fg = S.f.guideG || 'all', q = (S.f.guideQ || '').toLowerCase();
    var groups = GROUPS_NAV.filter(function (g) { return !g.bottom; });
    var roleLabel = { admin: 'Administrator', rahbar: 'Rahbar', analitik: 'Analitik', tezkor: 'Tezkor xodim' };
    return pageHead(this) +
      '<div class="note">' + icon('info', 18) + '<div>Kartochkadagi <b>"Batafsil"</b> tugmasi to\'liq tavsifni ochadi. Xuddi shu ma\'lumot har bir sahifaning yuqori o\'ng burchagidagi <b>"Sahifa haqida"</b> tugmasida ham bor.</div></div>' +
      '<section class="card"><div class="filters"><div class="side-search" style="min-width:240px">' + icon('search', 16) + '<input id="guideQ" placeholder="Sahifa yoki funksiyani qidiring..." value="' + esc(S.f.guideQ || '') + '"></div>' +
      '<button class="chip ' + (fg === 'all' ? 'on' : '') + '" data-act="guideG" data-g="all">Barchasi</button>' + groups.map(function (g) { return '<button class="chip ' + (fg === g.id ? 'on' : '') + '" data-act="guideG" data-g="' + g.id + '">' + g.label + '</button>'; }).join('') + '</div></section>' +
      groups.filter(function (g) { return fg === 'all' || fg === g.id; }).map(function (g) {
        var pages = g.pages.filter(function (id) { var I = PAGE_INFO[id]; return !q || (P[id].title + ' ' + I.goal + ' ' + I.data.join(' ') + ' ' + I.benefit.join(' ')).toLowerCase().indexOf(q) >= 0; });
        if (!pages.length) return '';
        return '<section class="card" id="sec-' + g.id + '"><div class="card-h tint"><div class="ch-ic">' + icon(g.ic, 17) + '</div><h3>' + esc(g.label) + '<span class="sub">' + esc(GTITLE[g.id]) + '</span></h3><div class="right"><span class="muted small">Rollar: ' + g.roles.map(function (r) { return roleLabel[r]; }).join(', ') + '</span></div></div>' +
          '<div class="card-b g g2">' + pages.map(function (id) {
            var I = PAGE_INFO[id];
            return '<div class="case-card" style="cursor:default;gap:10px"><div class="row" style="flex-wrap:nowrap"><div class="lbl-ic">' + icon(PAGE_IC[id], 16) + '</div><b style="font-size:14.5px">' + esc(P[id].title) + '</b><span class="sp"></span><span class="pill p-gray nd">TZ ' + esc(I.tz) + '</span></div>' +
              '<div class="small muted">' + esc(I.goal) + '</div>' +
              '<div class="small"><b class="t-blue">Ma\'lumot:</b> ' + esc(I.data.slice(0, 3).map(I18N.t).join('; ')) + (I.data.length > 3 ? '…' : '') + '</div>' +
              '<div class="small"><b class="t-pri">Jarayon:</b> ' + I.flow.map(function (x, i) { return (i + 1) + ') ' + esc(I18N.t(x).split(/[,—–(]/)[0].trim()); }).join(' → ') + '</div>' +
              '<div class="small"><b class="t-green">Foyda:</b> ' + esc(I.benefit[0]) + '</div>' +
              '<div class="row" style="margin-top:2px"><button class="btn btn-sm btn-soft" data-act="pageInfo" data-id="' + id + '">' + icon('info', 14) + ' Batafsil</button>' + (allowed(id) ? '<button class="btn btn-sm" data-go="' + id + '">Sahifani ochish ' + icon('chevR', 13) + '</button>' : '<span class="muted small">' + icon('lock', 12) + ' sizning rolingiz uchun yopiq</span>') + '</div></div>';
          }).join('') + '</div></section>';
      }).join('');
  },
  act: function (a, el) { if (a === 'guideG') { S.f.guideG = el.dataset.g; rerender(); return true; } },
  input: function (el) { if (el.id === 'guideQ') { S.f.guideQ = el.value; clearTimeout(this._t); this._t = setTimeout(function () { rerender(); var i = document.getElementById('guideQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); } }
};
