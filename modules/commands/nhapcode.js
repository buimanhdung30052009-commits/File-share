module.exports.config = {
    name: "nhapcode",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SkyxManhDung",
    description: "Nhập code để chuyển tiền cho admin",
    commandCategory: "System",
    usages: "[code]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies, Users }) {
    const { threadID, messageID, senderID } = event;
    const code = args[0]?.toUpperCase();

    if (!code) {
        return api.sendMessage("❌ Vui lòng nhập code!", threadID, messageID);
    }

    const fs = require("fs-extra");
    const path = require("path");
    const codesPath = path.join(__dirname, "../commands/data/codes.json");

    let codes = [];
    if (fs.existsSync(codesPath)) {
        codes = JSON.parse(fs.readFileSync(codesPath, "utf-8"));
    }

    const codeInfo = codes.find(c => c.code === code && c.used === false);
    if (!codeInfo) {
        return api.sendMessage("❌ Code không hợp lệ hoặc đã được sử dụng!", threadID, messageID);
    }

    // Cộng tiền user
    const userData = await Currencies.getData(senderID);
    const newUserMoney = (userData.money || 0) + codeInfo.amount;
    await Currencies.setData(senderID, { money: newUserMoney, data: userData.data });

    // Đánh dấu code đã dùng
    codeInfo.used = true;
    fs.writeFileSync(codesPath, JSON.stringify(codes, null, 4));


    return api.sendMessage(`🎉 Phát tài phát lộc! Bạn đã nhận ${codeInfo.amount.toLocaleString()} VND thành công!`, threadID, messageID);
};