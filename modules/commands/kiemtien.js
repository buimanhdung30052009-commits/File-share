module.exports.config = {
	name: "kiemtien",
	version: "1.0.1",
	hasPermssion: 0,
	credits: "SkyxManhDung",
	description: "Có làm thì mới có ăn!",
	commandCategory: "Money",
    cooldowns: 5,
    envConfig: {
        cooldownTime: 600000
    }
};

module.exports.languages = {
    "vi": {
        "cooldown": "Bạn đã làm công việc hôm nay, để tránh kiệt sức hãy quay lại sau: %1 phút %2 giây.",
        "rewarded": "Bạn đã làm công việc %1 và kiếm ra được %2$",
        "job1": "bán vé số",
        "job2": "sửa xe",
        "job3": "lập trình",
        "job4": "hack facebook",
        "job5": "đầu bếp",
        "job6": "thợ hồ",
        "job7": "fake taxi",
        "job8": "gangbang người nào đó",
        "job9": "thợ sửa ống nước may mắn  ( ͡° ͜ʖ ͡°)",
        "job10": "streamer",
        "job11": "bán hàng trực tuyến",
        "job12": "nội trợ",
        "job13": "bán hoa",
        "job14": "tìm jav/hentai code cho SkyxManhDung",
        "job15": "chơi Yasuo và gánh đội của bạn",
        "job16": "đi tu",
        "job17": "đào mỏ",
        "job17": "bán thận",
        "job18": "bán chinh đíc",
        "job19": "bán người yêu của mình",
        "job20": "hôn admin",
        "job21": "sủa tiếng chó",
        "job22": "doggy với admin",
        "job23": "nghi ngờ admin",
        "job24": "đóng phim 18+",
        "job25": "câu cá",
        "job26": "làm freelancer",
        "job27": "bán hàng trên online shop",
        "job28": "tư vấn kinh doanh",
        "job29": "vận chuyển đồ",
        "job30": "thiết kế web",
        "job31": "quản lý cửa hàng",
        "job32": "làm cộng tác viên báo",
        "job33": "bán bảo hiểm",
        "job34": "dạy tiếng anh",
        "job35": "bán đồ cũ online",
        "job36": "làm show trực tiếp",
        "job37": "chỉnh sửa video"
    },
    "en": {
        "cooldown": "You have worked today, to avoid exhaustion please come back after: %1 minute(s) %2 second(s).",
        "rewarded": "You did the job: %1 and received: %2$.",
        "job1": "sell lottery tickets",
        "job2": "repair car",
        "job3": "programming",
        "job4": "hack Facebook",
        "job5": "chef",
        "job6": "mason",
        "job7": "fake taxi",
        "job8": "gangbang someone",
        "job9": "plumber ( ͡° ͜ʖ ͡°)",
        "job10": "streamer",
        "job11": "online seller",
        "job12": "housewife",
        "job13": 'sell "flower"',
        "job14": "find jav/hentai code for SkyxManhDung",
        "job15": "play Yasuo and carry your team",
        "job26": "do freelance work",
        "job27": "sell on online shop",
        "job28": "business consulting",
        "job29": "deliver goods",
        "job30": "web design",
        "job31": "manage shop",
        "job32": "work as newspaper contributor",
        "job33": "sell insurance",
        "job34": "teach English",
        "job35": "sell used items online",
        "job36": "do live streaming",
        "job37": "edit videos"
    }
}

module.exports.run = async ({ event, api, Currencies, getText }) => {
    const { threadID, messageID, senderID } = event;
    
    const cooldown = global.configModule[this.config.name].cooldownTime;
    let data = (await Currencies.getData(senderID)).data || {};
    if (typeof data !== "undefined" && cooldown - (Date.now() - data.workTime) > 0) {
        var time = cooldown - (Date.now() - data.workTime),
            minutes = Math.floor(time / 60000),
            seconds = ((time % 60000) / 1000).toFixed(0);
        
		return api.sendMessage(getText("cooldown", minutes, (seconds < 10 ? "0" + seconds : seconds)), event.threadID, event.messageID);
    }
    else {
        // 🏥 KIỂM TRA SỨC KHỎE
        const healthSystem = require("../../utils/healthSystem");
        const health = await healthSystem.naturalDecay(senderID);
        
        // Nếu HP = 0 không thể làm việc
        if (health.hp <= 0) {
            return api.sendMessage(`❌ Bạn đã chết! Cần đi bệnh viện cấp cứu.\n\n/doctor cấp cứu - 500,000 VND`, event.threadID);
        }
        
        // Kiểm tra năng lượng
        const workResult = await healthSystem.workAndStress(senderID, "bình thường");
        
        if (!workResult.canWork) {
            return api.sendMessage(workResult.message, event.threadID);
        }
        
        // Nếu có thương tích hoặc bị bệnh trong quá trình làm việc
        if (workResult.injured) {
            let injuryMsg = workResult.message + "\n";
            injuryMsg += healthSystem.getStatsDisplay(workResult.health);
            return api.sendMessage(injuryMsg, event.threadID);
        }
        
        if (workResult.diseased) {
            let diseaseMsg = workResult.message + "\n";
            diseaseMsg += healthSystem.getStatsDisplay(workResult.health);
            return api.sendMessage(diseaseMsg, event.threadID);
        }
        
        const job = [
            getText("job1"),
            getText("job2"),
            getText("job3"),
            getText("job4"),
            getText("job5"),
            getText("job6"),
            getText("job7"),
            getText("job8"),
            getText("job9"),
            getText("job10"),
            getText("job11"),
            getText("job12"),
            getText("job13"),
            getText("job14"),
            getText("job15"),
            getText("job16"),
            getText("job17"),
            getText("job18"),
            getText("job19"),
            getText("job20"),
            getText("job21"),
            getText("job21"),
            getText("job22"),
            getText("job23"),
            getText("job24"),
            getText("job25"),
            getText("job26"),
            getText("job27"),
            getText("job28"),
            getText("job29"),
            getText("job30"),
            getText("job31"),
            getText("job32"),
            getText("job33"),
            getText("job34"),
            getText("job35"),
            getText("job36"),
            getText("job37")
        ];
        const amount = Math.floor(Math.random() * 100000);
        const selectedJob = job[Math.floor(Math.random() * job.length)];
        
        // 🎉 EVENT TẾT 2026 - Cơ hội rớt key
        const moment = require("moment-timezone");
        const { existsSync } = require("fs-extra");
        const { join } = require("path");
        const currentDate = moment.tz("Asia/Ho_Chi_Minh");
        const day = currentDate.date();
        const month = currentDate.month() + 1;
        
        // Load config event
        let tetConfig = {
          eventActive: true,
          dropChance: 0.15,
          giftChance: 0.50,
          giftMin: 10000,
          giftMax: 60000
        };
        
        const tetConfigPath = join(__dirname, "data", "tetConfig.json");
        if (existsSync(tetConfigPath)) {
          try {
            tetConfig = JSON.parse(require("fs-extra").readFileSync(tetConfigPath, "utf-8"));
          } catch(e) {
            console.log("Lỗi đọc tetConfig:", e);
          }
        }
        
        // Tết Âm Lịch 2026: 29/01 - 04/02
        const isLunarNewYear = (month === 1 && day >= 29) || (month === 2 && day <= 4);
        let keyDropMessage = "";
        let keyDropped = false;
        
        if (isLunarNewYear && tetConfig.eventActive) {
          const dropChance = Math.random();
          // Cơ hội rớt key dựa vào config
          if (dropChance <= tetConfig.dropChance) {
            try {
              const { readFileSync, writeFileSync } = require("fs-extra");
              const { join } = require("path");
              const keysDataPath = join(__dirname, "data", "keysData.json");
              
              let keysData = [];
              if (require("fs-extra").existsSync(keysDataPath)) {
                keysData = JSON.parse(readFileSync(keysDataPath, "utf-8"));
              }
              
              // Tìm key chưa sử dụng
              const unusedKey = keysData.find(k => k.used === false);
              
              if (unusedKey) {
                // Đánh dấu key là đã sử dụng
                unusedKey.used = true;
                writeFileSync(keysDataPath, JSON.stringify(keysData, null, 4), "utf-8");
                
                keyDropMessage = `\n\n🎁 ╔════════════════════╗\n🎊 ║ 🎉 TẾT 2026 EVENT 🎉 ║\n🎊 ║ Bạn rớt key may mắn! ║\n🎁 ╚════════════════════╝\n🔑 Key: ${unusedKey.key}\n⏱️ Thời hạn: ${unusedKey.duration} tháng\n💡 Sử dụng: /thuebot ${unusedKey.key}`;
                keyDropped = true;
              }
            } catch (e) {
              console.log("Lỗi khi lấy key:", e);
            }
          }
        }
        
        return api.sendMessage(getText("rewarded", selectedJob, amount) + keyDropMessage + "\n" + healthSystem.getStatsDisplay(workResult.health), threadID, async () => {
            await Currencies.increaseMoney(senderID, parseInt(amount));
            
            // Cơ hội nhận mảnh (20%)
            if (Math.random() <= 0.2) {
                const userData = await Currencies.getData(senderID);
                const fragmentsGained = Math.floor(Math.random() * 3) + 1; // 1-3 mảnh
                userData.data = userData.data || {};
                userData.data.fragments = (userData.data.fragments || 0) + fragmentsGained;
                await Currencies.setData(senderID, userData);
                
                // Gửi tin nhắn riêng về mảnh
                api.sendMessage(`🧩 Bạn vừa nhận được ${fragmentsGained} mảnh từ việc kiếm tiền!`, threadID);
            }
            
            data.workTime = Date.now();
            await Currencies.setData(event.senderID, { data });
            return;
        }, messageID);
    }     
}