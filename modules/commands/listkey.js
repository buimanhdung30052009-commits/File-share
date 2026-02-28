module.exports.config = {
    name: "listkey",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Xem danh sách key",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const fs = require("fs-extra");
    const path = require("path");
    const keysDataPath = path.join(__dirname, "../commands/data/keysData.json");

    let keysData = [];
    if (fs.existsSync(keysDataPath)) {
        keysData = JSON.parse(fs.readFileSync(keysDataPath, "utf-8"));
    }

    if (keysData.length === 0) {
        return api.sendMessage("📝 Chưa có key nào được tạo.", threadID, messageID);
    }

    let msg = "📋 Danh sách key:\n";
    keysData.forEach((k, i) => {
        msg += `${i + 1}. Key: ${k.key} | Hạn: ${k.duration} ngày | Trạng thái: ${k.used ? 'Đã dùng' : 'Chưa dùng'}\n`;
    });

    return api.sendMessage(msg, threadID, messageID);
};