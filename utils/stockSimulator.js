const fs = require('fs');
const path = require('path');

const pricesPath = path.join(__dirname, '../datajson/stockPrices.json');
let prices = {};
let VOLATILITY = parseFloat(process.env.STOCK_SIM_VOLATILITY || '0.05');
let INTERVAL_MS = parseInt(process.env.STOCK_SIM_INTERVAL_MS || '60000', 10);
let intervalId = null;
const alertsPath = path.join(__dirname, '../datajson/stockAlerts.json');
let previousPrices = {};
let ALERT_THRESHOLD = parseFloat(process.env.STOCK_SIM_ALERT_PCT || '10');

function load() {
  try {
    const data = fs.readFileSync(pricesPath, 'utf8');
    prices = JSON.parse(data);
  } catch (e) {
    prices = {};
    try { fs.writeFileSync(pricesPath, JSON.stringify(prices, null, 2)); } catch (err) {}
  }
}

function save() {
  try { fs.writeFileSync(pricesPath, JSON.stringify(prices, null, 2)); } catch (e) { console.error('Failed to save prices', e); }
}

function randomChange(price, volatility) {
  const changePct = (Math.random() * 2 - 1) * volatility; // between -volatility..+volatility
  const newPrice = price * (1 + changePct);
  return Math.max(0.01, +newPrice.toFixed(2));
}

function tick() {
  for (const sym of Object.keys(prices)) {
    const old = prices[sym];
    const next = randomChange(prices[sym], VOLATILITY);
    prices[sym] = next;
    const prev = previousPrices[sym] != null ? previousPrices[sym] : old;
    const pct = Math.abs(((next - prev) / prev) * 100);
    if (prev > 0 && pct >= ALERT_THRESHOLD) {
      appendAlert({ timestamp: Date.now(), symbol: sym, old: prev, now: next, pct: +pct.toFixed(2) });
    }
    previousPrices[sym] = next;
  }
  save();
}

function loadAlerts() {
  try {
    const data = fs.readFileSync(alertsPath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function saveAlerts(list) {
  try { fs.writeFileSync(alertsPath, JSON.stringify(list, null, 2)); } catch (e) { console.error('Failed to save alerts', e); }
}

function appendAlert(obj) {
  const list = loadAlerts();
  list.push(obj);
  saveAlerts(list);
}

function startInterval() {
  if (intervalId) clearInterval(intervalId);
  intervalId = setInterval(tick, INTERVAL_MS);
}

load();
startInterval();

module.exports = {
  getPrice(symbol) {
    load();
    const s = String(symbol).toUpperCase();
    if (prices[s] == null) throw new Error('Invalid symbol');
    return prices[s];
  },
  getAll() {
    load();
    return prices;
  },
  addSymbol(symbol, price) {
    const s = String(symbol).toUpperCase();
    prices[s] = Number(price);
    save();
  },
  setVolatility(v) {
    const num = Number(v);
    if (isNaN(num) || num < 0) throw new Error('Invalid volatility');
    VOLATILITY = num;
  },
  getVolatility() { return VOLATILITY; },
  setIntervalMs(ms) {
    const num = parseInt(ms, 10);
    if (isNaN(num) || num < 100) throw new Error('Invalid interval');
    INTERVAL_MS = num;
    startInterval();
  },
  getIntervalMs() { return INTERVAL_MS; },
  tickNow() { tick(); }
  ,getAlerts() { return loadAlerts(); }
  ,clearAlerts() { saveAlerts([]); }
};
