module.exports.config = {
  name: "tetleader",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Bảng xếp hạng sự kiện Tết 2026",
  commandCategory: "Info",
  usages: "/tetleader",
  cooldowns: 2
};

module.exports.run = async ({ event, api }) => {
  const { readFileSync } = require("fs-extra");
  const { join } = require("path");
  const moment = require("moment-timezone");
  
  // Lấy dữ liệu sự kiện
  const tetEventPath = join(__dirname, "data/tetEvent2026.json");
  const bankDataPath = join(__dirname, "data/bank.json");
  
  let tetData = [];
  let bankData = [];
  
  try {
    if (require("fs-extra").existsSync(tetEventPath)) {
      tetData = JSON.parse(readFileSync(tetEventPath, "utf-8"));
    }
    if (require("fs-extra").existsSync(bankDataPath)) {
      bankData = JSON.parse(readFileSync(bankDataPath, "utf-8"));
    }
  } catch (e) {
    console.log("Lỗi đọc dữ liệu:", e);
  }
  
  const currentDate = moment.tz("Asia/Ho_Chi_Minh");
  const day = currentDate.date();
  const month = currentDate.month() + 1;
  const isLunarNewYear = (month === 1 && day >= 29) || (month === 2 && day <= 4);
  
  let msg = `🏆 【 BXH SỰ KIỆN TẾT 2026 】 🏆\n\n`;
  
  if (!isLunarNewYear) {
    msg += `⏳ Sự kiện chưa bắt đầu (29/01 - 04/02/2026)\n`;
    return api.sendMessage(msg, event.threadID);
  }
  
  msg += `⏰ Thời gian: ${currentDate.format("DD/MM/YYYY HH:mm:ss")}\n\n`;
  
  // Lấy top người có số dư cao nhất
  const topRich = bankData
    .filter(user => user.money > 0)
    .sort((a, b) => b.money - a.money)
    .slice(0, 5);
  
  msg += `💰 【 TOP 5 GIÀU CÓ 】\n`;
  topRich.forEach((user, idx) => {
    const money = user.money.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    msg += `${idx + 1}. ${user.name} - ${money} VND\n`;
  });
  
  msg += `\n`;
  
  // Lấy người nhận quà Tết
  const tetGifts = tetData.filter(p => p.receivedGift === true);
  
  if (tetGifts.length > 0) {
    msg += `🎁 【 NGƯỜI NHẬN QUÀ TẾT 】\n`;
    tetGifts.slice(0, 5).forEach((gift, idx) => {
      const amount = gift.giftAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      msg += `${idx + 1}. ${gift.name} - ${amount} VND\n`;
    });
  }
  
  msg += `\n`;
  
  // Thống kê
  msg += `📊 【 THỐNG KÊ 】\n`;
  msg += `👥 Tổng người chơi: ${bankData.length}\n`;
  msg += `🎁 Người nhận quà: ${tetGifts.length}\n`;
  msg += `💾 Tổng tiền tệ: ${bankData.reduce((sum, u) => sum + u.money, 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n`;
  
  msg += `💡 Gợi ý: /kiemtien để có cơ hội rớt key! 🔑\n`;
  
  return api.sendMessage(msg, event.threadID);
};
