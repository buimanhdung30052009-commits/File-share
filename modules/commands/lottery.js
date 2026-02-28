module.exports.config = {
  name: "lottery",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Xem lịch sử cược xổ số",
  commandCategory: "Lotto",
  usages: "/lottery [pending|won|lost]",
  cooldowns: 0
};

module.exports.run = async ({ event, api, args, Currencies }) => {
  const lottoSystem = require("../../utils/lottoSystem");
  
  const filter = args[0]?.toLowerCase() || "all";
  
  try {
    const results = await lottoSystem.checkWinning(event.senderID);
    
    let msg = `🎰 【 LỊCH SỬ CƯ VỌNG 】 🎰\n\n`;
    
    // Cược đang chờ kết quả
    if (filter === "all" || filter === "pending") {
      if (results.pending.length > 0) {
        msg += `⏳ 【 ĐANG CHỜ KẾT QUẢ 】 (${results.pending.length} cược)\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
        msg += `⏰ Kết quả sẽ công bố từ 18:15 - 18:30\n`;
        msg += `✅ Tiền thắng sẽ tự động cộng vào tài khoản\n\n`;
        
        for (const bet of results.pending.slice(0, 10)) {
          msg += `🎟️ ${bet.betType.toUpperCase()} - Số: ${bet.numbers}\n`;
          msg += `   💰 ${bet.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
          msg += `   📅 ${new Date(bet.timestamp).toLocaleString("vi-VN")}\n\n`;
        }
      } else {
        msg += `✅ Không có cược đang chờ\n\n`;
      }
    }
    
    // Cược thắng
    if (filter === "all" || filter === "won") {
      if (results.won.length > 0) {
        msg += `🎉 【 THẮNG 】 (${results.won.length} cược)\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
        msg += `✅ Tiền đã được cộng vào tài khoản\n\n`;
        
        let totalWon = 0;
        for (const bet of results.won.slice(0, 10)) {
          const prize = bet.prize;
          totalWon += prize;
          msg += `✅ ${bet.betType.toUpperCase()} - Số: ${bet.numbers}\n`;
          msg += `   💰 Cược: ${bet.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
          msg += `   🏆 Thắng: ${prize.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
          msg += `   📈 Lợi nhuận: ${(prize - bet.amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
        }
        msg += `📊 Tổng thắng: ${totalWon.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
      } else {
        msg += `❌ Chưa có cược nào thắng\n\n`;
      }
    }
    
    // Cược thua
    if (filter === "all" || filter === "lost") {
      if (results.lost.length > 0) {
        msg += `💔 【 THUA 】 (${results.lost.length} cược)\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
        
        let totalLost = 0;
        for (const bet of results.lost.slice(0, 10)) {
          totalLost += bet.amount;
          msg += `❌ ${bet.betType.toUpperCase()} - Số: ${bet.numbers}\n`;
          msg += `   💰 Mất: ${bet.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
          msg += `   📅 ${new Date(bet.timestamp).toLocaleString("vi-VN")}\n\n`;
        }
        msg += `📊 Tổng thua: ${totalLost.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
      } else {
        msg += `✅ Chưa có cược nào thua\n\n`;
      }
    }
    
    // Thống kê
    const totalBets = results.pending.length + results.won.length + results.lost.length;
    const totalMoneyWon = results.won.reduce((sum, b) => sum + b.prize, 0);
    const totalMoneyLost = results.lost.reduce((sum, b) => sum + b.amount, 0);
    const totalMoneyPending = results.pending.reduce((sum, b) => sum + b.amount, 0);
    
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `📊 【 THỐNG KÊ 】\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `🎟️ Tổng cược: ${totalBets}\n`;
    msg += `✅ Thắng: ${results.won.length}\n`;
    msg += `❌ Thua: ${results.lost.length}\n`;
    msg += `⏳ Đang chờ: ${results.pending.length}\n\n`;
    
    msg += `💰 Tổng tiền:\n`;
    msg += `💚 Thắng được: ${totalMoneyWon.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
    msg += `💔 Mất: ${totalMoneyLost.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
    msg += `📈 Chênh lệch: ${(totalMoneyWon - totalMoneyLost).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
    
    if (totalMoneyPending > 0) {
      msg += `⏳ Đang chờ kết quả: ${totalMoneyPending.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
    }
    
    msg += `\n/xsmb - Xem kết quả\n`;
    
    return api.sendMessage(msg, event.threadID);
  } catch (e) {
    console.log("Lỗi:", e);
    return api.sendMessage(`❌ Lỗi khi lấy lịch sử cược`, event.threadID);
  }
};
