module.exports.config = {
  name: "eatfood",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Ăn cơm để hồi phục sức khỏe",
  commandCategory: "Health",
  usages: "/eatfood [tên món]",
  cooldowns: 5
};

module.exports.run = async ({ event, api, args, Currencies }) => {
  const healthSystem = require("../../utils/healthSystem");
  
  const foodName = args.join(" ").toLowerCase() || "";
  
  if (!foodName) {
    return api.sendMessage(
      `❌ Vui lòng chọn thức ăn!\n\nThực đơn:\n` +
      `🍚 cơm chiên (40HP) - 50,000 VND\n` +
      `🍜 mì tôm (25HP) - 15,000 VND\n` +
      `🥖 bánh mì (20HP) - 20,000 VND\n` +
      `🍛 cơm tấm (35HP) - 40,000 VND\n` +
      `🍲 bún chả (30HP) - 35,000 VND\n` +
      `🍲 phở (35HP) - 30,000 VND\n` +
      `☕ cà phê (15HP) - 10,000 VND\n` +
      `💧 nước suối (10HP) - 5,000 VND\n` +
      `🥤 sinh tố (30HP) - 25,000 VND\n` +
      `🍔 burger (40HP) - 45,000 VND`,
      event.threadID
    );
  }
  
  const result = await healthSystem.eatFood(event.senderID, foodName, Currencies);
  
  if (!result.success) {
    return api.sendMessage(result.message, event.threadID);
  }
  
  let msg = result.message + "\n";
  msg += healthSystem.getStatsDisplay(result.health);
  
  return api.sendMessage(msg, event.threadID);
};
