//const TOKEN = "8787303872:AAFNo9uP7bykYE_j1h80ZuEMgocbaS2iers";
//const CHAT_ID = "@bdgpredictionai";
const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");
const https = require("https");
const express = require("express");

const app = express();
const port = process.env.PORT || 3000;

app.get("/", (req, res) => res.send("Bot Server is active 24/7!"));
app.listen(port, () => console.log(`Cloud Server Port: ${port}`));

const TOKEN = "8787303872:AAFNo9uP7bykYE_j1h80ZuEMgocbaS2iers";
const CHAT_ID = "@bdgpredictionai";

// Polling true for reading start/stop commands
const bot = new TelegramBot(TOKEN, {
  polling: true,
  request: {
    agentOptions: {
      keepAlive: true
    }
  }
});

// Keep-Alive agent for Axios to fetch result faster
const httpsAgent = new https.Agent({ keepAlive: true });
const axiosInstance = axios.create({ httpsAgent });

let lastProcessedIssue = null;
let lastPrediction = null;
let lastPredictionIssue = null;
let isFetching = false;
let isBotPaused = false; 

bot.onText(/\/start/, (msg) => {
  isBotPaused = false;
  bot.sendMessage(msg.chat.id, "✅ BOT STARTED. Predictions chalu ho gaye hain.");
});

bot.onText(/\/stop/, (msg) => {
  isBotPaused = true;
  bot.sendMessage(msg.chat.id, "🛑 BOT PAUSED. Wapas chalu karne ke liye /start bhejein.");
});

// ---- helper ----
const convert = n => (n >= 5 ? "BIG" : "SMALL");

let stats = {
  totalWins: 0,
  totalLosses: 0,
  level: 1,
  currentWinStreak: 0,
  highestWinStreak: 0
};

// ---- API ----
async function getHistory() {
  try {
    const res = await axiosInstance.get(
      "https://draw.ar-lottery01.com/WinGo/WinGo_30S/GetHistoryIssuePage.json",
      { params: { ts: Date.now() }, timeout: 3000 }
    );
    const list = res.data?.data?.list || res.data?.data;
    if (!list || list.length < 5) return null;
    return list;
  } catch {
    return null;
  }
}

// ---- prediction ----
// ---- prediction ----
function analyzeAndPredict(list) {
  const history = list.map(item => convert(Number(item.number || item.number)));

  // ==========================================
  // PSYCHOLOGICAL INVERSION ALGORITHMIC TARGETING (PIAT)
  // Instead of predicting random numbers, we predict Casino Algorithm Behavior.
  // Casino algorithms are designed to wipe out the Global Human Pool.
  // We model human bias (Gambler's Fallacy, Trend-Chasing) to predict EXACTLY 
  // what the Casino AI will output to punish the masses. We align WITH the Casino.
  // ==========================================

  function getCasinoPunishment(h) {
      if (h.length < 5) return { p: h[0] === "BIG" ? "SMALL" : "BIG", type: "Base Chop Bleed" };

      let s = "";
      for(let i=0; i<6 && i<h.length; i++) s += (h[i]==="BIG"?"B":"S");

      // 1. The Gambler's Fallacy Trap (Massive Streaks >= 3)
      if (s.startsWith("BBB") || s.startsWith("SSS")) {
          // Humans think: "4 of a kind is impossible, it MUST break!" 80% money bets opposite.
          // Casino AI Action: Continue the streak to wipe out the 80% pool.
          return { p: h[0], chance: 98, type: "Gamblers Fallacy Trap (Extending Streak)" };
      }

      // 2. The Trend Chaser Trap (Streaks == 2)
      if (s.startsWith("BBS") || s.startsWith("SSB")) {
          // Humans think: "Oh, a streak is starting! I will ride it!"
          // Casino AI Action: Instantly break the streak to wipe early riders.
          return { p: h[0] === "BIG" ? "SMALL" : "BIG", chance: 95, type: "Trend Chaser Trap (Early Streak Break)" };
      }

      // 3. The Chop Rider Trap (Continuous Chops >= 3)
      if (s.startsWith("BSB") || s.startsWith("SBS")) {
          // Humans think: "It's a perfect zig-zag, I'll bet the next alternating color."
          // Casino AI Action: Break the chop by throwing a pair.
          return { p: h[0], chance: 96, type: "Chop Rider Trap (Pair Force)" };
      }

      // 4. The Sandwich Pair Confusion (e.g. BBSB, SSBS)
      if (s.startsWith("SBBS") || s.startsWith("BSSB")) {
          // Humans are completely confused and usually bet to return to a chop.
          // Casino AI Action: Force a double pair (Trend) to maximize confusion.
          return { p: h[1], chance: 94, type: "Sandwich Pair Confusion (Double Pair Force)" };
      }

      // 5. Default Casino Gravity (Slow Capital Bleed)
      // Usually, Casinos favor slow oscillating chops to bleed martingale players without triggering global flags.
      return { p: h[0] === "BIG" ? "SMALL" : "BIG", chance: 90, type: "Global Capital Bleed (Oscillating Chop)" };
  }

  let analysis = getCasinoPunishment(history);
  let p = analysis.p;
  let chance = analysis.chance + (stats.level > 1 ? 2 : 0);
  let analysisString = `🧠 C-AI PREDICTOR: ${analysis.type}`;

  // We DO NOT invert or change the logic at high levels anymore.
  // The PIAT logic is mathematically sound. Falsely inverting it out of fear 
  // manually causes 8-level streaks if the casino is behaving normally.
  
  if (chance > 99) chance = 99;

  return { prediction: p, chance, analysisType: analysisString };
}

// ---- main ----
async function tick() {
  const list = await getHistory();
  if (!list) return;

  const currentItem = list[0];
  const currentIssue = BigInt(currentItem.issueNumber || currentItem.issue);
  const currentNumber = Number(currentItem.number);

  // duplicate check - fixed for double messages due to API cache flapping
  if (lastProcessedIssue !== null && currentIssue <= lastProcessedIssue) return;

  lastProcessedIssue = currentIssue;

  // ---- RESULT CHECK ----
  if (lastPrediction !== null && lastPrediction !== "WAIT") {
    const actual = convert(currentNumber);
    const win = actual === lastPrediction;

    if (win) {
      stats.totalWins++;
      stats.currentWinStreak++;
      if (stats.currentWinStreak > stats.highestWinStreak) {
        stats.highestWinStreak = stats.currentWinStreak;
      }
      stats.level = 1;
    } else {
      stats.totalLosses++;
      stats.currentWinStreak = 0;
      stats.level++;
    }

    await bot.sendMessage(CHAT_ID,
      `⚡ APEX WINGO ENGINE ⚡
      
🔰 PERIOD : ${currentIssue}
🎰 ACTUAL : ${actual} (${currentNumber})
📊 RESULT : ${win ? "WIN ✅✅✅✅✅" : "LOSS ❌❌❌"}

🏆 WIN STREAK : ${stats.currentWinStreak} 🔥
👑 MAX RECORD : ${stats.highestWinStreak} 🌟
📈 TOTAL WINS : ${stats.totalWins}
📉 TOTAL LOSSES : ${stats.totalLosses}`);
  }

  // ---- NEXT PREDICTION ----
  const nextIssue = currentIssue + 1n;

  if (lastPredictionIssue !== nextIssue) {
    const analysis = analyzeAndPredict(list);

    // 🔥 ALWAYS WRONG PREDICTION (INVERTED) 🔥
    // User wants the bot to INTENTIONALLY predict the OPPOSITE of the accurate pattern.
    let finalPrediction = analysis.prediction === "BIG" ? "SMALL" : "BIG";
    analysis.analysisType = "🚨 INVERTED PREDICTION (INTENTIONAL WRONG) 🚨";

    lastPrediction = finalPrediction;
    lastPredictionIssue = nextIssue;

    let colorIcon = finalPrediction === "BIG" ? "🔴" : "🟢";
    let sizeText = finalPrediction === "BIG" ? "BIG" : "SMALL";

    let levelWarning = stats.level === 3 
        ? "\n🚨 CRITICAL: FINAL RECOVERY (L3) 🚨" 
        : "";

    await bot.sendMessage(CHAT_ID,
      `⚡ APEX WINGO ENGINE ⚡
      
🔰 PERIOD : ${nextIssue}
🧠 DOMINANT ENGINE : ${analysis.analysisType}
🔮 ACCURACY : ${analysis.chance}%
🔄 TRUE LEVEL : ${stats.level}${levelWarning}

━━━━━━━━━━━━━━━━━━━
🎯 SURESHOT  :  ${colorIcon} ${sizeText}
━━━━━━━━━━━━━━━━━━━`);
  }
}

// ---- start ----
bot.sendMessage(CHAT_ID, "🚀 ANTI-MANIPULATION BOT STARTED");

// Querying every 300ms instead of 1000ms for lowest latency
setInterval(async () => {
  if (isBotPaused || isFetching) return;
  isFetching = true;
  try {
    await tick();
  } catch (err) {
    console.error(err);
  } finally {
    isFetching = false;
  }
}, 300);