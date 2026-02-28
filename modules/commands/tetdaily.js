module.exports.config = {
  name: "tetdaily",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Xem điểm thưởng hôm nay trong sự kiện Tết",
  commandCategory: "Event",
  usages: "/tetdaily",
  cooldowns: 0
};

module.exports.run = async ({ event, api }) => {
  const moment = require("moment-timezone");
  const { readFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  
  const currentDate = moment.tz("Asia/Ho_Chi_Minh");
  const day = currentDate.date();
  const month = currentDate.month() + 1;
  const dayOfWeek = currentDate.day(); // 0 = Chủ nhật
  const daysName = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  
  // Load config
  const tetConfigPath = join(__dirname, "data", "tetConfig.json");
  let tetConfig = {
    eventActive: true,
    dropChance: 0.15,
    giftChance: 0.50,
    giftMin: 10000,
    giftMax: 60000,
    startDate: "29/01/2026",
    endDate: "04/02/2026"
  };
  
  if (existsSync(tetConfigPath)) {
    try {
      tetConfig = JSON.parse(readFileSync(tetConfigPath, "utf-8"));
    } catch (e) {
      console.log("Lỗi:", e);
    }
  }
  
  // Kiểm tra có phải trong Tết không
  const isLunarNewYear = (month === 1 && day >= 29) || (month === 2 && day <= 4);
  
  // Xác định bonus cho ngày hiện tại
  let dailyBonus = {
    money: 1.0,
    key: 0.15,
    emoticon: "🟢"
  };
  
  if (!isLunarNewYear) {
    return api.sendMessage("❌ Hiện không phải dịp Tết Âm Lịch 2026!\n\n📅 Tết 2026 sẽ diễn ra từ 29/01 - 04/02/2026", event.threadID);
  }
  
  // Phân bổ bonus theo ngày
  // 29/01 - Ngày giao thừa: Bonus tiền cao
  if (day === 29 && month === 1) {
    dailyBonus = {
      money: 1.5,
      key: 0.20,
      emoticon: "🔴",
      description: "NGÀY GIAO THỪA - Hôm nay cơ hội rớt key cao hơn 33%, tiền kiếm được tăng 50%"
    };
  }
  // 30/01 - Mùng 1 Tết: Bonus bình thường
  else if (day === 30 && month === 1) {
    dailyBonus = {
      money: 1.2,
      key: 0.15,
      emoticon: "🟠",
      description: "MÙNG 1 TẾT - Ngày đầu tiên của năm mới, tiền kiếm được tăng 20%"
    };
  }
  // 31/01 - Mùng 2 Tết
  else if (day === 31 && month === 1) {
    dailyBonus = {
      money: 1.2,
      key: 0.15,
      emoticon: "🟠",
      description: "MÙNG 2 TẾT - Tiền kiếm được tăng 20%"
    };
  }
  // 01/02 - Mùng 3 Tết
  else if (day === 1 && month === 2) {
    dailyBonus = {
      money: 1.1,
      key: 0.15,
      emoticon: "🟡",
      description: "MÙNG 3 TẾT - Tiền kiếm được tăng 10%"
    };
  }
  // 02/02 - Mùng 4 Tết
  else if (day === 2 && month === 2) {
    dailyBonus = {
      money: 1.1,
      key: 0.15,
      emoticon: "🟡",
      description: "MÙNG 4 TẾT - Tiền kiếm được tăng 10%"
    };
  }
  // 03/02 - Mùng 5 Tết
  else if (day === 3 && month === 2) {
    dailyBonus = {
      money: 1.0,
      key: 0.15,
      emoticon: "🟢",
      description: "MÙNG 5 TẾT - Ngày thường của kỳ nghỉ"
    };
  }
  // 04/02 - Mùng 6 Tết
  else if (day === 4 && month === 2) {
    dailyBonus = {
      money: 1.0,
      key: 0.15,
      emoticon: "🟢",
      description: "MÙNG 6 TẾT - Ngày cuối cùng sự kiện"
    };
  }
  
  let msg = `🎉 【 ĐẠI LỄ TẾT 2026 - HÔMNAY 】 🎉\n\n`;
  msg += `${dailyBonus.emoticon} ${dailyBonus.description}\n\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📅 ${currentDate.format("dddd, DD/MM/YYYY")}\n`;
  msg += `⏰ ${currentDate.format("HH:mm:ss")}\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  
  msg += `💰 【 TIỀN BONUS 】\n`;
  if (dailyBonus.money > 1) {
    const bonusPercent = ((dailyBonus.money - 1) * 100).toFixed(0);
    msg += `✅ Tăng x${dailyBonus.money} (+${bonusPercent}%)\n`;
  } else {
    msg += `⚪ Bình thường (x1)\n`;
  }
  
  msg += `\n🔑 【 TỶ LỆ RỚT KEY 】\n`;
  const keyPercent = (dailyBonus.key * 100).toFixed(0);
  msg += `🎁 ${keyPercent}% khi làm việc\n`;
  
  msg += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📊 Lợi suất tổng: \n`;
  const totalBonus = (dailyBonus.money * 100).toFixed(0);
  msg += `🌟 ${totalBonus}% tiền kiếm được\n`;
  msg += `🌟 ${keyPercent}% cơ hội rớt key\n\n`;
  
  msg += `💡 Lời khuyên:\n`;
  msg += `- Gõ /kiemtien để làm việc và kiếm tiền\n`;
  msg += `- Tìm công việc phù hợp tài năng của bạn!\n`;
  msg += `- /tetleader - Xem xếp hạng toàn server\n`;
  msg += `- /tetprofile - Xem thống kê cá nhân\n`;
  
  return api.sendMessage(msg, event.threadID);
};
