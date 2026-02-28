module.exports.config = {
  name: "lotteryCheck",
  eventType: "interval",
  version: "1.0.0",
  credits: "SkyxManhDung"
};

module.exports.run = async function({ api, Currencies }) {
  // Chạy mỗi 1 giờ để check kết quả
  const lottoSystem = require("../utils/lottoSystem");
  const { readFileSync, existsSync, writeFileSync } = require("fs-extra");
  const { join } = require("path");
  const moment = require("moment-timezone");
  
  try {
    // Chỉ chạy từ 18:15 đến 18:30 (kết quả XSMB công bố)
    const now = moment.tz("Asia/Ho_Chi_Minh");
    const hour = now.hour();
    const minute = now.minute();
    
    // Nếu không phải giờ 18 hoặc phút không trong khoảng 15-30, skip
    if (hour !== 18 || minute < 15 || minute > 30) {
      return;
    }
    
    // Lấy kết quả hôm nay
    const result = await lottoSystem.getResult();
    
    // Lưu kết quả
    await lottoSystem.saveResult(result);
    
    // Đọc lịch sử cược
    const bettingHistoryPath = join(__dirname, "../modules/commands/data/betting_history.json");
    if (!existsSync(bettingHistoryPath)) {
      return;
    }
    
    let bettingHistory = {};
    try {
      bettingHistory = JSON.parse(readFileSync(bettingHistoryPath, "utf-8"));
    } catch (e) {
      return;
    }
    
    // Kiểm tra các cược hôm nay
    const today = new Date().toISOString().split('T')[0];
    let updated = false;
    let winnersCount = 0;
    
    for (const [userID, bets] of Object.entries(bettingHistory)) {
      for (const bet of bets) {
        // Nếu cược hôm nay và still pending
        if (bet.date === today && bet.status === "pending") {
          const winning = lottoSystem.checkWin(bet, result);
          
          if (winning.win) {
            // Người chơi thắng - cộng tiền
            bet.status = "won";
            bet.prize = winning.prize;
            bet.claimed = true; // Đánh dấu đã nhận
            updated = true;
            winnersCount++;
            
            // 🎉 TỰ ĐỘNG CỘNG TIỀN VÀO TÀI KHOẢN
            try {
              await Currencies.increaseMoney(userID, winning.prize);
            } catch (e) {
              console.log(`Lỗi cộng tiền cho ${userID}:`, e);
            }
          } else {
            // Người chơi thua
            bet.status = "lost";
            updated = true;
          }
        }
      }
    }
    
    // Lưu lại nếu có cập nhật
    if (updated) {
      writeFileSync(bettingHistoryPath, JSON.stringify(bettingHistory, null, 2), "utf-8");
      console.log(`✅ Đã kiểm tra kết quả xổ số - ${winnersCount} người thắng`);
    }
  } catch (e) {
    console.log("Lỗi check lotto:", e);
  }
};
