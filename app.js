"use strict";

const STOCKS = [
  { sym: "RELIANCE", name: "Reliance Industries", sector: "Energy, retail & telecom", about: "Oil refineries, Reliance Retail stores and Jio mobile." },
  { sym: "TCS", name: "Tata Consultancy Services", sector: "IT services", about: "Builds and runs software systems for companies worldwide." },
  { sym: "HDFCBANK", name: "HDFC Bank", sector: "Private-sector bank", about: "India's largest private bank: accounts, loans and cards." },
  { sym: "SBIN", name: "State Bank of India", sector: "Public-sector bank", about: "India's largest bank, majority-owned by the government." },
  { sym: "ITC", name: "ITC", sector: "FMCG", about: "Aashirvaad and Sunfeast foods, Classmate notebooks, cigarettes, agri-business." },
  { sym: "BHARTIARTL", name: "Bharti Airtel", sector: "Telecom", about: "Airtel mobile, broadband and DTH in India and Africa." },
  { sym: "LT", name: "Larsen & Toubro", sector: "Infrastructure", about: "Builds metros, bridges, factories and power plants." },
  { sym: "SUNPHARMA", name: "Sun Pharmaceutical", sector: "Pharma", about: "India's largest medicine maker: generic and specialty drugs." },
  { sym: "MARUTI", name: "Maruti Suzuki", sector: "Automobiles", about: "India's biggest carmaker: Swift, Baleno, Brezza, Dzire." },
  { sym: "TITAN", name: "Titan Company", sector: "Consumer goods", about: "Tanishq jewellery, Titan watches and eyewear." }
];

// period: "day", "week" or "month" — how often a task can be claimed.
const TASKS = [
  { id: "bed", cat: "Chores", name: "Make your bed every morning for a week", proof: "Your made bed", tokens: 10, period: "week" },
  { id: "dishes", cat: "Chores", name: "Wash the dinner dishes", proof: "The clean dish rack", tokens: 5, period: "day" },
  { id: "laundry", cat: "Chores", name: "Fold and put away the family's laundry", proof: "The folded stack", tokens: 5, period: "day" },
  { id: "plants", cat: "Chores", name: "Water the plants for a week", proof: "The watered plants", tokens: 5, period: "week" },
  { id: "waste", cat: "Chores", name: "Separate dry and wet waste for a week", proof: "The two bins", tokens: 5, period: "week" },
  { id: "desk", cat: "Chores", name: "Clean and organise your study desk", proof: "Your tidy desk", tokens: 5, period: "week" },
  { id: "chapter", cat: "Study", name: "Finish a chapter's exercises on your own", proof: "The completed notebook page", tokens: 10, period: "day" },
  { id: "reading", cat: "Study", name: "Read for 20 minutes a day for a week", proof: "Your reading log", tokens: 10, period: "week" },
  { id: "mindmap", cat: "Study", name: "Make a mind map of a science chapter", proof: "The mind map", tokens: 10, period: "day" },
  { id: "words", cat: "Study", name: "Learn 10 new words and use each in a sentence", proof: "The notebook page", tokens: 5, period: "day" },
  { id: "maths", cat: "Study", name: "Solve one section of a past-year maths paper", proof: "Your checked answer sheet", tokens: 15, period: "day" },
  { id: "thenvsnow", cat: "Time with elders", name: "Ask an elder what 5 everyday things cost when they were your age", proof: "Your 'then vs now' price list", tokens: 15, period: "month" },
  { id: "story", cat: "Time with elders", name: "Write down a family story an elder tells you", proof: "The written story", tokens: 10, period: "week" },
  { id: "newspaper", cat: "Time with elders", name: "Read the newspaper aloud to an elder", proof: "The page you read", tokens: 5, period: "day" },
  { id: "tea", cat: "Time with elders", name: "Make tea or a snack for elders", proof: "The cup or plate", tokens: 5, period: "day" },
  { id: "phone", cat: "Time with elders", name: "Teach an elder something on a phone, like UPI or a video call", proof: "A note on what you taught", tokens: 10, period: "week" },
  { id: "homework", cat: "Helping siblings", name: "Help a younger sibling with homework", proof: "Their finished page, name covered", tokens: 10, period: "day" },
  { id: "readaloud", cat: "Helping siblings", name: "Read a story to a younger sibling", proof: "The book cover", tokens: 5, period: "day" },
  { id: "craft", cat: "Helping siblings", name: "Make a craft or drawing together", proof: "The finished craft", tokens: 10, period: "day" },
  { id: "teachgame", cat: "Helping siblings", name: "Teach a sibling a game like chess or carrom", proof: "The board set up", tokens: 5, period: "week" },
  { id: "grocery", cat: "Money and markets", name: "Record the family's grocery spending for a week and total it", proof: "Your table", tokens: 15, period: "week" },
  { id: "compare", cat: "Money and markets", name: "Compare the prices of 5 items at two shops", proof: "The price list", tokens: 10, period: "week" },
  { id: "news", cat: "Money and markets", name: "Summarise a news story about one of the 10 game companies in 3 lines", proof: "Your summary", tokens: 10, period: "day" },
  { id: "save", cat: "Money and markets", name: "Save some pocket money for a month and keep a written tally", proof: "The tally sheet", tokens: 15, period: "month" }
];

const REMIND = "Practice game. Not real money. Not a real investment.";
const MONTHLY = 500, SIGNUP = 50, PICKS = 5, MIN_FIRST = 50, MIN_MORE = 10, STEP = 10, RULES_VERSION = 1;
const KEY = "tinyTycoons.v1", DB_NAME = "tinyTycoons";
const NAME_RE = /^\p{L}[\p{L}\p{M} .'-]{1,29}$/u;
const IST = "Asia/Kolkata";
const PERIOD_WORD = { day: "Once a day", week: "Once a week", month: "Once a month" };

/* ---------- dates (IST) ---------- */
const ymdFmt = new Intl.DateTimeFormat("en-CA", { timeZone: IST, year: "numeric", month: "2-digit", day: "2-digit" });
function istYmd(ms) { return ymdFmt.format(ms); }
function closeMs(ymd) { return Date.parse(ymd + "T15:30:00+05:30"); }
function noonMs(ymd) { return Date.parse(ymd + "T12:00:00+05:30"); }
function addDays(ymd, n) { return istYmd(noonMs(ymd) + n * 86400000); }
function weekday(ymd) { return new Date(noonMs(ymd)).getUTCDay(); }
function isWeekday(ymd) { const w = weekday(ymd); return w >= 1 && w <= 5; }
function nextMonth(m) { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo, 15)).toISOString().slice(0, 7); }
function monthsFrom(a, b) { const out = []; let m = a; while (m <= b) { out.push(m); m = nextMonth(m); } return out; }

// First weekday whose 3:30 PM close is still ahead. NSE holidays aren't known in advance.
function nextSession(nowMs) {
  let d = istYmd(nowMs);
  while (!isWeekday(d) || closeMs(d) <= nowMs) d = addDays(d, 1);
  return d;
}
function ordersOpen(nowMs) { return nextSession(nowMs).slice(0, 7) === istYmd(nowMs).slice(0, 7); }
function periodKey(period, nowMs) {
  const d = istYmd(nowMs);
  if (period === "day") return d;
  if (period === "month") return d.slice(0, 7);
  let back = weekday(d) - 1;
  if (back < 0) back = 6;
  return "W" + addDays(d, -back);
}

/* ---------- money logic ---------- */
function monthIdx(prices, month) {
  const out = [];
  prices.dates.forEach((d, i) => { if (d.slice(0, 7) === month) out.push(i); });
  return out;
}
// A buy fills at the first close in its month that comes after it was placed.
function fillIndex(prices, buy, month) {
  const placed = Date.parse(buy.at);
  const idx = monthIdx(prices, month).find(i => closeMs(prices.dates[i]) > placed);
  if (idx === undefined) return null;
  return idx;
}
function buyTotal(buy) { return Object.values(buy.alloc).reduce((s, n) => s + n, 0); }

function evaluateMonth(prices, month, order) {
  const lots = [];
  let pending = 0;
  order.buys.forEach(b => {
    const f = fillIndex(prices, b, month);
    if (f === null) { pending += buyTotal(b); return; }
    Object.entries(b.alloc).forEach(([sym, tokens]) => {
      lots.push({ sym, tokens, fill: f, units: tokens / prices.closes[sym][f] });
    });
  });
  const days = monthIdx(prices, month);
  let first = Infinity;
  lots.forEach(l => { if (l.fill < first) first = l.fill; });
  const rows = [];
  days.filter(i => i >= first).forEach(i => {
    let value = 0, invested = 0;
    lots.forEach(l => { if (l.fill <= i) { value += l.units * prices.closes[l.sym][i]; invested += l.tokens; } });
    rows.push({ date: prices.dates[i], idx: i, value, invested, pl: value - invested });
  });
  rows.forEach((r, k) => {
    if (k === 0) r.day = r.pl;
    else r.day = r.pl - rows[k - 1].pl;
  });
  const holdings = order.picks.map(sym => {
    const own = lots.filter(l => l.sym === sym);
    const h = { sym, tokens: 0, units: 0, value: 0, pl: 0, dayPct: 0, avg: 0, last: null };
    if (rows.length === 0 || own.length === 0) return h;
    const L = rows[rows.length - 1].idx;
    h.tokens = own.reduce((s, l) => s + l.tokens, 0);
    h.units = own.reduce((s, l) => s + l.units, 0);
    h.last = prices.closes[sym][L];
    h.value = h.units * h.last;
    h.pl = h.value - h.tokens;
    h.avg = h.tokens / h.units;
    const P = days[days.indexOf(L) - 1];
    if (P !== undefined && own.every(l => l.fill <= P)) h.dayPct = (h.last / prices.closes[sym][P] - 1) * 100;
    return h;
  });
  let latest = null;
  if (rows.length) latest = rows[rows.length - 1];
  const invested = order.buys.reduce((s, b) => s + buyTotal(b), 0);
  let value = pending;
  if (latest) value += latest.value;
  return { rows, latest, holdings, pending, invested, value, pl: value - invested };
}

function walletOf(prices, st, nowMs) {
  const cur = istYmd(nowMs).slice(0, 7);
  const months = monthsFrom(st.joinedAt.slice(0, 7), cur);
  const w = { signup: SIGNUP, monthly: MONTHLY * months.length, tasks: 0, spent: 0, returned: 0 };
  st.claims.forEach(c => { const t = TASKS.find(x => x.id === c.task); if (t) w.tasks += t.tokens; });
  Object.entries(st.months).forEach(([m, o]) => {
    w.spent += o.buys.reduce((s, b) => s + buyTotal(b), 0);
    if (m < cur) w.returned += evaluateMonth(prices, m, o).value;
  });
  w.balance = w.signup + w.monthly + w.tasks - w.spent + w.returned;
  return w;
}

/* ---------- storage: this device only ---------- */
function blank() { return { months: {}, claims: [] }; }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s === "object") {
      if (!s.months) s.months = {};
      if (!s.claims) s.claims = [];
      return s;
    }
  } catch (e) {}
  return blank();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(store)); return true; }
  catch (e) { toast("This browser won't save the game. Turn off private browsing to keep your progress."); return false; }
}
function openDb() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("photos");
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function dbDo(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    const req = fn(tx.objectStore("photos"));
    tx.oncomplete = () => { resolve(req && req.result); db.close(); };
    tx.onerror = () => { reject(tx.error); db.close(); };
  });
}
const putPhoto = (id, blob) => dbDo("readwrite", s => s.put(blob, id));
const getPhoto = id => dbDo("readonly", s => s.get(id));
const clearPhotos = () => dbDo("readwrite", s => s.clear());

async function shrink(file) {
  let src;
  try { src = await createImageBitmap(file); }
  catch (e) {
    src = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("bad image"));
      img.src = URL.createObjectURL(file);
    });
  }
  const scale = Math.min(1, 1024 / Math.max(src.width, src.height));
  const c = document.createElement("canvas");
  c.width = Math.round(src.width * scale);
  c.height = Math.round(src.height * scale);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return new Promise((resolve, reject) => c.toBlob(b => { if (b) resolve(b); else reject(new Error("encode")); }, "image/jpeg", 0.72));
}

/* ---------- state ---------- */
let prices = null, loadError = false, chartRows = null;
let store = load();
let ui = freshUi();
function freshUi() { return { sel: [], alloc: {}, confirming: false, more: null, moreAmt: 50, confirmMore: false, editName: false, confirmReset: false, ack: [false, false, false, false], nameDraft: "", busyTask: null }; }

/* ---------- formatting ---------- */
const inr = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const $ = id => document.getElementById(id);
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function on(cond, s) { if (cond) return s; return ""; }
function rupee(n) { return "₹" + inr.format(n); }
function trend(n) {
  const r = Number(n.toFixed(2));
  if (r > 0) return { cls: "up", arrow: "▲", sign: "+" };
  if (r < 0) return { cls: "down", arrow: "▼", sign: "−" };
  return { cls: "flat", arrow: "", sign: "" };
}
function signedPct(p) { const t = trend(p); return t.sign + Math.abs(p).toFixed(2) + "%"; }
function signedTok(n) { const t = trend(n); return t.sign + inr.format(Math.abs(n)); }
function pct(p) { const t = trend(p); return `<span class="delta ${t.cls}">${t.arrow} ${signedPct(p)}</span>`; }
function tokDelta(n) { const t = trend(n); return `<span class="delta ${t.cls}">${t.arrow} ${signedTok(n)}</span>`; }
function tok(n) { return inr.format(n); }
function day(ymd) { return new Date(noonMs(ymd)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: IST }); }
function monthName(m) { return new Date(noonMs(m + "-15")).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: IST }); }
function stockOf(sym) { return STOCKS.find(s => s.sym === sym); }
function curMonth() { return istYmd(Date.now()).slice(0, 7); }
function hasProfile() { return Boolean(store.name && store.ack && store.ack.v === RULES_VERSION && store.joinedAt); }
function lastDate() { return prices.dates[prices.dates.length - 1]; }
function lastClose(sym) { const c = prices.closes[sym]; return c[c.length - 1]; }
function wallet() { return walletOf(prices, store, Date.now()); }
const plNote = `<p class="note">${REMIND}</p>`;

/* ---------- static copy ---------- */
const RULES_HTML = `
<h3>Game rules</h3>
<ol class="rules">
  <li><span><b>No real money, ever.</b> Tokens are practice points with no cash value. They can't be bought, sold, withdrawn, swapped for prizes or linked to any bank, broker or payment app.</span></li>
  <li><span><b>How you get tokens.</b> 50 tokens for signing up, 500 tokens on the 1st of every month, and more for every task you finish. Unspent tokens stay in your wallet.</span></li>
  <li><span><b>Pick exactly 5 of the 10 stocks each month.</b> Your first order puts at least 50 tokens into each, in steps of 10. Later in the month you can add more tokens to any of your 5, at least 10 at a time.</span></li>
  <li><span><b>Orders fill at the closing price.</b> Order before 3:30 PM IST on a trading day and you buy at that day's NSE closing price. Order later, or on a weekend or holiday, and you buy at the next trading day's close.</span></li>
  <li><span><b>Hold for the month.</b> You can't sell during the month. At the end of the month your shares are sold at the last closing price, and the tokens, with your profit or loss, go back to your wallet.</span></li>
  <li><span><b>Results update once a day.</b> After each trading day you see that day's profit or loss and your total. Weekends and NSE holidays have no updates.</span></li>
  <li><span><b>Fractional shares are allowed.</b> 1 token stands for ₹1, so 100 tokens of a ₹2,500 share buys 0.04 of a share. Real NSE trades need whole shares.</span></li>
  <li><span><b>Tasks earn tokens.</b> Do a task, then add a photo of the finished work as proof. Each task can be claimed once a day, week or month, as shown. Only claim tasks you really did.</span></li>
  <li><span><b>Photo rules.</b> Photograph the finished task only. No faces, no people, and no names, addresses or bills in the picture. Your photos stay on your device and are never uploaded.</span></li>
  <li><span><b>Your name only.</b> Your profile is a first name or nickname. Never enter a phone number, email, address, school ID or any other personal detail.</span></li>
  <li><span><b>One device, one browser.</b> Your game is saved in the browser you play in. Use the same phone or computer and the same browser every time. Clearing browser data or using private browsing erases it.</span></li>
  <li><span><b>It's for learning, not advice.</b> Past price moves don't predict future ones. Nothing here tells you to buy or sell real shares.</span></li>
</ol>
<h3>How to play</h3>
<ol class="steps">
  <li>Read these rules and tick the statements below.</li>
  <li>Enter your name to create your profile and get 50 tokens.</li>
  <li>Pick 5 stocks and split your tokens between them.</li>
  <li>Do tasks at home and add photo proof to earn more tokens.</li>
  <li>Use new tokens to buy more of your 5 stocks.</li>
  <li>Come back each evening after 3:30 PM to see the day's profit or loss.</li>
</ol>
<h3>Words to know</h3>
<dl class="terms">
  <dt>Share (equity)</dt><dd>A small piece of ownership in a company. Owning shares makes you a part-owner.</dd>
  <dt>NSE</dt><dd>The National Stock Exchange of India, where these shares are bought and sold.</dd>
  <dt>Closing price</dt><dd>The official price of a share at the end of the trading day (3:30 PM IST).</dd>
  <dt>Profit and loss (P&amp;L)</dt><dd>How much your investment has gained or lost compared with what you put in.</dd>
  <dt>Diversification</dt><dd>Spreading money across different companies and sectors so one bad day hurts less.</dd>
</dl>`;

const ACKS = [
  "I understand this is a practice game. Tokens are not real money and can't be exchanged for money or prizes, and nothing here is a real investment.",
  "I have read the rules and will play by them. I will only claim tasks I really did.",
  "I understand this is for learning, and nothing here is advice to buy or sell real shares.",
  "I will enter only my name. My photos will show the finished task, never faces, people or personal details."
];

/* ---------- market ---------- */
function stats(sym) {
  const c = prices.closes[sym], n = c.length - 1;
  let base = prices.dates.findIndex(d => d.slice(0, 7) === lastDate().slice(0, 7)) - 1;
  if (base < 0) base = 0;
  return { last: c[n], dayPct: (c[n] / c[n - 1] - 1) * 100, mtdPct: (c[n] / c[base] - 1) * 100, series: c.slice(base) };
}
function spark(series, cls) {
  const w = 64, h = 26, lo = Math.min(...series), hi = Math.max(...series);
  const span = (hi - lo) || 1;
  let col = "var(--up)";
  if (cls === "down") col = "var(--down)";
  const pts = series.map((v, i) => [(i / Math.max(1, series.length - 1)) * (w - 4) + 2, h - 3 - ((v - lo) / span) * (h - 6)]);
  const end = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round" points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}"/><circle cx="${end[0].toFixed(1)}" cy="${end[1].toFixed(1)}" r="2.4" fill="${col}"/></svg>`;
}
function marketMessage(nowMs, last) {
  const today = istYmd(nowMs);
  if (!isWeekday(today)) return "Market closed for the weekend. Next session: " + day(nextSession(nowMs)) + ".";
  if (last >= today) return "Today's closing prices are in.";
  if (nowMs < Date.parse(today + "T09:15:00+05:30")) return "Market opens at 9:15 AM IST.";
  if (nowMs < closeMs(today)) return "Market is open. Today's result arrives after tonight's update.";
  return "Market closed at 3:30 PM. Today's prices arrive in tonight's update.";
}
function watchlist(interactive) {
  const rows = STOCKS.map(s => {
    const st = stats(s.sym), picked = ui.sel.includes(s.sym);
    const inner = `<span class="pick" aria-hidden="true">${on(picked, "✓")}</span>
      <span class="who"><span class="sym">${s.sym}</span><span class="nm">${s.name} · <span class="muted">${s.sector}</span></span><span class="about">${s.about}</span></span>
      ${spark(st.series, trend(st.mtdPct).cls)}
      <span class="px"><span class="num">${rupee(st.last)}</span>${pct(st.dayPct)}<span class="muted">Month ${signedPct(st.mtdPct)}</span></span>`;
    if (interactive) return `<button type="button" class="stock" id="pick-${s.sym}" data-act="pick" data-sym="${s.sym}" aria-pressed="${picked}">${inner}</button>`;
    return `<div class="stock static">${inner}</div>`;
  });
  return `<div class="watch">${rows.join("")}</div>`;
}

/* ---------- first order ---------- */
function allocTotal() { return ui.sel.reduce((s, sym) => s + ui.alloc[sym], 0); }
function allocValid(bal) { return ui.sel.length === PICKS && allocTotal() <= bal && ui.sel.every(s => ui.alloc[s] >= MIN_FIRST); }
function splitEvenly(bal) {
  const n = ui.sel.length;
  ui.alloc = {};
  if (n === 0) return;
  let each = Math.floor(Math.min(bal, MONTHLY) / PICKS / STEP) * STEP;
  if (each < MIN_FIRST) each = MIN_FIRST;
  ui.sel.forEach(s => { ui.alloc[s] = each; });
}
function setAmt(sym, v) {
  let x = Math.round(Number(v) / STEP) * STEP;
  if (!Number.isFinite(x)) x = MIN_FIRST;
  ui.alloc[sym] = Math.max(MIN_FIRST, x);
}
function allocHint(bal) {
  const need = PICKS - ui.sel.length, left = bal - allocTotal();
  if (need > 0) return `Pick ${need} more stock${on(need > 1, "s")}.`;
  if (left < 0) return `That's ${tok(-left)} tokens more than you have. Take some out.`;
  return `Ready. ${tok(left)} tokens will stay in your wallet.`;
}
function allocCard(bal) {
  const slots = [];
  for (let i = 0; i < PICKS; i++) {
    const sym = ui.sel[i];
    if (!sym) { slots.push(`<div class="slot">Pick ${i + 1}: tap a stock in the list above</div>`); continue; }
    slots.push(`<div class="alloc-row"><span><b>${sym}</b><span class="muted small"> · ${stockOf(sym).name}</span></span>
      <span class="stepper"><button type="button" id="dec-${sym}" data-act="dec" data-sym="${sym}" aria-label="10 fewer tokens for ${sym}">−</button>
      <input type="number" id="amt-${sym}" data-amt="${sym}" inputmode="numeric" step="${STEP}" min="${MIN_FIRST}" value="${ui.alloc[sym]}" aria-label="Tokens for ${sym}">
      <button type="button" id="inc-${sym}" data-act="inc" data-sym="${sym}" aria-label="10 more tokens for ${sym}">+</button></span></div>`);
  }
  return `<div class="card alloc" id="alloc"><h3>Split your tokens</h3><p class="small muted">At least ${MIN_FIRST} in each stock, in steps of ${STEP}.</p>${slots.join("")}
    <div class="left"><span>Wallet after this order</span><span class="num">${tok(bal - allocTotal())}</span></div>
    <p class="hint">${allocHint(bal)}</p>
    <div class="row-actions"><button type="button" class="btn accent" id="review" data-act="review" ${on(!allocValid(bal), "disabled")}>Review order</button></div></div>`;
}
function orderTable(alloc) {
  const rows = Object.entries(alloc).map(([sym, n]) => `<tr><td><b>${sym}</b><span class="sub">${stockOf(sym).name}</span></td><td class="r num">${n}</td><td class="r num">${rupee(lastClose(sym))}</td><td class="r num">${(n / lastClose(sym)).toFixed(4)}</td></tr>`).join("");
  return `<div class="tablewrap"><table><thead><tr><th>Stock</th><th class="r">Tokens</th><th class="r">Last close</th><th class="r">Est. shares</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function reviewCard(alloc, kind) {
  const fill = nextSession(Date.now());
  let title = "Lock in these 5 stocks?", go = "Lock in my picks", back = "edit";
  if (kind === "more") { title = "Buy more?"; go = "Buy now"; back = "cancelmore"; }
  return `<div class="card" id="review-card"><div><p class="eyebrow">Review your order</p><h2>${title}</h2></div>
    ${plNote}
    ${orderTable(alloc)}
    <p>This order buys at the NSE closing price on <b>${day(fill)}</b>, or the next trading day if the market is closed. The share count will differ a little from this estimate. You can't sell until the month ends.</p>
    <div class="row-actions"><button type="button" class="btn accent" id="confirm" data-act="${kind}">${go}</button><button type="button" class="btn ghost" id="back" data-act="${back}">Go back</button></div></div>`;
}

/* ---------- views ---------- */
function mode() {
  if (!hasProfile()) return "join";
  if (!prices) return "loading";
  if (store.months[curMonth()]) return "portfolio";
  if (!ordersOpen(Date.now())) return "closed";
  return "pick";
}
function joinReady() { return ui.ack.every(Boolean) && NAME_RE.test(ui.nameDraft.trim()); }
function joinCard() {
  const checks = ACKS.map((a, i) => `<label class="check"><input type="checkbox" id="ack${i}" data-ack="${i}" ${on(ui.ack[i], "checked")}><span>${a}</span></label>`).join("");
  return `<div class="card"><div><p class="eyebrow">Sign-up form</p><h2>Join the game</h2></div>
    ${plNote}
    ${RULES_HTML}
    <div class="ack"><h3>Your agreement</h3><p class="small muted">Tick each statement to show you agree.</p>${checks}</div>
    <div class="field"><label for="player-name">Your name</label>
      <input type="text" id="player-name" maxlength="30" autocomplete="off" spellcheck="false" placeholder="First name or nickname" value="${esc(ui.nameDraft)}">
      <p class="hint">Letters only. Your name is the only detail this game asks for.</p>
      <p class="err" id="name-err" hidden>Use letters only, 2 to 30 characters. No numbers, emails or other details.</p></div>
    <div class="row-actions"><button type="button" class="btn accent" id="join" data-act="join" ${on(!joinReady(), "disabled")}>I agree, create my profile (+${SIGNUP} tokens)</button></div></div>`;
}
function walletCard(w) {
  return `<div class="card"><div><p class="eyebrow">Your wallet · ${esc(store.name)}</p></div>
    <div class="hero"><span class="num">${tok(w.balance)}</span><span class="unit">tokens to spend</span></div>
    ${plNote}
    <details><summary>Where your tokens came from</summary><div class="tablewrap"><table><tbody>
      <tr><td>Sign-up bonus</td><td class="r num">+${tok(w.signup)}</td></tr>
      <tr><td>Monthly tokens</td><td class="r num">+${tok(w.monthly)}</td></tr>
      <tr><td>Tasks</td><td class="r num">+${tok(w.tasks)}</td></tr>
      <tr><td>Returned from past months</td><td class="r num">+${tok(w.returned)}</td></tr>
      <tr><td>Spent on shares</td><td class="r num">−${tok(w.spent)}</td></tr>
    </tbody></table></div></details></div>`;
}
function holdingsTable(r) {
  const rows = r.holdings.map(h => {
    if (!h.units) return `<tr><td><b>${h.sym}</b><span class="sub">${stockOf(h.sym).name}</span></td><td class="r muted" colspan="5">Waiting to buy</td></tr>`;
    return `<tr><td><b>${h.sym}</b><span class="sub">${stockOf(h.sym).name}</span></td>
    <td class="r num">${tok(h.tokens)}</td><td class="r num">${h.units.toFixed(4)}</td><td class="r num">${rupee(h.last)}</td>
    <td class="r">${pct(h.dayPct)}</td><td class="r">${tokDelta(h.pl)}</td></tr>`;
  }).join("");
  return `<div class="tablewrap"><table><thead><tr><th>Stock</th><th class="r">Tokens in</th><th class="r">Shares</th><th class="r">Latest</th><th class="r">Day</th><th class="r">P&amp;L</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function moreCard(order, bal) {
  if (!ordersOpen(Date.now())) return `<p class="small muted">This month's trading days are over, so no more buying. Your shares are sold at the month's last close.</p>`;
  if (ui.more && ui.confirmMore) return reviewCard({ [ui.more]: ui.moreAmt }, "more");
  const chips = order.picks.map(s => `<button type="button" class="chip" id="more-${s}" data-act="moresym" data-sym="${s}" aria-pressed="${ui.more === s}">${s}</button>`).join("");
  let form = `<p class="small muted">Tap one of your stocks to add tokens to it.</p>`;
  if (ui.more) {
    const ok = ui.moreAmt >= MIN_MORE && ui.moreAmt <= bal && ui.moreAmt % STEP === 0;
    form = `<div class="field"><label for="more-amt">Tokens to add to ${ui.more}</label>
      <div class="stepper"><button type="button" id="moredec" data-act="moredec" aria-label="10 fewer tokens">−</button>
      <input type="number" id="more-amt" inputmode="numeric" step="${STEP}" min="${MIN_MORE}" max="${bal}" value="${ui.moreAmt}">
      <button type="button" id="moreinc" data-act="moreinc" aria-label="10 more tokens">+</button></div>
      <p class="hint">You have ${tok(bal)} tokens. At least ${MIN_MORE}, in steps of ${STEP}.</p></div>
      <div class="row-actions"><button type="button" class="btn accent" id="morereview" data-act="morereview" ${on(!ok, "disabled")}>Review</button></div>`;
  }
  return `<div class="card" id="buymore"><h3>Buy more with your tokens</h3><div class="chipset">${chips}</div>${form}</div>`;
}
function portfolioCard(order, month, bal) {
  const r = evaluateMonth(prices, month, order);
  const head = `<div><p class="eyebrow">${monthName(month)} portfolio · ${esc(store.name)}</p>`;
  let pendingLine = "";
  if (r.pending) pendingLine = `<span class="pill">${tok(r.pending)} tokens waiting to buy at the close on ${day(nextSession(Date.now()))}</span>`;
  if (!r.latest) {
    chartRows = null;
    return `<div class="card">${head}<h2>Order placed</h2></div>${plNote}${pendingLine}
      <p>Your tokens buy these stocks at the NSE closing price. Check back after that evening's update to see your first result.</p>
      ${holdingsTable(r)}</div>${moreCard(order, bal)}`;
  }
  const L = r.latest;
  let dayLabel = "Day P&L · " + day(L.date);
  chartRows = r.rows;
  const log = r.rows.slice().reverse().map(x => `<tr><td>${day(x.date)}</td><td class="r num">${tok(x.invested)}</td><td class="r num">${tok(x.value)}</td><td class="r">${tokDelta(x.day)}</td><td class="r">${tokDelta(x.pl)}</td></tr>`).join("");
  const filledIn = L.invested;
  let totalPct = 0;
  if (filledIn) totalPct = L.pl / filledIn * 100;
  const picks = order.picks.join(", ");
  const shareText = `${store.name} · Tiny Tycoons Trial Run, ${monthName(month)}: ${signedTok(L.pl)} tokens (${signedPct(totalPct)}) · Stocks: ${picks} · as of ${day(L.date)} · ${REMIND}`;
  return `<div class="card">${head}<p class="muted small">Your shares are worth</p></div>
    <div class="hero"><span class="num">${tok(r.value)}</span><span class="unit">tokens</span></div>
    ${plNote}
    <p class="muted small">You put in ${tok(r.invested)} tokens this month · latest close ${day(L.date)}</p>
    ${pendingLine}
    <div class="chips">
      <div class="chipbox ${trend(L.day).cls}"><span class="eyebrow">${dayLabel}</span><span>${tokDelta(L.day)}</span></div>
      <div class="chipbox ${trend(L.pl).cls}"><span class="eyebrow">Total P&amp;L this month</span><span>${tokDelta(L.pl)} ${pct(totalPct)}</span></div>
    </div>
    ${holdingsTable(r)}
    <div><h3>Profit or loss this month (tokens)</h3><div class="chart" id="chart"></div></div>
    <details><summary>Day-by-day results</summary><div class="tablewrap"><table><thead><tr><th>Close of</th><th class="r">Tokens in</th><th class="r">Value</th><th class="r">Day P&amp;L</th><th class="r">Total P&amp;L</th></tr></thead><tbody>${log}</tbody></table></div></details>
    <div class="field"><h3>Share your result</h3><p class="small muted">Copy this line and post it in your class chat.</p>
      <input type="text" id="share-text" readonly value="${esc(shareText)}" aria-label="Your result">
      <div class="row-actions"><button type="button" class="btn" id="copy" data-act="copy">Copy result</button></div></div></div>
    ${moreCard(order, bal)}`;
}
function historyCard() {
  const cm = curMonth();
  const past = Object.keys(store.months).filter(m => m < cm).sort().reverse();
  if (past.length === 0) return "";
  const rows = past.map(m => {
    const o = store.months[m], r = evaluateMonth(prices, m, o);
    return `<tr><td>${monthName(m)}</td><td class="r num">${tok(r.invested)}</td><td class="r num">${tok(r.value)}</td><td class="r">${tokDelta(r.pl)}</td><td>${o.picks.join(", ")}</td></tr>`;
  }).join("");
  return `<div class="card"><h3>Past months</h3><p class="small muted">Shares were sold at each month's last close and the tokens went back to your wallet.</p>
    <div class="tablewrap"><table><thead><tr><th>Month</th><th class="r">Put in</th><th class="r">Got back</th><th class="r">P&amp;L</th><th>Stocks</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
function renderPlay(m) {
  const el = $("play");
  if (m === "join") { chartRows = null; el.innerHTML = joinCard(); return; }
  if (m === "loading") {
    let msg = "Loading market prices…";
    if (loadError) msg = "Market prices didn't load. Check your internet connection and reload the page.";
    el.innerHTML = `<div class="card"><p>${msg}</p></div>`;
    return;
  }
  const month = curMonth(), w = wallet();
  if (m === "portfolio") { el.innerHTML = walletCard(w) + portfolioCard(store.months[month], month, w.balance) + historyCard(); return; }
  chartRows = null;
  if (m === "closed") {
    el.innerHTML = walletCard(w) + `<div class="card"><div><p class="eyebrow">${monthName(month)}</p><h2>This month's trading is over</h2></div>
      <p>On 1 ${monthName(nextMonth(month))} you get ${MONTHLY} more tokens and pick 5 stocks again. You can still do tasks and earn tokens now.</p></div>` + historyCard();
    return;
  }
  let body = "";
  if (ui.confirming) {
    const alloc = {};
    ui.sel.forEach(s => { alloc[s] = ui.alloc[s]; });
    body = reviewCard(alloc, "lock");
  }
  el.innerHTML = walletCard(w) + `<div><p class="eyebrow">${monthName(month)} round · Hi, ${esc(store.name)}</p><h2>Pick 5 stocks</h2>
    <p class="muted">Tap 5 stocks in the market list, then split your tokens below the list.</p></div>${body}${historyCard()}`;
}
function renderTasks() {
  const el = $("tasks");
  el.hidden = !hasProfile();
  if (el.hidden) return;
  const now = Date.now();
  const cats = [...new Set(TASKS.map(t => t.cat))];
  const groups = cats.map(cat => {
    const items = TASKS.filter(t => t.cat === cat).map(t => {
      const key = periodKey(t.period, now);
      const done = store.claims.some(c => c.task === t.id && c.period === key);
      let action = `<label class="claim" for="proof-${t.id}">${on(ui.busyTask === t.id, "Saving…")}${on(ui.busyTask !== t.id, "Add photo proof")}<input type="file" accept="image/*" id="proof-${t.id}" data-task="${t.id}" ${on(ui.busyTask !== null, "disabled")}></label>`;
      if (done) action = `<span class="ok">✓ Claimed</span>`;
      return `<div class="task${on(done, " done")}"><div><div class="t">${t.name}</div><div class="p">Photo: ${t.proof} · ${PERIOD_WORD[t.period]} · <span class="rw">+${t.tokens} tokens</span></div></div>${action}</div>`;
    }).join("");
    return `<div class="tgroup"><h3>${cat}</h3>${items}</div>`;
  }).join("");
  const recent = store.claims.slice().reverse().slice(0, 12);
  let gallery = `<p class="small muted">Your proof photos will appear here.</p>`;
  if (recent.length) gallery = `<div class="gallery">${recent.map(c => {
    const t = TASKS.find(x => x.id === c.task);
    let nm = "Task";
    if (t) nm = t.name;
    return `<figure><img alt="Proof photo: ${esc(nm)}" data-photo="${c.photo}"><figcaption>${esc(nm)} · ${day(istYmd(Date.parse(c.at)))}</figcaption></figure>`;
  }).join("")}</div>`;
  el.innerHTML = `<div><h2>Tasks</h2><p class="muted">Do a task at home, then add a photo of the finished work. Tokens go into your wallet straight away.</p></div>
    <p class="note">Photos of the finished task only: no faces, no people, no names or addresses. ${REMIND}</p>
    <div class="tasks">${groups}</div>
    <div class="card"><h3>Your proof photos</h3><p class="small muted">Saved only on this device. Your teacher may ask to see them.</p>${gallery}</div>`;
  loadThumbs();
}
const thumbUrls = new Map();
async function loadThumbs() {
  const imgs = document.querySelectorAll("img[data-photo]");
  for (const img of imgs) {
    const id = img.dataset.photo;
    try {
      if (!thumbUrls.has(id)) {
        const blob = await getPhoto(id);
        if (!blob) continue;
        thumbUrls.set(id, URL.createObjectURL(blob));
      }
      img.src = thumbUrls.get(id);
    } catch (e) {}
  }
}
function renderMarket(m) {
  const el = $("market");
  el.hidden = !prices;
  if (!prices) return;
  const picking = m === "pick" && !ui.confirming;
  let alloc = "";
  if (picking) alloc = allocCard(wallet().balance);
  el.innerHTML = `<div><h2>Market</h2><p class="muted small">NSE closing prices on ${day(lastDate())}. The coloured % is the change from the previous trading day. Month is the change since the month began.</p></div>
    ${watchlist(picking)}${alloc}`;
}
function renderRules() {
  const el = $("rules");
  el.hidden = !hasProfile();
  if (el.hidden) return;
  el.innerHTML = `<h2>Rules</h2><div class="card">${plNote}${RULES_HTML}<p class="small muted">You agreed to these rules on ${day(istYmd(Date.parse(store.ack.at)))}.</p></div>`;
}
function renderProfile() {
  const el = $("profile");
  el.hidden = !hasProfile();
  if (el.hidden) return;
  let body = `<div class="row-actions"><button type="button" class="linkbtn" id="editname" data-act="editname">Change name</button>
    <button type="button" class="linkbtn" id="reset" data-act="reset">Remove my game from this device</button></div>`;
  if (ui.editName) body = `<div class="field"><label for="edit-name">New name</label><input type="text" id="edit-name" maxlength="30" autocomplete="off" spellcheck="false" value="${esc(store.name)}">
    <p class="hint">Letters only, 2 to 30 characters.</p></div>
    <div class="row-actions"><button type="button" class="btn" id="savename" data-act="savename">Save name</button><button type="button" class="btn ghost" id="cancel" data-act="cancel">Cancel</button></div>`;
  if (ui.confirmReset) body = `<p><b>Remove your name, tokens, portfolios and proof photos from this device?</b> This can't be undone.</p>
    <div class="row-actions"><button type="button" class="btn" id="doreset" data-act="doreset">Remove everything</button><button type="button" class="btn ghost" id="cancel" data-act="cancel">Keep my game</button></div>`;
  el.innerHTML = `<h2>Profile</h2><div class="card"><p>Playing as <b>${esc(store.name)}</b></p>
    <p class="small muted">Your name, tokens and photos are saved only in this browser on this device.</p>${body}</div>`;
}
function renderNav() {
  let links = [["play", "Join"], ["market", "Market"], ["documents", "Real accounts"]];
  if (hasProfile()) links = [["play", "My game"], ["tasks", "Tasks"], ["market", "Market"], ["rules", "Rules"], ["documents", "Real accounts"], ["profile", "Profile"]];
  $("nav").innerHTML = links.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("");
}
function renderTop() {
  const el = $("wallet-top");
  el.hidden = !(hasProfile() && prices);
  if (!el.hidden) el.textContent = "Wallet: " + tok(wallet().balance) + " tokens";
}
function renderStatus() {
  const el = $("status");
  if (loadError) { el.innerHTML = `<span class="err">Market prices didn't load. Check your internet connection and reload the page.</span>`; return; }
  if (!prices) { el.textContent = "Loading market prices…"; return; }
  el.innerHTML = `<span>Prices: NSE closes up to <b>${day(lastDate())}</b></span><span>${marketMessage(Date.now(), lastDate())}</span>`;
}
function renderTape() {
  if (!prices) return;
  const items = STOCKS.map(s => {
    const st = stats(s.sym), t = trend(st.dayPct);
    return `<span class="tape-item"><b>${s.sym}</b><span class="num">${rupee(st.last)}</span><span class="${t.cls}">${t.arrow} ${signedPct(st.dayPct)}</span></span>`;
  }).join("");
  let html = items;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) html = items + items;
  $("tape").innerHTML = html;
}
function renderBar(m) {
  const bar = $("bar"), n = ui.sel.length;
  bar.hidden = !(m === "pick" && !ui.confirming && n > 0);
  if (bar.hidden) return;
  const bal = wallet().balance;
  let btn = "";
  if (allocValid(bal)) btn = `<button type="button" class="btn" id="bar-review" data-act="review">Review order</button>`;
  else if (n === PICKS) btn = `<button type="button" class="btn" id="bar-fix" data-act="jumpalloc">Fix the split</button>`;
  bar.innerHTML = `<div class="wrap"><span><b>Picked ${n} of ${PICKS}</b> · <span class="num">${tok(bal - allocTotal())}</span> left</span>${btn}</div>`;
}

/* ---------- chart: profit or loss over the month ---------- */
function drawChart() {
  const el = $("chart");
  if (!el || !chartRows) return;
  const rows = chartRows;
  if (rows.length < 2) { el.innerHTML = `<p class="small muted">The chart appears after your second trading day.</p>`; return; }
  const W = Math.max(280, el.clientWidth), H = 170, padL = 6, padR = 70, padT = 22, padB = 24;
  const vals = rows.map(r => r.pl).concat(0);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  const pad = (hi - lo) * 0.15 || 5;
  lo -= pad; hi += pad;
  const x = i => padL + (i / (rows.length - 1)) * (W - padL - padR);
  const y = v => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  const line = rows.map((r, i) => `${x(i).toFixed(1)},${y(r.pl).toFixed(1)}`).join(" ");
  const n = rows.length - 1, last = rows[n];
  let yZero = y(0) + 4;
  const yLast = y(last.pl) + 4;
  if (Math.abs(yZero - yLast) < 14) {
    if (yLast <= yZero) yZero = yLast + 14;
    else yZero = yLast - 14;
  }
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Profit or loss by trading day, ending at ${signedTok(last.pl)} tokens">
    <line x1="${padL}" x2="${W - padR}" y1="${y(0)}" y2="${y(0)}" stroke="var(--muted)" stroke-dasharray="3 4" stroke-width="1"/>
    <text x="${W - padR + 8}" y="${yZero}" fill="var(--muted)" font-size="11">0 break-even</text>
    <polyline points="${line}" fill="none" stroke="var(--chart)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${x(n)}" cy="${y(last.pl)}" r="4.5" fill="var(--chart)" stroke="var(--surface)" stroke-width="2"/>
    <text x="${W - padR + 8}" y="${yLast}" fill="var(--ink)" font-size="11" font-weight="700">${signedTok(last.pl)}</text>
    <text x="${padL}" y="${H - 6}" fill="var(--muted)" font-size="11">${day(rows[0].date)}</text>
    <text x="${W - padR}" y="${H - 6}" fill="var(--muted)" font-size="11" text-anchor="end">${day(last.date)}</text>
    <line id="cross" y1="${padT}" y2="${H - padB}" stroke="var(--muted)" stroke-width="1" visibility="hidden"/>
    <circle id="crossdot" r="4" fill="var(--chart)" stroke="var(--surface)" stroke-width="2" visibility="hidden"/>
    <rect id="hit" x="0" y="0" width="${W - padR + 20}" height="${H}" fill="transparent"/></svg>
    <div class="tip" id="tip" hidden></div>`;
  const svg = el.querySelector("svg"), cross = $("cross"), dot = $("crossdot"), tip = $("tip");
  function show(e) {
    const box = svg.getBoundingClientRect(), k = W / box.width;
    let i = Math.round(((e.clientX - box.left) * k - padL) / (W - padL - padR) * n);
    i = Math.max(0, Math.min(n, i));
    const r = rows[i];
    cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("visibility", "visible");
    dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(r.pl)); dot.setAttribute("visibility", "visible");
    tip.textContent = `${day(r.date)} · total ${signedTok(r.pl)} · day ${signedTok(r.day)}`;
    tip.hidden = false;
    tip.style.left = Math.max(100, Math.min(box.width - 100, x(i) / k)) + "px";
  }
  function hide() { cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); tip.hidden = true; }
  const hit = $("hit");
  hit.addEventListener("pointermove", show);
  hit.addEventListener("pointerdown", show);
  hit.addEventListener("pointerleave", hide);
}

/* ---------- render + events ---------- */
function render() {
  const focusId = document.activeElement && document.activeElement.id;
  const m = mode();
  renderNav(); renderTop(); renderStatus(); renderTape(); renderPlay(m); renderTasks(); renderMarket(m); renderRules(); renderProfile(); renderBar(m);
  drawChart();
  if (focusId) { const f = $(focusId); if (f) f.focus({ preventScroll: true }); }
}
let toastTimer;
function toast(msg, withReminder) {
  const t = $("toast");
  t.innerHTML = esc(msg) + on(withReminder, `<small>${REMIND}</small>`);
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
}
function goTo(id) {
  const el = $(id);
  if (!el) return;
  let behavior = "smooth";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) behavior = "auto";
  el.scrollIntoView({ behavior, block: "start" });
}
function updateJoinButton() {
  const btn = $("join"), err = $("name-err");
  if (btn) btn.disabled = !joinReady();
  if (err) err.hidden = ui.nameDraft.trim() === "" || NAME_RE.test(ui.nameDraft.trim());
}
function clampMore(v) {
  let x = Math.round(Number(v) / STEP) * STEP;
  if (!Number.isFinite(x)) x = MIN_MORE;
  ui.moreAmt = Math.max(MIN_MORE, x);
}

const actions = {
  join() {
    if (!joinReady()) return;
    const now = new Date().toISOString();
    store = { name: ui.nameDraft.trim(), ack: { v: RULES_VERSION, at: now }, joinedAt: now, months: {}, claims: [] };
    save();
    render();
    toast(`Welcome, ${store.name}. You have ${tok(wallet().balance)} tokens. Now pick 5 stocks.`, true);
    goTo("play");
  },
  pick(b) {
    const sym = b.dataset.sym, i = ui.sel.indexOf(sym);
    if (i >= 0) ui.sel.splice(i, 1);
    else if (ui.sel.length < PICKS) ui.sel.push(sym);
    else { toast("You already have 5 picks. Tap one of them to remove it first."); return; }
    splitEvenly(wallet().balance);
    render();
  },
  inc(b) { setAmt(b.dataset.sym, ui.alloc[b.dataset.sym] + STEP); render(); },
  dec(b) { setAmt(b.dataset.sym, ui.alloc[b.dataset.sym] - STEP); render(); },
  jumpalloc() { goTo("alloc"); },
  review() {
    if (!allocValid(wallet().balance)) return;
    ui.confirming = true;
    render();
    goTo("review-card");
  },
  edit() { ui.confirming = false; render(); goTo("alloc"); },
  lock() {
    if (!ordersOpen(Date.now())) { ui.confirming = false; render(); toast("This month's trading days are over."); return; }
    if (!allocValid(wallet().balance)) return;
    const alloc = {};
    ui.sel.forEach(s => { alloc[s] = ui.alloc[s]; });
    store.months[curMonth()] = { picks: ui.sel.slice(), buys: [{ at: new Date().toISOString(), alloc }] };
    save();
    ui.sel = []; ui.alloc = {}; ui.confirming = false;
    render();
    toast("Picks locked in. Check back after the market closes.", true);
    goTo("play");
  },
  moresym(b) { ui.more = b.dataset.sym; ui.confirmMore = false; render(); },
  moreinc() { clampMore(ui.moreAmt + STEP); render(); },
  moredec() { clampMore(ui.moreAmt - STEP); render(); },
  morereview() {
    if (ui.moreAmt > wallet().balance) return;
    ui.confirmMore = true;
    render();
    goTo("review-card");
  },
  cancelmore() { ui.confirmMore = false; render(); goTo("buymore"); },
  more() {
    const order = store.months[curMonth()];
    if (!order || !ordersOpen(Date.now())) { ui.confirmMore = false; render(); toast("This month's trading days are over."); return; }
    if (ui.moreAmt < MIN_MORE || ui.moreAmt > wallet().balance) return;
    order.buys.push({ at: new Date().toISOString(), alloc: { [ui.more]: ui.moreAmt } });
    save();
    const sym = ui.more, amt = ui.moreAmt;
    ui.more = null; ui.confirmMore = false; ui.moreAmt = 50;
    render();
    toast(`Order placed: ${amt} tokens of ${sym}.`, true);
    goTo("play");
  },
  copy() {
    const inp = $("share-text");
    const fallback = () => { inp.focus(); inp.select(); toast("Text selected. Copy it with Ctrl+C or a long press."); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).then(() => toast("Copied. Paste it in your class chat."), fallback);
    else fallback();
  },
  editname() { ui.editName = true; ui.confirmReset = false; render(); const f = $("edit-name"); if (f) f.focus(); },
  savename() {
    const v = $("edit-name").value.trim();
    if (!NAME_RE.test(v)) { toast("Use letters only, 2 to 30 characters."); return; }
    store.name = v; save(); ui.editName = false; render(); toast("Name updated.");
  },
  reset() { ui.confirmReset = true; ui.editName = false; render(); },
  cancel() { ui.editName = false; ui.confirmReset = false; render(); },
  async doreset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    try { await clearPhotos(); } catch (e) {}
    thumbUrls.forEach(u => URL.revokeObjectURL(u));
    thumbUrls.clear();
    store = blank();
    ui = freshUi();
    render();
    toast("Your game was removed from this device.");
    goTo("play");
  }
};

async function claimTask(input) {
  const t = TASKS.find(x => x.id === input.dataset.task);
  const file = input.files && input.files[0];
  input.value = "";
  if (!t || !file) return;
  const key = periodKey(t.period, Date.now());
  if (store.claims.some(c => c.task === t.id && c.period === key)) { toast("You've already claimed this task for now."); return; }
  ui.busyTask = t.id;
  renderTasks();
  try {
    const blob = await shrink(file);
    const id = t.id + "-" + Date.now();
    await putPhoto(id, blob);
    store.claims.push({ task: t.id, period: key, at: new Date().toISOString(), photo: id });
    if (!save()) { store.claims.pop(); throw new Error("save"); }
    ui.busyTask = null;
    render();
    toast(`+${t.tokens} tokens for "${t.name}".`, true);
  } catch (e) {
    ui.busyTask = null;
    render();
    toast("That photo couldn't be saved. Try a different photo, and make sure private browsing is off.");
  }
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  if (!b || b.disabled) return;
  actions[b.dataset.act](b);
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.ack !== undefined) { ui.ack[Number(t.dataset.ack)] = t.checked; updateJoinButton(); }
  if (t.dataset.amt) { setAmt(t.dataset.amt, t.value); render(); }
  if (t.id === "more-amt") { clampMore(t.value); render(); }
  if (t.dataset.task) claimTask(t);
});
document.addEventListener("input", e => {
  if (e.target.id === "player-name") { ui.nameDraft = e.target.value; updateJoinButton(); }
});
let resizeTimer;
window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawChart, 150); });

render();
fetch("prices.json", { cache: "no-cache" })
  .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
  .then(p => { prices = p; render(); })
  .catch(() => { loadError = true; render(); });
