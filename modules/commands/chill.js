module.exports.config = {
  name: "chill",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Nghỉ ngơi để giảm stress",
  commandCategory: "Health",
  usages: "/chill",
  cooldowns: 10
};

module.exports.run = async ({ event, api }) => {
  const healthSystem = require("../../utils/healthSystem");
  
  const result = await healthSystem.rest(event.senderID);
  
  let msg = result.message + "\n";
  msg += healthSystem.getStatsDisplay(result.health);
  
  return api.sendMessage(msg, event.threadID);
};
