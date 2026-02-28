module.exports.config = {
  name: "lottostats",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "SkyxManhDung",
  description: "Thống kê xổ số trên server (Admin)",
  commandCategory: "Admin",
  usages: "/lottostats",
  cooldowns: 0
};

module.exports.run = async ({ event, api, Users }) => {
  const { readFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  
  // Kiểm tra admin
  const isAdmin = global.config.ADMINBOT.includes(event.senderID);
  if (!isAdmin) {
    return api.sendMessage("❌ Chỉ admin mới có quyền!", event.threadID);
  }
  
  const bettingHistoryPath = join(__dirname, "data/betting_history.json");
  const resultsPath = join(__dirname, "data/lotto_results.json");
  
  let bettingHistory = {};
  let results = {};
  
  try {
    if (existsSync(bettingHistoryPath)) {
      bettingHistory = JSON.parse(readFileSync(bettingHistoryPath, "utf-8"));
    }
    if (existsSync(resultsPath)) {
      results = JSON.parse(readFileSync(resultsPath, "utf-8"));
    }
  } catch (e) {
    console.log("Lỗi:", e);
  }
  
  // Tính toán thống kê
  let totalBets = 0;
  let totalMoneyClaimed = 0;
  let totalMoneyBet = 0;
  let totalMoneyWon = 0;
  let playerCount = 0;
  
  const playerStats = {};
  
  for (const [userID, bets] of Object.entries(bettingHistory)) {
    playerCount++;
    let playerMoney = 0;
    let playerBets = 0;
    
    for (const bet of bets) {
      totalBets++;
      totalMoneyBet += bet.amount;
      playerBets++;
      
      if (bet.status === "won") {
        totalMoneyWon += bet.prize;
        if (bet.claimed) {
          totalMoneyClaimed += bet.prize;
        }
      }
    }
    
    playerStats[userID] = {
      bets: playerBets,
      money: totalMoneyBet
    };
  }
  
  // Sắp xếp top players
  const topPlayers = Object.entries(playerStats)
    .sort((a, b) => b[1].money - a[1].money)
    .slice(0, 5);
  
  let msg = `🎰 【 THỐNG KÊ XỔ SỐ SERVER 】 🎰\n\n`;
  
  msg += `📊 【 THỐNG KÊ CHUNG 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `👥 Số người chơi: ${playerCount}\n`;
  msg += `🎟️ Tổng cược: ${totalBets}\n`;
  msg += `💰 Tổng tiền cược: ${totalMoneyBet.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `🏆 Tổng tiền thắng: ${totalMoneyWon.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `✅ Tiền đã nhận: ${totalMoneyClaimed.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `📈 Lợi nhuận server: ${(totalMoneyBet - totalMoneyClaimed).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
  
  msg += `🏆 【 TOP 5 NGƯỜI CHƠI 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  for (let i = 0; i < topPlayers.length; i++) {
    const [userID, stats] = topPlayers[i];
    let userName = "Unknown";
    
    try {
      const userInfo = await Users.getData(userID);
      if (userInfo) {
        userName = userInfo.name || userName;
      }
    } catch (e) {}
    
    msg += `${i + 1}. ${userName}\n`;
    msg += `   🎟️ Cược: ${stats.bets} lần\n`;
    msg += `   💰 Tổng tiền: ${stats.money.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
  }
  
  msg += `📅 【 KẾT QUẢ GẦN ĐÂY 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  const recentResults = Object.entries(results)
    .sort((a, b) => b[1].timestamp - a[1].timestamp)
    .slice(0, 5);
  
  for (const [date, result] of recentResults) {
    msg += `📅 ${date}: Giải 1: ${result.results.g1}\n`;
  }
  
  return api.sendMessage(msg, event.threadID);
};
