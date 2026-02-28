module.exports.config = {
  name: "tetprofile",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Xem thông tin người chơi trong sự kiện Tết",
  commandCategory: "Event",
  usages: "/tetprofile [@user]",
  cooldowns: 0
};

module.exports.run = async ({ event, api, args, Users }) => {
  const { readFileSync, existsSync } = require("fs-extra");
  const { join } = require("path");
  const moment = require("moment-timezone");
  
  let userID = event.senderID;
  
  // Nếu @user thì lấy user đó
  if (event.mentions && Object.keys(event.mentions).length > 0) {
    userID = Object.keys(event.mentions)[0];
  }
  
  const tetEventPath = join(__dirname, "data/tetEvent2026.json");
  const bankDataPath = join(__dirname, "data/bank.json");
  
  let tetData = [];
  let bankData = [];
  let userData = null;
  
  try {
    if (existsSync(tetEventPath)) {
      tetData = JSON.parse(readFileSync(tetEventPath, "utf-8"));
    }
    if (existsSync(bankDataPath)) {
      bankData = JSON.parse(readFileSync(bankDataPath, "utf-8"));
    }
  } catch (e) {
    console.log("Lỗi:", e);
  }
  
  // Tìm dữ liệu người chơi
  const tetInfo = tetData.find(p => p.userID === userID);
  const bankInfo = bankData.find(b => b.userID === userID);
  
  let userName = "Người chơi";
  try {
    const userInfo = await Users.getData(userID);
    if (userInfo && userInfo.name) {
      userName = userInfo.name;
    }
  } catch (e) {
    console.log("Lỗi lấy tên user:", e);
  }
  
  let msg = `👤 【 ${userName} 】\n\n`;
  msg += `📊 【 THỐNG KÊ TẾT 2026 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  if (tetInfo) {
    if (tetInfo.receivedGift) {
      const giftAmount = tetInfo.giftAmount || 0;
      const giftType = tetInfo.giftType || "tiền mặt";
      const formattedAmount = giftAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      const receivedDate = tetInfo.receivedDate ? moment(tetInfo.receivedDate).format("DD/MM/YYYY HH:mm") : "N/A";
      
      msg += `✅ Đã nhận quà: Có\n`;
      msg += `💰 Số tiền: ${formattedAmount} VND\n`;
      msg += `🎁 Loại quà: ${giftType}\n`;
      msg += `📅 Ngày nhận: ${receivedDate}\n`;
    } else {
      msg += `❌ Đã nhận quà: Chưa\n`;
      msg += `💡 Tiếp tục làm việc để có cơ hội nhận quà!\n`;
    }
  } else {
    msg += `❌ Chưa tham gia sự kiện\n`;
    msg += `💡 Gõ /tetinfo để biết cách tham gia!\n`;
  }
  
  msg += `\n━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 【 TỀ KHOẢN NGÂN HÀNG 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  if (bankInfo) {
    const money = bankInfo.money.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const debt = (bankInfo.debt || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const credit = bankInfo.credit || 0;
    const creditUsed = bankInfo.creditUsed || 0;
    
    msg += `💵 Số dư: ${money} VND\n`;
    msg += `💳 Tín dụng: ${creditUsed}M / ${credit}M VND\n`;
    msg += `📊 Nợ: ${debt} VND\n`;
    
    if (bankInfo.banks && bankInfo.banks.length > 0) {
      msg += `\n🏦 【 DANH SÁCH NGÂN HÀNG 】\n`;
      bankInfo.banks.forEach(bank => {
        const bankBalance = bank.balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        msg += `${bank.name}: ${bankBalance} VND\n`;
      });
    }
  } else {
    msg += `❌ Chưa có tài khoản ngân hàng\n`;
    msg += `💡 Gõ /bank để mở tài khoản!\n`;
  }
  
  msg += `\n💡 Gợi ý:\n`;
  msg += `- /tetinfo: Xem thông tin sự kiện\n`;
  msg += `- /kiemtien: Làm việc để kiếm tiền\n`;
  msg += `- /bank: Quản lý tài khoản ngân hàng\n`;
  
  return api.sendMessage(msg, event.threadID);
};
