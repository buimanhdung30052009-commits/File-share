module.exports.config = {
  name: "tetadmin",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "SkyxManhDung",
  description: "Quản lý sự kiện Tết (Admin only)",
  commandCategory: "Admin",
  usages: "/tetadmin [config|reset|clear] [key] [value]",
  cooldowns: 0
};

module.exports.run = async ({ event, api, args }) => {
  const { readFileSync, writeFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  
  // Kiểm tra admin
  const isAdmin = global.config.ADMINBOT.includes(event.senderID);
  if (!isAdmin) {
    return api.sendMessage("❌ Bạn không có quyền sử dụng lệnh này!", event.threadID);
  }
  
  const tetConfigPath = join(__dirname, "data/tetConfig.json");
  const tetEventPath = join(__dirname, "data/tetEvent2026.json");
  const keysDataPath = join(__dirname, "data/keysData.json");
  
  // Tạo config mặc định nếu chưa có
  let tetConfig = {
    eventActive: true,
    dropChance: 0.15, // 15% rớt key
    giftChance: 0.50, // 50% quà tặng
    giftMin: 10000,
    giftMax: 60000,
    startDate: "29/01/2026",
    endDate: "04/02/2026"
  };
  
  if (existsSync(tetConfigPath)) {
    try {
      tetConfig = JSON.parse(readFileSync(tetConfigPath, "utf-8"));
    } catch (e) {
      console.log("Lỗi đọc config:", e);
    }
  }
  
  const cmd = args[0]?.toLowerCase();
  
  // /tetadmin config
  if (cmd === "config" || cmd === "show") {
    let msg = `⚙️ 【 CẤU HÌNH SỰ KIỆN TẾT 】 ⚙️\n\n`;
    msg += `✅ Trạng thái: ${tetConfig.eventActive ? '🔴 HOẠT ĐỘNG' : '🟢 TẮT'}\n`;
    msg += `🔑 Tỷ lệ rớt key: ${(tetConfig.dropChance * 100).toFixed(0)}%\n`;
    msg += `🎁 Tỷ lệ quà tặng: ${(tetConfig.giftChance * 100).toFixed(0)}%\n`;
    msg += `💰 Quà min: ${tetConfig.giftMin.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
    msg += `💰 Quà max: ${tetConfig.giftMax.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND\n`;
    msg += `📅 Ngày bắt đầu: ${tetConfig.startDate}\n`;
    msg += `📅 Ngày kết thúc: ${tetConfig.endDate}\n\n`;
    msg += `📝 Gợi ý lệnh:\n`;
    msg += `/tetadmin set dropChance 0.20 (Chỉnh tỷ lệ rớt key)\n`;
    msg += `/tetadmin set giftChance 0.30 (Chỉnh tỷ lệ quà)\n`;
    msg += `/tetadmin set giftMin 50000 (Chỉnh quà min)\n`;
    msg += `/tetadmin toggle (Bật/tắt event)\n`;
    return api.sendMessage(msg, event.threadID);
  }
  
  // /tetadmin set
  if (cmd === "set") {
    const key = args[1]?.toLowerCase();
    const value = args[2];
    
    if (!key || !value) {
      return api.sendMessage("❌ Cú pháp: /tetadmin set [key] [value]", event.threadID);
    }
    
    if (key === "dropcDance" || key === "dropchance") {
      tetConfig.dropChance = parseFloat(value);
      if (tetConfig.dropChance > 1) tetConfig.dropChance = 1;
      if (tetConfig.dropChance < 0) tetConfig.dropChance = 0;
    } else if (key === "giftchance") {
      tetConfig.giftChance = parseFloat(value);
      if (tetConfig.giftChance > 1) tetConfig.giftChance = 1;
      if (tetConfig.giftChance < 0) tetConfig.giftChance = 0;
    } else if (key === "giftmin") {
      tetConfig.giftMin = parseInt(value);
    } else if (key === "giftmax") {
      tetConfig.giftMax = parseInt(value);
    } else {
      return api.sendMessage("❌ Key không hợp lệ!", event.threadID);
    }
    
    writeFileSync(tetConfigPath, JSON.stringify(tetConfig, null, 2), "utf-8");
    api.sendMessage(`✅ Cập nhật thành công: ${key} = ${value}`, event.threadID);
  }
  
  // /tetadmin toggle
  else if (cmd === "toggle") {
    tetConfig.eventActive = !tetConfig.eventActive;
    writeFileSync(tetConfigPath, JSON.stringify(tetConfig, null, 2), "utf-8");
    const status = tetConfig.eventActive ? "🔴 HOẠT ĐỘNG" : "🟢 TẮT";
    api.sendMessage(`✅ Event Tết: ${status}`, event.threadID);
  }
  
  // /tetadmin reset
  else if (cmd === "reset") {
    tetConfig = {
      eventActive: true,
      dropChance: 0.15,
      giftChance: 0.50,
      giftMin: 10000,
      giftMax: 60000,
      startDate: "29/01/2026",
      endDate: "04/02/2026"
    };
    writeFileSync(tetConfigPath, JSON.stringify(tetConfig, null, 2), "utf-8");
    api.sendMessage("✅ Đã reset cấu hình về mặc định", event.threadID);
  }
  
  // /tetadmin clear
  else if (cmd === "clear") {
    const type = args[1]?.toLowerCase();
    if (type === "event") {
      writeFileSync(tetEventPath, JSON.stringify([], null, 2), "utf-8");
      api.sendMessage("✅ Xóa dữ liệu sự kiện", event.threadID);
    } else if (type === "keys") {
      writeFileSync(keysDataPath, JSON.stringify([], null, 2), "utf-8");
      api.sendMessage("✅ Xóa dữ liệu key", event.threadID);
    } else {
      api.sendMessage("❌ Cú pháp: /tetadmin clear [event|keys]", event.threadID);
    }
  }
  
  else {
    api.sendMessage(`❌ Lệnh không hợp lệ!\n\nCú pháp:\n/tetadmin config - Xem cấu hình\n/tetadmin set [key] [value]\n/tetadmin toggle - Bật/tắt event\n/tetadmin reset - Reset về mặc định`, event.threadID);
  }
};
