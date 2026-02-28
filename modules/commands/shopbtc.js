module.exports.config = {
    name: "shopbtc",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SkyxManhDung",
    description: "Shop item cho hệ thống BTC",
    commandCategory: "Economy",
    usages: "[xem/mua]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies }) {
    const { threadID, messageID, senderID } = event;
    const subCommand = args[0]?.toLowerCase();
    const itemID = parseInt(args[1]);

    const userData = await Currencies.getData(senderID);
    userData.data = userData.data || {};
    userData.data.btcItems = userData.data.btcItems || { rig: 0, boost: 0 };

    const items = [
        { id: 1, name: "Máy đào cơ bản", price: 50000, desc: "Tăng 0.005 BTC mỗi lần mine", type: "rig", value: 1 },
        { id: 2, name: "Máy đào nâng cao", price: 150000, desc: "Tăng 0.01 BTC mỗi lần mine", type: "rig", value: 2 },
        { id: 3, name: "Boost Mining 2x", price: 100000, desc: "Nhân 2 lượng mine trong 1 giờ", type: "boost", value: 2, duration: 3600000 },
        { id: 4, name: "Boost Mining 5x", price: 250000, desc: "Nhân 5 lượng mine trong 30 phút", type: "boost", value: 5, duration: 1800000 }
    ];

    if (!subCommand || subCommand === "xem") {
        let msg = "🏪 Shop BTC Items:\n";
        items.forEach(item => {
            msg += `${item.id}. ${item.name} - ${item.price.toLocaleString()} VND\n   ${item.desc}\n`;
        });
        msg += "\n💡 Mua: /shopbtc mua [ID]";
        return api.sendMessage(msg, threadID, messageID);
    }

    if (subCommand === "mua") {
        const item = items.find(i => i.id === itemID);
        if (!item) {
            return api.sendMessage("❌ Item không tồn tại!", threadID, messageID);
        }
        if (userData.money < item.price) {
            return api.sendMessage(`❌ Bạn không đủ tiền! Cần ${item.price.toLocaleString()} VND.`, threadID, messageID);
        }
        userData.money -= item.price;
        if (item.type === "rig") {
            userData.data.btcItems.rig = Math.max(userData.data.btcItems.rig, item.value);
        } else if (item.type === "boost") {
            userData.data.btcItems.boost = item.value;
            userData.data.boostEnd = Date.now() + item.duration;
        }
        await Currencies.setData(senderID, userData);
        return api.sendMessage(`✅ Đã mua ${item.name}!`, threadID, messageID);
    }

    return api.sendMessage("❌ Lệnh không hợp lệ! Gõ /shopbtc xem", threadID, messageID);
};