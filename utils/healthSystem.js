const { readFileSync, writeFileSync, existsSync } = require("fs-extra");
const { join } = require("path");

class HealthSystem {
  constructor() {
    this.dataPath = join(__dirname, "../modules/commands/data/health.json");
    this.foodPrice = {
      "cơm chiên": 50000,
      "mì tôm": 15000,
      "bánh mì": 20000,
      "cơm tấm": 40000,
      "bún chả": 35000,
      "phở": 30000,
      "cà phê": 10000,
      "nước suối": 5000,
      "sinh tố": 25000,
      "burger": 45000
    };
    this.foodHP = {
      "cơm chiên": 40,
      "mì tôm": 25,
      "bánh mì": 20,
      "cơm tấm": 35,
      "bún chả": 30,
      "phở": 35,
      "cà phê": 15,
      "nước suối": 10,
      "sinh tố": 30,
      "burger": 40
    };
    this.medicalCost = {
      "khám bệnh": 100000,
      "chữa bệnh": 200000,
      "cấp cứu": 500000
    };
  }

  // Lấy dữ liệu sức khỏe của người chơi
  async getHealth(userID) {
    let healthData = {};
    
    try {
      if (existsSync(this.dataPath)) {
        const data = JSON.parse(readFileSync(this.dataPath, "utf-8"));
        healthData = data[userID] || this.createNewHealth(userID);
      } else {
        healthData = this.createNewHealth(userID);
      }
    } catch (e) {
      console.log("Lỗi đọc health data:", e);
      healthData = this.createNewHealth(userID);
    }
    
    return healthData;
  }

  // Tạo hồ sơ sức khỏe mới
  createNewHealth(userID) {
    return {
      userID: userID,
      hp: 100,
      maxHp: 100,
      energy: 100,
      maxEnergy: 100,
      hunger: 0,
      stress: 0,
      disease: null,
      diseaseDay: 0,
      lastEat: Date.now(),
      lastSleep: Date.now(),
      lastDoctor: Date.now(),
      createdAt: Date.now(),
      status: "bình thường"
    };
  }

  // Lưu dữ liệu sức khỏe
  async saveHealth(userID, healthData) {
    try {
      let allData = {};
      if (existsSync(this.dataPath)) {
        allData = JSON.parse(readFileSync(this.dataPath, "utf-8"));
      }
      allData[userID] = healthData;
      writeFileSync(this.dataPath, JSON.stringify(allData, null, 2), "utf-8");
      return true;
    } catch (e) {
      console.log("Lỗi lưu health data:", e);
      return false;
    }
  }

  // Cập nhật trạng thái sức khỏe
  updateStatus(healthData) {
    if (healthData.hp <= 0) {
      healthData.status = "chết";
      return "chết";
    }
    if (healthData.hp < 30) {
      healthData.status = "nguy kịch";
      return "nguy kịch";
    }
    if (healthData.hp < 60) {
      healthData.status = "bị thương";
      return "bị thương";
    }
    if (healthData.hunger > 80) {
      healthData.status = "rất đói";
      return "rất đói";
    }
    if (healthData.stress > 80) {
      healthData.status = "quá căng thẳng";
      return "quá căng thẳng";
    }
    if (healthData.disease) {
      healthData.status = `bị ${healthData.disease}`;
      return `bị ${healthData.disease}`;
    }
    if (healthData.energy < 30) {
      healthData.status = "mệt lử";
      return "mệt lử";
    }
    healthData.status = "bình thường";
    return "bình thường";
  }

  // Tự động giảm sức khỏe theo thời gian
  async naturalDecay(userID) {
    const health = await this.getHealth(userID);
    const now = Date.now();
    const hoursPassed = (now - health.lastEat) / (1000 * 60 * 60);
    const sleepHoursPassed = (now - health.lastSleep) / (1000 * 60 * 60);

    // Mỗi giờ đói tăng 5%
    health.hunger += hoursPassed * 5;
    if (health.hunger > 100) health.hunger = 100;

    // Đói quá sẽ mất HP
    if (health.hunger > 80 && Math.random() < 0.3) {
      health.hp -= Math.floor(Math.random() * 5);
    }

    // Stress tăng từ các hoạt động
    if (health.stress > 70 && Math.random() < 0.1) {
      health.disease = this.getRandomDisease();
      health.diseaseDay = 0;
    }

    // Nếu có bệnh, sẽ tồi tệ hơn theo thời gian
    if (health.disease) {
      health.diseaseDay++;
      health.hp -= Math.floor(Math.random() * 3);
    }

    // Ngủ quá lâu không ngủ sẽ giảm năng lượng
    if (sleepHoursPassed > 8) {
      health.energy = Math.max(0, health.energy - sleepHoursPassed);
    }

    // HP không được âm
    if (health.hp < 0) health.hp = 0;

    this.updateStatus(health);
    await this.saveHealth(userID, health);
    return health;
  }

  // Ăn cơm
  async eatFood(userID, foodName, currencyModule) {
    const health = await this.getHealth(userID);
    
    foodName = foodName.toLowerCase();
    
    // Kiểm tra thức ăn có tồn tại không
    if (!this.foodHP[foodName]) {
      return {
        success: false,
        message: `❌ Không có ${foodName} trong thực đơn!`
      };
    }

    const price = this.foodPrice[foodName];
    const hpRestore = this.foodHP[foodName];

    // Kiểm tra tiền
    const userData = await currencyModule.getData(userID);
    if (userData.data.money < price) {
      return {
        success: false,
        message: `❌ Bạn không đủ tiền! Cần ${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND`
      };
    }

    // Trừ tiền
    await currencyModule.decreaseMoney(userID, price);

    // Hồi phúc sức khỏe
    health.hp += hpRestore;
    if (health.hp > health.maxHp) health.hp = health.maxHp;
    health.hunger -= 30;
    if (health.hunger < 0) health.hunger = 0;
    health.lastEat = Date.now();

    this.updateStatus(health);
    await this.saveHealth(userID, health);

    return {
      success: true,
      health: health,
      message: `✅ Bạn ăn ${foodName} và hồi phục ${hpRestore} HP!\nHP: ${health.hp}/${health.maxHp}`
    };
  }

  // Ngủ
  async sleep(userID) {
    const health = await this.getHealth(userID);

    // Cần ít nhất 1 giờ để ngủ có hiệu quả
    const lastSleepHours = (Date.now() - health.lastSleep) / (1000 * 60 * 60);
    if (lastSleepHours < 1) {
      return {
        success: false,
        message: `❌ Bạn mới ngủ cách đây chưa lâu!\nCần chờ: ${(60 - Math.floor(lastSleepHours * 60)).toFixed(0)} phút`
      };
    }

    // Hồi phúc năng lượng
    const energyRestore = 50;
    health.energy += energyRestore;
    if (health.energy > health.maxEnergy) health.energy = health.maxEnergy;

    // Giảm stress khi ngủ
    health.stress -= 20;
    if (health.stress < 0) health.stress = 0;

    // Hồi phục HP nhẹ
    health.hp += 10;
    if (health.hp > health.maxHp) health.hp = health.maxHp;

    health.lastSleep = Date.now();

    this.updateStatus(health);
    await this.saveHealth(userID, health);

    return {
      success: true,
      health: health,
      message: `💤 Bạn ngủ ngon lành!\nNăng lượng: +${energyRestore}\nStress: -20\nHP: +10`
    };
  }

  // Đi bác sĩ
  async visitDoctor(userID, treatmentType, currencyModule) {
    const health = await this.getHealth(userID);
    
    treatmentType = treatmentType.toLowerCase();
    
    if (!this.medicalCost[treatmentType]) {
      return {
        success: false,
        message: `❌ Loại điều trị không hợp lệ!`
      };
    }

    const cost = this.medicalCost[treatmentType];
    const userData = await currencyModule.getData(userID);
    
    if (userData.data.money < cost) {
      return {
        success: false,
        message: `❌ Không đủ tiền! Cần ${cost.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} VND`
      };
    }

    // Trừ tiền
    await currencyModule.decreaseMoney(userID, cost);

    // Xử lý điều trị
    let message = "";
    if (treatmentType === "khám bệnh") {
      message = `✅ Bác sĩ khám và nói: ${health.disease ? `Bạn bị ${health.disease}` : "Bạn khoẻ mạnh!"}`;
    } else if (treatmentType === "chữa bệnh") {
      if (!health.disease) {
        return {
          success: false,
          message: `❌ Bạn không có bệnh để chữa!`
        };
      }
      const oldDisease = health.disease;
      health.disease = null;
      health.diseaseDay = 0;
      health.hp += 30;
      if (health.hp > health.maxHp) health.hp = health.maxHp;
      message = `✅ Bác sĩ chữa khỏi bệnh ${oldDisease}!\nHP: +30`;
    } else if (treatmentType === "cấp cứu") {
      health.hp = health.maxHp;
      health.disease = null;
      health.diseaseDay = 0;
      health.stress -= 30;
      if (health.stress < 0) health.stress = 0;
      message = `✨ Bạn được cấp cứu và hồi phục hoàn toàn!`;
    }

    health.lastDoctor = Date.now();
    this.updateStatus(health);
    await this.saveHealth(userID, health);

    return {
      success: true,
      health: health,
      message: message
    };
  }

  // Nghỉ ngơi để giảm stress
  async rest(userID) {
    const health = await this.getHealth(userID);

    health.stress -= 25;
    if (health.stress < 0) health.stress = 0;
    
    health.energy -= 10;
    if (health.energy < 0) health.energy = 0;

    health.hp += 5;
    if (health.hp > health.maxHp) health.hp = health.maxHp;

    this.updateStatus(health);
    await this.saveHealth(userID, health);

    return {
      success: true,
      health: health,
      message: `☕ Bạn ngồi nghỉ ngơi và thư giãn!\nStress: -25`
    };
  }

  // Làm việc (sẽ được gọi từ kiemtien)
  async workAndStress(userID, workIntensity = "bình thường") {
    const health = await this.getHealth(userID);

    // Nếu năng lượng quá thấp không thể làm việc
    if (health.energy < 20) {
      return {
        canWork: false,
        message: "❌ Năng lượng quá thấp, cần ngủ trước!"
      };
    }

    // Mất năng lượng khi làm việc
    const energyCost = {
      "nhẹ": 10,
      "bình thường": 20,
      "nặng": 35
    };
    health.energy -= (energyCost[workIntensity] || 20);
    if (health.energy < 0) health.energy = 0;

    // Tăng stress
    const stressIncrease = {
      "nhẹ": 5,
      "bình thường": 10,
      "nặng": 20
    };
    health.stress += (stressIncrease[workIntensity] || 10);
    if (health.stress > 100) health.stress = 100;

    // 2% cơ hội bị chấn thương khi làm việc nặng
    if (workIntensity === "nặng" && Math.random() < 0.02) {
      health.hp -= 10;
      return {
        canWork: true,
        health: health,
        injured: true,
        message: "⚠️ Bạn bị chấn thương khi làm việc! HP: -10"
      };
    }

    // 1% cơ hội bị bệnh từ work
    if (Math.random() < 0.01) {
      health.disease = this.getRandomDisease();
      health.diseaseDay = 0;
      return {
        canWork: true,
        health: health,
        diseased: true,
        message: `⚠️ Bạn bị ${health.disease} từ công việc!`
      };
    }

    this.updateStatus(health);
    await this.saveHealth(userID, health);

    return {
      canWork: true,
      health: health,
      message: null
    };
  }

  // Lấy bệnh ngẫu nhiên
  getRandomDisease() {
    const diseases = [
      "cảm lạnh",
      "cúm",
      "đau đầu",
      "tiêu chảy",
      "viêm họng",
      "mệt mỏi",
      "viêm phế quản"
    ];
    return diseases[Math.floor(Math.random() * diseases.length)];
  }

  // Tạo display HP bar
  getHPBar(current, max) {
    const percent = Math.floor((current / max) * 10);
    let bar = "🟩".repeat(percent) + "⬜".repeat(10 - percent);
    return `${bar} ${current}/${max}`;
  }

  // Tạo display các chỉ số
  getStatsDisplay(health) {
    let msg = `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `❤️ Sức khỏe: ${this.getHPBar(health.hp, health.maxHp)}\n`;
    msg += `⚡ Năng lượng: ${this.getHPBar(health.energy, health.maxEnergy)}\n`;
    msg += `🍽️ Đói: ${this.getHungerBar(health.hunger)}\n`;
    msg += `😤 Căng thẳng: ${this.getStressBar(health.stress)}\n`;
    
    if (health.disease) {
      msg += `🦠 Bệnh: ${health.disease} (Ngày ${health.diseaseDay})\n`;
    } else {
      msg += `✅ Bệnh: Không\n`;
    }
    
    msg += `📊 Trạng thái: ${health.status}\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    
    return msg;
  }

  getHungerBar(hunger) {
    const percent = Math.floor(hunger / 10);
    let bar = "🟨".repeat(percent) + "🟫".repeat(10 - percent);
    return `${bar} ${hunger.toFixed(0)}/100`;
  }

  getStressBar(stress) {
    const percent = Math.floor(stress / 10);
    let bar = "🟥".repeat(percent) + "⬜".repeat(10 - percent);
    return `${bar} ${stress.toFixed(0)}/100`;
  }
}

module.exports = new HealthSystem();
