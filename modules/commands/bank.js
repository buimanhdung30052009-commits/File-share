module.exports.config = {
  name: "bank",
  version: "2.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Hệ thống ngân hàng quốc tế",
  commandCategory: "Money", 
  usages: "/bank [register/select/send/rút/check/pay/vay/trả/card/invest/history/top]",
  cooldowns: 2
};

const BANKS = {
  "MB": { name: "MB Bank", icon: "🏦", bonus: 0.5 },
  "VCB": { name: "Vietcombank", icon: "🏛️", bonus: 0.6 },
  "ACB": { name: "Asia Commercial Bank", icon: "💳", bonus: 0.5 },
  "BIDV": { name: "BIDV", icon: "🏦", bonus: 0.55 },
  "TCB": { name: "Techcombank", icon: "⚡", bonus: 0.7 },
  "VPB": { name: "VPBank", icon: "🏦", bonus: 0.5 },
  "ABB": { name: "Agribank", icon: "🌾", bonus: 0.45 }
};

const INTEREST_RATES = {
  daily: 0.005,
  weekly: 0.03
};

const BONUS_EVENTS = [
  { type: "referral", bonus: 50000, description: "Giới thiệu bạn bè" },
  { type: "daily_login", bonus: 10000, description: "Đăng nhập hàng ngày" },
  { type: "transaction", bonus: 5000, description: "Hoàn tiền giao dịch" }
];

function replace(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function generateSTK() {
  return Math.floor(Math.random() * 9000000000 + 1000000000).toString();
}

function generatePIN() {
  return Math.floor(Math.random() * 9000 + 1000).toString();
}

module.exports.onLoad = function({ }) {
  const { existsSync, writeFileSync } = require('fs-extra');
  const { join } = require('path');
  const pathData = join(__dirname, "data", "bank.json");
  if (!existsSync(pathData)) return writeFileSync(pathData, "[]", "utf-8");
}

module.exports.run = async ({ event, api, args, Currencies, Users }) => {
  const { threadID, messageID, senderID } = event;
  const { readFileSync, writeFileSync } = require("fs-extra");
  const { join } = require("path");
  const pathData = join(__dirname, "data", "bank.json");
  const moment = require("moment-timezone");
  var timeNow = moment.tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm:ss");

  var dataJson = JSON.parse(readFileSync(pathData, "utf-8"));
  var userData = dataJson.find(item => item.senderID == senderID);
  const moneyUser = (await Currencies.getData(senderID)).money;

  switch (args[0]) {
    case "register":
    case "-r": {
      if (userData) 
        return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn đã có tài khoản trên hệ thống ngân hàng`, threadID, messageID);
      
      const bankCode = args[1] ? args[1].toUpperCase() : "MB";
      if (!BANKS[bankCode]) 
        return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Ngân hàng không tồn tại. Các ngân hàng có sẵn: ${Object.keys(BANKS).join(", ")}`, threadID, messageID);
      
      const stk = generateSTK();
      const pin = generatePIN();
      
      userData = {
        senderID: senderID,
        name: (await Users.getData(senderID)).name,
        bank: bankCode,
        money: 500000,
        stk: stk,
        pin: pin,
        time: timeNow,
        status: true,
        twofa: false,
        credit_card: {
          active: false,
          limit: 10000000,
          used: 0,
          interest: 0.02
        },
        investments: [],
        vay: {
          solan: 0,
          davay: false,
          sotien: 0,
          noxau: false,
          time: ""
        },
        history: [],
        last_login: timeNow,
        bonus_received: []
      };
      
      dataJson.push(userData);
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      
      const bankInfo = BANKS[bankCode];
      return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Đăng ký thành công\n${bankInfo.icon} Ngân hàng: ${bankInfo.name}\n👤 Chủ tài khoản: ${userData.name}\n💳 STK: ${stk}\n🔐 PIN: ${pin} (Giữ kín)\n💰 Được tặng: 500.000 VND\n📈 Lãi suất hàng ngày: 0.5%\n⏰ Thời gian: ${timeNow}`, threadID, messageID);
    }

    case "select": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      const bankCode = args[1] ? args[1].toUpperCase() : null;
      if (!bankCode || !BANKS[bankCode]) 
        return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Vui lòng chọn ngân hàng. Danh sách:\n${Object.entries(BANKS).map(([code, info]) => `${info.icon} ${code}: ${info.name} (Lãi: ${info.bonus}%)`).join('\n')}`, threadID, messageID);
      
      userData.bank = bankCode;
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      
      const bankInfo = BANKS[bankCode];
      return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Chuyển sang ${bankInfo.name}\n${bankInfo.icon} Lãi suất: ${bankInfo.bonus}%\n⏰ Thời gian: ${timeNow}`, threadID, messageID);
    }

    case "gửi":
    case "send": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      var money = args[1];
      if (!money || money < 50 || isNaN(money)) 
        return api.sendMessage("⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → Vui lòng nhập đúng số tiền (tối thiểu 50 VND)", threadID, messageID);
      
      if (moneyUser < money) 
        return api.sendMessage(`⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → Số dư không đủ để giao dịch`, threadID, messageID);

      await Currencies.decreaseMoney(senderID, parseInt(money));
      let message = "";
      
      // Auto trả nợ nếu có
      if (userData.vay.davay && userData.vay.sotien > 0) {
        const autoRepayAmount = Math.floor(parseInt(money) * 0.3);
        const actualRepay = Math.min(autoRepayAmount, userData.vay.sotien);
        
        userData.vay.sotien -= actualRepay;
        if (userData.vay.sotien === 0) {
          userData.vay.davay = false;
          userData.vay.time = "";
        }
        
        const remainingDeposit = parseInt(money) - actualRepay;
        userData.money = parseInt(userData.money) + remainingDeposit;
        
        userData.history.push({
          type: "deposit",
          amount: parseInt(money),
          auto_repay: actualRepay,
          time: timeNow
        });
        
        message = `✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Gửi tiền thành công\n💰 Số tiền gửi: ${replace(money)} VND\n💸 Tự động trả nợ: ${replace(actualRepay)} VND\n💳 Số nợ còn: ${replace(userData.vay.sotien)} VND\n📈 Tài khoản: ${replace(remainingDeposit)} VND\n⏰ ${timeNow}`;
      } else {
        userData.money = parseInt(userData.money) + parseInt(money);
        userData.history.push({
          type: "deposit",
          amount: parseInt(money),
          time: timeNow
        });
        
        // Bonus từ ngân hàng
        const bankBonus = Math.floor(parseInt(money) * (BANKS[userData.bank].bonus / 100));
        userData.money += bankBonus;
        
        message = `✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Gửi tiền thành công\n💰 Số tiền: ${replace(money)} VND\n🎁 Bonus ngân hàng: +${replace(bankBonus)} VND\n💻 Tổng: ${replace(parseInt(money) + bankBonus)} VND\n⏰ ${timeNow}`;
      }
      
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      return api.sendMessage(message, threadID, messageID);
    }

    case "rút": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      var money = args[1];
      if (!money || money < 50 || isNaN(money)) 
        return api.sendMessage("⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → Vui lòng nhập đúng số tiền", threadID, messageID);
      
      // Tính phí ATM
      const atmFee = Math.floor(parseInt(money) * 0.01); // 1% phí
      const totalDeduct = parseInt(money) + atmFee;
      
      if (userData.money < totalDeduct) 
        return api.sendMessage(`⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → Số dư không đủ (bao gồm phí ATM ${atmFee} VND)`, threadID, messageID);

      await Currencies.increaseMoney(senderID, parseInt(money));
      userData.money = parseInt(userData.money) - totalDeduct;
      userData.history.push({
        type: "withdraw",
        amount: parseInt(money),
        fee: atmFee,
        time: timeNow
      });
      
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Rút tiền thành công\n💰 Số tiền rút: ${replace(money)} VND\n💸 Phí ATM: ${replace(atmFee)} VND\n💳 ${userData.stk}\n⏰ ${timeNow}`, threadID, messageID);
    }

    case "pay":
    case "-p": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      var receiverSTK = args[1];
      var money = args[2];
      
      if (!receiverSTK || !money || isNaN(money) || money <= 0) 
        return api.sendMessage("⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → /bank pay [STK] [số tiền]", threadID, messageID);
      
      var receiverData = dataJson.find(item => item.stk == receiverSTK);
      if (!receiverData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Không tìm thấy người nhận', threadID, messageID);
      
      // Phí chuyển khoản
      const transferFee = Math.floor(parseInt(money) * 0.005); // 0.5% phí
      const totalDeduct = parseInt(money) + transferFee;
      
      if (userData.money < totalDeduct) 
        return api.sendMessage(`⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → Số dư không đủ (bao gồm phí ${transferFee} VND)`, threadID, messageID);

      userData.money = parseInt(userData.money) - totalDeduct;
      receiverData.money = parseInt(receiverData.money) + parseInt(money);
      
      userData.history.push({
        type: "transfer_out",
        amount: parseInt(money),
        receiver: receiverData.name,
        fee: transferFee,
        time: timeNow
      });
      
      receiverData.history.push({
        type: "transfer_in",
        amount: parseInt(money),
        sender: userData.name,
        time: timeNow
      });
      
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Chuyển tiền thành công\n💰 Số tiền: ${replace(money)} VND\n💸 Phí chuyển: ${replace(transferFee)} VND\n👤 Người nhận: ${receiverData.name}\n💳 STK: ${receiverSTK}\n⏰ ${timeNow}`, threadID, messageID);
    }

    case "card":
    case "-c": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      const action = args[1];
      
      if (action === "create") {
        if (userData.credit_card.active)
          return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn đã có thẻ tín dụng', threadID, messageID);
        
        userData.credit_card.active = true;
        userData.credit_card.used = 0;
        writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
        
        const cardNumber = `${Math.random().toString().slice(2, 6)}-${Math.random().toString().slice(2, 6)}-${Math.random().toString().slice(2, 6)}-${Math.random().toString().slice(2, 6)}`;
        return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Tạo thẻ tín dụng thành công\n💳 Số thẻ: ${cardNumber}\n💰 Hạn mức: ${replace(userData.credit_card.limit)} VND\n📊 Đã sử dụng: ${replace(userData.credit_card.used)} VND\n✅ Còn lại: ${replace(userData.credit_card.limit - userData.credit_card.used)} VND`, threadID, messageID);
      }
      
      if (action === "info") {
        if (!userData.credit_card.active)
          return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa tạo thẻ tín dụng', threadID, messageID);
        
        return api.sendMessage(`💳 【 𝐓𝐇𝐄̂́ 𝐓𝐈𝐍 𝐃𝐔̃𝐍𝐆 】\n💰 Hạn mức: ${replace(userData.credit_card.limit)} VND\n📊 Đã sử dụng: ${replace(userData.credit_card.used)} VND\n✅ Còn lại: ${replace(userData.credit_card.limit - userData.credit_card.used)} VND\n📈 Lãi suất: ${userData.credit_card.interest * 100}%/tháng`, threadID, messageID);
      }
      
      const money = args[2];
      if (action === "spend") {
        if (!userData.credit_card.active)
          return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa tạo thẻ tín dụng', threadID, messageID);
        
        if (!money || isNaN(money))
          return api.sendMessage("⚠️ 【 𝐌𝐁 𝐁𝐚𝐧𝐤 】 → /bank card spend [số tiền]", threadID, messageID);
        
        const remainingLimit = userData.credit_card.limit - userData.credit_card.used;
        if (parseInt(money) > remainingLimit)
          return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Hạn sử dụng không đủ. Còn lại: ${replace(remainingLimit)} VND`, threadID, messageID);
        
        userData.credit_card.used += parseInt(money);
        writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
        
        return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Thanh toán bằng thẻ\n💰 Số tiền: ${replace(money)} VND\n📊 Đã sử dụng: ${replace(userData.credit_card.used)} VND\n✅ Còn lại: ${replace(userData.credit_card.limit - userData.credit_card.used)} VND`, threadID, messageID);
      }
      
      return api.sendMessage(`💳 【 𝐇𝐓𝐃 𝐓𝐇𝐄̂́ 】\n/bank card create - Tạo thẻ tín dụng\n/bank card info - Xem thông tin\n/bank card spend [số tiền] - Thanh toán`, threadID, messageID);
    }

    case "invest": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      const action = args[1];
      const money = args[2];
      
      if (action === "list") {
        return api.sendMessage(`📈 【 𝐂𝐀̀C 𝐏𝐀̆𝐍𝐀𝐔 𝐃𝐀̀U 𝐓𝐖】\n📊 Chứng chỉ tiền gửi: 3%/tháng\n💰 Vàng ảo: 5%/tháng\n🚀 Cổ phiếu tech: 7%/tháng\n🏠 BĐS: 4%/tháng\n💎 Crypto: 10%/tháng (rủi ro cao)`, threadID, messageID);
      }
      
      if (action === "portfolio") {
        if (userData.investments.length === 0)
          return api.sendMessage('⚠️ 【 𝐊𝐎̂𝐍𝐆 𝐀̉】 → Bạn chưa đầu tư gì', threadID, messageID);
        
        let msg = "💼 【 DANH MỤC ĐẦU TƯ 】\n\n";
        let totalValue = 0;
        
        userData.investments.forEach((inv, idx) => {
          const profit = Math.floor(inv.capital * inv.profitRate * inv.months);
          const totalValue = inv.capital + profit;
          msg += `${idx + 1}. ${inv.type.toUpperCase()}\n💰 Vốn: ${replace(inv.capital)} VND\n📈 Lợi nhuận (${inv.months}tháng): ${replace(profit)} VND\n💵 Hiện tại: ${replace(totalValue)} VND\n\n`;
        });
        
        return api.sendMessage(msg, threadID, messageID);
      }
      
      return api.sendMessage(`📈 【 𝐆𝐈𝐀́I THIÊU】\n/bank invest list - Danh sách\n/bank invest portfolio - Danh mục của bạn`, threadID, messageID);
    }

    case "history": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      if (userData.history.length === 0)
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa có giao dịch nào', threadID, messageID);
      
      const recentHistory = userData.history.slice(-10).reverse();
      let msg = "📜 【 𝐋𝐈́𝐂𝐇 𝐆𝐈𝐀𝐎 𝐃𝐈𝐂𝐓𝐈𝐍𝐔 】\n\n";
      
      recentHistory.forEach((item, idx) => {
        msg += `${idx + 1}. ${item.type.toUpperCase()}\n💰 ${replace(item.amount)} VND\n⏰ ${item.time}\n\n`;
      });
      
      return api.sendMessage(msg, threadID, messageID);
    }

    case "check":
    case "coins": {
      if (Object.keys(event.mentions).length == 1) {
        var mention = (Object.keys(event.mentions))[0];
        var users = dataJson.find(item => item.senderID == mention);
        if (!users) 
          return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Người dùng chưa đăng kí', threadID, messageID);
        
        const bankInfo = BANKS[users.bank];
        return api.sendMessage(`✅ 【 𝐓𝐇𝐎̂𝐍𝐆 𝐓𝐈𝐍】\n${bankInfo.icon} Ngân hàng: ${bankInfo.name}\n👤 Chủ: ${users.name}\n💰 Số dư: ${replace(users.money)} VND\n💳 STK: ${users.stk}\n💸 Nợ: ${users.vay.davay ? replace(users.vay.sotien) : "0"} VND\n📊 Lịch sử: ${users.history.length} giao dịch`, threadID, messageID);
      } else {
        if (!userData) 
          return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
        
        const bankInfo = BANKS[userData.bank];
        return api.sendMessage(`✅ 【 𝐓𝐇𝐎̂𝐍𝐆 𝐓𝐈𝐍】\n${bankInfo.icon} Ngân hàng: ${bankInfo.name}\n👤 Chủ: ${userData.name}\n💰 Số dư: ${replace(userData.money)} VND\n💳 STK: ${userData.stk}\n💸 Nợ: ${userData.vay.davay ? replace(userData.vay.sotien) : "0"} VND\n📊 Lịch sử: ${userData.history.length} giao dịch\n🎁 Bonus: ${userData.bonus_received.length}`, threadID, messageID);
      }
    }

    case "vay": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      var money = args[1];
      if (userData.vay.solan == 5 || userData.status == false) 
        return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → ${userData.vay.solan == 5 ? "Đã đạt tối đa 5 lần vay" : "Tài khoản bị khóa"}`, threadID, messageID);
      
      if (!money || money < 5000 || money > 5000000 || isNaN(money)) 
        return api.sendMessage("⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Số tiền: 5.000 - 5.000.000 VND", threadID, messageID);

      userData.vay.sotien = parseInt(userData.vay.sotien) + parseInt(money);
      userData.vay.solan += 1;
      userData.vay.time = timeNow;
      userData.vay.davay = true;
      
      userData.history.push({
        type: "loan",
        amount: parseInt(money),
        time: timeNow
      });
      
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      await Currencies.increaseMoney(senderID, parseInt(money));
      
      return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Vay tiền thành công\n💰 Số tiền: ${replace(money)} VND\n📝 Số lần: ${userData.vay.solan}/5\n📊 Tổng nợ: ${replace(userData.vay.sotien)} VND\n⏰ ${timeNow}`, threadID, messageID);
    }

    case "trả": {
      if (!userData) 
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa đăng ký ngân hàng', threadID, messageID);
      
      var money = args[1];
      if (!userData.vay.davay) 
        return api.sendMessage("⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn chưa vay tiền", threadID, messageID);
      
      if (!money || isNaN(money)) 
        return api.sendMessage("⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → /bank trả [số tiền]", threadID, messageID);
      
      if (userData.vay.sotien < money) 
        return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Số tiền vượt quá nợ: ${replace(userData.vay.sotien)} VND`, threadID, messageID);
      
      if (moneyUser < money) 
        return api.sendMessage(`⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Bạn không đủ tiền`, threadID, messageID);

      userData.vay.sotien = parseInt(userData.vay.sotien) - parseInt(money);
      if (userData.vay.sotien === 0) {
        userData.vay.davay = false;
        userData.vay.time = "";
      }
      
      userData.history.push({
        type: "repay",
        amount: parseInt(money),
        remaining: userData.vay.sotien,
        time: timeNow
      });
      
      writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
      await Currencies.decreaseMoney(senderID, parseInt(money));
      
      return api.sendMessage(`✅ 【 𝐒𝐔𝐂𝐂𝐄𝐒𝐒 】 → Trả nợ thành công\n💰 Trả: ${replace(money)} VND\n💳 Còn nợ: ${replace(userData.vay.sotien)} VND\n⏰ ${timeNow}`, threadID, messageID);
    }

    case "top": {
      var topUsers = dataJson.filter(u => u.status).sort((a, b) => b.money - a.money).slice(0, 10);
      var msg = "👑 ── 𝐓𝐎𝐏 𝟏𝟎 𝐍𝐆𝐀̀𝐍 𝐇𝐀̀NG ── 👑\n\n";
      topUsers.forEach((user, idx) => {
        const bankInfo = BANKS[user.bank];
        msg += `${idx + 1}. ${user.name}\n${bankInfo.icon} ${bankInfo.name}\n💰 ${replace(user.money)} VND\n\n`;
      });
      return api.sendMessage(msg, threadID, messageID);
    }

    case "all": {
      if (!['100071917493966','100048426485382'].includes(senderID.toString())) // Admin only
        return api.sendMessage('⚠️ 【 𝐖𝐀𝐑𝐍𝐈𝐍𝐆 】 → Chỉ admin mới xem được', threadID, messageID);
      
      var allUsers = dataJson.map((user, idx) => `${idx + 1}. ${user.name} | ${replace(user.money)} VND | STK: ${user.stk}`);
      var msg = "🏦 ── 𝐓𝐀̀𝐈 𝐊𝐇𝐎𝐀̉𝐍 ── 🏦\n\n" + allUsers.join("\n");
      return api.sendMessage(msg, threadID, messageID);
    }

    default: {
      return api.sendMessage(`🏦 ── [ 𝐇Ệ 𝐓𝐇𝐎̂𝐍𝐆 𝐍𝐆𝐀̀𝐍 𝐇𝐀̀NG QUỐC TẾ ] ── 🏦\n\n📱 【 𝐋𝐄̃𝐍𝐇 】\n🔰 /bank register [MB/VCB/ACB/...] - Đăng ký\n🏛️ /bank select [bank] - Chuyển ngân hàng\n💰 /bank send [tiền] - Gửi tiền\n💸 /bank rút [tiền] - Rút tiền (1% phí)\n💳 /bank pay [STK] [tiền] - Chuyển khoản\n📊 /bank check - Xem thông tin\n📜 /bank history - Lịch sử giao dịch\n\n💼 【 𝐂𝐀̀C 𝐋𝐄̃𝐍𝐇 KHÁC】\n💳 /bank card create/info/spend - Thẻ tín dụng\n📈 /bank invest list - Đầu tư\n💴 /bank vay [tiền] - Vay tiền\n💵 /bank trả [tiền] - Trả nợ\n👑 /bank top - Top người giàu`, threadID, messageID);
    }
  }
}

// Tính lãi suất hàng ngày
setInterval(async () => {
  const { readFileSync, writeFileSync } = require("fs-extra");
  const { join } = require("path");
  const pathData = join(__dirname, "data", "bank.json");
  var dataJson = JSON.parse(readFileSync(pathData, "utf-8"));
  
  for (let user of dataJson) {
    const bankBonus = BANKS[user.bank]?.bonus || 0.5;
    const dailyBonus = Math.floor(user.money * (INTEREST_RATES.daily + bankBonus / 100));
    user.money += dailyBonus;
  }
  
  writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
}, 24 * 60 * 60 * 1000);

// Tính lãi nợ hàng tuần
setInterval(async () => {
  const { readFileSync, writeFileSync } = require("fs-extra");
  const { join } = require("path");
  const pathData = join(__dirname, "data", "bank.json");
  var dataJson = JSON.parse(readFileSync(pathData, "utf-8"));
  const moment = require("moment-timezone");
  
  for (let user of dataJson) {
    if (user.vay.davay) {
      const now = moment();
      const vayTime = moment(user.vay.time, "DD/MM/YYYY HH:mm:ss");
      const daysPassed = now.diff(vayTime, 'days');
      
      // Cộng lãi 2% mỗi tuần
      if (daysPassed >= 7) {
        user.vay.sotien = Math.floor(user.vay.sotien * 1.02);
        user.vay.time = moment.tz("Asia/Ho_Chi_Minh").format("DD/MM/YYYY HH:mm:ss");
      }
      
      // Nợ xấu sau 30 ngày
      if (daysPassed >= 30) {
        user.status = false;
        user.vay.noxau = true;
      }
    }
  }
  
  writeFileSync(pathData, JSON.stringify(dataJson, null, 4), "utf-8");
}, 7 * 24 * 60 * 60 * 1000);
