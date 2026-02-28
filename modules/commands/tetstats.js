module.exports.config = {
  name: "tetstats",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "SkyxManhDung",
  description: "Thống kê chi tiết sự kiện Tết (Admin only)",
  commandCategory: "Admin",
  usages: "/tetstats",
  cooldowns: 0
};

module.exports.run = async ({ event, api, Users }) => {
  const { readFileSync, writeFileSync } = require("fs-extra");
  const { join } = require("path");
  const moment = require("moment-timezone");
  
  // Kiểm tra admin
  const isAdmin = global.config.ADMINBOT.includes(event.senderID);
  if (!isAdmin) {
    return api.sendMessage("❌ Bạn không có quyền sử dụng lệnh này!", event.threadID);
  }
  
  const tetEventPath = join(__dirname, "data/tetEvent2026.json");
  const bankDataPath = join(__dirname, "data/bank.json");
  const keysDataPath = join(__dirname, "data/keysData.json");
  
  let tetData = [];
  let bankData = [];
  let keysData = [];
  
  try {
    if (require("fs-extra").existsSync(tetEventPath)) {
      tetData = JSON.parse(readFileSync(tetEventPath, "utf-8"));
    }
    if (require("fs-extra").existsSync(bankDataPath)) {
      bankData = JSON.parse(readFileSync(bankDataPath, "utf-8"));
    }
    if (require("fs-extra").existsSync(keysDataPath)) {
      keysData = JSON.parse(readFileSync(keysDataPath, "utf-8"));
    }
  } catch (e) {
    console.log("Lỗi:", e);
  }
  
  const currentDate = moment.tz("Asia/Ho_Chi_Minh");
  const day = currentDate.date();
  const month = currentDate.month() + 1;
  const isLunarNewYear = (month === 1 && day >= 29) || (month === 2 && day <= 4);
  
  // Thống kê
  const totalMoney = bankData.reduce((sum, u) => sum + u.money, 0);
  const avgMoney = bankData.length > 0 ? Math.floor(totalMoney / bankData.length) : 0;
  const giftedPlayers = tetData.filter(p => p.receivedGift === true).length;
  const totalGiftAmount = tetData.reduce((sum, p) => sum + (p.giftAmount || 0), 0);
  const usedKeys = keysData.filter(k => k.used === true).length;
  const unusedKeys = keysData.filter(k => k.used === false).length;
  
  let msg = `📊 【 THỐNG KÊ SỰ KIỆN TẾT 2026 】 📊\n\n`;
  
  msg += `⏰ Thời gian: ${currentDate.format("DD/MM/YYYY HH:mm:ss")}\n`;
  msg += `${isLunarNewYear ? '✅ ĐANG DIỄN RA' : '⏳ Chưa bắt đầu'}\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `👥 【 NGƯỜI CHƠI 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📍 Tổng người chơi: ${bankData.length}\n`;
  msg += `🎁 Người nhận quà: ${giftedPlayers}\n`;
  msg += `📊 Tỷ lệ: ${bankData.length > 0 ? ((giftedPlayers / bankData.length) * 100).toFixed(2) : 0}%\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 【 TIỀN TỆ 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💵 Tổng tiền: ${totalMoney.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `📈 Trung bình: ${avgMoney.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND/người\n`;
  msg += `🎁 Quà tặng: ${totalGiftAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `📊 Lợi nhuận: ${(totalMoney - totalGiftAmount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🔑 【 KEY BONUS 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📦 Tổng key: ${keysData.length}\n`;
  msg += `✅ Key đã cấp: ${usedKeys}\n`;
  msg += `❌ Key còn lại: ${unusedKeys}\n`;
  msg += `📊 Tỷ lệ: ${keysData.length > 0 ? ((usedKeys / keysData.length) * 100).toFixed(2) : 0}%\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🏆 【 TOP 3 GIÀU CÓ 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  const topRich = bankData.sort((a, b) => b.money - a.money).slice(0, 3);
  topRich.forEach((user, idx) => {
    const money = user.money.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    msg += `${idx + 1}. ${user.name} - ${money} VND\n`;
  });
  
  msg += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  return api.sendMessage(msg, event.threadID);
};
