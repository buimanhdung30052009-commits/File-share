module.exports.config = {
  name: "xo",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Đặt cược xổ số",
  commandCategory: "Lotto",
  usages: "/xo [loại] [số] [tiền]",
  cooldowns: 5
};

module.exports.run = async ({ event, api, args, Currencies }) => {
  const lottoSystem = require("../../utils/lottoSystem");
  
  if (args.length < 3) {
    return api.sendMessage(
      `❌ Cú pháp sai!\n\n` +
      `🎰 Cách đặt cược xổ số:\n` +
      `/xo lô 23 100000\n` +
      `/xo đề 234 50000\n` +
      `/xo cặp 45 75000\n` +
      `/xo 3chữ 123 100000\n` +
      `/xo xiên "12 34" 50000\n\n` +
      `💰 Loại cược & tỷ lệ thắng:\n` +
      `🎟️ Lô (2 số): 1:36\n` +
      `🎟️ Đề (3 số): 1:100\n` +
      `🎟️ Cặp (2 số cuối): 1:50\n` +
      `🎟️ 3 chữ (3 số): 1:100\n` +
      `🎟️ Xiên (2-3 số): 1:10^n (mỗi cặp)\n\n` +
      `📝 Giá trị cược: 1,000 - 50,000,000 VND\n`,
      event.threadID
    );
  }

  const betType = args[0];
  const numbers = args[1];
  const amount = parseInt(args[2]);

  if (isNaN(amount)) {
    return api.sendMessage(`❌ Số tiền phải là số!`, event.threadID);
  }

  const result = await lottoSystem.placeBet(
    event.senderID,
    betType,
    numbers,
    amount,
    Currencies
  );

  if (!result.success) {
    return api.sendMessage(result.message, event.threadID);
  }

  let msg = result.message + `\n\n`;
  msg += `📋 Chi tiết:\n`;
  msg += `🎰 Loại cược: ${result.bet.betType.toUpperCase()}\n`;
  msg += `📊 Số cược: ${result.bet.numbers}\n`;
  msg += `💰 Số tiền: ${result.bet.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `⏰ Thời gian: ${new Date(result.bet.timestamp).toLocaleString("vi-VN")}\n`;
  msg += `📢 Kết quả: 18:15 - 18:30\n\n`;
  msg += `✨ Nếu trúng sẽ nhận được: ${(result.bet.amount * (result.bet.betType === 'lô' ? 36 : result.bet.betType === 'đề' ? 100 : result.bet.betType === 'cặp' ? 50 : 100)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
  msg += `\n/lottery - Xem lịch sử cược\n`;

  return api.sendMessage(msg, event.threadID);
};
