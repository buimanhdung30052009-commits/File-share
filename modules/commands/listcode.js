module.exports.config = {
    name: "listcode",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Xem danh sách code",
    commandCategory: "Admin",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const fs = require("fs-extra");
    const path = require("path");
    const codesPath = path.join(__dirname, "../commands/data/codes.json");

    let codes = [];
    if (fs.existsSync(codesPath)) {
        codes = JSON.parse(fs.readFileSync(codesPath, "utf-8"));
    }

    if (codes.length === 0) {
        return api.sendMessage("📝 Chưa có code nào.", threadID, messageID);
    }

    let msg = "📋 Danh sách code:\n";
    codes.forEach((c, i) => {
        msg += `${i + 1}. Code: ${c.code} | Tiền: ${c.amount.toLocaleString()} VND | Trạng thái: ${c.used ? 'Đã dùng' : 'Chưa dùng'}\n`;
    });

    return api.sendMessage(msg, threadID, messageID);
};