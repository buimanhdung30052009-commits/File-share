module.exports.config = {
  name: "hospital",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Xem thông tin bệnh viện",
  commandCategory: "Health",
  usages: "/hospital",
  cooldowns: 0
};

module.exports.run = async ({ event, api, Users }) => {
  const healthSystem = require("../../utils/healthSystem");
  const { readFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  
  const healthDataPath = join(__dirname, "data/health.json");
  let allHealthData = {};
  
  try {
    if (existsSync(healthDataPath)) {
      allHealthData = JSON.parse(readFileSync(healthDataPath, "utf-8"));
    }
  } catch (e) {
    console.log("Lỗi:", e);
  }
  
  // Tìm những người có HP thấp hoặc bị bệnh
  const criticalPatients = [];
  const sickyPatients = [];
  
  for (const [userID, health] of Object.entries(allHealthData)) {
    if (health.hp < 30) {
      criticalPatients.push({ userID, health });
    } else if (health.disease) {
      sickyPatients.push({ userID, health });
    }
  }
  
  let msg = `🏥 【 BỆNH VIỆN 】 🏥\n\n`;
  
  // Bệnh nhân nguy kịch
  if (criticalPatients.length > 0) {
    msg += `🚨 【 BỆNH NHÂN NGUY KỊCH 】\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    for (const { userID, health } of criticalPatients.slice(0, 5)) {
      let userName = "Unknown";
      try {
        const userInfo = await Users.getData(userID);
        if (userInfo) userName = userInfo.name || userName;
      } catch (e) {}
      msg += `❤️ ${userName}: ${health.hp}/${health.maxHp} HP (${health.status})\n`;
    }
    msg += `\n`;
  }
  
  // Bệnh nhân bị bệnh
  if (sickyPatients.length > 0) {
    msg += `🦠 【 BỆNH NHÂN BỊ BỆNH 】\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    for (const { userID, health } of sickyPatients.slice(0, 10)) {
      let userName = "Unknown";
      try {
        const userInfo = await Users.getData(userID);
        if (userInfo) userName = userInfo.name || userName;
      } catch (e) {}
      msg += `🦠 ${userName}: Bị ${health.disease} (${health.diseaseDay} ngày)\n`;
    }
    msg += `\n`;
  }
  
  // Tóm tắt
  msg += `📊 【 THỐNG KÊ 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `👥 Tổng bệnh nhân: ${Object.keys(allHealthData).length}\n`;
  msg += `🚨 Nguy kịch: ${criticalPatients.length}\n`;
  msg += `🦠 Bị bệnh: ${sickyPatients.length}\n`;
  msg += `✅ Khỏe mạnh: ${Object.keys(allHealthData).length - criticalPatients.length - sickyPatients.length}\n\n`;
  
  msg += `💡 Lệnh hỗ trợ:\n`;
  msg += `/health - Xem sức khỏe cá nhân\n`;
  msg += `/doctor khám - Đi bác sĩ khám\n`;
  msg += `/doctor chữa - Chữa bệnh (200k)\n`;
  msg += `/doctor cấp cứu - Cấp cứu (500k)\n`;
  
  return api.sendMessage(msg, event.threadID);
};
