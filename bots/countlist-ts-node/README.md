# 💰 Telegram Expense Tracker

> Production-ready Telegram bot + Web dashboard for tracking group expenses

[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520-339933?logo=node.js)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs)](https://nestjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)](https://www.prisma.io/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://reactjs.org/)

---

## 📋 Mundarija

- [Loyiha haqida](#-loyiha-haqida)
- [Imkoniyatlar](#-imkoniyatlar)
- [Arxitektura](#%EF%B8%8F-arxitektura)
- [Texnologiyalar](#-texnologiyalar)
- [Ishga tushurish](#-ishga-tushurish)
- [Bot sozlash](#-telegram-bot-sozlash)
- [Foydalanish](#-foydalanish)
- [API hujjatlari](#-api-endpoints)
- [Loyiha tuzilmasi](#-loyiha-tuzilmasi)
- [Deployment](#-deployment)

---

## 🎯 Loyiha haqida

**Telegram Expense Tracker** — guruh xarajatlarini kuzatib boruvchi to'liq tizim:

- 🤖 **Telegram Bot** — guruhda xarajatlarni natural matn orqali kiritish
- 🚀 **REST API** — barcha biznes logika
- 💻 **Web Dashboard** — analitika, hisobotlar, boshqaruv

**Misol:**

```
Foydalanuvchi: 500000 so'm ovqatga
Bot: ✅ Xarajat qo'shildi
     👤 Ali
     💵 500,000 so'm
     📝 ovqatga
     🏷 🍕 Oziq-ovqat
```

---

## ✨ Imkoniyatlar

### 🤖 Telegram Bot

- ✅ **Tezkor kiritish** — tugma bosmasdan, guruhda shunchaki yozing: `- 10 ming taksiga`, `500000 so'm`, `2 mln`, `50k`, `10 тысяч такси`, summa oxirida ham: `taksi 15000`. Izohsiz ham bo'ladi: `55ming` (kategoriya keyin tanlanadi). Chek rasmi ostidagi yozuv ham o'qiladi
- ✅ **Daromad** — `+2 mln oylik` (`+` belgisi bilan; xarajat hisobotlariga aralashmaydi, `/month` da alohida qator)
- ✅ **Eski sana** — `kecha 30k non`, `o'tgan kuni ...`, `3 kun oldin ...`, `вчера ...`, `12.10 non 8000`, `05.10.2026 ...`; yoki yozuv ostidagi **📅 Sana** tugmasi (oxirgi 7 kun). Kelajak sanasi qabul qilinmaydi
- ✅ **💳 Hisoblar** (`/hisoblar`) — karta/naqd, boshlang'ich qoldiq, balans (boshlang'ich + daromad − xarajat), ⭐ asosiy, ⬆️ tartib, 🔒 yopish (o'chirilmaydi) / 👁 qayta ochish, «Nol hisoblarni yopish»
- ✅ Har yozuv ostida tugmalar: hisob tanlash, **📅 Sana**, **🏷 Kategoriya** (➕ yangi kategoriya — saqlanadi va keyin o'zi taklif qilinadi), **«↩️ Bekor qilish»** — faqat yozgan odam, 24 soat ichida
- ✅ Ovozli xabar orqali xarajat (Google Gemini yoki OpenAI Whisper — `GEMINI_API_KEY` yoki `OPENAI_API_KEY`, ixtiyoriy)
- ✅ Avtomatik kategoriya aniqlash
- ✅ `/start /help /today /week /month /stats /top /categories /hisoblar /cancel /export /reminder /login`
- ✅ Inline keyboard menyular
- ✅ Multi-currency: UZS, USD, EUR, RUB
- ✅ Multi-group support
- ✅ Role-based access (admin/member)

### 📊 Analytics

- ✅ Kunlik / haftalik / oylik grafiklar
- ✅ Kategoriya pie chart
- ✅ Top sarflovchilar reytingi
- ✅ Oylik limit kuzatuvi
- ✅ Trend tahlili (prognoz)

### 📤 Export

- ✅ **PDF** — chop etishga tayyor format
- ✅ **CSV** — universal format
- ✅ **Excel (.xlsx)** — pivot tahlil uchun

### 🎨 Dashboard

- ✅ **Mini App «Tarix»** (`/history`) — bot menyu tugmasidan ochilganda shu sahifa: kunlar bo'yicha yozuvlar va kunlik jami (xarajat / daromad), tezkor qidiruv (izoh, kategoriya, hisob), Hammasi/Xarajat/Daromad filtri, bosilganda tahrirlash (summa, izoh, turi, kategoriya, hisob, sana) va o'chirish (ikki bosqichli tasdiq). Boshqaning yozuvi faqat ko'rish rejimida
- ✅ Premium fintech UI design
- ✅ Dark / Light mode
- ✅ Responsive (desktop + mobile)
- ✅ Framer Motion animatsiyalar
- ✅ Real-time data updates

### 🔐 Xavfsizlik

- ✅ JWT + Refresh Token
- ✅ Role-based guards
- ✅ Rate limiting (Throttler)
- ✅ Input validation (class-validator + Zod)
- ✅ SQL injection himoyasi (Prisma)

---

## 🏗️ Arxitektura

```
┌──────────────────────────────────────────────────────────────┐
│                      USER INTERFACES                          │
├─────────────────────────┬────────────────────────────────────┤
│    📱 Telegram Bot      │      💻 Web Dashboard               │
│   (Telegraf + TS)       │   (React + Vite + TailwindCSS)     │
└──────────┬──────────────┴───────────────┬────────────────────┘
           │                              │
           │         HTTP/WebSocket        │
           └──────────┬───────────────────┘
                      │
           ┌──────────▼──────────┐
           │   🚀 NestJS API     │
           │   (Fastify + JWT)   │
           └──────────┬──────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
   ┌────▼────┐   ┌────▼────┐   ┌───▼────┐
   │ Postgres│   │  Redis  │   │  S3    │
   │ (Prisma)│   │ (Cache) │   │(files) │
   └─────────┘   └─────────┘   └────────┘
```

---

## 🛠️ Texnologiyalar

### Backend

| Texnologiya | Maqsadi |
|-------------|---------|
| **Node.js 20+** | Runtime |
| **TypeScript 5** | Strict typing |
| **NestJS 10** | API framework |
| **Fastify** | HTTP server (Express dan tezroq) |
| **Telegraf** | Telegram bot framework |
| **Prisma** | ORM |
| **PostgreSQL** | Asosiy ma'lumotlar bazasi |
| **Redis** | Cache + sessions |
| **JWT + Passport** | Authentication |
| **Zod** | Schema validation |

### Frontend

| Texnologiya | Maqsadi |
|-------------|---------|
| **React 18** | UI library |
| **Vite 5** | Build tool |
| **TailwindCSS 3** | Styling |
| **Redux Toolkit** | Global state |
| **TanStack Query** | Server state |
| **React Router 6** | Routing |
| **Recharts** | Grafiklar |
| **Framer Motion** | Animatsiyalar |
| **Axios** | HTTP client |
| **Lucide Icons** | Iconlar |

---

## 🚀 Ishga tushurish

### Talablar

- **Node.js** ≥ 20.0.0
- **PostgreSQL** ≥ 14
- **Redis** ≥ 7
- **Yarn** yoki **npm**

### 1. Loyihani klonlash

```bash
git clone <repo-url>
cd countlist-ts-node
```

### 2. PostgreSQL va Redis o'rnatish

**Ubuntu / Debian:**

```bash
sudo apt install postgresql redis-server
sudo systemctl start postgresql redis-server
sudo -u postgres createdb expense_tracker
sudo -u postgres psql -c "CREATE USER expense_user WITH PASSWORD 'strong_password';"
sudo -u postgres psql -c "GRANT ALL ON DATABASE expense_tracker TO expense_user;"
```

**macOS (Homebrew):**

```bash
brew install postgresql@15 redis
brew services start postgresql@15
brew services start redis
createdb expense_tracker
```

**Windows:**

- PostgreSQL: <https://www.postgresql.org/download/windows/>
- Redis: WSL ichida yoki <https://github.com/microsoftarchive/redis/releases>

### 3. Telegram Bot Token olish

1. Telegramda [@BotFather](https://t.me/BotFather) ga boring
2. `/newbot` buyrug'ini yuboring
3. Bot uchun **ism** va **username** kiriting (masalan: `MyExpenseBot`)
4. Olingan **token**ni saqlang (`123456:ABC-DEF...`)

### 4. Environment variables

```bash
cp .env.example .env
```

`.env` faylini tahrirlang:

```env
# Telegram Bot
BOT_TOKEN=123456789:AAH_your_real_token_here
ADMIN_TELEGRAM_ID=123456789

# Database
DATABASE_URL=postgresql://expense_user:strong_password@localhost:5432/expense_tracker

# Redis
REDIS_URL=redis://localhost:6379

# API
API_PORT=4340
JWT_SECRET=use-openssl-rand-base64-32-to-generate
JWT_REFRESH_SECRET=use-openssl-rand-base64-32-different

# Web
VITE_API_URL=/api

NODE_ENV=development
```

**Secret generatsiya qilish:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 5. Dependencies o'rnatish

```bash
yarn install
# yoki
npm install
```

### 6. Database migration

```bash
yarn db:generate    # Prisma client generate
yarn db:migrate     # Migration yaratish va ishga tushurish
```

> Repoda `migrations/` papkasi yo'q — sxema `prisma db push` bilan qo'llanadi
> (`cd packages/database && npx prisma db push`). `/transfer` (hisoblar orasida
> o'tkazma) yangi `transfers` jadvalini qo'shadi: deploy'da `db push` ni bir marta bajaring.

### Pullik paketlar (Plus / Pro / Max) — ixtiyoriy, standart holatda O'CHIQ

Obuna birligi — **guruh**. `BILLING_ENABLED=1` bo'lmasa bot avvalgidek ishlaydi: limit tekshiruvi ham,
DB so'rovi ham yo'q; `/tarif` faqat «Pullik paketlar hali yoqilmagan» deydi.

Limitlar (oyiga, guruhga; matnli yozuv va transfer cheklanmaydi):

| | Free | Plus | Pro | Max |
|---|---|---|---|---|
| 🎙 Ovozli xabar | 30 | 300 | 1000 | 3000 |
| 💳 Hisoblar | 3 | 10 | 30 | 100 |

Yoqish tartibi:

1. Yangi jadvallar (`group_subscriptions`, `payments`, `usage_counters`): `cd packages/database && npx prisma db push`
   (flag o'chiq bo'lsa ham xavfsiz — jadvallar bo'sh turadi).
2. Railway Variables (qiymatlarni egasi belgilaydi, `.env.example` da izohlari bor):
   - `TARIF_PLUS_NARX` / `TARIF_PRO_NARX` / `TARIF_MAX_NARX` — karta narxi (so'm). Bo'sh bo'lsa o'sha paket sotilmaydi.
   - ⭐ Stars: `TOLOV_STARS=1` + `TARIF_*_STARS`.
   - 💳 Karta: `TOLOV_KARTA`, `TOLOV_KARTA_EGASI` (+ `ADMIN_TELEGRAM_ID` — chek shunga boradi).
3. `BILLING_ENABLED=1` — oxirida, qayta ishga tushirish.
4. Tekshirish: guruhda `/tarif`. Sovg'a / xato tuzatish: admin `/grant <guruh_telegram_id> <plus|pro|max> <kun>`
   (flag yoqilmagan bo'lsa ham ishlaydi — obunani oldindan tayyorlab qo'yish mumkin).

Karta oqimi: `/tarif` → 💳 tugma → botning shaxsiy chati (`start=pay_<groupId>_<plan>`) → chek rasmi → admin ✅/❌.
Chek guruhga yuborilmaydi. Admin pul bank ilovasida kelganini ko'rgandan keyin bosadi.

### 7. Default kategoriyalarni seed qilish (ixtiyoriy)

```bash
cd packages/database
npx prisma db seed
```

### 8. Loyihani ishga tushurish

3 ta terminalda parallel:

**Terminal 1 — Bot:**

```bash
yarn bot
# yoki
yarn workspace @expense-tracker/bot dev
```

**Terminal 2 — API:**

```bash
yarn api
# yoki
yarn workspace @expense-tracker/api dev
```

**Terminal 3 — Web:**

```bash
yarn web
# yoki
yarn workspace @expense-tracker/web dev
```

### 9. Tekshirish

- **API:** <http://localhost:4340/api>
- **Swagger:** <http://localhost:4340/api/docs>
- **Dashboard:** <http://localhost:3000>
- **Bot:** Telegramda botingiz orqali

---

## 📱 Telegram Bot sozlash

### 1. Botni guruhga qo'shish

1. Yaratgan botingizni Telegram guruhga qo'shing
2. Guruhda botni **admin** qiling (xabarlarni o'qishi uchun)
3. Guruhda `/start` yuboring

### 2. Privacy mode o'chirish (muhim!)

Bot guruh xabarlarini o'qishi uchun [@BotFather](https://t.me/BotFather) da:

```
/mybots → <bot> → Bot Settings → Group Privacy → Turn off
```

### 3. Komandalarni o'rnatish (ixtiyoriy)

[@BotFather](https://t.me/BotFather) da `/setcommands`:

```
start - Botni ishga tushirish
help - Yordam
today - Bugungi xarajatlar
week - Haftalik statistika
month - Oylik statistika
stats - Umumiy statistika
top - Top kategoriyalar
categories - Kategoriyalar
limit - Limitlarni o'rnatish
balance - Balans
export - Eksport (PDF/CSV/Excel)
settings - Sozlamalar
```

---

## 💡 Foydalanish

### Xarajat qo'shish

Guruhda quyidagicha xabar yuboring:

| Yuborilgan matn | Aniqlangan miqdor | Kategoriya |
|-----------------|-------------------|------------|
| `500000 so'm ovqatga` | 500,000 UZS | 🍕 Oziq-ovqat |
| `2 mln remontga` | 2,000,000 UZS | 🏠 Uy-joy |
| `50k taksi` | 50,000 UZS | 🚗 Transport |
| `100 usd telefonga` | $100 | 💻 Texnologiya |
| `15000 sport` | 15,000 UZS | ⚽ Sport |
| `- 10 ming taksiga` | 10,000 UZS | 🚗 Transport |
| `10 тысяч такси` / `50 минг нон` | 10,000 / 50,000 UZS | — |
| `25 000 so‘m ovqat` | 25,000 UZS | 🍕 Oziq-ovqat |

- Boshidagi `-` (yoki `–`, `−`) — xarajat. Ishorasiz yozilsa ham xarajat.
- `+ 5 mln oylik` — daromad: bot **hali daromadni hisoblamaydi** va buni ochiq aytadi (xarajat qilib yozmaydi).
- Valyuta yoki `k/ming/mln` siz 500 dan kichik son xarajat hisoblanmaydi — `3 kishi keladi` yozilmaydi.
- Ovozli xabar ham xuddi shu qoidalar bilan ishlaydi.
- Yozilgan xarajat ostidagi **↩️ Bekor qilish** — faqat yozgan odam, 24 soat ichida, bir marta.

### Statistika ko'rish

```
/today    → Bugungi xarajatlar
/week     → Haftalik
/month    → Oylik
/top      → Top 5 kategoriya
/stats    → Umumiy
```

### Limit o'rnatish

`/limit` yuborib, dashboardda batafsil sozlang.

### Dashboard ga kirish

Panel `/app` ostida ishlaydi. Kirishning ikki yo'li bor, ikkalasida ham parol yo'q:

- **Bot havolasi.** Botga **shaxsiy chatda** `/login` yoziladi (yoki paneldagi «Telegram orqali kirish»
  tugmasi bosiladi). Bot 10 daqiqa amal qiladigan havola yuboradi: `WEB_URL/login#token=...`. Havola bot
  tokeni bilan imzolanadi, API uni tekshiradi. Guruhda havola berilmaydi — aks holda guruhdagi har kim
  so'ragan odam nomidan kira olardi.
- **Telegram Mini App.** Panel Telegram ichida (bot menyu tugmasi) ochilsa, `initData` imzosi bilan o'zi kiradi.

Kerakli sozlamalar:

1. **bot**: `WEB_URL=https://countlist.nafisoft.uz/app` — `/app` bilan, oxirida `/` siz.
2. **api**: `BOT_TOKEN` (bot bilan bir xil). Bo'lmasa kirish 503 qaytaradi.
3. **api**: `JWT_SECRET` va `JWT_REFRESH_SECRET` — tasodifiy uzun qiymat (`openssl rand -hex 32`).
   `NODE_ENV=production` da ular bo'lmasa yoki namuna qiymatda bo'lsa API **ishga tushmaydi**.

Ixtiyoriy: Telegram Login Widget. BotFather `/setdomain` qilingan bo'lsa, web build'da
`VITE_TELEGRAM_LOGIN_WIDGET=1` qo'ying.

---

**Kunlik eslatma (`/reminder`).** Har kuni Toshkent vaqti bilan 22:00 da
«Bugungi xarajatlarni yozib qo'ydingizmi?» keladi; guruhda — bugungi jami bilan.
Guruhda faqat admin yoqadi/o'chiradi. Bot bloklansa yoki guruhdan chiqarilsa —
eslatma o'zi o'chadi. Holat `bot_reminders` jadvalida (bot ishga tushganda
o'zi yaratadi, migratsiya kerak emas).

## 🔌 API Endpoints

To'liq hujjatlar: <http://localhost:4340/api/docs>

### Auth

```
POST   /api/auth/telegram      # Telegram Login Widget orqali login
POST   /api/auth/bot-link      # Bot /login havolasi orqali login
POST   /api/auth/refresh       # Token yangilash
POST   /api/auth/logout        # Chiqish
GET    /api/auth/me            # Joriy foydalanuvchi
```

### Expenses

```
GET    /api/expenses                    # List + filter (?type=EXPENSE|INCOME|ALL, default EXPENSE; ?search=)
POST   /api/expenses                    # Qo'shish
GET    /api/expenses/:id                # Bittasini olish
PATCH  /api/expenses/:id                # Yangilash (faqat muallif): amount, description, type,
                                           #   categoryId, accountId (null — olib tashlash), date "YYYY-MM-DD"
DELETE /api/expenses/:id                # O'chirish
GET    /api/expenses/stats/:groupId     # Statistika
```

### Accounts

```
GET    /api/accounts?groupId=           # Hisoblar + balans (boshqaruv botda: /hisoblar)
```

### Analytics

```
GET    /api/analytics/dashboard/:groupId   # Dashboard stats
GET    /api/analytics/full/:groupId        # To'liq analytics
GET    /api/analytics/trends/:groupId      # Trendlar (kunlik/haftalik/oylik)
```

### Categories

```
GET    /api/categories                # Ro'yxat
POST   /api/categories                # Yaratish
PATCH  /api/categories/:id            # Yangilash
DELETE /api/categories/:id            # O'chirish
```

### Groups

```
GET    /api/groups                    # Mening guruhlarim
GET    /api/groups/:id                # Bittasini olish
GET    /api/groups/:id/summary        # Statistika
PATCH  /api/groups/:id/settings       # Sozlamalar (admin)
```

### Limits

```
POST   /api/limits                    # Limit o'rnatish
GET    /api/limits?groupId=&month=    # Ro'yxat (foydalanish bilan)
DELETE /api/limits/:id                # O'chirish
```

### Exports

```
POST   /api/exports/generate          # PDF/CSV/Excel yaratish
```

---

## 📁 Loyiha tuzilmasi

```
countlist-ts-node/
├── apps/
│   ├── bot/                          # 🤖 Telegram Bot
│   │   ├── src/
│   │   │   ├── commands/             # /start, /help, /stats, /export
│   │   │   ├── handlers/             # Callback, message handlers
│   │   │   ├── keyboards/            # Inline keyboards
│   │   │   ├── middlewares/          # Group auto-upsert
│   │   │   ├── services/             # ExpenseService, UserService
│   │   │   ├── types/                # BotContext interface
│   │   │   ├── utils/                # Logger, Redis client
│   │   │   ├── config.ts             # Env config
│   │   │   └── index.ts              # Bot entry point
│   │   └── package.json
│   │
│   ├── api/                          # 🚀 NestJS REST API
│   │   ├── src/
│   │   │   ├── common/
│   │   │   │   ├── decorators/       # @CurrentUser, @Public, @Roles
│   │   │   │   ├── filters/          # Global exception filter
│   │   │   │   ├── guards/           # JwtAuthGuard, RolesGuard
│   │   │   │   └── interceptors/     # Response interceptor
│   │   │   ├── config/               # Configuration
│   │   │   ├── modules/
│   │   │   │   ├── auth/             # JWT auth + strategies
│   │   │   │   ├── expenses/         # CRUD + stats
│   │   │   │   ├── analytics/        # Charts data
│   │   │   │   ├── categories/       # Category management
│   │   │   │   ├── groups/           # Group settings
│   │   │   │   ├── limits/           # Monthly limits
│   │   │   │   └── exports/          # PDF/CSV/Excel
│   │   │   ├── prisma/               # Prisma service
│   │   │   ├── app.module.ts
│   │   │   └── main.ts               # API entry point
│   │   └── package.json
│   │
│   └── web/                          # 💻 React Dashboard
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/               # Card, Button, Badge, StatCard
│       │   │   ├── charts/           # AreaChart, PieChart, BarChart
│       │   │   └── layout/           # Sidebar, Header, DashboardLayout
│       │   ├── pages/                # 10 ta sahifa
│       │   │   ├── LoginPage.tsx
│       │   │   ├── OverviewPage.tsx
│       │   │   ├── ExpensesPage.tsx
│       │   │   ├── AnalyticsPage.tsx
│       │   │   ├── CategoriesPage.tsx
│       │   │   ├── GroupsPage.tsx
│       │   │   ├── LimitsPage.tsx
│       │   │   ├── ExportsPage.tsx
│       │   │   └── SettingsPage.tsx
│       │   ├── store/                # Redux Toolkit slices
│       │   │   ├── slices/
│       │   │   │   ├── auth.slice.ts
│       │   │   │   └── ui.slice.ts
│       │   │   └── index.ts
│       │   ├── services/             # API client, Query client
│       │   ├── hooks/                # useAppSelector
│       │   ├── utils/                # cn(), format()
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   └── index.css
│       ├── index.html
│       ├── tailwind.config.js
│       ├── vite.config.ts
│       └── package.json
│
├── packages/
│   ├── database/                     # 🗄️ Prisma
│   │   ├── prisma/
│   │   │   └── schema.prisma         # 11 ta jadval
│   │   ├── src/
│   │   │   └── index.ts              # Prisma client singleton
│   │   └── package.json
│   │
│   └── shared/                       # 📦 Shared utilities
│       ├── src/
│       │   ├── types/                # ApiResponse, AnalyticsData, etc.
│       │   ├── schemas/              # Zod schemas
│       │   ├── utils/
│       │   │   └── expense-parser.ts # Natural text parser
│       │   └── index.ts
│       └── package.json
│
├── .env.example                      # Env namuna
├── .gitignore
├── package.json                      # Root workspace config
└── README.md                         # Ushbu fayl
```

---

## 🗄️ Database Schema

11 ta asosiy jadval:

| Jadval | Maqsadi |
|--------|---------|
| `users` | Telegram foydalanuvchilar |
| `groups` | Telegram guruhlar |
| `group_members` | Guruh a'zolari (role bilan) |
| `group_settings` | Har bir guruh sozlamalari |
| `categories` | Xarajat kategoriyalari |
| `expenses` | Xarajatlar (indexed by month/year/week) |
| `monthly_limits` | Oylik limitlar |
| `recurring_expenses` | Takroriy xarajatlar |
| `exports` | Export tarixi |
| `notifications` | Bildirishnomalar |
| `audit_logs` | Audit trail |
| `refresh_tokens` | JWT refresh tokens |

To'liq schema: `packages/database/prisma/schema.prisma`

---

## 🚢 Deployment

### Uy serveri (countlist.nafisoft.uz)

```bash
yarn install --frozen-lockfile && yarn db:generate
yarn workspace @expense-tracker/shared build
yarn workspace @expense-tracker/bot build
yarn workspace @expense-tracker/api build
yarn workspace @expense-tracker/web build        # → apps/web/dist
yarn workspace @expense-tracker/landing build    # → apps/landing/dist

PORT=4340 HOST=127.0.0.1 NODE_ENV=production yarn workspace @expense-tracker/api start
STATIC_PORT=4341 node deploy/static-server.mjs   # / → landing, /app → panel
```

| Yo'l | Xizmat | Port |
|---|---|---|
| `/ingest` | bot | 4320 |
| `/api` | API (`GET /api/health` → 200, baza o'chiq bo'lsa 503) | 4340 |
| `/app`, `/` | `deploy/static-server.mjs` | 4341 |


### Production build

```bash
yarn build:all
```

### Variantlar

#### Variant 1: VPS (Ubuntu/Debian)

```bash
# 1. Node.js + PostgreSQL + Redis o'rnatish
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs postgresql redis-server

# 2. PM2 process manager
npm install -g pm2

# 3. Loyiha
git clone <repo-url>
cd countlist-ts-node
yarn install
yarn build:all
yarn db:migrate

# 4. PM2 bilan ishga tushurish
pm2 start apps/api/dist/main.js --name expense-api
pm2 start apps/bot/dist/index.js --name expense-bot
pm2 save && pm2 startup

# 5. Nginx reverse proxy
sudo apt install nginx
sudo nano /etc/nginx/sites-available/expense-tracker
```

**Nginx config:**

```nginx
server {
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:4340;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}

server {
    server_name dashboard.yourdomain.com;
    root /var/www/expense-tracker/apps/web/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/expense-tracker /etc/nginx/sites-enabled/
sudo certbot --nginx -d api.yourdomain.com -d dashboard.yourdomain.com
sudo systemctl reload nginx
```

#### Variant 2: PaaS

- **Railway** / **Render** — API + Bot
- **Vercel** / **Netlify** — Web frontend
- **Supabase** / **Neon** — PostgreSQL
- **Upstash** — Redis

### Production checklist

- [ ] `NODE_ENV=production`
- [ ] Kuchli `JWT_SECRET` va `JWT_REFRESH_SECRET`
- [ ] HTTPS (SSL/TLS sertifikat)
- [ ] CORS origins ni cheklash
- [ ] Rate limiting sozlamalari
- [ ] Database backup sxemasi
- [ ] Monitoring (Sentry, DataDog)
- [ ] Webhook URL (polling o'rniga)

---

## 🧪 Testing

```bash
# Xarajat parseri (node:test, bazasiz, internetsiz)
yarn workspace @expense-tracker/shared test

# Ovozli xabar servisi (Telegram va OpenAI mock qilingan)
yarn workspace @expense-tracker/bot test

# Telegram kirish imzosini tekshirish (node:test)
yarn workspace @expense-tracker/api test

# E2E tests
yarn workspace @expense-tracker/api test:e2e
```

---

## 🤝 Hissa qo'shish

1. Fork
2. Feature branch: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Pull Request

---

## 📜 License

MIT License

---

## 🆘 Yordam

| Muammo | Yechim |
|--------|--------|
| Bot xabarlarni ko'rmayapti | Privacy mode'ni o'chiring (@BotFather) |
| `prisma generate` xatolik | `cd packages/database && npx prisma generate` |
| Port 4340 band | `.env` da `API_PORT` ni o'zgartiring |
| CORS xatolik | API ning `main.ts` da `origin` ni qo'shing |
| Redis ulanmayapti | `redis-cli ping` bilan tekshiring |

---

## 📞 Kontakt

- 🐛 Issues: GitHub Issues
- 📧 Email: support@yourdomain.com
- 💬 Telegram: @your_support_bot

---

**Made with ❤️ in Uzbekistan 🇺🇿**

---

**Muallif:** [@Abdulloh_77700](https://t.me/Abdulloh_77700)
