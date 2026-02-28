module.exports.config = {
  name: "restnow",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Ngủ để hồi phục năng lượng (hệ thống sức khỏe)",
  commandCategory: "Health",
  usages: "/restnow",
  cooldowns: 10
};

module.exports.run = async ({ event, api }) => {
  const healthSystem = require("../../utils/healthSystem");
  
  const result = await healthSystem.sleep(event.senderID);
  
  if (!result.success) {
    return api.sendMessage(result.message, event.threadID);
  }
  
  let msg = result.message + "\n";
  msg += healthSystem.getStatsDisplay(result.health);
  
  return api.sendMessage(msg, event.threadID);
};
