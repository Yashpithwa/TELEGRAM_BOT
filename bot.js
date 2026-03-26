require("dotenv").config();
const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");
const fs = require("fs");

const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, {
  polling: true
});

console.log("🤖 Bot started...");

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!text || text.startsWith("/")) {
    bot.sendMessage(chatId, "👉 Send a website URL to scan");
    return;
  }

  if (!text.startsWith("http")) {
    bot.sendMessage(chatId, "❌ Send valid URL (http/https)");
    return;
  }

  try {
    await bot.sendMessage(chatId, "🚀 Scanning website...");

    const res = await axios.post("http://localhost:5000/scan", {
      url: text
    });

    const data = res.data;


    if (data.screenshot && fs.existsSync("." + data.screenshot)) {
      await bot.sendPhoto(chatId, "." + data.screenshot);
    }

  
    if (data.report && fs.existsSync("." + data.report)) {
      await bot.sendDocument(chatId, "." + data.report);
    }

    await bot.sendMessage(
      chatId,
      `✅ Scan Complete\n\nScore: ${data.score}\nIssues: ${data.totalIssues}`
    );

  } catch (err) {
    console.log(err.message);
    bot.sendMessage(chatId, "❌ Scan failed. Check server.");
  }
});
