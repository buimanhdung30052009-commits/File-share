module.exports.config = {
    name: "deletecode",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Xóa code",
    commandCategory: "Admin",
    usages: "[code]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const code = args[0]?.toUpperCase();

    if (!code) {
        return api.sendMessage("❌ Vui lòng nhập code cần xóa!", threadID, messageID);
    }

    const fs = require("fs-extra");
    const path = require("path");
    const codesPath = path.join(__dirname, "../commands/data/codes.json");

    let codes = [];
    if (fs.existsSync(codesPath)) {
        codes = JSON.parse(fs.readFileSync(codesPath, "utf-8"));
    }

    const index = codes.findIndex(c => c.code === code);
    if (index === -1) {
        return api.sendMessage("❌ Code không tồn tại!", threadID, messageID);
    }

    codes.splice(index, 1);
    fs.writeFileSync(codesPath, JSON.stringify(codes, null, 4));

    return api.sendMessage(`✅ Đã xóa code "${code}"!`, threadID, messageID);
};