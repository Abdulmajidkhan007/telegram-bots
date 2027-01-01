# Telegram botlar: egasi uchun xarita

Unutib qo'ysangiz, shu faylni o'qing. AI uchun qoidalar: [`CLAUDE.md`](../CLAUDE.md), qarorlar sababi: [`ARXITEKTURA-TARIXI.md`](ARXITEKTURA-TARIXI.md).

## Nima bu

16 ta mustaqil bot bitta repoda. Har biri o'z papkasida, papkani olib chiqsangiz ham ishlaydi. Har bot nima qilishi README jadvalida, holati: [`HOLAT.md`](HOLAT.md).

## Nima qayerda

| Izlayapman | Joyi |
|---|---|
| Botlar ro'yxati va ishga tushirish buyrug'i | `bots.json` |
| Botlar kodi | `bots` |
| Umumiy buyruqlar (`list`, `setup`, `start`) | `tools/run.js` |
| Kalit qolib ketmaganini tekshirish | `tools/scan-secrets.js` |
| Savdoga oid botlar | `bots/atoyo-ai-bot`, `bots/atoyo-rag-bot` |
| Kino bot | `bots/kino-bot` |
| HR bot | `bots/hr-bot` |
| Guruh xulosasi | `bots/xulosa-ai-bot` |

## Bitta amalning yo'li

Botni yoqish: `npm run start` → `tools/run.js` ro'yxatni `bots.json` dan oladi → bot papkasidagi `.env` bilan jarayon ochiladi → bot Telegram'dan xabarlarni kutadi. Xabar kelgach nima bo'lishi har botning o'z README'sida.

## Nega shunday

- **Har bot alohida:** bittasi yiqilsa, boshqalari ishlaydi
- **Token faqat `.env` da:** repo ochiq, hamma ko'radi
- **Ro'yxat `bots.json` da:** yangi bot uchun umumiy kodga tegilmaydi

## Ishga tushirish va tekshirish

```bash
npm run list
npm run setup        # .env fayllarini namunadan ochadi
npm run scan         # commit'dan oldin: kalit qolmaganmi
```

## O'zim o'zgartirsam

| Nima | Qayerda |
|---|---|
| Bot gaplari | bot papkasidagi kodda, README'si yo'l ko'rsatadi |
| Yangi bot | `bots` ichida yangi papka, keyin `bots.json` ga qator |
| Bot sozlamasi | bot papkasidagi `.env`, namunasi `.env.example` |

Tartibi: yangi branch → bitta kichik o'zgarish → tekshiruv buyrug'i → commit → PR. Test yiqilsa, avval xabarini o'qing.
