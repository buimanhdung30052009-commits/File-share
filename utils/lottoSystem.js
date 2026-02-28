const { readFileSync, writeFileSync, existsSync } = require("fs-extra");
const { join } = require("path");
const axios = require("axios");

class LottoSystem {
  constructor() {
    this.dataPath = join(__dirname, "../modules/commands/data/lotto.json");
    this.resultsPath = join(__dirname, "../modules/commands/data/lotto_results.json");
    this.bettingHistory = join(__dirname, "../modules/commands/data/betting_history.json");
    
    // Tỷ lệ thắng cho mỗi loại cược
    this.odds = {
      "lô": 36,           // 2 số: 1:36
      "đề": 100,          // 3 số cuối: 1:100
      "cặp": 50,          // 2 số cuối: 1:50
      "3chữ": 100,        // 3 chữ số: 1:100
      "xiên": 10,         // 2 số xiên: 1:10 (mỗi cặp)
    };
    
    this.minBet = 1000;
    this.maxBet = 50000000;
  }

  // Lấy kết quả XSMB từ API
  async getXSMBResult(date = null) {
    try {
      // API công khai cho kết quả xổ số
      const targetDate = date ? new Date(date) : new Date();
      const dateStr = targetDate.toISOString().split('T')[0].replace(/-/g, '');
      
      // Thử multiple API
      const apis = [
        `https://api.vn.xsmb.ai/result/${dateStr}`,
        `https://xsmb.info/api/result/${dateStr}`,
        `https://vietlottery.com/api/xsmb/${dateStr}`
      ];
      
      for (const api of apis) {
        try {
          const response = await axios.get(api, { timeout: 5000 });
          if (response.data && response.data.results) {
            return this.parseXSMBResult(response.data.results);
          }
        } catch (e) {
          console.log(`API ${api} failed:`, e.message);
        }
      }
      
      // Nếu API fail, sử dụng mock data
      return this.generateMockResult(targetDate);
    } catch (e) {
      console.log("Lỗi khi lấy kết quả XSMB:", e);
      return this.generateMockResult(date);
    }
  }

  // Parse kết quả từ API
  parseXSMBResult(data) {
    return {
      date: new Date().toISOString().split('T')[0],
      results: {
        g1: data.g1 || "00",     // Giải nhất (2 số)
        g2: data.g2 || "00",     // Giải nhì (2 số)
        g3: data.g3 || "00",     // Giải ba (2 số)
        g4: data.g4 || "00",     // Giải tư (3 số)
        g5: data.g5 || "00",     // Giải năm (3 số)
        g6: data.g6 || "00",     // Giải sáu (3 số)
        g7: data.g7 || "00",     // Giải bảy (3 số)
        de: data.de || "00",     // Đề (3 số cuối)
        cap: data.cap || "00"    // Cặp (2 số cuối)
      },
      timestamp: Date.now()
    };
  }

  // Tạo mock result nếu API fail
  generateMockResult(date = null) {
    const targetDate = date ? new Date(date) : new Date();
    const dateKey = targetDate.toISOString().split('T')[0];
    
    // Sử dụng date làm seed để kết quả consistent cho cùng một ngày
    const seed = this.hashDate(dateKey);
    const random = (min, max) => {
      const x = Math.sin(seed++) * 10000;
      return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
    };

    return {
      date: dateKey,
      results: {
        g1: String(random(0, 99)).padStart(2, '0'),
        g2: String(random(0, 99)).padStart(2, '0'),
        g3: String(random(0, 99)).padStart(2, '0'),
        g4: String(random(0, 999)).padStart(3, '0'),
        g5: String(random(0, 999)).padStart(3, '0'),
        g6: String(random(0, 999)).padStart(3, '0'),
        g7: String(random(0, 999)).padStart(3, '0'),
        de: String(random(0, 999)).padStart(3, '0'),
        cap: String(random(0, 99)).padStart(2, '0')
      },
      timestamp: Date.now(),
      source: "mock"
    };
  }

  // Hash date để tạo seed
  hashDate(dateStr) {
    let hash = 0;
    for (let i = 0; i < dateStr.length; i++) {
      const char = dateStr.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash) + 1;
  }

  // Lưu kết quả
  async saveResult(result) {
    try {
      let results = {};
      if (existsSync(this.resultsPath)) {
        try {
          results = JSON.parse(readFileSync(this.resultsPath, "utf-8"));
        } catch (e) {}
      }
      results[result.date] = result;
      writeFileSync(this.resultsPath, JSON.stringify(results, null, 2), "utf-8");
      return true;
    } catch (e) {
      console.log("Lỗi lưu kết quả:", e);
      return false;
    }
  }

  // Lấy kết quả
  async getResult(date = null) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    
    try {
      if (existsSync(this.resultsPath)) {
        const results = JSON.parse(readFileSync(this.resultsPath, "utf-8"));
        if (results[targetDate]) {
          return results[targetDate];
        }
      }
    } catch (e) {
      console.log("Lỗi đọc kết quả:", e);
    }

    // Nếu không có, lấy từ API
    const result = await this.getXSMBResult(targetDate);
    await this.saveResult(result);
    return result;
  }

  // Đặt cược
  async placeBet(userID, betType, numbers, amount, currencyModule) {
    // Validate số tiền
    if (amount < this.minBet) {
      return {
        success: false,
        message: `❌ Số tiền cược tối thiểu là ${this.minBet.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND`
      };
    }
    if (amount > this.maxBet) {
      return {
        success: false,
        message: `❌ Số tiền cược tối đa là ${this.maxBet.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND`
      };
    }

    // Validate loại cược
    betType = betType.toLowerCase();
    if (!this.odds[betType]) {
      return {
        success: false,
        message: `❌ Loại cược không hợp lệ!\nLoại cược: lô, đề, cặp, 3chữ, xiên`
      };
    }

    // Validate số cược
    const validation = this.validateNumbers(betType, numbers);
    if (!validation.valid) {
      return {
        success: false,
        message: validation.error
      };
    }

    // Kiểm tra tiền
    const userData = await currencyModule.getData(userID);
    if (userData.data.money < amount) {
      return {
        success: false,
        message: `❌ Bạn không đủ tiền! Có: ${userData.data.money.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND`
      };
    }

    // Lưu cược
    const bet = {
      id: Date.now(),
      userID: userID,
      betType: betType,
      numbers: numbers,
      amount: amount,
      timestamp: Date.now(),
      date: new Date().toISOString().split('T')[0],
      status: "pending"
    };

    // Trừ tiền từ tài khoản
    await currencyModule.decreaseMoney(userID, amount);

    // Lưu vào lịch sử
    this.saveBet(bet);

    return {
      success: true,
      bet: bet,
      message: `✅ Đặt cược thành công!\n🎟️ ID: ${bet.id}\n💰 Số tiền: ${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND`
    };
  }

  // Validate số cược
  validateNumbers(betType, numbers) {
    const nums = String(numbers).trim();

    switch (betType) {
      case "lô":
        if (!/^\d{2}$/.test(nums)) {
          return { valid: false, error: "❌ Lô phải là 2 chữ số (VD: 23)" };
        }
        return { valid: true };

      case "đề":
        if (!/^\d{3}$/.test(nums)) {
          return { valid: false, error: "❌ Đề phải là 3 chữ số (VD: 234)" };
        }
        return { valid: true };

      case "cặp":
        if (!/^\d{2}$/.test(nums)) {
          return { valid: false, error: "❌ Cặp phải là 2 chữ số (VD: 45)" };
        }
        return { valid: true };

      case "3chữ":
        if (!/^\d{3}$/.test(nums)) {
          return { valid: false, error: "❌ 3 chữ phải là 3 chữ số (VD: 123)" };
        }
        return { valid: true };

      case "xiên":
        // Xiên 2-3 số, cách nhau bằng dấu cách hoặc phẩy
        const parts = nums.split(/[\s,]+/).filter(p => p);
        if (parts.length < 2 || parts.length > 3) {
          return { valid: false, error: "❌ Xiên phải có 2-3 số (VD: 12 34 56)" };
        }
        for (const part of parts) {
          if (!/^\d{2}$/.test(part)) {
            return { valid: false, error: "❌ Mỗi số xiên phải 2 chữ số" };
          }
        }
        return { valid: true };

      default:
        return { valid: false, error: "❌ Loại cược không hợp lệ" };
    }
  }

  // Lưu cược
  saveBet(bet) {
    try {
      let history = {};
      if (existsSync(this.bettingHistory)) {
        try {
          history = JSON.parse(readFileSync(this.bettingHistory, "utf-8"));
        } catch (e) {}
      }

      if (!history[bet.userID]) {
        history[bet.userID] = [];
      }
      history[bet.userID].push(bet);
      
      writeFileSync(this.bettingHistory, JSON.stringify(history, null, 2), "utf-8");
      return true;
    } catch (e) {
      console.log("Lỗi lưu cược:", e);
      return false;
    }
  }

  // Kiểm tra trúng thưởng
  async checkWinning(userID) {
    try {
      let history = {};
      if (existsSync(this.bettingHistory)) {
        history = JSON.parse(readFileSync(this.bettingHistory, "utf-8"));
      }

      if (!history[userID]) {
        return { pending: [], won: [], lost: [] };
      }

      const result = await this.getResult();
      const userBets = history[userID] || [];
      
      let pending = [];
      let won = [];
      let lost = [];

      for (const bet of userBets) {
        if (bet.date !== result.date) {
          // Bet từ ngày khác, đã kết thúc
          if (bet.status === "pending") {
            // Check xem có trúng không dựa vào kết quả ngày đó
            const winning = this.checkWin(bet, result);
            if (winning.win) {
              bet.status = "won";
              bet.prize = winning.prize;
              won.push(bet);
            } else {
              bet.status = "lost";
              lost.push(bet);
            }
          }
        } else {
          // Bet hôm nay, còn pending
          if (bet.status === "pending") {
            pending.push(bet);
          }
        }
      }

      // Cập nhật lại history
      history[userID] = userBets;
      writeFileSync(this.bettingHistory, JSON.stringify(history, null, 2), "utf-8");

      return { pending, won, lost };
    } catch (e) {
      console.log("Lỗi kiểm tra trúng thưởng:", e);
      return { pending: [], won: [], lost: [] };
    }
  }

  // Check win
  checkWin(bet, result) {
    let win = false;
    let prize = 0;

    const checkNumber = (betNum, resultNum) => {
      return betNum === resultNum;
    };

    switch (bet.betType) {
      case "lô":
        // Check lô từ giải 1, 2, 3, 4, 5, 6, 7 (2 số cuối)
        const lôNumbers = [
          result.results.g1, result.results.g2, result.results.g3,
          String(result.results.g4).slice(-2),
          String(result.results.g5).slice(-2),
          String(result.results.g6).slice(-2),
          String(result.results.g7).slice(-2)
        ];
        win = lôNumbers.includes(bet.numbers);
        prize = bet.amount * this.odds.lô;
        break;

      case "đề":
        // Check đề từ tất cả giải
        const đêNumbers = [
          result.results.g4,
          result.results.g5,
          result.results.g6,
          result.results.g7,
          result.results.de
        ];
        win = đêNumbers.includes(bet.numbers);
        prize = bet.amount * this.odds.đề;
        break;

      case "cặp":
        // Check cặp (2 số cuối)
        win = result.results.cap === bet.numbers;
        prize = bet.amount * this.odds.cặp;
        break;

      case "3chữ":
        // Check 3 chữ từ giải 4, 5, 6, 7
        const _3numbers = [
          result.results.g4,
          result.results.g5,
          result.results.g6,
          result.results.g7
        ];
        win = _3numbers.includes(bet.numbers);
        prize = bet.amount * this.odds["3chữ"];
        break;

      case "xiên":
        // Xiên: tất cả số đều phải trúng
        const parts = bet.numbers.split(/[\s,]+/);
        const allNumbers = [
          result.results.g1, result.results.g2, result.results.g3,
          String(result.results.g4).slice(-2),
          String(result.results.g5).slice(-2),
          String(result.results.g6).slice(-2),
          String(result.results.g7).slice(-2)
        ];
        win = parts.every(num => allNumbers.includes(num));
        prize = bet.amount * (Math.pow(this.odds.xiên, parts.length));
        break;
    }

    return { win, prize: Math.floor(prize) };
  }

  // Format kết quả hiển thị
  formatResult(result) {
    let msg = `🎰 【 KẾT QUẢ XSMB 】 🎰\n`;
    msg += `📅 Ngày: ${result.date}\n\n`;
    
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `🏆 GIẢI THƯỞNG\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `🥇 Giải 1: ${result.results.g1}\n`;
    msg += `🥈 Giải 2: ${result.results.g2}\n`;
    msg += `🥉 Giải 3: ${result.results.g3}\n`;
    msg += `4️⃣ Giải 4: ${result.results.g4}\n`;
    msg += `5️⃣ Giải 5: ${result.results.g5}\n`;
    msg += `6️⃣ Giải 6: ${result.results.g6}\n`;
    msg += `7️⃣ Giải 7: ${result.results.g7}\n\n`;
    
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `📊 PHỤ\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `📋 Đề (3 số cuối): ${result.results.de}\n`;
    msg += `📋 Cặp (2 số cuối): ${result.results.cap}\n`;
    
    return msg;
  }
}

module.exports = new LottoSystem();
