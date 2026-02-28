module.exports.config = {
  name: "claimlotto",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Kiểm tra tiền thắng xổ số chưa nhận",
  commandCategory: "Lotto",
  usages: "/claimlotto",
  cooldowns: 5
};

module.exports.run = async ({ event, api, Currencies }) => {
  const lottoSystem = require("../../utils/lottoSystem");
  const { readFileSync, writeFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  
  const bettingHistoryPath = join(__dirname, "data/betting_history.json");
  
  if (!existsSync(bettingHistoryPath)) {
    return api.sendMessage(`❌ Bạn không có cược nào`, event.threadID);
  }
  
  try {
    let bettingHistory = JSON.parse(readFileSync(bettingHistoryPath, "utf-8"));
    
    if (!bettingHistory[event.senderID]) {
      return api.sendMessage(`❌ Bạn không có cược nào`, event.threadID);
    }
    
    const userBets = bettingHistory[event.senderID];
    
    // Tìm những cược thắng chưa nhận (trong trường hợp claimed = false)
    let totalPrize = 0;
    let claimedCount = 0;
    let wonBets = [];
    
    for (const bet of userBets) {
      if (bet.status === "won") {
        wonBets.push(bet);
        if (!bet.claimed) {
          totalPrize += bet.prize;
          bet.claimed = true;
          claimedCount++;
        }
      }
    }
    
    if (totalPrize === 0) {
      // Hiển thị tất cả những cược thắng đã nhận
      if (wonBets.length > 0) {
        let msg = `✅ 【 TIỀN THẮNG ĐÃ NHẬN 】 ✅\n\n`;
        msg += `📊 Tổng cược thắng: ${wonBets.length}\n\n`;
        
        let totalAlready = 0;
        for (const bet of wonBets.slice(0, 5)) {
          totalAlready += bet.prize;
          msg += `${bet.betType.toUpperCase()}: ${bet.numbers} → Thắng ${bet.prize.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
        }
        msg += `\n💰 Tổng đã nhận: ${totalAlready.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
        msg += `\n✨ Tiền thắng được cộng vào tài khoản tự động khi kết quả công bố từ 18:15-18:30\n`;
        return api.sendMessage(msg, event.threadID);
      } else {
        return api.sendMessage(`❌ Bạn chưa có cược thắng nào`, event.threadID);
      }
    }
    
    // Cộng tiền cho những cược chưa nhận
    if (claimedCount > 0) {
      await Currencies.increaseMoney(event.senderID, totalPrize);
      writeFileSync(bettingHistoryPath, JSON.stringify(bettingHistory, null, 2), "utf-8");
    }
    
    let msg = `🎉 【 KIỂM TRA TIỀN THẮNG 】 🎉\n\n`;
    msg += `✅ Tiền chưa nhận: ${claimedCount} cược\n`;
    msg += `💸 Tổng tiền: ${totalPrize.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
    msg += `🏦 Tiền đã được cộng vào tài khoản!\n`;
    msg += `\n📝 (Tiền thắng được cộng tự động khi kết quả công bố từ 18:15-18:30)\n`;
    msg += `\n/lottery - Xem chi tiết lịch sử cược`;
    
    return api.sendMessage(msg, event.threadID);
  } catch (e) {
    console.log("Lỗi:", e);
    return api.sendMessage(`❌ Lỗi khi kiểm tra tiền thắng`, event.threadID);
  }
};
