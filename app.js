/* 财富罗盘 · 纯前端版（GitHub Pages / 手机 PWA）
 * 所有行情在浏览器直接抓取，所有数据存在本机 localStorage，绝不上传任何服务器。
 * 行情源跨域(CORS)实测可用：OKX、CoinGecko、腾讯财经(A股/汇率)、天天基金(JSONP)。 */
"use strict";

const $ = (sel) => document.querySelector(sel);
const TYPE_NAMES = { crypto: "加密货币", stock: "A股", fund: "基金", cash: "现金/货基", other: "其他" };
const CLASS_COLORS = { crypto: "#f0b90b", stock: "#4f8cff", fund: "#2ebd85", cash: "#8b96a8", other: "#a36bf5" };
const SUPERSEDE = { crypto_overweight_warn: "crypto_overweight_danger" };
const LS_STATE = "wc_state";
const LS_HISTORY = "wc_history";

// CoinGecko 备用行情 symbol → id
const CG_IDS = {
  BTC: "bitcoin", ETH: "ethereum", SOL: "solana", BNB: "binancecoin", XRP: "ripple",
  DOGE: "dogecoin", ADA: "cardano", OKB: "okb", USDT: "tether", USDC: "usd-coin",
  LTC: "litecoin", DOT: "polkadot", AVAX: "avalanche-2", LINK: "chainlink",
  TON: "the-open-network", SUI: "sui", TRX: "tron", SHIB: "shiba-inu", NEAR: "near",
  APT: "aptos", ARB: "arbitrum", OP: "optimism", PEPE: "pepe", MATIC: "matic-network",
  ATOM: "cosmos", FIL: "filecoin",
};
const OKX_DOMAINS = ["https://www.okx.com", "https://aws.okx.com"];

let state = { monthlyIncome: 0, monthlyExpense: 0, holdings: [], autoRefresh: false };
let history = [];
let lastVal = null;
let refreshTimer = null;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtMoney = (n) => (n == null ? "--" : Number(n).toLocaleString("zh-CN", { maximumFractionDigits: 2 }));
const fmtPct = (n, signed = true) => (n == null ? "--" : `${signed && n > 0 ? "+" : ""}${Number(n).toFixed(2)}%`);
const pctClass = (n) => (n > 0 ? "up" : n < 0 ? "down" : "");

/* ---------------- 本机存储 ---------------- */
function loadState() {
  try {
    const raw = localStorage.getItem(LS_STATE);
    if (raw) state = Object.assign(state, JSON.parse(raw));
  } catch (e) { /* 首次使用，用默认值 */ }
  try {
    history = JSON.parse(localStorage.getItem(LS_HISTORY) || "[]");
  } catch (e) { history = []; }
}
function saveState() {
  try {
    localStorage.setItem(LS_STATE, JSON.stringify(state));
  } catch (e) {
    alert("保存失败：浏览器存储不可用（可能是隐私模式）。本次修改未能保存。");
  }
}
function saveHistory() {
  try { localStorage.setItem(LS_HISTORY, JSON.stringify(history)); } catch (e) { /* 忽略 */ }
}

/* ---------------- 行情抓取（浏览器端） ---------------- */
const TTL = 60000;
const _cache = {};
function cacheGet(k, ttl = TTL) {
  const it = _cache[k];
  return it && Date.now() - it.t < ttl ? it.v : null;
}
function cacheSet(k, v) { _cache[k] = { t: Date.now(), v }; }

// 腾讯财经返回 GBK 编码，必须用 TextDecoder('gbk') 还原中文，否则股票名乱码
async function fetchGbk(url) {
  const resp = await fetch(url, { cache: "no-store" });
  const buf = await resp.arrayBuffer();
  return new TextDecoder("gbk").decode(buf);
}

async function getFx() {
  const c = cacheGet("fx", 300000);
  if (c) return c;
  try {
    const raw = await fetchGbk("https://qt.gtimg.cn/q=whUSDCNY");
    const rate = parseFloat(raw.split("~")[3]);
    if (rate > 0) { const r = { rate, source: "tencent" }; cacheSet("fx", r); return r; }
  } catch (e) { /* 退回兜底 */ }
  return { rate: 7.0, source: "fallback" };
}

async function getStockQuotes(codes) {
  codes = codes.filter((c) => /^(sh|sz|bj)\d{6}$/.test(c));
  if (!codes.length) return {};
  const key = "stocks:" + codes.slice().sort().join(",");
  const c = cacheGet(key);
  if (c) return c;
  const out = {};
  try {
    const raw = await fetchGbk("https://qt.gtimg.cn/q=" + codes.join(","));
    const re = /v_(\w+)="([^"]*)"/g;
    let m;
    while ((m = re.exec(raw))) {
      const f = m[2].split("~");
      if (f.length < 5) continue;
      const price = parseFloat(f[3]), prev = parseFloat(f[4]);
      if (!(price > 0)) continue;
      const pct = prev ? ((price - prev) / prev) * 100 : 0;
      out[m[1]] = { name: f[1], price, changePct: Math.round(pct * 100) / 100 };
    }
  } catch (e) { /* 整批失败返回空，调用方记错误 */ }
  if (Object.keys(out).length) cacheSet(key, out);
  return out;
}

// 天天基金是 JSONP（jsonpgz(...)），用 <script> 加载天然绕过跨域；逐个串行
function fetchFund(code) {
  return new Promise((resolve) => {
    if (!/^\d{6}$/.test(code)) return resolve(null);
    const c = cacheGet("fund:" + code, 300000);
    if (c) return resolve(c);
    const s = document.createElement("script");
    const done = (info) => {
      window.jsonpgz = undefined;
      s.remove();
      clearTimeout(timer);
      if (info) cacheSet("fund:" + code, info);
      resolve(info);
    };
    window.jsonpgz = (d) => {
      try {
        const price = parseFloat(d.gsz || d.dwjz);
        done({ name: d.name || code, price, changePct: parseFloat(d.gszzl || 0),
               navDate: d.jzrq || "", estTime: d.gztime || "" });
      } catch (e) { done(null); }
    };
    const timer = setTimeout(() => done(null), 8000);
    s.onerror = () => done(null);
    s.src = `https://fundgz.1234567.com.cn/js/${code}.js?t=${Date.now()}`;
    document.head.appendChild(s);
  });
}
async function getFundQuotes(codes) {
  const out = {};
  for (const code of codes) {
    const info = await fetchFund(code);
    if (info) out[code] = info;
  }
  return out;
}

async function getCryptoQuotes(symbols) {
  symbols = [...new Set(symbols.map((s) => s.toUpperCase()).filter((s) => /^[A-Z0-9]{1,10}$/.test(s)))];
  const out = {};
  const missing = [];
  for (const sym of symbols) {
    if (sym === "USDT" || sym === "USDC") { out[sym] = { priceUsd: 1, changePct: 0, source: "stable" }; continue; }
    const c = cacheGet("crypto:" + sym);
    if (c) { out[sym] = c; continue; }
    let got = false;
    for (const domain of OKX_DOMAINS) {
      try {
        const resp = await fetch(`${domain}/api/v5/market/ticker?instId=${sym}-USDT`, { cache: "no-store" });
        const d = await resp.json();
        if (d.code === "0" && d.data && d.data[0]) {
          const t = d.data[0], last = parseFloat(t.last), open24 = parseFloat(t.open24h);
          const info = { priceUsd: last, changePct: open24 ? Math.round((last - open24) / open24 * 10000) / 100 : 0, source: "okx" };
          cacheSet("crypto:" + sym, info); out[sym] = info; got = true; break;
        }
      } catch (e) { /* 试下一个域名 */ }
    }
    if (!got) missing.push(sym);
  }
  if (missing.length) {
    const ids = missing.map((s) => CG_IDS[s]).filter(Boolean);
    if (ids.length) {
      try {
        const resp = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=" + ids.join(",") +
          "&vs_currencies=usd&include_24hr_change=true", { cache: "no-store" });
        const d = await resp.json();
        for (const sym of missing) {
          const cg = CG_IDS[sym];
          if (cg && d[cg] && d[cg].usd != null) {
            const info = { priceUsd: d[cg].usd, changePct: Math.round((d[cg].usd_24h_change || 0) * 100) / 100, source: "coingecko" };
            cacheSet("crypto:" + sym, info); out[sym] = info;
          }
        }
      } catch (e) { /* 兜底也失败，调用方记错误 */ }
    }
  }
  return out;
}

/* ---------------- 估值（浏览器端） ---------------- */
async function valuation() {
  const fx = await getFx();
  const holdings = state.holdings || [];
  const cryptoSyms = [...new Set(holdings.filter((h) => h.type === "crypto" && h.code).map((h) => h.code.toUpperCase()))];
  const stockCodes = [...new Set(holdings.filter((h) => h.type === "stock" && h.code).map((h) => h.code.toLowerCase()))];
  const fundCodes = [...new Set(holdings.filter((h) => h.type === "fund" && h.code).map((h) => h.code))];

  const [cryptoQ, stockQ, fundQ] = await Promise.all([
    getCryptoQuotes([...new Set([...cryptoSyms, "BTC"])]),   // BTC 始终抓，作市场情绪指标
    getStockQuotes(stockCodes),
    getFundQuotes(fundCodes),
  ]);

  const rows = [], errors = [];
  const byClass = { crypto: 0, stock: 0, fund: 0, cash: 0, other: 0 };
  for (const h of holdings) {
    const row = Object.assign({}, h);
    const typ = h.type || "other";
    const qty = Number(h.qty) || 0;
    let price = null, pct = null, value = 0;
    if (typ === "crypto") {
      const q = cryptoQ[(h.code || "").toUpperCase()];
      if (q) { price = q.priceUsd; pct = q.changePct; value = qty * price * fx.rate; row.priceUnit = "USD"; row.source = q.source; }
      else errors.push(`加密货币 ${h.code} 行情获取失败`);
    } else if (typ === "stock") {
      const q = stockQ[(h.code || "").toLowerCase()];
      if (q) { price = q.price; pct = q.changePct; value = qty * q.price; row.name = row.name || q.name; row.priceUnit = "CNY"; }
      else errors.push(`股票 ${h.code} 行情获取失败`);
    } else if (typ === "fund") {
      const q = fundQ[h.code || ""];
      if (q) { price = q.price; pct = q.changePct; value = qty * q.price; row.name = row.name || q.name; row.priceUnit = "CNY"; row.estTime = q.estTime || ""; }
      else errors.push(`基金 ${h.code} 估值获取失败（货币基金请按“现金及货基”记录）`);
    } else {
      price = 1; pct = 0; value = qty;
    }
    row.price = price; row.changePct = pct; row.value = Math.round(value * 100) / 100;
    byClass[typ in byClass ? typ : "other"] += value;
    rows.push(row);
  }
  const netWorth = Math.round(Object.values(byClass).reduce((a, b) => a + b, 0) * 100) / 100;
  for (const k in byClass) byClass[k] = Math.round(byClass[k] * 100) / 100;
  const now = new Date();
  const time = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" +
    String(now.getDate()).padStart(2, "0") + " " + now.toTimeString().slice(0, 8);
  return { time, fx, holdings: rows, byClass, netWorth, errors, market: { btc: cryptoQ.BTC || null } };
}

function todayStr() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function takeSnapshot(val) {
  // 行情有缺失或没有持仓时不记，保证净值曲线干净
  if (!val || val.errors.length || !val.holdings.length) return;
  const today = todayStr();
  history = history.filter((x) => x.date !== today);
  history.push({ date: today, netWorth: val.netWorth, byClass: val.byClass });
  history.sort((a, b) => (a.date < b.date ? -1 : 1));
  saveHistory();
}

/* ---------------- 标签页 ---------------- */
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    $("#tab-" + btn.dataset.tab).classList.add("active");
    window.scrollTo(0, 0);
  });
});

/* ---------------- 行情与总览 ---------------- */
async function refresh() {
  $("#refreshBtn").disabled = true;
  $("#refreshBtn").textContent = "刷新中…";
  try {
    lastVal = await valuation();
    takeSnapshot(lastVal);
    renderDashboard();
    renderAdvice();
  } catch (e) {
    $("#quoteErrors").textContent = "行情获取失败：" + e.message;
    $("#holdingsErrors").textContent = "行情获取失败：" + e.message;
  } finally {
    $("#refreshBtn").disabled = false;
    $("#refreshBtn").textContent = "↻ 刷新行情";
  }
}

function renderDashboard() {
  const v = lastVal;
  $("#netWorth").textContent = "¥ " + fmtMoney(v.netWorth);
  $("#fxInfo").textContent = `美元汇率 ${v.fx.rate.toFixed(4)}`;
  $("#updateTime").textContent = "更新于 " + v.time;
  $("#quoteErrors").innerHTML = v.errors.map((e) => `⚠ ${esc(e)}`).join("<br>");
  $("#holdingsErrors").innerHTML = v.errors.length
    ? `以下持仓行情获取失败，未计入净资产：<br>` + v.errors.map((e) => `⚠ ${esc(e)}`).join("<br>") : "";

  const ch30 = netWorthChange30d();
  $("#netWorthChange").innerHTML = ch30 == null
    ? `<span class="muted">连续记录几天后这里会显示近30天变化</span>`
    : `近30天 <b class="${pctClass(ch30)}">${fmtPct(ch30)}</b>`;

  renderPie(v.byClass, v.netWorth);
  renderLine(history);

  const tbody = $("#holdingsTable tbody");
  if (!v.holdings.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted">还没有资产记录，去「资产记录」页添加。</td></tr>`;
    return;
  }
  tbody.innerHTML = v.holdings.map((h) => {
    const share = v.netWorth > 0 ? (h.value / v.netWorth) * 100 : 0;
    const priceTxt = h.price == null ? "--" : h.priceUnit === "USD" ? "$" + fmtMoney(h.price) : "¥" + fmtMoney(h.price);
    return `<tr>
      <td>${esc(h.name || h.code)}</td>
      <td>${TYPE_NAMES[h.type] || esc(h.type)}</td>
      <td class="num">${fmtMoney(h.qty)}</td>
      <td class="num">${priceTxt}</td>
      <td class="num ${pctClass(h.changePct)}">${fmtPct(h.changePct)}</td>
      <td class="num">${fmtMoney(h.value)}</td>
      <td class="num">${share.toFixed(1)}%</td>
    </tr>`;
  }).join("");
}

/* 饼图（手绘 SVG） */
function renderPie(byClass, total) {
  const box = $("#pieChart");
  const entries = Object.entries(byClass).filter(([, v]) => v > 0);
  if (!entries.length || total <= 0) { box.innerHTML = `<span class="muted">暂无数据</span>`; return; }
  const cx = 90, cy = 90, r = 78;
  let angle = -Math.PI / 2, pathsSvg = "";
  if (entries.length === 1) {
    pathsSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${CLASS_COLORS[entries[0][0]]}"/>`;
  } else {
    for (const [key, val] of entries) {
      const sweep = (val / total) * Math.PI * 2;
      const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
      angle += sweep;
      const x2 = cx + r * Math.cos(angle), y2 = cy + r * Math.sin(angle);
      const large = sweep > Math.PI ? 1 : 0;
      pathsSvg += `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${CLASS_COLORS[key]}" stroke="#1b2230" stroke-width="1.5"/>`;
    }
  }
  let ly = 36, legendSvg = "";
  for (const [key, val] of entries) {
    legendSvg += `<rect x="196" y="${ly - 11}" width="12" height="12" rx="3" fill="${CLASS_COLORS[key]}"/>
      <text x="214" y="${ly}" fill="#e8ecf3" font-size="13">${TYPE_NAMES[key]} ${((val / total) * 100).toFixed(1)}%</text>
      <text x="214" y="${ly + 15}" fill="#8b96a8" font-size="11">¥${fmtMoney(val)}</text>`;
    ly += 38;
  }
  box.innerHTML = `<svg viewBox="0 0 400 ${Math.max(190, ly)}" xmlns="http://www.w3.org/2000/svg">
    ${pathsSvg}<circle cx="${cx}" cy="${cy}" r="44" fill="#1b2230"/>
    <text x="${cx}" y="${cy + 5}" text-anchor="middle" fill="#8b96a8" font-size="12">资产配置</text>
    ${legendSvg}</svg>`;
}

/* 净资产折线图（手绘 SVG） */
function renderLine(hist) {
  const box = $("#lineChart");
  if (!hist || hist.length < 2) {
    box.innerHTML = `<span class="muted">每天打开本站会自动记录一笔快照，两天后这里开始出现曲线。</span>`;
    return;
  }
  const W = 900, H = 220, padL = 70, padR = 20, padT = 16, padB = 28;
  const vals = hist.map((h) => h.netWorth);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = max - min || max || 1;
  const x = (i) => padL + (i / (hist.length - 1)) * (W - padL - padR);
  const y = (v) => padT + (1 - (v - min) / span) * (H - padT - padB);
  const pts = hist.map((h, i) => `${x(i).toFixed(1)},${y(h.netWorth).toFixed(1)}`).join(" ");
  const last = hist[hist.length - 1];
  const up = last.netWorth >= hist[0].netWorth;
  const color = up ? "#2ebd85" : "#f6465d";
  const labels = [0, Math.floor((hist.length - 1) / 2), hist.length - 1]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((i) => `<text x="${x(i)}" y="${H - 8}" fill="#8b96a8" font-size="11" text-anchor="middle">${hist[i].date.slice(5)}</text>`)
    .join("");
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <text x="8" y="${y(max) + 4}" fill="#8b96a8" font-size="11">¥${fmtMoney(max)}</text>
    <text x="8" y="${y(min) + 4}" fill="#8b96a8" font-size="11">¥${fmtMoney(min)}</text>
    <line x1="${padL}" y1="${y(max)}" x2="${W - padR}" y2="${y(max)}" stroke="#2a3344" stroke-dasharray="4 4"/>
    <line x1="${padL}" y1="${y(min)}" x2="${W - padR}" y2="${y(min)}" stroke="#2a3344" stroke-dasharray="4 4"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="${x(hist.length - 1)}" cy="${y(last.netWorth)}" r="4" fill="${color}"/>
    ${labels}</svg>`;
}

/* ---------------- 建议引擎 ---------------- */
function netWorthChange30d() {
  if (!lastVal || history.length < 2) return null;
  const today = new Date(lastVal.time.slice(0, 10));
  let base = history[0];
  for (const h of history) {
    if ((today - new Date(h.date)) / 86400000 >= 30) base = h; else break;
  }
  if ((today - new Date(history[0].date)) / 86400000 < 7) return null;
  if (!base.netWorth) return null;
  return ((lastVal.netWorth - base.netWorth) / base.netWorth) * 100;
}

function computeMetrics() {
  const v = lastVal;
  const nw = v ? v.netWorth : 0;
  const pct = (x) => (nw > 0 ? (x / nw) * 100 : null);
  const maxHolding = v && v.holdings.length ? Math.max(...v.holdings.map((h) => h.value)) : 0;
  const income = Number(state.monthlyIncome) || 0;
  const expense = Number(state.monthlyExpense) || 0;
  const btc = v && v.market && v.market.btc ? v.market.btc.changePct : null;
  return {
    crypto_pct: v ? pct(v.byClass.crypto) : null,
    stock_pct: v ? pct(v.byClass.stock) : null,
    fund_pct: v ? pct(v.byClass.fund) : null,
    cash_pct: v ? pct(v.byClass.cash) : null,
    single_asset_pct: nw > 0 ? (maxHolding / nw) * 100 : null,
    btc_24h_change: btc,
    emergency_months: expense > 0 && v ? v.byClass.cash / expense : null,
    savings_rate: income > 0 ? ((income - expense) / income) * 100 : null,
    net_worth_change_30d: netWorthChange30d(),
    holdings_count: state.holdings.length,
  };
}

const OPS = { ">": (a, b) => a > b, "<": (a, b) => a < b, ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, "==": (a, b) => a === b };
function evaluateRules() {
  const m = computeMetrics();
  const fired = RULES.filter((r) => m[r.metric] != null && OPS[r.op](m[r.metric], r.threshold));
  const ids = new Set(fired.map((r) => r.id));
  return { metrics: m, fired: fired.filter((r) => !(SUPERSEDE[r.id] && ids.has(SUPERSEDE[r.id]))) };
}
const SEV_ORDER = { danger: 0, warn: 1, good: 2, info: 3 };
const SEV_NAMES = { danger: "高风险", warn: "注意", good: "做得好", info: "提示" };
function adviceHtml(r) {
  return `<div class="advice ${r.severity}"><span class="tag">${SEV_NAMES[r.severity]}</span>${esc(r.message)}
    <div class="principle">📖 ${esc(r.principle)}</div></div>`;
}
function renderAdvice() {
  const { metrics: m, fired } = evaluateRules();
  const sorted = [...fired].sort((a, b) => SEV_ORDER[a.severity] - SEV_ORDER[b.severity]);
  $("#adviceTop").innerHTML = sorted.length ? sorted.slice(0, 3).map(adviceHtml).join("")
    : `<p class="muted">暂无触发的建议，配置很健康。</p>`;
  const chips = [
    ["净资产", lastVal ? "¥" + fmtMoney(lastVal.netWorth) : "--"],
    ["加密占比", m.crypto_pct == null ? "--" : m.crypto_pct.toFixed(1) + "%"],
    ["现金占比", m.cash_pct == null ? "--" : m.cash_pct.toFixed(1) + "%"],
    ["应急金", m.emergency_months == null ? "未设置支出" : m.emergency_months.toFixed(1) + " 个月"],
    ["储蓄率", m.savings_rate == null ? "未设置收入" : m.savings_rate.toFixed(0) + "%"],
    ["BTC 24h", m.btc_24h_change == null ? "--" : fmtPct(m.btc_24h_change)],
    ["近30天净值", m.net_worth_change_30d == null ? "记录中…" : fmtPct(m.net_worth_change_30d)],
  ];
  $("#metricsBar").innerHTML = chips.map(([k, v]) => `<span class="metric">${k}<b>${esc(v)}</b></span>`).join("");
  $("#adviceList").innerHTML = sorted.length ? sorted.map(adviceHtml).join("")
    : `<p class="muted">暂无触发的建议。把收支和持仓填完整，建议会更准确。</p>`;
}

/* ---------------- 六罐子 ---------------- */
function renderJars() {
  const income = Math.max(0, Number($("#jarIncome").value) || 0);
  $("#jarGrid").innerHTML = BOOK.jars.map((j) => `
    <div class="jar"><div class="pct">${esc(j.name)} · ${j.pct}%</div>
      <div class="amt">¥ ${fmtMoney(income * j.pct / 100)}</div>
      <div class="desc">${esc(j.desc)}</div></div>`).join("");
}

/* ---------------- 资产记录 ---------------- */
function renderEditTable() {
  const tbody = $("#editTable tbody");
  if (!state.holdings.length) { tbody.innerHTML = `<tr><td colspan="5" class="muted">暂无记录</td></tr>`; return; }
  tbody.innerHTML = state.holdings.map((h) => `<tr>
    <td>${TYPE_NAMES[h.type] || esc(h.type)}</td>
    <td>${esc(h.code || "—")}</td>
    <td>${esc(h.name || "—")}</td>
    <td class="num">${fmtMoney(h.qty)}</td>
    <td class="actions">
      <button class="btn small" data-edit="${esc(h.id)}">改数量</button>
      <button class="btn small danger" data-del="${esc(h.id)}">删除</button>
    </td></tr>`).join("");
  tbody.querySelectorAll("[data-edit]").forEach((btn) => btn.addEventListener("click", () => {
    const h = state.holdings.find((x) => x.id === btn.dataset.edit);
    if (!h) return;
    const input = prompt(`「${h.name || h.code}」新的数量/份额/金额：`, h.qty);
    if (input == null) return;
    const q = Number(input);
    if (!(q > 0)) return alert("请输入大于 0 的数字");
    h.qty = q; saveState(); renderEditTable(); refresh();
  }));
  tbody.querySelectorAll("[data-del]").forEach((btn) => btn.addEventListener("click", () => {
    const target = state.holdings.find((h) => h.id === btn.dataset.del);
    if (!confirm(`确定删除「${target ? (target.name || target.code) : "该持仓"}」？删除后无法撤销。`)) return;
    state.holdings = state.holdings.filter((h) => h.id !== btn.dataset.del);
    saveState(); renderEditTable(); refresh();
  }));
}

function addHolding() {
  const type = $("#hType").value;
  const code = $("#hCode").value.trim();
  const name = $("#hName").value.trim();
  const qty = Number($("#hQty").value);
  if (!(qty > 0)) return alert("请填写大于 0 的数量/金额");
  if (type === "crypto" && !/^[A-Za-z0-9]{1,10}$/.test(code)) return alert("加密货币代码格式如 BTC、ETH");
  if (type === "stock" && !/^(sh|sz|bj)\d{6}$/i.test(code)) return alert("A股代码格式如 sh600519、sz000858");
  if (type === "fund" && !/^\d{6}$/.test(code)) return alert("基金代码为 6 位数字，如 005827");
  if ((type === "cash" || type === "other") && !name) return alert("现金/其他类资产请填写名称");
  const norm = type === "stock" ? code.toLowerCase() : type === "crypto" ? code.toUpperCase() : code;
  const dup = state.holdings.find((h) => h.type === type &&
    (type === "cash" || type === "other" ? (h.name || "") === name : h.code === norm));
  if (dup) {
    if (!confirm(`已有「${dup.name || dup.code}」持仓（数量 ${fmtMoney(dup.qty)}），是否合并为 ${fmtMoney(dup.qty + qty)}？`)) return;
    dup.qty += qty;
  } else {
    state.holdings.push({ id: "h" + Date.now() + Math.floor(Math.random() * 1000), type, code: norm, name, qty });
  }
  saveState();
  $("#hCode").value = ""; $("#hName").value = ""; $("#hQty").value = "";
  renderEditTable(); refresh();
}

/* ---------------- 数据导出 / 导入（跨设备搬家） ---------------- */
function exportData() {
  const blob = new Blob([JSON.stringify({ state, history }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `财富罗盘备份-${todayStr()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
function importData(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const d = JSON.parse(reader.result);
      if (d.state) { state = Object.assign({ monthlyIncome: 0, monthlyExpense: 0, holdings: [], autoRefresh: false }, d.state); saveState(); }
      if (Array.isArray(d.history)) { history = d.history; saveHistory(); }
      alert("导入成功，正在刷新…");
      location.reload();
    } catch (e) { alert("导入失败：文件格式不对"); }
  };
  reader.readAsText(file);
}

/* ---------------- 内容渲染 ---------------- */
let pathFilter = "全部";
function renderPaths() {
  const cats = ["全部", ...new Set(PATHS.map((p) => p.category))];
  $("#pathFilters").innerHTML = cats.map((c) =>
    `<button class="chip ${c === pathFilter ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  $("#pathFilters").querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => { pathFilter = chip.dataset.cat; renderPaths(); }));
  const rows = PATHS.filter((p) => pathFilter === "全部" || p.category === pathFilter);
  $("#pathsTable tbody").innerHTML = rows.map((p) => `<tr>
    <td><b>${esc(p.name)}</b><br><span class="muted small">${esc(p.category)}</span></td>
    <td class="wrap">${esc(p.desc)}</td>
    <td><span class="badge ${p.effort}">${p.effort}</span></td>
    <td><span class="badge ${p.risk}">${p.risk}</span></td>
    <td>${esc(p.capital)}</td>
    <td class="wrap">${esc(p.income)}</td>
    <td class="wrap muted">${esc(p.note)}</td>
  </tr>`).join("");
}
function renderMind() {
  $("#filesGrid").innerHTML = BOOK.files.map((f) => `
    <div class="file-card"><span class="no">财富档案 ${f.n}</span><h4>${esc(f.title)}</h4>
      <div class="rich">✓ ${esc(f.rich)}</div><div class="poor">✗ ${esc(f.poor)}</div>
      <div class="action">${esc(f.action)}</div></div>`).join("");
  $("#mastersGrid").innerHTML = MASTERS.map((m) => `
    <div class="master-card"><h4>${esc(m.name)}</h4><div class="idea">${esc(m.idea)}</div>
      <blockquote>“${esc(m.quote)}”</blockquote><div class="tip">${esc(m.tip)}</div></div>`).join("");
  $("#quotesList").innerHTML = BOOK.quotes.map((q) => `<li>${esc(q)}</li>`).join("");
  $("#worldcupCard").innerHTML = `<h3>⚽ ${esc(WORLDCUP.title)}</h3><p>${esc(WORLDCUP.body)}</p>
    <div class="principle">📖 ${esc(WORLDCUP.principle)}</div>`;
}

/* ---------------- 设置 ---------------- */
function saveSettings() {
  state.monthlyIncome = Math.max(0, Number($("#setIncome").value) || 0);
  state.monthlyExpense = Math.max(0, Number($("#setExpense").value) || 0);
  saveState();
  $("#saveMsg").textContent = "已保存 ✓";
  setTimeout(() => ($("#saveMsg").textContent = ""), 2000);
  if (!$("#jarIncome").value) $("#jarIncome").value = state.monthlyIncome || "";
  renderJars(); renderAdvice();
}
function setAutoRefresh(on) {
  clearInterval(refreshTimer);
  if (on) refreshTimer = setInterval(refresh, 60000);
}

/* ---------------- 启动 ---------------- */
function init() {
  loadState();
  document.querySelectorAll(".disclaimer, #disclaimer3").forEach((el) => (el.textContent = DISCLAIMER));
  renderPaths();
  renderMind();
  $("#setIncome").value = state.monthlyIncome || "";
  $("#setExpense").value = state.monthlyExpense || "";
  $("#jarIncome").value = state.monthlyIncome || "";
  $("#autoRefresh").checked = !!state.autoRefresh;
  setAutoRefresh(state.autoRefresh);
  renderJars();
  renderEditTable();

  $("#refreshBtn").addEventListener("click", refresh);
  $("#autoRefresh").addEventListener("change", (e) => { state.autoRefresh = e.target.checked; setAutoRefresh(state.autoRefresh); saveState(); });
  $("#addHolding").addEventListener("click", addHolding);
  $("#jarCalc").addEventListener("click", renderJars);
  $("#saveSettings").addEventListener("click", saveSettings);
  $("#exportBtn").addEventListener("click", exportData);
  $("#importFile").addEventListener("change", (e) => { if (e.target.files[0]) importData(e.target.files[0]); });

  refresh();

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}
init();
