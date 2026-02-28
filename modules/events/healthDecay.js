module.exports.config = {
  name: "healthDecay",
  eventType: ["log:unsubscribe", "message"],
  version: "1.0.0",
  credits: "SkyxManhDung"
};

module.exports.run = async function({ event, api }) {
  if (event.type !== "message") return;
  
  try {
    const healthSystem = require("../utils/healthSystem");
    
    // Cập nhật sức khỏe tự động (giảm HP từ đói, stress, bệnh)
    const health = await healthSystem.naturalDecay(event.senderID);
    
    // Nếu HP = 0 thông báo người chơi
    if (health.hp <= 0 && health.status === "chết") {
      // Chỉ gửi 1 lần khi chết
      const { existsSync, readFileSync, writeFileSync } = require("fs-extra");
      const { join } = require("path");
      const deathPath = join(__dirname, "../modules/commands/data/deaths.json");
      
      let deaths = {};
      if (existsSync(deathPath)) {
        try {
          deaths = JSON.parse(readFileSync(deathPath, "utf-8"));
        } catch(e) {}
      }
      
      if (!deaths[event.senderID]) {
        deaths[event.senderID] = Date.now();
        writeFileSync(deathPath, JSON.stringify(deaths, null, 2), "utf-8");
        
        return api.sendMessage(
          `💀 Bạn đã chết vì kiệt sức!\n\n` +
          `❤️ HP: 0/${health.maxHp}\n` +
          `⚠️ Cần cấp cứu ngay!\n\n` +
          `/doctor cấp cứu - 500,000 VND`,
          event.threadID
        );
      }
    }
    
    // Nếu đói quá sẽ báo cảnh báo
    if (health.hunger > 90 && health.hp > 0) {
      const { existsSync, readFileSync, writeFileSync } = require("fs-extra");
      const { join } = require("path");
      const hungerPath = join(__dirname, "../modules/commands/data/hunger_alerts.json");
      
      let alerts = {};
      if (existsSync(hungerPath)) {
        try {
          alerts = JSON.parse(readFileSync(hungerPath, "utf-8"));
        } catch(e) {}
      }
      
      const lastAlert = alerts[event.senderID] || 0;
      const now = Date.now();
      
      // Báo cáo mỗi 30 phút
      if (now - lastAlert > 30 * 60 * 1000) {
        alerts[event.senderID] = now;
        writeFileSync(hungerPath, JSON.stringify(alerts, null, 2), "utf-8");
        
        return api.sendMessage(
          `⚠️ BẠN RẤT ĐÓI!\n\n` +
          `🍽️ Hunger: ${health.hunger.toFixed(0)}/100\n` +
          `❤️ HP: ${health.hp}/${health.maxHp}\n\n` +
          `Nhanh ăn cơm: /eatfood [tên món]`,
          event.threadID
        );
      }
    }
  } catch (e) {
    console.log("Lỗi health event:", e);
  }
};
