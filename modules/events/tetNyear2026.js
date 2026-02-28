module.exports.config = {
  name: "tetNyear2026",
  eventType: ["message"],
  version: "1.0.0",
  credits: "SkyxManhDung",
  description: "Event Tết Âm Lịch 2026 - Cơ hội rớt key sử dụng bot"
};

module.exports.run = async function({ event, api, Currencies, Users }) {
  const moment = require("moment-timezone");
  const { readFileSync, writeFileSync } = require("fs-extra");
  const { join } = require("path");
  const LunarCalendar = require('lunar-calendar');
  
  // Kiểm tra ngày Tết âm lịch (mùng 1 đến mùng 7 tháng 1 âm lịch)
  const currentDate = moment.tz("Asia/Ho_Chi_Minh");
  const year = currentDate.year();
  const month = currentDate.month() + 1;
  const day = currentDate.date();
  
  const lunar = LunarCalendar.solarToLunar(year, month, day);
  const isLunarNewYear = lunar.month === 1 && lunar.day <= 7;
  
  if (!isLunarNewYear) return;
  
  // Lưu thông tin player
  const playerDataPath = join(__dirname, "../commands/data/tetEvent2026.json");
  
  let playerData = [];
  try {
    if (require("fs-extra").existsSync(playerDataPath)) {
      playerData = JSON.parse(readFileSync(playerDataPath, "utf-8"));
    }
  } catch (e) {
    playerData = [];
  }
  
  // Lấy dữ liệu người chơi
  let player = playerData.find(p => p.uid === event.senderID);
  
  if (!player) {
    // Người chơi mới - 50% cơ hội nhận quà lần đầu
    if (Math.random() <= 0.5) {
      player = {
        uid: event.senderID,
        name: (await Users.getData(event.senderID)).name || "Unknown",
        receivedGift: true,
        giftType: "random",
        giftAmount: Math.floor(Math.random() * 50000 + 10000),
        receivedDate: currentDate.format("DD/MM/YYYY HH:mm:ss")
      };
      
      playerData.push(player);
      writeFileSync(playerDataPath, JSON.stringify(playerData, null, 4), "utf-8");
      
      // Gửi quà
      await Currencies.increaseMoney(event.senderID, player.giftAmount);
      
      return api.sendMessage(
        `🎊 【 SỰ KIỆN TẾT 2026 】 🎊\n\n🎁 ${player.name} vừa nhận được quà Tết!\n💰 Số tiền: ${player.giftAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n\n👉 Hãy /kiemtien để có cơ hội rớt key sử dụng bot!\n⏰ Sự kiện kéo dài từ 29/01 đến 04/02/2026\n\n🎉 Chúc bạn năm mới vui!`,
        event.threadID
      );
    }
  }
};
