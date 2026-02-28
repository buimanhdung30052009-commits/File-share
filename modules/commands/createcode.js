module.exports.config = {
    name: "createcode",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Tạo code nhận tiền",
    commandCategory: "Admin",
    usages: "[số tiền]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies }) {
    const { threadID, messageID, senderID } = event;
    const amount = parseInt(args[0]);

    if (isNaN(amount) || amount <= 0) {
        return api.sendMessage("❌ Vui lòng nhập số tiền hợp lệ!", threadID, messageID);
    }

    const fs = require("fs-extra");
    const path = require("path");
    const codesPath = path.join(__dirname, "../commands/data/codes.json");

    let codes = [];
    if (fs.existsSync(codesPath)) {
        codes = JSON.parse(fs.readFileSync(codesPath, "utf-8"));
    }

    const code = Math.random().toString(36).substring(2, 8).toUpperCase(); // Tạo code ngẫu nhiên

    codes.push({
        code: code,
        amount: amount,
        adminID: senderID,
        used: false,
        createdAt: Date.now()
    });

    fs.writeFileSync(codesPath, JSON.stringify(codes, null, 4));

    return api.sendMessage(`✅ Đã tạo code: ${code}\n💰 Số tiền: ${amount.toLocaleString()} VND\n📝 User nhập: /nhapcode ${code}`, threadID, messageID);
};