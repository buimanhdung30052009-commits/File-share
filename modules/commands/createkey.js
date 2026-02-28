module.exports.config = {
    name: "createkey",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Tạo key tùy chỉnh cho admin",
    commandCategory: "Admin",
    usages: "[tên key] [số ngày]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const keyName = args[0];
    const duration = parseInt(args[1]);

    if (!keyName || isNaN(duration) || duration <= 0) {
        return api.sendMessage("❌ Vui lòng nhập tên key và số ngày hợp lệ!\nVí dụ: /createkey mykey 7", threadID, messageID);
    }

    const fs = require("fs-extra");
    const path = require("path");
    const keysDataPath = path.join(__dirname, "../commands/data/keysData.json");

    let keysData = [];
    if (fs.existsSync(keysDataPath)) {
        keysData = JSON.parse(fs.readFileSync(keysDataPath, "utf-8"));
    }

    // Kiểm tra key đã tồn tại
    if (keysData.some(k => k.key === keyName)) {
        return api.sendMessage("❌ Key đã tồn tại!", threadID, messageID);
    }

    keysData.push({
        key: keyName,
        duration: duration,
        used: false,
        createdAt: Date.now()
    });

    fs.writeFileSync(keysDataPath, JSON.stringify(keysData, null, 4));

    return api.sendMessage(`✅ Đã tạo key "${keyName}" với hạn ${duration} ngày!\nNgười dùng nhập: /key ${keyName}`, threadID, messageID);
};