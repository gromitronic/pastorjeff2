import express from "express";
import { Telegraf, Markup } from "telegraf";

// ---- ENV ----
const BOT_TOKEN = process.env.BOT_TOKEN;            // required
const WEBAPP_URL = process.env.WEBAPP_URL || "https://pastorjeff.netlify.app";
const PUBLIC_URL = process.env.PUBLIC_URL;          // required: your Render URL like https://pastorjeff-bot.onrender.com

if (!BOT_TOKEN) {
  console.error("❌ Missing BOT_TOKEN env var");
  process.exit(1);
}
if (!PUBLIC_URL) {
  console.error("❌ Missing PUBLIC_URL env var (e.g., https://your-service.onrender.com)");
  process.exit(1);
}

const app = express();
app.use(express.json());

const bot = new Telegraf(BOT_TOKEN);

// Common reply builder
function sendOpenUI(ctx, label = "Opening Audio Chat with Pastor Jeff:") {
  return ctx.reply(
    label,
    Markup.inlineKeyboard([ Markup.button.webApp("🎙️ Open Here", WEBAPP_URL) ])
  );
}

// /start + chat menu button
bot.start(async (ctx) => {
  try {
    await ctx.telegram.setChatMenuButton({
      chat_id: ctx.chat.id,
      menu_button: { type: "web_app", text: "🎙️ Audio Chat", web_app: { url: WEBAPP_URL } }
    });
  } catch (e) {
    console.log("setChatMenuButton warn:", e.message);
  }
  return ctx.reply(
    "Welcome! Tap below to open Pastor Jeff’s Audio Chat:",
    Markup.inlineKeyboard([Markup.button.webApp("🎙️ Open Audio Chat", WEBAPP_URL)])
  );
});

// Phrase triggers
function norm(s = "") {
  return s.toLowerCase().replace(/[@.,!?]/g, " ").replace(/\s+/g, " ").trim();
}
function isCallPastorIntent(text) {
  const t = norm(text);
  if (/(^| )call( |$)/.test(t) && /(pastor|pj|p j|jeff)\b/.test(t)) return true;
  if (/(^| )(ring|dial|contact|phone|phone\s+call)\b.*\b(pastor|pj|jeff)\b/.test(t)) return true;
  if (t.includes("paster jeff") || t.includes("pastor jef") || t.includes("call paster")) return true;
  const hasCallVerb = /(call|ring|dial|phone|contact)/.test(t);
  const hasPastor = /(pastor|the pastor|pj|p j|jeff)/.test(t);
  return hasCallVerb && hasPastor;
}

bot.on("text", (ctx) => {
  if (isCallPastorIntent(ctx.message.text || "")) return sendOpenUI(ctx);
});
bot.on("caption", (ctx) => {
  if (isCallPastorIntent(ctx.message.caption || "")) return sendOpenUI(ctx);
});

// ---- Webhook wiring ----
const path = "/bot"; // webhook endpoint path
app.post(path, (req, res) => {
  bot.handleUpdate(req.body).catch((err) => console.error("handleUpdate error:", err));
  res.sendStatus(200);
});

// Basic health check
app.get("/", (req, res) => res.send("OK"));
app.get("/healthz", (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3000;
app.listen(port, async () => {
  console.log("🌐 Web service listening on :" + port);

  // Ensure webhook is set to this instance
  try {
    const me = await bot.telegram.getMe();
    console.log("✅ Authenticated as @%s (id %s)", me.username, me.id);

    const targetUrl = PUBLIC_URL.replace(/\/$/, "") + path;
    const info = await bot.telegram.getWebhookInfo();
    if (info.url !== targetUrl) {
      if (info.url) {
        console.log("ℹ️ Replacing existing webhook:", info.url);
        await bot.telegram.deleteWebhook();
      }
      console.log("🔗 Setting webhook to", targetUrl);
      await bot.telegram.setWebhook(targetUrl);
    } else {
      console.log("🔗 Webhook already set to", targetUrl);
    }
  } catch (e) {
    console.error("❌ Webhook setup failed:", e.message);
  }
});
