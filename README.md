# 🍕 Pizza Bot — Telegram Mini App + Admin Panel

## ☁️ Vercel (24/7, asosiy rejim)
| Qism | Manzil |
|---|---|
| Mini App | https://test-bot-sigma-three.vercel.app |
| Admin Panel | https://test-bot-sigma-three.vercel.app/admin/ (yoki botda `/admin`) |

- GitHub'ga `git push` qilinsa — Vercel o'zi qayta deploy qiladi.
- Maxfiy sozlamalar: Vercel → Project → Settings → Environment Variables.
- Botni Vercel'ga ulash: `npm run telegram:vercel -- https://test-bot-sigma-three.vercel.app`
- Botni yana kompyuterga qaytarish: `npm run telegram:local`, so'ng `Enable-ScheduledTask PizzaBot` va `Start-ScheduledTask PizzaBot`

---

## 💻 Kompyuterda ishlatish (localhost)

| Qism | Manzil |
|---|---|
| Backend API + Bot + Mini App | http://localhost:3000 |
| Admin Panel | http://localhost:5174 (parol: `.env` → `ADMIN_PASSWORD`) |

## 1. Paketlarni o'rnatish (bir marta)
```powershell
npm run install:all
```

## 2. Baza (bir marta, yoki schema.prisma o'zgarganda)
```powershell
npm run db:migrate
```
```powershell
npm run db:seed
```

## 3. Ishga tushirish
```powershell
npm run start:all
```

## 4. Telegram'ga ulash (Cloudflare Tunnel — akkaunt shart emas)
1. Alohida terminalda:
   ```powershell
   & "C:\Program Files (x86)\cloudflared\cloudflared.exe" tunnel --url http://localhost:3000
   ```
2. Chiqqan `https://....trycloudflare.com` manzilini `.env` dagi `WEBAPP_URL="..."` ichiga yozing.
3. Server terminalida Ctrl+C, so'ng yana `npm run start:all`.
4. Telegram'da botga `/start` yozing → **🍕 Menyuni ochish**.

Har safar tunnel qayta ishga tushsa, manzil o'zgaradi — 2–3-qadamni takrorlang.
(ngrok ham ishlaydi: `ngrok http 3000`, lekin u uchun ngrok.com akkaunti va authtoken kerak.)

## 5. Avtomatik ishga tushish (o'rnatilgan ✅)
Windows'ga kirganingizda **PizzaBot** vazifasi (Task Scheduler) hammasini yashirin ishga tushiradi:
tunnel → yangi manzil `.env` ga yoziladi → backend + bot → admin panel.
Biror narsa to'xtasa yoki internet uzilsa — o'zi qayta ishga tushadi (har 5 daqiqada tekshiruv ham bor).

- Loglar: `logs\supervisor.log`, `logs\api.log`
- Qo'lda to'xtatish: `powershell -ExecutionPolicy Bypass -File scripts\stop-all.ps1`
- Qayta yoqish: `Start-ScheduledTask PizzaBot`
- Avtostartni butunlay o'chirish: `Unregister-ScheduledTask PizzaBot -Confirm:$false`

Bot buyruqlari: `/start`, `/menu`, `/admin` (faqat ADMIN_TELEGRAM_ID uchun).
