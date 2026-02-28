module.exports.config = {
  name: "health",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Xem tình trạng sức khỏe của bạn",
  commandCategory: "Health",
  usages: "/health [@user]",
  cooldowns: 0
};

module.exports.run = async ({ event, api, Users }) => {
  const healthSystem = require("../../utils/healthSystem");
  
  let userID = event.senderID;
  
  // Nếu @user thì xem user đó
  if (event.mentions && Object.keys(event.mentions).length > 0) {
    userID = Object.keys(event.mentions)[0];
  }
  
  // Cập nhật sức khỏe tự động theo thời gian
  const health = await healthSystem.naturalDecay(userID);
  
  let userName = "Bạn";
  try {
    const userInfo = await Users.getData(userID);
    if (userInfo && userInfo.name) {
      userName = userInfo.name;
    }
  } catch (e) {
    console.log("Lỗi lấy tên user:", e);
  }
  
  let msg = `👤 【 ${userName} 】\n`;
  msg += healthSystem.getStatsDisplay(health);
  
  // Gợi ý hành động
  msg += `\n💡 Lệnh có sẵn:\n`;
  if (health.hunger > 50) {
    msg += `🍽️ /eatfood [tên món] - Ăn cơm\n`;
  }
  if (health.energy < 60) {
    msg += `💤 /sleep - Ngủ để hồi phục\n`;
  }
  if (health.stress > 40) {
    msg += `☕ /rest - Nghỉ ngơi\n`;
  }
  if (health.hp < 50 || health.disease) {
    msg += `⚕️ /doctor khám - Đi bác sĩ khám\n`;
  }
  if (health.disease) {
    msg += `💊 /doctor chữa - Chữa bệnh\n`;
  }
  if (health.hp < 30) {
    msg += `🏥 /doctor cấp cứu - Cấp cứu ở bệnh viện\n`;
  }
  
  msg += `\n📝 Thực đơn: cơm chiên, mì tôm, bánh mì, cơm tấm, bún chả, phở, cà phê, nước suối, sinh tố, burger\n`;
  
  return api.sendMessage(msg, event.threadID);
};
