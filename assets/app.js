const D = window.FORGE_DATA;

const muscleChips = document.getElementById("muscleChips");
const muscleGrid = document.getElementById("muscleGrid");
let activeMuscle = D.muscles[0].id;

function renderMuscles() {
  muscleChips.innerHTML = D.muscles.map(m =>
    `<button class="chip ${m.id === activeMuscle ? "active" : ""}" data-id="${m.id}">${m.name}</button>`
  ).join("");
  muscleChips.querySelectorAll(".chip").forEach(b => {
    b.onclick = () => { activeMuscle = b.dataset.id; renderMuscles(); };
  });
  const cur = D.muscles.find(m => m.id === activeMuscle);
  muscleGrid.innerHTML = cur.exercises.map(ex => `
    <article class="card">
      <span class="tag">${ex.type}｜${ex.level}</span>
      <h3>${ex.name}</h3>
      <div class="meta">建議組次：${ex.sets}</div>
      <p class="muted">⚠️ ${ex.safety}</p>
    </article>
  `).join("");
}
renderMuscles();

document.getElementById("suppGrid").innerHTML = D.supplements.map(s => `
  <article class="card">
    <span class="tag">${s.tag}</span>
    <h3>${s.name}</h3>
    <div class="meta">常見劑量：${s.dose}</div>
    <p class="muted">${s.desc}</p>
  </article>
`).join("");

let currentPlan = { breakfast: null, lunch: null, dinner: null, snack: null };
const MEAL_LABELS = { breakfast: "早餐", lunch: "午餐", dinner: "晚餐", snack: "練後點心" };

function pickRandom(arr, excludeName) {
  const pool = arr.length > 1 ? arr.filter(x => x.name !== excludeName) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateDayPlan() {
  ["breakfast", "lunch", "dinner", "snack"].forEach(k => {
    currentPlan[k] = pickRandom(D.meals[k], currentPlan[k]?.name);
  });
  renderMeals();
}

window.rerollMeal = function(key) {
  currentPlan[key] = pickRandom(D.meals[key], currentPlan[key]?.name);
  renderMeals();
};

function renderMeals() {
  const targetKcal = Number(document.getElementById("targetKcal").value) || 2300;
  const targetP = Number(document.getElementById("targetP").value) || 130;
  const grid = document.getElementById("mealGrid");
  let sumK = 0, sumP = 0, sumC = 0, sumF = 0;

  grid.innerHTML = ["breakfast", "lunch", "dinner", "snack"].map(k => {
    const m = currentPlan[k];
    sumK += m.kcal; sumP += m.p; sumC += m.c; sumF += m.f;
    return `
      <div class="meal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="tag">${MEAL_LABELS[k]}</span>
          <button class="chip" style="padding:4px 10px;font-size:0.78rem;" onclick="rerollMeal('${k}')">換這餐 ↻</button>
        </div>
        <h3>${m.name}</h3>
        <div class="macro-row">
          <span>🔥 ${m.kcal} kcal</span>
          <span>🥩 P ${m.p}g</span>
          <span>🍚 C ${m.c}g</span>
          <span>🥑 F ${m.f}g</span>
        </div>
      </div>
    `;
  }).join("");

  const kPct = Math.min(100, Math.round((sumK / targetKcal) * 100));
  const pPct = Math.min(100, Math.round((sumP / targetP) * 100));
  document.getElementById("mealSummary").innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:16px;">
      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.88rem;"><strong>總熱量</strong><span>${sumK} / ${targetKcal} kcal (${kPct}%)</span></div>
        <div class="bar"><div class="bar-fill" style="width:${kPct}%"></div></div>
      </div>
      <div>
        <div style="display:flex;justify-content:space-between;font-size:0.88rem;"><strong>總蛋白質</strong><span>${sumP} / ${targetP} g (${pPct}%)</span></div>
        <div class="bar"><div class="bar-fill" style="width:${pPct}%"></div></div>
      </div>
      <div style="font-size:0.9rem;color:var(--muted);align-self:center;">
        碳水化合物：<strong style="color:var(--text)">${sumC}g</strong>｜脂肪：<strong style="color:var(--text)">${sumF}g</strong>
      </div>
    </div>
  `;
}
document.getElementById("genMealBtn").onclick = generateDayPlan;
document.getElementById("targetKcal").onchange = renderMeals;
document.getElementById("targetP").onchange = renderMeals;
generateDayPlan();

const chatLog = document.getElementById("chatLog");
const kbDocs = [
  ...D.muscles.flatMap(m => m.exercises.map(e => ({ title: `${m.name}－${e.name}`, text: `${e.name} ${e.type} ${e.level} 組次${e.sets}。安全提醒：${e.safety}` }))),
  ...D.supplements.map(s => ({ title: `補劑－${s.name}`, text: `${s.name} 劑量：${s.dose}。${s.desc}` }))
];
const SYNONYMS = {
  "胸": ["胸", "臥推", "夾胸", "chest"], "背": ["背", "划船", "下拉", "back"],
  "腿": ["腿", "深蹲", "蹲舉", "硬舉", "rdl"], "肩": ["肩", "側平舉", "肩推", "臉拉"],
  "肌酸": ["肌酸", "creatine", "atp"], "蛋白": ["蛋白", "乳清", "whey", "增肌"]
};

function smartSearch(q) {
  const ql = q.toLowerCase();
  const expanded = new Set([ql]);
  Object.values(SYNONYMS).forEach(group => {
    if (group.some(w => ql.includes(w))) group.forEach(w => expanded.add(w));
  });
  return kbDocs.map(doc => {
    const dl = (doc.title + " " + doc.text).toLowerCase();
    let score = 0;
    expanded.forEach(tok => { if (tok.length > 0 && dl.includes(tok)) score += tok === ql ? 6 : 2; });
    return { doc, score };
  }).sort((a, b) => b.score - a.score).filter(x => x.score > 0).slice(0, 3);
}

function addMsg(txt, who = "ai") {
  const el = document.createElement("div");
  el.className = `msg ${who}`; el.textContent = txt;
  chatLog.appendChild(el); chatLog.scrollTop = chatLog.scrollHeight;
}
addMsg("嗨！我是 FORGE FIT 升級版 AI 教練。試著問我：肌酸怎麼吃？臥推怎麼避免肩夾擠？想練背推薦什麼動作？");

document.getElementById("chatForm").onsubmit = async (e) => {
  e.preventDefault();
  const inp = document.getElementById("chatInput");
  const q = inp.value.trim(); if (!q) return;
  addMsg(q, "user"); inp.value = "";

  const hits = smartSearch(q);
  const key = document.getElementById("groqKey").value.trim();
  if (!key) {
    if (!hits.length) return addMsg("知識庫目前沒找到直接符合的項目，你可以換個關鍵字（例如：胸、背、腿、肌酸、乳清）！");
    addMsg("【本地智慧檢索結果】\n" + hits.map((h, i) => `${i + 1}. ${h.doc.title}\n   ${h.doc.text}`).join("\n\n"));
    return;
  }
  addMsg("生成中...", "ai");
  const pending = chatLog.lastElementChild;
  try {
    const ctx = hits.map(h => `- ${h.doc.title}: ${h.doc.text}`).join("\n");
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({ model: "llama-3.3-70b-versatile", messages: [{ role: "system", content: `依據以下資料用繁體中文回答：\n${ctx}` }, { role: "user", content: q }] })
    });
    const j = await r.json();
    pending.textContent = j.choices?.[0]?.message?.content || "API 回應異常，請檢查 Key。";
  } catch { pending.textContent = "連線失敗，請改用本地檢索模式。"; }
};

let gameMode = "myth", gScore = 0, gCombo = 1, gIdx = 0;
const canvas = document.getElementById("fxCanvas"), ctx = canvas.getContext("2d");
let pts = [];
function burst(color) {
  const r = canvas.getBoundingClientRect();
  canvas.width = r.width; canvas.height = r.height;
  for (let i = 0; i < 26; i++) {
    const a = (Math.PI * 2 * i) / 26 + Math.random() * 0.2;
    const s = 2 + Math.random() * 4.5;
    pts.push({ x: r.width / 2, y: r.height / 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color });
  }
}
(function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pts = pts.filter(p => p.life > 0.03);
  pts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.life *= 0.93; ctx.globalAlpha = p.life; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); });
  requestAnimationFrame(tick);
})();

function updateGameHud() {
  document.getElementById("gHud").textContent = `分數：${gScore}｜Combo x${gCombo}`;
}
function renderGame() {
  const qEl = document.getElementById("gQ");
  const optsEl = document.getElementById("gOpts");
  const fbEl = document.getElementById("gFb");
  fbEl.textContent = "";
  if (gameMode === "myth") {
    const item = D.quizMyth[gIdx % D.quizMyth.length];
    qEl.textContent = `【迷思快答】${item.q}`;
    optsEl.innerHTML = `<button class="opt-btn" data-v="true">⭕ 正確</button><button class="opt-btn" data-v="false">❌ 迷思／錯誤</button>`;
    optsEl.querySelectorAll("button").forEach(b => b.onclick = () => {
      const ok = (b.dataset.v === "true") === item.ans;
      if (ok) { gScore += 20 * gCombo; gCombo++; burst("#a3e635"); fbEl.textContent = `✅ 答對！${item.exp}`; }
      else { gCombo = 1; burst("#fb7185"); fbEl.textContent = `❌ 答錯！${item.exp}`; }
      updateGameHud(); gIdx++; setTimeout(renderGame, 1100);
    });
  } else {
    const pair = D.comparePairs[gIdx % D.comparePairs.length];
    qEl.textContent = `【熱量／蛋白對決】${pair.q}`;
    optsEl.innerHTML = `<button class="opt-btn" data-side="a">🍽️ ${pair.a.name}</button><button class="opt-btn" data-side="b">🍽️ ${pair.b.name}</button>`;
    optsEl.querySelectorAll("button").forEach(b => b.onclick = () => {
      const winA = pair.metric === "protein" ? pair.a.p > pair.b.p : pair.a.kcal < pair.b.kcal;
      const ok = (b.dataset.side === "a") === winA;
      const info = `${pair.a.name}(${pair.a.kcal}kcal / P${pair.a.p}g) vs ${pair.b.name}(${pair.b.kcal}kcal / P${pair.b.p}g)`;
      if (ok) { gScore += 25 * gCombo; gCombo++; burst("#22d3ee"); fbEl.textContent = `🔥 答對！${info}`; }
      else { gCombo = 1; burst("#fb7185"); fbEl.textContent = `💥 猜錯了！${info}`; }
      updateGameHud(); gIdx++; setTimeout(renderGame, 1200);
    });
  }
}
document.getElementById("modeMyth").onclick = () => { gameMode = "myth"; gIdx = 0; renderGame(); };
document.getElementById("modeCompare").onclick = () => { gameMode = "compare"; gIdx = 0; renderGame(); };
renderGame();
