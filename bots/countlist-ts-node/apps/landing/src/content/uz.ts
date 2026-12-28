import type { Content } from './types';

export const uz: Content = {
  lang: 'uz',
  meta: {
    title: "Countlist — xarajatni Telegram guruhda yuritadigan bot",
    description:
      "Guruhga «50k taksi» deb yozing: bot summani, kategoriyani va sanani o'zi yozib boradi. Oila xarajati, kunlik va oylik hisobot, limitlar, Excel eksport.",
    ogAlt: "Countlist: Telegram guruhda yozilgan xarajat va botning javobi",
  },
  nav: { language: 'Til', theme: "Qorong'i yoki yorug' rejim", panel: 'Panelga kirish' },
  hero: {
    title: 'Xarajatni guruhga yozing, hisobini bot yuritadi',
    lead: "«50k taksi» deb yozish kifoya. Summa, kategoriya va sana o'zi ajratiladi, oy oxirida pul qayerga ketgani ko'rinib turadi.",
    openBot: 'Botni ochish',
    openPanel: 'Panelga kirish',
    free: "Boshlash bepul. Alohida ilova o'rnatilmaydi.",
  },
  demo: {
    group: 'Oila xarajatlari',
    members: "4 a'zo, bot admin",
    author: 'Siz',
    inputLabel: "Xarajatni yozib ko'ring",
    send: 'Yuborish',
    examples: ['6 marta 4 mingdan avtobusga', 'kecha 30k dori', '+2 mln oylik'],
    note: "Yozib ko'ring: javobni botdagi parserning o'zi tuzadi. Bu yerda hech narsa saqlanmaydi.",
    failed: "Tushunmadim. Summa va nimaga ketganini yozing, masalan: 50k taksi",
    future: "Bu sana hali kelmagan, yozilmadi.",
  },
  phrases: {
    title: 'Qanday yozsangiz ham tushunadi',
    lead: 'Shakl to\'ldirish yo\'q. Odatda qanday yozsangiz, shunday yozing.',
    written: 'Siz yozasiz',
    saved: 'Bot saqlaydi',
    expense: 'Xarajat',
    income: 'Daromad',
    rows: [
      { text: '50k taksi', note: 'Qisqa yozuv' },
      { text: '1,5 mln kvartira', note: "So'z bilan yozilgan summa" },
      { text: '+2 mln oylik', note: "Boshida + bo'lsa, daromad" },
      { text: 'kecha 30k non', note: 'Kechagi xarajat' },
      { text: '16.12 45k dori', note: 'Aniq sana' },
      { text: '16 dekabr 24 ming avtobusga', note: 'Oy nomi bilan' },
      { text: '6 marta 4 mingdan avtobusga', note: "Ko'paytirishni o'zi qiladi" },
      { text: '10$ kitob', note: "So'm, dollar, yevro, rubl" },
    ],
  },
  family: {
    title: 'Oila bitta guruhda, hisob ham bitta',
    lead: "Botni oilaviy guruhga qo'shing. Kim nimaga sarflagani o'sha yerning o'zida ko'rinadi.",
    points: [
      { title: "Kim yozgani ko'rinadi", text: "Har yozuvda ism turadi. Umumiy hisob ham, har kimniki ham aniq." },
      { title: 'Xato bo\'lsa, tugma bilan tuzatiladi', text: "Yozuv ostidan sana, kategoriya yoki hisobni almashtiring. Yozgan odam 24 soat ichida bekor qila oladi." },
      { title: 'Karta va naqd alohida', text: "Hisoblarni oching, boshlang'ich qoldiqni kiriting. Qoldiq har yozuvdan keyin yangilanadi." },
      { title: 'Bir xabarda bir nechta xarid', text: "«27000ga banan, 31000ga non» deb yozsangiz, ikkita alohida yozuv bo'ladi." },
    ],
  },
  reports: {
    title: 'Oy oxirini kutmasdan bilib oling',
    lead: "Botda /today, /week va /month buyruqlari bor. Batafsili brauzerdagi panelda.",
    points: [
      { title: 'Kun, hafta, oy', text: "Bugungi yozuvlar, hafta kunlari bo'yicha summa va oylik kategoriyalar, daromad bilan birga." },
      { title: 'Limitlar', text: "Panelda kategoriyaga oylik limit qo'ying va qancha qolganini kuzating." },
      { title: 'Excel va CSV', text: "Botda bu oy, o'tgan oy, shu yil yoki hammasini yuklab oling. Panelda PDF ham bor." },
      { title: 'Kunlik eslatma', text: "Tanlagan soatingizda bot «bugungi xarajatlarni yozdingizmi» deb so'raydi." },
    ],
    chartTitle: 'Dekabr, kategoriyalar',
    sample: "Namuna ma'lumot",
    limit: 'limit',
    bars: [
      { icon: '🍕', name: 'Oziq-ovqat', amount: 2_400_000, limit: 3_000_000 },
      { icon: '🏠', name: 'Uy-joy', amount: 1_500_000 },
      { icon: '🚗', name: 'Transport', amount: 680_000, limit: 600_000 },
      { icon: '💊', name: "Sog'liq", amount: 310_000 },
    ],
  },
  steps: {
    title: 'Uch qadamda boshlang',
    items: [
      { title: 'Guruh oching', text: "Oila bilan yoki faqat o'zingiz uchun. Tayyor guruh ham bo'ladi." },
      { title: "Botni qo'shib, admin qiling", text: "Admin bo'lmasa, bot guruhdagi yozuvlarni ko'ra olmaydi." },
      { title: 'Birinchi xarajatni yozing', text: "«50k taksi» deb yuboring. Bot javob bersa, hammasi tayyor." },
    ],
  },
  faq: {
    title: "Ko'p so'raladigan savollar",
    items: [
      { q: 'Bot pullikmi?', a: "Boshlash bepul. Matn bilan yozish, hisobotlar va eksport uchun to'lov so'ralmaydi." },
      { q: 'Bir o\'zim ishlatsam bo\'ladimi?', a: "Ha. Yozuvlar guruhda yuritiladi, shuning uchun o'zingiz va bot bor guruh oching." },
      { q: 'Yozuvlarimni kim ko\'radi?', a: "Guruhingiz a'zolari. Panelga Telegram orqali kiriladi va unda faqat siz a'zo bo'lgan guruhlar ko'rinadi." },
      { q: 'Panelga qanday kiraman?', a: "Botga shaxsiy chatda /login yozing. Bot 10 daqiqa amal qiladigan havola yuboradi, parol kerak emas." },
      { q: 'Kechagi xarajatni yozsam bo\'ladimi?', a: "Ha: «kecha 30k non», «3 kun oldin 20k taksi» yoki «16.12 45k dori». Kelajakdagi sana qabul qilinmaydi." },
      { q: 'Bot xabarimni tushunmasa-chi?', a: "Summaga o'xshash narsa bo'lsa, bot misollar bilan javob beradi. Oddiy suhbatga aralashmaydi." },
    ],
  },
  final: { title: 'Bugungi xarajatdan boshlang', text: "Botni guruhga qo'shing va birinchi summani yozing." },
  footer: { madeBy: 'Countlist, NafiSoft loyihasi', site: 'nafisoft.uz' },
};
