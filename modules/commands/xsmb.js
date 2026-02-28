module.exports.config = {
  name: "xsmb",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Xem kết quả xổ số miền Bắc",
  commandCategory: "Lotto",
  usages: "/xsmb [ngày]",
  cooldowns: 0
};

module.exports.run = async ({ event, api, args }) => {
  const lottoSystem = require("../../utils/lottoSystem");
  
  let date = null;
  if (args.length > 0) {
    date = args.join("-");
  }
  
  try {
    const result = await lottoSystem.getResult(date);
    let msg = lottoSystem.formatResult(result);
    msg += `\n💡 Lệnh:\n`;
    msg += `/xo [loại] [số] [tiền] - Đặt cược (nhập kết quả từ 18:15-18:30)\n`;
    msg += `/lottery - Xem lịch sử cược\n`;
    
    return api.sendMessage(msg, event.threadID);
  } catch (e) {
    console.log("Lỗi:", e);
    return api.sendMessage(`❌ Lỗi khi lấy kết quả XSMB`, event.threadID);
  }
};
