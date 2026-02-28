module.exports.config = {
    name: "key",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SkyxManhDung",
    description: "Nhập key để sử dụng bot",
    commandCategory: "System",
    usages: "[key]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;
    const key = args[0];
    const fs = require("fs-extra");
    const path = require("path");

    if (!key) return api.sendMessage("❌ Vui lòng nhập key!", threadID, messageID);

    const keyFile = path.join(__dirname, "../commands/data/keybot.json");
    let keys = [];
    if (fs.existsSync(keyFile)) {
        keys = JSON.parse(fs.readFileSync(keyFile, "utf-8"));
    }

    const keysDataPath = path.join(__dirname, "../commands/data/keysData.json");
    let keysData = [];
    if (fs.existsSync(keysDataPath)) {
        keysData = JSON.parse(fs.readFileSync(keysDataPath, "utf-8"));
    }

    const keyInfo = keysData.find(k => k.key === key && k.used === false);
    if (!keyInfo) {
        return api.sendMessage("❌ Key không hợp lệ hoặc đã được sử dụng!", threadID, messageID);
    }

    const existing = keys.find(k => k.uid === senderID);
    if (existing) {
        return api.sendMessage("❌ Bạn đã có key rồi!", threadID, messageID);
    }

    // Đánh dấu key đã sử dụng
    keyInfo.used = true;
    fs.writeFileSync(keysDataPath, JSON.stringify(keysData, null, 4));

    // Thêm key cho user
    const expire = Date.now() + keyInfo.duration * 24 * 60 * 60 * 1000;
    keys.push({ uid: senderID, expire });
    fs.writeFileSync(keyFile, JSON.stringify(keys, null, 4));

    return api.sendMessage(`🎉 Phát tài phát lộc! Bạn đã nhập key "${key}" thành công và được sử dụng bot trong ${keyInfo.duration} ngày.`, threadID, messageID);
};