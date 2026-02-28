// axios removed: using local simulator instead of external API
const Currencies = require("../../includes/controllers/currencies");
const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');
const stockSimulator = require('../../utils/stockSimulator');
const axios = require('axios');

module.exports.config = {
    name: "stock",
    version: "4.0.0",
    hasPermssion: 0,
    credits: "YourName",
    description: "Hệ thống chứng khoán v4.0: xem giá, thông tin, biểu đồ, top, list, market P2P, mua, bán với giao diện đẹp (API: Finnhub)",
    commandCategory: "Economy",
    usages: "stock [price/info/chart/top/list/test/market/buy/sell/portfolio] [args]",
    cooldowns: 5
};

module.exports.run = async function({ api, event, args }) {
    const { threadID, messageID, senderID } = event;
    const subCommand = args[0]?.toLowerCase();
    const symbol = args[1]?.toUpperCase();
    const amount = parseInt(args[2]);

    if (!subCommand) {
        return api.sendMessage("💡 Sử dụng: stock price <symbol> | info <symbol> | chart <symbol> | top | list | test | market [add/list/buy/cancel] | buy <symbol> <số lượng> | sell <symbol> <số lượng> | portfolio", threadID, messageID);
    }

    switch (subCommand) {
        case "price":
            if (!symbol) return api.sendMessage("💡 Vui lòng nhập mã cổ phiếu, ví dụ: stock price AAPL", threadID, messageID);
            try {
                const price = await getStockPrice(symbol);
                api.sendMessage(`📊 Giá cổ phiếu ${symbol}: $${price}`, threadID, messageID);
            } catch (error) {
                api.sendMessage("❌ Không thể lấy giá cổ phiếu. Vui lòng kiểm tra mã.", threadID, messageID);
            }
            break;

        case "sim":
            {
                const action = args[1]?.toLowerCase();
                if (!action) return api.sendMessage("💡 Sử dụng: stock sim <list|get|add|vol|interval|tick> [...args]", threadID, messageID);
                try {
                    if (action === 'list') {
                        const all = stockSimulator.getAll();
                        let msg = '📈 Giá mô phỏng hiện tại:\n';
                        for (const [s, p] of Object.entries(all)) msg += `${s}: $${p}\n`;
                        return api.sendMessage(msg, threadID, messageID);
                    } else if (action === 'get') {
                        const s = args[2]?.toUpperCase();
                        if (!s) return api.sendMessage('💡 Sử dụng: stock sim get <symbol>', threadID, messageID);
                        const p = stockSimulator.getPrice(s);
                        return api.sendMessage(`📊 ${s}: $${p}`, threadID, messageID);
                    } else if (action === 'add') {
                        // admin-only
                        const admins = require('../../config.json').ADMINBOT || [];
                        if (!admins.includes(String(senderID))) return api.sendMessage('❌ Chỉ admin mới được thêm symbol.', threadID, messageID);
                        const s = args[2]?.toUpperCase();
                        const p = parseFloat(args[3]);
                        if (!s || isNaN(p)) return api.sendMessage('💡 Sử dụng: stock sim add <symbol> <price>', threadID, messageID);
                        stockSimulator.addSymbol(s, p);
                        return api.sendMessage(`✅ Đã thêm ${s} với giá $${p}`, threadID, messageID);
                    } else if (action === 'vol') {
                        // admin-only
                        const admins = require('../../config.json').ADMINBOT || [];
                        if (!admins.includes(String(senderID))) return api.sendMessage('❌ Chỉ admin mới được đặt volatility.', threadID, messageID);
                        const v = parseFloat(args[2]);
                        if (isNaN(v) || v < 0) return api.sendMessage('💡 Sử dụng: stock sim vol <volatility> (e.g., 0.05 = 5%)', threadID, messageID);
                        stockSimulator.setVolatility(v);
                        return api.sendMessage(`✅ Đã đặt volatility = ${v}`, threadID, messageID);
                    } else if (action === 'interval') {
                        // admin-only
                        const admins = require('../../config.json').ADMINBOT || [];
                        if (!admins.includes(String(senderID))) return api.sendMessage('❌ Chỉ admin mới được đặt interval.', threadID, messageID);
                        const ms = parseInt(args[2], 10);
                        if (isNaN(ms) || ms < 100) return api.sendMessage('💡 Sử dụng: stock sim interval <ms> (≥100)', threadID, messageID);
                        stockSimulator.setIntervalMs(ms);
                        return api.sendMessage(`✅ Đã đặt interval = ${ms} ms`, threadID, messageID);
                    } else if (action === 'tick') {
                        const admins = require('../../config.json').ADMINBOT || [];
                        if (!admins.includes(String(senderID))) return api.sendMessage('❌ Chỉ admin mới được tick mô phỏng.', threadID, messageID);
                        stockSimulator.tickNow();
                        return api.sendMessage('✅ Đã tick mô phỏng ngay.', threadID, messageID);
                    } else if (action === 'alerts') {
                        const alerts = stockSimulator.getAlerts();
                        if (!alerts || alerts.length === 0) return api.sendMessage('📭 Chưa có cảnh báo nào.', threadID, messageID);
                        let m = '🚨 Alerts:\n';
                        for (const a of alerts.slice(-10)) m += `${new Date(a.timestamp).toLocaleString()}: ${a.symbol} ${a.old} -> ${a.now} (${a.pct}%)\n`;
                        return api.sendMessage(m, threadID, messageID);
                    } else if (action === 'sendalerts') {
                        // admin-only
                        const admins = require('../../config.json').ADMINBOT || [];
                        if (!admins.includes(String(senderID))) return api.sendMessage('❌ Chỉ admin mới dùng lệnh này.', threadID, messageID);
                        const target = args[2] || require('../../config.json').stockSimulator?.alertAdminThread;
                        if (!target) return api.sendMessage('💡 Sử dụng: stock sim sendalerts <threadID> hoặc cấu hình alertAdminThread trong config.json', threadID, messageID);
                        const alerts = stockSimulator.getAlerts();
                        if (!alerts || alerts.length === 0) return api.sendMessage('📭 Chưa có cảnh báo nào để gửi.', threadID, messageID);
                        let m = '🚨 Alerts:\n';
                        for (const a of alerts) m += `${new Date(a.timestamp).toLocaleString()}: ${a.symbol} ${a.old} -> ${a.now} (${a.pct}%)\n`;
                        api.sendMessage(m, target);
                        stockSimulator.clearAlerts();
                        return api.sendMessage('✅ Đã gửi alerts và xóa bộ nhớ alerts.', threadID, messageID);
                    } else {
                        return api.sendMessage('❌ Lệnh sim không hợp lệ.', threadID, messageID);
                    }
                } catch (err) {
                    return api.sendMessage('❌ Lỗi khi thao tác simulator: ' + err.message, threadID, messageID);
                }
            }
            break;

        case "info":
            if (!symbol) return api.sendMessage("💡 Vui lòng nhập mã cổ phiếu, ví dụ: stock info AAPL", threadID, messageID);
            try {
                const info = await getStockInfo(symbol);
                api.sendMessage(`📈 Thông tin cổ phiếu ${symbol}:\n💵 Giá: $${info.price}\n📉 Thay đổi: ${info.change} (${info.changePercent})\n📊 Khối lượng: ${info.volume}\n🟢 Mở cửa: $${info.open}\n🔴 Cao nhất: $${info.high}\n🔵 Thấp nhất: $${info.low}`, threadID, messageID);
            } catch (error) {
                api.sendMessage("❌ Không thể lấy thông tin cổ phiếu.", threadID, messageID);
            }
            break;

        case "top":
            try {
                const topStocks = await getTopStocks();
                let message = "🏆 Top cổ phiếu phổ biến:\n";
                topStocks.forEach(stock => {
                    message += `📈 ${stock.symbol}: $${stock.price}\n`;
                });
                api.sendMessage(message, threadID, messageID);
            } catch (error) {
                api.sendMessage("❌ Không thể lấy top cổ phiếu.", threadID, messageID);
            }
            break;

        case "list":
            const stockList = getStockList();
            let listMessage = "📋 Danh sách cổ phiếu được hỗ trợ:\n";
            stockList.forEach(symbol => {
                listMessage += `🔹 ${symbol}\n`;
            });
            api.sendMessage(listMessage, threadID, messageID);
            break;

        case "test":
            try {
                const userData = await Currencies.getData(senderID);
                api.sendMessage(`Test data: ${JSON.stringify(userData)}`, threadID, messageID);
            } catch (error) {
                api.sendMessage(`Test error: ${error.message}`, threadID, messageID);
            }
            switch (marketAction) {
                case "add":
                    const addSymbol = args[2]?.toUpperCase();
                    const addQuantity = parseInt(args[3]);
                    const addPrice = parseInt(args[4]);
                    if (!addSymbol || !addQuantity || !addPrice || addQuantity <= 0 || addPrice <= 0) return api.sendMessage("💡 Sử dụng: stock market add <symbol> <quantity> <price_per_unit>", threadID, messageID);
                    try {
                        const portfolio = await getPortfolio(senderID);
                        if (!portfolio[addSymbol] || portfolio[addSymbol] < addQuantity) return api.sendMessage("❌ Bạn không có đủ cổ phiếu để bán!", threadID, messageID);
                        await addMarketListing(senderID, addSymbol, addQuantity, addPrice);
                        await removeStockFromPortfolio(senderID, addSymbol, addQuantity);
                        api.sendMessage(`✅ Đã đăng bán ${addQuantity} 📈 ${addSymbol} với giá ${addPrice.toLocaleString()} VND/cổ phiếu`, threadID, messageID);
                    } catch (error) {
                        api.sendMessage("❌ Lỗi khi đăng bán.", threadID, messageID);
                    }
                    break;
                case "list":
                    try {
                        const listings = await getMarketListings();
                        let message = "🏪 Thị trường cổ phiếu:\n";
                        listings.forEach((listing, index) => {
                            message += `${index + 1}. 📈 ${listing.symbol} x${listing.quantity} - ${listing.price.toLocaleString()} VND/cổ phiếu\n`;
                        });
                        if (listings.length === 0) message = "📭 Không có listing nào.";
                        api.sendMessage(message, threadID, messageID);
                    } catch (error) {
                        api.sendMessage("❌ Lỗi khi lấy danh sách.", threadID, messageID);
                    }
                    break;
                case "buy":
                    const buyId = parseInt(args[2]) - 1;
                    if (isNaN(buyId)) return api.sendMessage("💡 Sử dụng: stock market buy <id>", threadID, messageID);
                    try {
                        const listings = await getMarketListings();
                        if (buyId < 0 || buyId >= listings.length) return api.sendMessage("❌ ID không hợp lệ.", threadID, messageID);
                        const listing = listings[buyId];
                        const totalCost = listing.quantity * listing.price;
                        let userData = await Currencies.getData(senderID);
                        if (!userData) {
                            await Currencies.createData(senderID, { money: 0, stocks: {} });
                            userData = await Currencies.getData(senderID);
                        }
                        if (userData.money < totalCost) return api.sendMessage("❌ Bạn không đủ tiền!", threadID, messageID);
                        await Currencies.decreaseMoney(senderID, totalCost);
                        await Currencies.increaseMoney(listing.seller, totalCost);
                        await addStockToPortfolio(senderID, listing.symbol, listing.quantity);
                        await removeMarketListing(buyId);
                        api.sendMessage(`✅ Đã mua ${listing.quantity} 📈 ${listing.symbol} với tổng giá ${totalCost.toLocaleString()} VND`, threadID, messageID);
                    } catch (error) {
                        api.sendMessage("❌ Lỗi khi mua.", threadID, messageID);
                    }
                    break;
                case "cancel":
                    const cancelId = parseInt(args[2]) - 1;
                    if (isNaN(cancelId)) return api.sendMessage("💡 Sử dụng: stock market cancel <id>", threadID, messageID);
                    try {
                        const listings = await getMarketListings();
                        if (cancelId < 0 || cancelId >= listings.length) return api.sendMessage("❌ ID không hợp lệ.", threadID, messageID);
                        const listing = listings[cancelId];
                        if (listing.seller !== senderID) return api.sendMessage("❌ Bạn không phải người bán!", threadID, messageID);
                        await addStockToPortfolio(senderID, listing.symbol, listing.quantity);
                        await removeMarketListing(cancelId);
                        api.sendMessage("✅ Đã hủy listing.", threadID, messageID);
                    } catch (error) {
                        api.sendMessage("❌ Lỗi khi hủy.", threadID, messageID);
                    }
                    break;
                default:
                    api.sendMessage("💡 Sử dụng: stock market add/list/buy/cancel", threadID, messageID);
            }
            break;

        case "chart":
            if (!symbol) return api.sendMessage("Vui lòng nhập mã cổ phiếu, ví dụ: stock chart AAPL", threadID, messageID);
            try {
                const chartPath = await generateChart(symbol);
                const msg = await api.sendMessage({ attachment: fs.createReadStream(chartPath) }, threadID);
                fs.unlinkSync(chartPath); // Xóa file sau khi gửi
            } catch (error) {
                api.sendMessage("Không thể tạo biểu đồ. Vui lòng kiểm tra mã cổ phiếu.", threadID, messageID);
            }
            break;

        case "buy":
            if (!symbol || !amount || amount <= 0) return api.sendMessage("💡 Sử dụng: stock buy <symbol> <số lượng>", threadID, messageID);
            try {
                const price = await getStockPrice(symbol);
                const usdToVnd = 23000; // Tỷ giá USD/VND
                const totalCost = price * amount * usdToVnd;
                let userData = await Currencies.getData(senderID);
                if (!userData) {
                    await Currencies.createData(senderID, { money: 0, stocks: {} });
                    userData = await Currencies.getData(senderID);
                }
                if (parseInt(userData.money) < totalCost) return api.sendMessage("❌ Bạn không đủ tiền! Cần " + totalCost.toLocaleString() + " VND", threadID, messageID);

                const success = await Currencies.decreaseMoney(senderID, totalCost);
                if (!success) return api.sendMessage("❌ Lỗi khi trừ tiền.", threadID, messageID);
                await addStockToPortfolio(senderID, symbol, amount);
                api.sendMessage(`✅ Đã mua ${amount} 📈 ${symbol} với tổng giá ${totalCost.toLocaleString()} VND ($${ (price * amount).toFixed(2) })\n💰 Số dư còn: ${(parseInt(userData.money) - totalCost).toLocaleString()} VND`, threadID, messageID);
            } catch (error) {
                console.error("Lỗi mua cổ phiếu:", error);
                if (error.message === 'Invalid symbol') {
                    api.sendMessage("❌ Mã cổ phiếu không hợp lệ. Kiểm tra lại symbol.", threadID, messageID);
                } else if (error.message === 'API limit exceeded') {
                    api.sendMessage("❌ Đã vượt quá giới hạn API (25 requests/ngày). Sử dụng dữ liệu mẫu.", threadID, messageID);
                } else if (error.message.includes('API error')) {
                    api.sendMessage("❌ Lỗi API. Sử dụng dữ liệu mẫu.", threadID, messageID);
                } else {
                    api.sendMessage("❌ Lỗi khi mua cổ phiếu. Thử lại sau.", threadID, messageID);
                }
            }
            break;

        case "sell":
            if (!symbol || !amount || amount <= 0) return api.sendMessage("💡 Sử dụng: stock sell <symbol> <số lượng>", threadID, messageID);
            try {
                const portfolio = await getPortfolio(senderID);
                if (!portfolio[symbol] || portfolio[symbol] < amount) return api.sendMessage("❌ Bạn không có đủ cổ phiếu để bán!", threadID, messageID);

                const price = await getStockPrice(symbol);
                const usdToVnd = 23000; // Tỷ giá USD/VND
                const totalEarn = price * amount * usdToVnd;
                await Currencies.increaseMoney(senderID, totalEarn);
                await removeStockFromPortfolio(senderID, symbol, amount);
                api.sendMessage(`✅ Đã bán ${amount} 📈 ${symbol} với tổng giá ${totalEarn.toLocaleString()} VND ($${ (price * amount).toFixed(2) })\n💰 Số dư mới: ${(await Currencies.getData(senderID)).money.toLocaleString()} VND`, threadID, messageID);
            } catch (error) {
                console.error("Lỗi bán cổ phiếu:", error);
                if (error.message === 'Invalid symbol') {
                    api.sendMessage("❌ Mã cổ phiếu không hợp lệ.", threadID, messageID);
                } else if (error.message === 'API limit exceeded') {
                    api.sendMessage("❌ Đã vượt quá giới hạn API.", threadID, messageID);
                } else {
                    api.sendMessage("❌ Lỗi khi bán cổ phiếu.", threadID, messageID);
                }
            }
            break;

        case "portfolio":
            try {
                const portfolio = await getPortfolio(senderID);
                let message = "📂 Danh mục cổ phiếu của bạn:\n";
                for (const [sym, qty] of Object.entries(portfolio)) {
                    message += `📈 ${sym}: ${qty} cổ phiếu\n`;
                }
                if (Object.keys(portfolio).length === 0) message = "📭 Bạn chưa có cổ phiếu nào.";
                api.sendMessage(message, threadID, messageID);
            } catch (error) {
                api.sendMessage("❌ Lỗi khi lấy danh mục.", threadID, messageID);
            }
            break;

        default:
            api.sendMessage("❌ Lệnh không hợp lệ. Sử dụng: stock price/info/chart/top/list/test/market/buy/sell/portfolio", threadID, messageID);
    }
};

async function getStockPrice(symbol) {
    try {
        const token = 'd69n319r01qhe6mo3nv0d69n319r01qhe6mo3nvg'; // Token Finnhub
        const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${token}`;
        const response = await axios.get(url);
        const data = response.data;
        if (data.error) {
            throw new Error('API error: ' + data.error);
        }
        if (data.c === 0) {
            throw new Error('Invalid symbol');
        }
        return data.c; // Current price
    } catch (error) {
        if (error.response && error.response.status === 429) {
            throw new Error('API limit exceeded');
        }
        // Fallback to mock data
        console.log("API failed, using mock data for", symbol, error.message);
        return getMockPrice(symbol);
    }
}

function getMockPrice(symbol) {
    const mockPrices = {
        'AAPL': 150.25,
        'GOOGL': 2800.50,
        'MSFT': 305.75,
        'AMZN': 3200.00,
        'TSLA': 250.30,
        'NVDA': 450.20,
        'META': 330.40,
        'NFLX': 400.10,
        'BABA': 85.60,
        'V': 220.80
    };
    return mockPrices[symbol] || 100.00; // Default price
}

async function getStockInfo(symbol) {
    try {
        const token = 'd69n319r01qhe6mo3nv0d69n319r01qhe6mo3nvg'; // Token Finnhub
        const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${token}`;
        const response = await axios.get(url);
        const data = response.data;
        if (data.error) {
            throw new Error('API error: ' + data.error);
        }
        if (data.c === 0) {
            throw new Error('Invalid symbol');
        }
        const change = data.c - data.pc;
        const changePercent = ((change / data.pc) * 100).toFixed(2) + '%';
        return {
            price: data.c,
            change: change.toFixed(2),
            changePercent,
            volume: 'N/A', // Finnhub không có volume trong quote
            open: data.o || data.pc,
            high: data.h || data.c,
            low: data.l || data.c
        };
    } catch (error) {
        if (error.response && error.response.status === 429) {
            throw new Error('API limit exceeded');
        }
        // Fallback to mock data
        console.log("API failed, using mock data for", symbol);
        return getMockInfo(symbol);
    }
}

function getMockInfo(symbol) {
    const price = getMockPrice(symbol);
    return {
        price,
        change: '+1.25',
        changePercent: '+0.85%',
        volume: '50000000',
        open: price * 0.98,
        high: price * 1.02,
        low: price * 0.97
    };
}

async function getTopStocks() {
    const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX', 'BABA', 'V'];
    const topStocks = [];
    for (const sym of symbols) {
        try {
            const price = await getStockPrice(sym);
            topStocks.push({ symbol: sym, price });
        } catch (error) {
            // Bỏ qua nếu lỗi
        }
    }
    return topStocks;
}

function getStockList() {
    return ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX', 'BABA', 'V', 'TSM', 'ORCL', 'CRM', 'ADBE', 'INTC', 'CSCO', 'IBM', 'QCOM', 'TXN', 'AVGO'];
}

async function getMarketListings() {
    const marketPath = path.join(__dirname, '../../datajson/stockMarket.json');
    try {
        const data = fs.readFileSync(marketPath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

async function addMarketListing(seller, symbol, quantity, price) {
    const listings = await getMarketListings();
    listings.push({ seller, symbol, quantity, price });
    const marketPath = path.join(__dirname, '../../datajson/stockMarket.json');
    fs.writeFileSync(marketPath, JSON.stringify(listings, null, 2));
}

async function removeMarketListing(index) {
    const listings = await getMarketListings();
    listings.splice(index, 1);
    const marketPath = path.join(__dirname, '../../datajson/stockMarket.json');
    fs.writeFileSync(marketPath, JSON.stringify(listings, null, 2));
}

async function getStockPrice(symbol) {
    try {
        // Use local simulator for price data
        const price = stockSimulator.getPrice(symbol);
        return price;
    } catch (error) {
        if (error.message && error.message.includes('Invalid symbol')) {
            throw new Error('Invalid symbol');
        }
        throw new Error('Simulator error: ' + (error.message || 'unknown'));
    }
}
    ctx.fillText(`Biểu đồ giá cổ phiếu ${symbol} (30 ngày)`, 10, 30);

    // Tìm min max
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const range = maxPrice - minPrice;

    // Vẽ trục
    ctx.strokeStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(50, 50);
    ctx.lineTo(50, 350);
    ctx.lineTo(750, 350);
    ctx.stroke();

    // Vẽ đường biểu đồ
    ctx.strokeStyle = '#007bff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < prices.length; i++) {
        const x = 50 + (i / (prices.length - 1)) * 700;
        const y = 350 - ((prices[i] - minPrice) / range) * 300;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Lưu file
    const filePath = `/tmp/${symbol}_chart.png`;
    const out = fs.createWriteStream(filePath);
    const stream = canvas.createPNGStream();
    stream.pipe(out);
    return new Promise((resolve, reject) => {
        out.on('finish', () => resolve(filePath));
        out.on('error', reject);
    });
}

async function getPortfolio(userID) {
    const portfolioPath = path.join(__dirname, '../../datajson/stockPortfolio.json');
    try {
        const data = fs.readFileSync(portfolioPath, 'utf8');
        const portfolios = JSON.parse(data);
        return portfolios[userID] || {};
    } catch (error) {
        return {};
    }
}

async function addStockToPortfolio(userID, symbol, amount) {
    try {
        const portfolioPath = path.join(__dirname, '../../datajson/stockPortfolio.json');
        let portfolios = {};
        try {
            const data = fs.readFileSync(portfolioPath, 'utf8');
            portfolios = JSON.parse(data);
        } catch (e) {
            // File không tồn tại, tạo mới
        }
        if (!portfolios[userID]) {
            portfolios[userID] = {};
        }
        portfolios[userID] = portfolios[userID] || {};
        const currentAmount = portfolios[userID][symbol] || 0;
        portfolios[userID][symbol] = currentAmount + amount;
        fs.writeFileSync(portfolioPath, JSON.stringify(portfolios, null, 2));
    } catch (error) {
        console.error("Error in addStockToPortfolio:", error);
        throw error;
    }
}

async function removeStockFromPortfolio(userID, symbol, amount) {
    try {
        const portfolioPath = path.join(__dirname, '../../datajson/stockPortfolio.json');
        let portfolios = {};
        try {
            const data = fs.readFileSync(portfolioPath, 'utf8');
            portfolios = JSON.parse(data);
        } catch (e) {
            return;
        }
        if (portfolios[userID] && portfolios[userID][symbol]) {
            portfolios[userID][symbol] -= amount;
            if (portfolios[userID][symbol] <= 0) delete portfolios[userID][symbol];
            fs.writeFileSync(portfolioPath, JSON.stringify(portfolios, null, 2));
        }
    } catch (error) {
        console.error("Error in removeStockFromPortfolio:", error);
        throw error;
    }
}