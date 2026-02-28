module.exports.config = {
  name: "healthmenu",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Menu hệ thống sức khỏe",
  commandCategory: "Health",
  usages: "/healthmenu",
  cooldowns: 0
};

module.exports.run = async ({ event, api }) => {
  let msg = `🏥 【 HỆ THỐNG SỨC KHỎE 】 🏥\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `👀 【 XEM THÔNG TIN 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💚 /health - Xem tình trạng sức khỏe\n`;
  msg += `🏥 /hospital - Xem bệnh nhân trong bệnh viện\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🍽️ 【 CHĂM SÓC SỨC KHỎE 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🍚 /eatfood [tên] - Ăn cơm hồi phục HP\n`;
  msg += `   Thực đơn: cơm chiên, mì tôm, bánh mì, cơm tấm,\n`;
  msg += `   bún chả, phở, cà phê, nước suối, sinh tố, burger\n`;
  msg += `💤 /restnow - Ngủ hồi phục năng lượng\n`;
  msg += `☕ /chill - Nghỉ ngơi giảm stress\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `⚕️ 【 ĐIỀU TRỊ Y TẾ 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💊 /doctor khám - Khám bệnh (100k)\n`;
  msg += `💊 /doctor chữa - Chữa bệnh (200k)\n`;
  msg += `🚑 /doctor cấp cứu - Cấp cứu (500k)\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📊 【 CHỈ SỐ SỨC KHỎE 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `❤️ Sức khỏe (HP) - Giảm từ đói, bệnh, thương tích\n`;
  msg += `⚡ Năng lượng - Cần để làm việc, hồi từ ngủ\n`;
  msg += `🍽️ Đói - Tăng theo thời gian, gây mất HP nếu > 80\n`;
  msg += `😤 Stress - Tăng từ công việc, gây bệnh nếu > 80\n`;
  msg += `🦠 Bệnh - Giảm HP, cần chữa\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💡 【 MẸO 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `• Làm việc mất năng lượng, có cơ hội bị bệnh\n`;
  msg += `• Ăn cơm để tránh bị đói quá\n`;
  msg += `• Ngủ để hồi phục năng lượng\n`;
  msg += `• Nghỉ ngơi để giảm stress\n`;
  msg += `• Nếu HP = 0, bạn sẽ chết\n`;
  msg += `• Đi bác sĩ khi bị bệnh hoặc HP thấp\n`;
  msg += `• Stress cao sẽ dễ bị bệnh\n`;
  
  return api.sendMessage(msg, event.threadID);
};
