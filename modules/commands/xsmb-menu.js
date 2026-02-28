module.exports.config = {
  name: "xsmb-menu",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Menu xổ số miền Bắc",
  commandCategory: "Lotto",
  usages: "/xsmb-menu",
  cooldowns: 0
};

module.exports.run = async ({ event, api }) => {
  let msg = `🎰 【 XỔ SỐ MIỀN BẮC - HƯỚNG DẪN 】 🎰\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📋 【 LỆNH CÓ SẴN 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `🎰 /xsmb - Xem kết quả hôm nay\n`;
  msg += `🎢 /xo - Đặt cược\n`;
  msg += `📊 /lottery - Xem lịch sử cược\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 【 CÁC LOẠI CƯỢC 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  msg += `\n🎟️ LÔ (2 chữ số)\n`;
  msg += `   • Tỷ lệ: 1:36 (nếu đúng được 36x tiền cược)\n`;
  msg += `   • Check từ: Giải 1, 2, 3, 4, 5, 6, 7 (2 số cuối)\n`;
  msg += `   • Ví dụ: /xo lô 23 100000\n`;
  msg += `   • Nếu cược 100k và trúng lô → nhận 3,600,000 VND\n`;
  
  msg += `\n🎟️ ĐỀ (3 chữ số)\n`;
  msg += `   • Tỷ lệ: 1:100 (nếu đúng được 100x tiền cược)\n`;
  msg += `   • Check từ: Giải 4, 5, 6, 7 + Đề\n`;
  msg += `   • Ví dụ: /xo đề 234 50000\n`;
  msg += `   • Nếu cược 50k và trúng đề → nhận 5,000,000 VND\n`;
  
  msg += `\n🎟️ CẶP (2 số cuối kết quả)\n`;
  msg += `   • Tỷ lệ: 1:50\n`;
  msg += `   • Check từ: Cặp của XSMB\n`;
  msg += `   • Ví dụ: /xo cặp 45 75000\n`;
  msg += `   • Nếu cược 75k và trúng cặp → nhận 3,750,000 VND\n`;
  
  msg += `\n🎟️ BA CHỮ SỐ (3 chữ số)\n`;
  msg += `   • Tỷ lệ: 1:100\n`;
  msg += `   • Check từ: Giải 4, 5, 6, 7\n`;
  msg += `   • Ví dụ: /xo 3chữ 123 100000\n`;
  msg += `   • Nếu cược 100k và trúng → nhận 10,000,000 VND\n`;
  
  msg += `\n🎟️ XIÊN (2-3 số xiên nhau)\n`;
  msg += `   • Tỷ lệ: 1:10 mỗi cặp\n`;
  msg += `   • Cần tất cả các số đều trúng lô\n`;
  msg += `   • Ví dụ: /xo xiên "12 34" 50000 (xiên 2 số)\n`;
  msg += `   • Nếu trúng xiên 2 → nhận (50k × 10 × 10) = 5,000,000 VND\n`;
  msg += `   • Ví dụ: /xo xiên "12 34 56" 50000 (xiên 3 số)\n`;
  msg += `   • Nếu trúng xiên 3 → nhận 12.5 tỷ VND (!)\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `⚠️ 【 QUY TẮC 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💵 Giới hạn cược: 1,000 - 50,000,000 VND\n`;
  msg += `📅 Kết quả: Hàng ngày từ 18:15 - 18:30\n`;
  msg += `🎲 Kết quả ngẫu nhiên từ XSMB thực tế (hoặc mock)\n`;
  msg += `✅ Tiền thắng ĐƯỢC CỘNG TỰ ĐỘNG vào tài khoản từ 18:15-18:30\n`;
  msg += `❌ Không thể rút cược sau khi đặt\n`;
  msg += `📝 Không cần gõ /claimlotto, tiền tự động vào tài khoản!\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📋 【 LỊCH TRẢ THƯỞNG 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `1️⃣ Sáng: Gõ /xo để đặt cược (tiền trừ ngay)\n`;
  msg += `2️⃣ Chiều 18:15 - 18:30: XSMB công bố kết quả\n`;
  msg += `3️⃣ Lúc 18:15-18:30: Hệ thống tự động kiểm tra & cộng tiền thắng\n`;
  msg += `4️⃣ Gõ /lottery: Xem kết quả cược (tiền đã ở trong TK)\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💡 【 MẸO CHƠI 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `1️⃣ Lô là loại cược an toàn nhất (7 giải để trúng)\n`;
  msg += `2️⃣ Đề rủi ro cao hơn nhưng tỷ lệ thắng 1:100\n`;
  msg += `3️⃣ Xiên có thể kiếm lớn nhưng rất khó trúng\n`;
  msg += `4️⃣ Cột lô (liên tiếp 2-3 số) thường có tỷ lệ cao\n`;
  msg += `5️⃣ Chơi vừa vặn, không cho quá nhiều tiền 1 lần\n\n`;
  
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📊 【 SỰ KIỆN HÔM NAY 】\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  
  try {
    const moment = require("moment-timezone");
    const now = moment.tz("Asia/Ho_Chi_Minh");
    const hour = now.hour();
    const minute = now.minute();
    
    if (hour < 18 || (hour === 18 && minute < 15)) {
      const targetTime = moment.tz("Asia/Ho_Chi_Minh").set({'hour': 18, 'minute': 15, 'second': 0});
      const diff = targetTime.diff(now, 'minutes');
      const hoursLeft = Math.floor(diff / 60);
      const minutesLeft = diff % 60;
      msg += `⏳ Kết quả 🎰 XSMB hôm nay sẽ có từ 18:15 - 18:30\n`;
      msg += `📍 Còn ${hoursLeft}h ${minutesLeft}p\n`;
    } else if (hour === 18 && minute >= 15 && minute <= 30) {
      msg += `🚨 ĐANG CÔNG BỐ KẾT QUẢ 🎰 XSMB (18:15 - 18:30)\n`;
      msg += `👉 Gã /xsmb để xem ngay!\n`;
    } else {
      msg += `✅ Kết quả XSMB hôm nay đã có\n`;
      msg += `👉 Gõ /xsmb để xem ngay!\n`;
    }
  } catch (e) {}
  
  msg += `\n/xsmb - Xem kết quả\n`;
  msg += `/xo [loại] [số] [tiền] - Đặt cược\n`;
  msg += `/lottery - Xem lịch sử\n`;
  
  return api.sendMessage(msg, event.threadID);
};
