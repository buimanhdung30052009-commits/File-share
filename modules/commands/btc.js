module.exports.config = {
    name: "btc",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SkyxManhDung",
    description: "Hệ thống Bitcoin đầy đủ",
    commandCategory: "Economy",
    usages: "[mua/ban/mine/wallet/gia]",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies }) {
    const { threadID, messageID, senderID } = event;
    const subCommand = args[0]?.toLowerCase();
    const amount = parseFloat(args[1]);

    const userData = await Currencies.getData(senderID);
    userData.data = userData.data || {};
    userData.data.btc = userData.data.btc || 0;

    // Lấy giá BTC thật từ API
    let btcPrice;
    try {
        const axios = require('axios');
        const response = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd');
        const usdPrice = response.data.bitcoin.usd;
        const vndRate = 23000; // Tỉ giá USD/VND giả lập
        btcPrice = Math.round(usdPrice * vndRate);
    } catch (e) {
        btcPrice = 50000 + Math.floor(Math.random() * 10000); // Fallback
    }

    if (!subCommand || subCommand === "gia") {
        return api.sendMessage(`💰 Giá Bitcoin hiện tại: ${btcPrice.toLocaleString()} VND/BTC\n\n📈 Hệ thống Bitcoin:\n- /btc mua [số BTC] : Mua BTC\n- /btc ban [số BTC] : Bán BTC\n- /btc mine : Mining BTC (cooldown 2h)\n- /btc wallet : Xem ví BTC\n- /btc transfer [UID] [số BTC] : Chuyển BTC\n- /btc top : Xem top holder BTC\n- /btc market sell [số BTC] [giá] : Đăng bán BTC\n- /btc market buy [ID] : Mua từ market\n- /btc market list : Xem market\n\n🛒 Shop items: /shopbtc`, threadID, messageID);
    }

    if (subCommand === "wallet") {
        const btcValue = (userData.data.btc * btcPrice).toLocaleString();
        return api.sendMessage(`👛 Ví Bitcoin của bạn:\n- Số BTC: ${userData.data.btc}\n- Giá trị: ${btcValue} VND`, threadID, messageID);
    }

    if (subCommand === "mua") {
        if (isNaN(amount) || amount <= 0) {
            return api.sendMessage("❌ Vui lòng nhập số BTC hợp lệ!", threadID, messageID);
        }
        const cost = amount * btcPrice;
        if (userData.money < cost) {
            return api.sendMessage(`❌ Bạn không đủ tiền! Cần ${cost.toLocaleString()} VND.`, threadID, messageID);
        }
        userData.money -= cost;
        userData.data.btc += amount;
        await Currencies.setData(senderID, userData);
        return api.sendMessage(`✅ Đã mua ${amount} BTC với giá ${cost.toLocaleString()} VND!`, threadID, messageID);
    }

    if (subCommand === "ban") {
        if (isNaN(amount) || amount <= 0) {
            return api.sendMessage("❌ Vui lòng nhập số BTC hợp lệ!", threadID, messageID);
        }
        if (userData.data.btc < amount) {
            return api.sendMessage(`❌ Bạn không đủ BTC! Chỉ có ${userData.data.btc} BTC.`, threadID, messageID);
        }
        const earn = amount * btcPrice;
        userData.money += earn;
        userData.data.btc -= amount;
        await Currencies.setData(senderID, userData);
        return api.sendMessage(`✅ Đã bán ${amount} BTC, nhận ${earn.toLocaleString()} VND!`, threadID, messageID);
    }

    if (subCommand === "mine") {
        const now = Date.now();
        const lastMine = userData.data.lastMine || 0;
        const cooldown = 2 * 60 * 60 * 1000; // 2 giờ
        if (now - lastMine < cooldown) {
            const remaining = Math.ceil((cooldown - (now - lastMine)) / 60000);
            return api.sendMessage(`⏳ Mining cooldown! Còn ${remaining} phút.`, threadID, messageID);
        }
        let baseMined = Math.random() * 0.001 + 0.0005; // 0.0005 - 0.0015 BTC
        const rig = userData.data.btcItems?.rig || 0;
        baseMined += rig * 0.0005; // Mỗi level rig +0.0005
        const boost = userData.data.btcItems?.boost || 1;
        const boostEnd = userData.data.boostEnd || 0;
        let multiplier = 1;
        if (now < boostEnd) {
            multiplier = boost;
        } else {
            userData.data.btcItems.boost = 1; // Reset boost
        }
        const mined = baseMined * multiplier;
        userData.data.btc += mined;
        userData.data.lastMine = now;
        await Currencies.setData(senderID, userData);
        return api.sendMessage(`⛏️ Đã mining ${mined.toFixed(6)} BTC!${multiplier > 1 ? ` (Boost ${multiplier}x)` : ''}`, threadID, messageID);
    }

    if (subCommand === "transfer") {
        const targetID = args[1];
        const transferAmount = parseFloat(args[2]);
        if (!targetID || isNaN(transferAmount) || transferAmount <= 0) {
            return api.sendMessage("❌ Vui lòng nhập UID và số BTC hợp lệ! Ví dụ: /btc transfer 123456 0.01", threadID, messageID);
        }
        if (userData.data.btc < transferAmount) {
            return api.sendMessage(`❌ Bạn không đủ BTC! Chỉ có ${userData.data.btc} BTC.`, threadID, messageID);
        }
        const targetData = await Currencies.getData(targetID);
        if (!targetData) {
            return api.sendMessage("❌ Người dùng không tồn tại!", threadID, messageID);
        }
        targetData.data = targetData.data || {};
        targetData.data.btc = targetData.data.btc || 0;
        userData.data.btc -= transferAmount;
        targetData.data.btc += transferAmount;
        await Currencies.setData(senderID, userData);
        await Currencies.setData(targetID, targetData);
        return api.sendMessage(`✅ Đã chuyển ${transferAmount} BTC cho ${targetID}!`, threadID, messageID);
    }

    if (subCommand === "top") {
        const allUsers = await Currencies.getAll();
        const btcHolders = allUsers
            .filter(u => u.data?.btc > 0)
            .sort((a, b) => b.data.btc - a.data.btc)
            .slice(0, 10);
        let msg = "🏆 Top 10 BTC Holder:\n";
        for (let i = 0; i < btcHolders.length; i++) {
            const name = await global.data.userName.get(btcHolders[i].userID) || "Unknown";
            msg += `${i + 1}. ${name}: ${btcHolders[i].data.btc} BTC\n`;
        }
        return api.sendMessage(msg, threadID, messageID);
    }

    if (subCommand === "market") {
        const action = args[1]?.toLowerCase();
        const fs = require("fs-extra");
        const path = require("path");
        if (action === "sell") {
            const sellAmount = parseFloat(args[2]);
            const sellPrice = parseInt(args[3]);
            if (isNaN(sellAmount) || isNaN(sellPrice) || sellAmount <= 0 || sellPrice <= 0) {
                return api.sendMessage("❌ Vui lòng nhập số BTC và giá hợp lệ! Ví dụ: /btc market sell 0.01 55000", threadID, messageID);
            }
            if (userData.data.btc < sellAmount) {
                return api.sendMessage(`❌ Bạn không đủ BTC! Chỉ có ${userData.data.btc} BTC.`, threadID, messageID);
            }
            // Lưu market order
            const marketDataPath = path.join(__dirname, "../commands/data/market.json");
            let market = [];
            if (fs.existsSync(marketDataPath)) {
                market = JSON.parse(fs.readFileSync(marketDataPath, "utf-8"));
            }
            market.push({
                id: market.length + 1,
                seller: senderID,
                amount: sellAmount,
                price: sellPrice,
                type: "sell"
            });
            fs.writeFileSync(marketDataPath, JSON.stringify(market, null, 4));
            userData.data.btc -= sellAmount; // Hold BTC
            await Currencies.setData(senderID, userData);
            return api.sendMessage(`✅ Đã đăng bán ${sellAmount} BTC với giá ${sellPrice.toLocaleString()} VND/BTC! ID: ${market.length}`, threadID, messageID);
        }

        if (action === "buy") {
            const orderID = parseInt(args[2]);
            const marketDataPath = path.join(__dirname, "../commands/data/market.json");
            let market = [];
            if (fs.existsSync(marketDataPath)) {
                market = JSON.parse(fs.readFileSync(marketDataPath, "utf-8"));
            }
            const order = market.find(o => o.id === orderID && o.type === "sell");
            if (!order) {
                return api.sendMessage("❌ Đơn hàng không tồn tại!", threadID, messageID);
            }
            const cost = order.amount * order.price;
            if (userData.money < cost) {
                return api.sendMessage(`❌ Bạn không đủ tiền! Cần ${cost.toLocaleString()} VND.`, threadID, messageID);
            }
            // Thực hiện giao dịch
            userData.money -= cost;
            userData.data.btc += order.amount;
            const sellerData = await Currencies.getData(order.seller);
            sellerData.money = (sellerData.money || 0) + cost;
            await Currencies.setData(senderID, userData);
            await Currencies.setData(order.seller, sellerData);
            // Xóa order
            market = market.filter(o => o.id !== orderID);
            fs.writeFileSync(marketDataPath, JSON.stringify(market, null, 4));
            return api.sendMessage(`✅ Đã mua ${order.amount} BTC với giá ${cost.toLocaleString()} VND!`, threadID, messageID);
        }

        if (action === "list" || !action) {
            const marketDataPath = path.join(__dirname, "../commands/data/market.json");
            let market = [];
            if (fs.existsSync(marketDataPath)) {
                market = JSON.parse(fs.readFileSync(marketDataPath, "utf-8"));
            }
            if (market.length === 0) {
                return api.sendMessage("📊 Market trống!", threadID, messageID);
            }
            let msg = "📊 Market BTC:\n";
            market.forEach(o => {
                msg += `ID ${o.id}: ${o.amount} BTC - ${o.price.toLocaleString()} VND/BTC\n`;
            });
            msg += "\n💡 Mua: /btc market buy [ID]";
            return api.sendMessage(msg, threadID, messageID);
        }

        return api.sendMessage("❌ Lệnh market không hợp lệ! Gõ /btc market list", threadID, messageID);
    }
};