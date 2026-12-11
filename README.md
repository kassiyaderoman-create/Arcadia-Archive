# Arcadia Archive

Life is Strange uchun o‘zbekcha fan-sayt. Loyihada o‘yin sahifalari, treyler, galereya, radio va matnlarni tahrirlash uchun admin panel bor.

## GitHub’ga yuklash

1. ZIP’ni oching. Ichidagi **hamma fayl va papkani** bitta GitHub repozitoriysining asosiy qismiga joylang.
2. GitHub’da asosiy qismda `package.json`, `vercel.json`, `netlify.toml` va `dist` ko‘rinishi kerak.
3. `.env` va `node_modules` papkasini GitHub’ga qo‘shmang. ZIP ichidagi `.env.example` sozlama namunasidir.

## Vercel yoki Netlify’da joylash

| Vercel | Netlify |
| --- | --- |
| **Add New → Project** orqali GitHub repozitoriysini import qiling. Framework Preset sifatida **Other**ni tanlang. Sozlamalar `vercel.json`da bor. | **Add new site → Import an existing project** orqali GitHub repozitoriysini tanlang. Sozlamalar `netlify.toml`da bor. |
| Node.js versiyasi **22.x**. | Node.js versiyasi **22**. |

Build buyrug‘i `npm run build`. Sayt papkasi `dist`. `dist` papkasining o‘zini platformaga tortib yuklash orqali faqat saytning statik qismini joylash mumkin. Admin paneli uchun **butun repozitoriyni import qiling**.

## Joylangan saytda admin paneli

Sayt baza sozlamalarisiz ham tomoshabinlar uchun ochiladi. `/admin` orqali matn saqlash uchun [Turso](https://turso.tech/) bazasi kerak.

1. Turso’da yangi baza yarating. Baza ulanish URL’i va yozish huquqiga ega bazaga tegishli tokenni oling.
2. Mahalliy loyiha papkasida `.env.example`dan `.env` nusxasini oling. `TURSO_DATABASE_URL` va `TURSO_AUTH_TOKEN`ni to‘ldiring.
3. VS Code terminalini shu papkada oching va quyidagilarni bajaring:

   ```powershell
   npm install
   npm run db:init
   ```

4. Vercel’dagi **Settings → Environment Variables** yoki Netlify’dagi **Project configuration → Environment variables** bo‘limiga uchta sozlamani kiriting:

   | Nomi | Qiymati |
   | --- | --- |
   | `TURSO_DATABASE_URL` | Baza ulanish URL’i |
   | `TURSO_AUTH_TOKEN` | Shu bazaning yozish huquqiga ega tokeni. Netlify’da Functions uchun ham mavjud bo‘lsin |
   | `ARCADIA_ADMIN_PASSWORD` | Yangi sayt uchun o‘zingiz tanlagan maxfiy parol |

5. Saytni qayta joylang. Saytingiz manziliga `/admin` qo‘shib oching va platformada belgilagan parolni kiriting.

Eski ChatGPT Sites sahifasi va yangi joylangan nusxaning bazalari alohida. ZIP ichida oldingi parol, sessiyalar yoki boshqa maxfiy qiymatlar yo‘q.

## VS Code’da ishga tushirish

Node.js 22 o‘rnatilgan bo‘lsa, loyiha papkasidagi terminalda:

```powershell
npm install
npm run dev
```

Brauzerda [http://localhost:4173](http://localhost:4173) ochiladi. Admin panelini kompyuterda ham sinash uchun `.env` faylida `ARCADIA_ADMIN_PASSWORD`ni belgilang va serverni qayta ishga tushiring. Turso qiymatlari bo‘sh bo‘lsa, sinov uchun mahalliy baza `.data` papkasida avtomatik yaratiladi.

## Arcadia Archive 2.0

`build.mjs` statik sahifalar, global qidiruv indeksi va sitemap yaratadi. Arxiv bo‘limlari `collections.mjs` orqali quriladi. Kontent `content/` papkasida, interfeys skriptlari va uslublari `dist/` papkasida.

- Xaritadagi joylashuv sxematik. Tasdiqlangan kadr va epizod bog‘lanishlari mavjud joylarda ko‘rsatiladi.
- Tanlovlar katalogi Chrysalis epizodidan boshlanadi. Personajlar arxivida kadri tasdiqlanmagan portretlar monogramma bilan ko‘rsatiladi.
- Radio internetga ulangan holda provayder taqdim etgan parchalarni ijro etadi. To‘liq treklar Spotify orqali ochiladi. ZIP ichiga saundtrek audio fayllari kiritilmagan.
- O‘z domeningiz uchun qurish muhitida `SITE_ORIGIN` qiymatini masalan `https://saytingiz.uz` shaklida belgilang. Bu canonical manzillar va sitemap’ga qo‘llanadi.

## Telefon versiyasi

Menyu, epizod tanlagichi va radio boshqaruvi kichik ekranlarga moslashtirilgan. Galereyada chapga yoki o‘ngga surib kadr almashtiring.
