module.exports.config = {
  name: "dailybonus",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Nhận tiền thưởng hàng ngày để chơi xổ số",
  commandCategory: "Lotto",
  usages: "/dailybonus",
  cooldowns: 0
};

module.exports.run = async ({ event, api, Currencies }) => {
  const { readFileSync, writeFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  const moment = require("moment-timezone");
  
  const bonusPath = join(__dirname, "data/daily_bonus.json");
  const bonusAmount = 100000;
  
  let bonusData = {};
  
  try {
    if (existsSync(bonusPath)) {
      bonusData = JSON.parse(readFileSync(bonusPath, "utf-8"));
    }
  } catch (e) {
    console.log("Lỗi:", e);
  }
  
  const userID = event.senderID;
  const today = moment.tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD");
  
  // Kiểm tra đã nhận chưa
  if (bonusData[userID] === today) {
    const tomorrow = moment.tz("Asia/Ho_Chi_Minh").add(1, 'day').format("YYYY-MM-DD");
    return api.sendMessage(
      `❌ Bạn đã nhận tiền thưởng hôm nay rồi!\n\n` +
      `⏰ Quay lại ${tomorrow} để nhận tiếp!`,
      event.threadID
    );
  }
  
  // Cộng tiền
  await Currencies.increaseMoney(userID, bonusAmount);
  
  // Lưu
  bonusData[userID] = today;
  writeFileSync(bonusPath, JSON.stringify(bonusData, null, 2), "utf-8");
  
  let msg = `🎉 【 NHẬN TIỀN THƯỞNG HÀNG NGÀY 】 🎉\n\n`;
  msg += `✅ Bạn đã nhận ${bonusAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
  msg += `💡 Dùng tiền này để chơi xổ số (kết quả từ 18:15-18:30):\n`;
  msg += `/xsmb - Xem kết quả XSMB\n`;
  msg += `/xsmb-menu - Hướng dẫn chơi\n`;
  msg += `/xo lô 23 100000 - Đặt cược\n`;
  msg += `/lottery - Xem lịch sử cược\n`;
  msg += `/claimlotto - Kiểm tra tiền thắng\n`;
  
  return api.sendMessage(msg, event.threadID);
};
