module.exports.config = {
  name: "doctor",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Đi bác sĩ khám bệnh hoặc chữa trị",
  commandCategory: "Health",
  usages: "/doctor [khám|chữa|cấp cứu]",
  cooldowns: 5
};

module.exports.run = async ({ event, api, args, Currencies }) => {
  const healthSystem = require("../../utils/healthSystem");
  
  const treatment = args[0]?.toLowerCase() || "khám";
  
  if (!["khám", "chữa", "cấp cứu"].includes(treatment)) {
    return api.sendMessage(
      `❌ Loại điều trị không hợp lệ!\n\n` +
      `💊 Danh sách:\n` +
      `1️⃣ /doctor khám - Khám bệnh (100,000 VND) - Biết mình bị gì\n` +
      `2️⃣ /doctor chữa - Chữa bệnh (200,000 VND) - Chữa bệnh và hồi phục 30HP\n` +
      `3️⃣ /doctor cấp cứu - Cấp cứu (500,000 VND) - Hồi phục hoàn toàn`,
      event.threadID
    );
  }
  
  const treatmentMap = {
    "khám": "khám bệnh",
    "chữa": "chữa bệnh",
    "cấp cứu": "cấp cứu"
  };
  
  const result = await healthSystem.visitDoctor(
    event.senderID,
    treatmentMap[treatment],
    Currencies
  );
  
  if (!result.success) {
    return api.sendMessage(result.message, event.threadID);
  }
  
  let msg = result.message + "\n";
  msg += healthSystem.getStatsDisplay(result.health);
  
  return api.sendMessage(msg, event.threadID);
};
