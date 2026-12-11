# Shaxmat — onlayn

Internetda ikki o'yinchi havola orqali o'ynaydigan shaxmat.
Bot (past/o'rta/yuqori), UZ/RU/EN tillari, kun/tun rejimi.

## Render.com'ga joylash (bepul)

1. **GitHub**: github.com da akkaunt oching → **New repository** → nomi `shaxmat-online` →
   **Public** → **Create repository**.
2. Ochilgan sahifada **uploading an existing file** havolasini bosing va shu 4 faylni
   (`server.js`, `package.json`, `Shaxmat.html`, `README.md`) sudrab tashlang → **Commit changes**.
3. **Render**: render.com da **GitHub orqali** ro'yxatdan o'ting.
4. Dashboard → **New** → **Web Service** → `shaxmat-online` repozitoriyasini tanlang
   (ko'rinmasa: "Configure GitHub App" orqali ruxsat bering).
5. Sozlamalar:
   - Language / Runtime: **Node**
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Instance Type: **Free**
6. **Deploy Web Service** ni bosing. 1–3 daqiqadan keyin yuqorida
   `https://shaxmat-online-xxxx.onrender.com` havolasi chiqadi — o'yin shu yerda.

## O'ynash
- Havolani oching → **Onlayn — 2 qurilma** → ismingiz → **Xona yaratish**.
- **Havolani nusxalash** tugmasini bosib, havolani do'stingizga Telegram orqali yuboring.
- Do'stingiz havolani ochadi, kod o'zi yozilgan bo'ladi → **Kirish**.

Eslatma: bepul tarifda server 15 daqiqa ishlatilmasa uxlaydi; keyingi ochilishda
~1 daqiqa kutiladi. O'yin paytida uxlamaydi.
