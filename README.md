# PastorJeffBot (Webhook on Render)

This version runs as a **Web Service** on Render with a Telegram webhook.

## Files
- `server.js` — Express server + Telegraf bot, sets webhook on startup
- `package.json` — dependencies and start script

## Deploy on Render (Web Service)
1. Create a new **Web Service** from this repo.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Environment Variables:
   - `BOT_TOKEN` — your BotFather token
   - `WEBAPP_URL` — `https://pastorjeff.netlify.app`
   - `PUBLIC_URL` — your Render URL, e.g. `https://pastorjeff-bot.onrender.com`
5. Deploy. Check logs:
   - Should show authenticated bot
   - Should set webhook to `PUBLIC_URL/bot`
6. Test in Telegram:
   - `/start` -> shows inline "🎙️ Open Audio Chat" button
   - typing "call pastor jeff" -> shows button as well

## Notes
- If you previously used polling, this replaces it with webhook delivery.
- To change phrases, edit `isCallPastorIntent` regexes.
