module.exports.config = {
    name: "deletekey",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Xóa key",
    commandCategory: "Admin",
    usages: "[tên key]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    const keyName = args[0];

    if (!keyName) {
        return api.sendMessage("❌ Vui lòng nhập tên key cần xóa!", threadID, messageID);
    }

    const fs = require("fs-extra");
    const path = require("path");
    const keysDataPath = path.join(__dirname, "../commands/data/keysData.json");

    let keysData = [];
    if (fs.existsSync(keysDataPath)) {
        keysData = JSON.parse(fs.readFileSync(keysDataPath, "utf-8"));
    }

    const index = keysData.findIndex(k => k.key === keyName);
    if (index === -1) {
        return api.sendMessage("❌ Key không tồn tại!", threadID, messageID);
    }

    keysData.splice(index, 1);
    fs.writeFileSync(keysDataPath, JSON.stringify(keysData, null, 4));

    return api.sendMessage(`✅ Đã xóa key "${keyName}"!`, threadID, messageID);
};