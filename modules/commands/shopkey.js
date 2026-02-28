module.exports.config = {
    name: "shopkey",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SkyxManhDung",
    description: "Shop đổi key bằng mảnh",
    commandCategory: "System",
    usages: "[xem/doi]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies }) {
    const { threadID, messageID, senderID } = event;
    const fs = require("fs-extra");
    const path = require("path");

    const keyFile = path.join(__dirname, "data/keybot.json");
    let keys = [];
    if (fs.existsSync(keyFile)) {
        keys = JSON.parse(fs.readFileSync(keyFile, "utf-8"));
    }

    const userData = await Currencies.getData(senderID);
    const fragments = userData.data?.fragments || 0;

    if (!args[0] || args[0] === "xem") {
        const shop = `
🏪 【 SHOP KEY 】 🏪

🧩 Mảnh của bạn: ${fragments}

🔑 Các loại key:
1. Key Thường - 1 ngày - 1 mảnh
2. Key Hiếm - 3 ngày - 5 mảnh
3. Key Siêu Hiếm - 7 ngày - 10 mảnh

📝 Cách nhận mảnh: Tham gia event, kiếm tiền, hoặc từ admin.

💡 Gõ /shopkey doi [số] để đổi.
        `;
        return api.sendMessage(shop, threadID, messageID);
    }

    if (args[0] === "doi") {
        const type = parseInt(args[1]);
        if (isNaN(type) || type < 1 || type > 3) {
            return api.sendMessage("❌ Vui lòng chọn loại key hợp lệ (1-3)!", threadID, messageID);
        }

        const existing = keys.find(k => k.uid === senderID);
        if (existing) {
            return api.sendMessage("❌ Bạn đã có key rồi!", threadID, messageID);
        }

        let cost, days;
        if (type === 1) { cost = 1; days = 1; }
        else if (type === 2) { cost = 5; days = 3; }
        else { cost = 10; days = 7; }

        if (fragments < cost) {
            return api.sendMessage(`❌ Bạn không đủ mảnh! Cần ${cost} mảnh.`, threadID, messageID);
        }

        // Trừ mảnh
        userData.data = userData.data || {};
        userData.data.fragments = fragments - cost;
        await Currencies.setData(senderID, userData);

        // Thêm key
        const expire = Date.now() + days * 24 * 60 * 60 * 1000;
        keys.push({ uid: senderID, expire });
        fs.writeFileSync(keyFile, JSON.stringify(keys, null, 4));

        return api.sendMessage(`🎉 Đổi key thành công! Bạn đã được sử dụng bot trong ${days} ngày.`, threadID, messageID);
    }

    return api.sendMessage("❌ Lệnh không hợp lệ! Gõ /shopkey xem để xem shop.", threadID, messageID);
};