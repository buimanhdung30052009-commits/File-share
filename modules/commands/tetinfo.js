module.exports.config = {
  name: "tetinfo",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "SkyxManhDung",
  description: "Thông tin sự kiện Tết Âm Lịch 2026",
  commandCategory: "Info",
  usages: "/tetinfo",
  cooldowns: 0
};

module.exports.run = async ({ event, api }) => {
  const moment = require("moment-timezone");
  const currentDate = moment.tz("Asia/Ho_Chi_Minh");
  const day = currentDate.date();
  const month = currentDate.month() + 1;
  const isLunarNewYear = (month === 1 && day >= 29) || (month === 2 && day <= 4);
  
  let status = "❌ Chưa bắt đầu";
  let emoji = "⏳";
  
  if (isLunarNewYear) {
    status = "✅ ĐANG DIỄN RA";
    emoji = "🎉";
  }
  
  return api.sendMessage(`
🎊 ╔════════════════════════════════════╗ 🎊
🎊 ║  SỰ KIỆN TẾT ÂM LỊCH 2026 - NGÂN HÀNG ║ 🎊
🎊 ╚════════════════════════════════════╝ 🎊

📅 THỜI GIAN: 29/01/2026 - 04/02/2026
${emoji} TRẠNG THÁI: ${status}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎁 【 CÁC PHẦN THƯỞNG 】

1️⃣ 🎀 QUÀ TẾT KHI VÀO GAME LẦN ĐẦU
   → Tuyệt đối 50% cơ hội nhận quà
   → Số tiền: 10.000 - 60.000 VND

2️⃣ 🔑 RỚT KEY BONUS KHI LÀMSAU
   → Cơ hội: 15% mỗi lần làm job
   → Sử dụng /kiemtien để làm việc
   → Key có thể dùng /thuebot [key]

3️⃣ 💰 THƯỞNG CÔNG VIỆC ĐỨC ĐẠT
   → Mỗi job cho 10.000 - 100.000 VND
   → Job mới trong Tết cho thêm 5.000 VND

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 【 CÁCH THAM GIA 】

✅ Bước 1: Đăng ký ngân hàng
   /bank register

✅ Bước 2: Làm công việc để kiếm tiền
   /kiemtien

✅ Bước 3: Nếu may mắn, sẽ rớt key
   Key sẽ được gửi ngay trong chat

✅ Bước 4: Sử dụng key để thuê bot
   /thuebot sunflower_xxxx

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏆 【 ĐIỀU KIỆN CHIẾN THẮNG 】

🥇 Nhân được KEY (Phần thưởng cao nhất)
🥈 Kiếm được 1.000.000 VND trở lên
🥉 Làm 50+ công việc trong Tết

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⚠️ 【 LƯU Ý 】

• Mỗi key có thời hạn sử dụng
• Key chỉ rớt 1 lần/tài khoản
• Cơ hội 15% là trung bình, hãy thử nhiều lần
• Quà Tết chỉ tặng lần đầu tiên

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎉 CHÚC BẠN CÓ MAY MẮN!
Năm mới An Khánh, Phát Lộc! 🎆🎇

`, event.threadID);
};
