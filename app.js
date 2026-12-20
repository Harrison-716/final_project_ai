const D = window.FORGE_DATA || {};

/* 1. 肌群資料庫 */
const muscleChips = document.getElementById("muscleChips");
const muscleGrid = document.getElementById("muscleGrid");
let activeMuscle = D.muscles?.[0]?.id || "chest";

function renderMuscles() {
  if (!muscleChips || !muscleGrid || !Array.isArray(D.muscles)) return;
  muscleChips.innerHTML = D.muscles.map(m =>
    `<button class="chip ${m.id === activeMuscle ? "active" : ""}" data-id="${m.id}">${m.name}</button>`
  ).join("");
  muscleChips.querySelectorAll(".chip").forEach(b => {
    b.onclick = () => { activeMuscle = b.dataset.id; renderMuscles(); };
  });
  const cur = D.muscles.find(m => m.id === activeMuscle) || D.muscles[0];
  muscleGrid.innerHTML = (cur?.exercises || []).map(ex => `
    <article class="card">
      <span class="tag">${ex.type}｜${ex.level}</span>
      <h3>${ex.name}</h3>
      <div class="meta">建議組次：${ex.sets}</div>
      <p class="muted">⚠️ ${ex.safety}</p>
    </article>
  `).join("");
}
renderMuscles();

const suppGrid = document.getElementById("suppGrid");
if (suppGrid && Array.isArray(D.supplements)) {
  suppGrid.innerHTML = D.supplements.map(s => `
    <article class="card">
      <span class="tag">${s.tag}</span>
      <h3>${s.name}</h3>
      <div class="meta">常見劑量：${s.dose}</div>
      <p class="muted">${s.desc}</p>
    </article>
  `).join("");
}

/* 2. 隨機一日三餐＋點心 */
let currentPlan = { breakfast: null, lunch: null, dinner: null, snack: null };
const MEAL_LABELS = { breakfast: "早餐", lunch: "午餐", dinner: "晚餐", snack: "練後點心" };

function pickRandom(arr, excludeName) {
  if (!Array.isArray(arr) || !arr.length) return { name: "未設定", kcal: 0, p: 0, c: 0, f: 0 };
  const pool = arr.length > 1 ? arr.filter(x => x.name !== excludeName) : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateDayPlan() {
  if (!D.meals) return;
  ["breakfast", "lunch", "dinner", "snack"].forEach(k => {
    currentPlan[k] = pickRandom(D.meals[k], currentPlan[k]?.name);
  });
  renderMeals();
}

window.rerollMeal = function(key) {
  if (!D.meals?.[key]) return;
  currentPlan[key] = pickRandom(D.meals[key], currentPlan[key]?.name);
  renderMeals();
};

function renderMeals() {
  const grid = document.getElementById("mealGrid");
  const summary = document.getElementById("mealSummary");
  if (!grid || !summary || !currentPlan.breakfast) return;
  const targetKcal = Number(document.getElementById("targetKcal")?.value) || 2300;
  const targetP = Number(document.getElementById("targetP")?.value) || 130;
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
  summary.innerHTML = `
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
document.getElementById("genMealBtn")?.addEventListener("click", generateDayPlan);
document.getElementById("targetKcal")?.addEventListener("change", renderMeals);
document.getElementById("targetP")?.addEventListener("change", renderMeals);
generateDayPlan();

/* 3. 升級版語意 RAG 教練（v2.7：自動偵測 Groq 可用模型＋失敗自動切換） */
const BUILD_TAG = "v2.8-final";
const chatLog = document.getElementById("chatLog");
const groqKeyInput = document.getElementById("groqKey");
const groqModelSelect = document.getElementById("groqModel");

let cachedGroqModels = null;
let cachedKeyForModels = "";

async function fetchAvailableGroqModels(key, force = false) {
  if (!key) return [];
  if (!force && cachedGroqModels && cachedKeyForModels === key) {
    return cachedGroqModels;
  }
  const r = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { "Authorization": `Bearer ${key}` }
  });
  if (!r.ok) return [];
  const j = await r.json().catch(() => ({}));
  const ids = (j.data || [])
    .map(m => m.id)
    .filter(id => id && !/whisper|guard|tts|audio|embedding|safeguard/i.test(id));
  cachedGroqModels = ids;
  cachedKeyForModels = key;
  return ids;
}

async function populateModelSelect(key, force = false) {
  if (!groqModelSelect || !key) return;
  const ids = await fetchAvailableGroqModels(key, force);
  if (!ids.length) return;
  const current = groqModelSelect.value;
  const preferred = ids.filter(id => /llama|qwen|deepseek|gemma|mixtral/i.test(id));
  const list = preferred.length ? preferred : ids;
  groqModelSelect.innerHTML = [
    `<option value="auto">自動偵測 (${list[0]})</option>`,
    ...list.slice(0, 20).map(id => `<option value="${id}">${id}</option>`)
  ].join("");
  if ([...groqModelSelect.options].some(o => o.value === current)) {
    groqModelSelect.value = current;
  }
}

document.getElementById("refreshModelsBtn")?.addEventListener("click", async () => {
  const key = (groqKeyInput?.value || "").trim();
  if (!key) return addMsg("請先輸入 Groq API Key 再偵測模型。");
  addMsg("正在查詢帳號可用的 Groq 模型...", "ai");
  const ids = await fetchAvailableGroqModels(key, true);
  if (!ids.length) {
    addMsg("無法取得模型清單，請確認 Key 是否有效。");
    return;
  }
  await populateModelSelect(key, true);
  addMsg(`已偵測到 ${ids.length} 個可用模型，前幾個為：${ids.slice(0, 6).join(", ")}`);
});

document.getElementById("clearKeyBtn")?.addEventListener("click", () => {
  if (groqKeyInput) groqKeyInput.value = "";
  cachedGroqModels = null;
  cachedKeyForModels = "";
  addMsg("已清除 API Key，目前為本地智慧檢索模式。");
});

const kbDocs = [
  ...(D.muscles || []).flatMap(m => (m.exercises || []).map(e => ({ title: `${m.name}－${e.name}`, text: `${e.name} ${e.type} ${e.level} 組次${e.sets}。安全提醒：${e.safety}` }))),
  ...(D.supplements || []).map(s => ({ title: `補劑－${s.name}`, text: `${s.name} 劑量：${s.dose}。${s.desc}` })),
  { title: "訓練菜單－PPL（推／拉／腿）", text: "Push（推）：平板啞鈴臥推、上斜臥推、蝴蝶機夾胸、啞鈴肩推、側平舉、三頭下壓、過頭三頭伸展。Pull（拉）：滑輪下拉、坐姿划船、俯身划船、臉拉、二頭彎舉。Legs（腿）：背蹲舉或腿推、RDL、分腿蹲、核心棒式。每週建議 3–6 練，留足睡眠恢復。" },
  { title: "訓練原則－漸進式超負荷", text: "增肌期可先穩定動作控制，再循序增加重量、次數或總訓練量，搭配每日每公斤體重 1.6–2.2g 蛋白質。" }
];
const SYNONYMS = {
  "胸": ["胸", "臥推", "夾胸", "chest"],
  "背": ["背", "划船", "下拉", "back"],
  "腿": ["腿", "深蹲", "蹲舉", "硬舉", "rdl"],
  "肩": ["肩", "側平舉", "肩推", "臉拉"],
  "手臂": ["手", "二頭", "三頭", "彎舉", "下壓"],
  "核心": ["核心", "腹", "棒式", "死蟲", "抬腿"],
  "肌酸": ["肌酸", "creatine", "atp"],
  "蛋白": ["蛋白", "乳清", "whey", "增肌", "減脂"],
  "菜單": ["菜單", "課表", "計畫", "計劃", "怎麼練", "ppl", "推拉腿", "訓練菜單", "訓練"]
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
  if (!chatLog) return;
  const el = document.createElement("div");
  el.className = `msg ${who}`; el.textContent = txt;
  chatLog.appendChild(el); chatLog.scrollTop = chatLog.scrollHeight;
}
addMsg(`[${BUILD_TAG}] 嗨！我是 FORGE FIT AI 教練。不填 Key 可直接查「訓練菜單／肌酸／練背」；填 Key 會自動偵測可用的 Groq 模型。`);

document.getElementById("chatForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const inp = document.getElementById("chatInput");
  const q = (inp?.value || "").trim();
  if (!q) { addMsg("請先輸入問題再送出。"); return; }
  addMsg(q, "user");
  inp.value = "";

  const hits = smartSearch(q);
  const key = (groqKeyInput?.value || "").trim();

  if (!key) {
    if (!hits.length) return addMsg("知識庫目前沒找到直接符合的項目，你可以換個關鍵字（例如：訓練菜單、胸、背、腿、肌酸、乳清）！");
    addMsg("【本地智慧檢索結果】\n" + hits.map((h, i) => `${i + 1}. ${h.doc.title}\n   ${h.doc.text}`).join("\n\n"));
    return;
  }

  addMsg("呼叫 Groq API 中...", "ai");
  const pending = chatLog.lastElementChild;

  try {
    const ctx = hits.length
      ? hits.map(h => `- ${h.doc.title}: ${h.doc.text}`).join("\n")
      : "（知識庫無直接命中，請以科學化健身知識簡短回答）";

    const selectedModel = groqModelSelect?.value || "auto";
    let candidates = [];
    if (selectedModel !== "auto") {
      candidates = [selectedModel];
    } else {
      const liveIds = await fetchAvailableGroqModels(key);
      if (liveIds.length) await populateModelSelect(key);
      candidates = [
        ...liveIds.filter(id => /llama-3\.3|llama-3\.1|qwen|gemma/i.test(id)),
        ...liveIds,
        "llama-3.1-8b-instant",
        "llama-3.3-70b-versatile"
      ];
      candidates = [...new Set(candidates)];
    }

    let lastErr = "";
    for (const model of candidates) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${key}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: `你是 FORGE FIT 健身教練，請依據以下資料用繁體中文簡潔回答：\n${ctx}` },
            { role: "user", content: q }
          ]
        })
      });
      const text = await r.text();
      let j = {};
      try { j = JSON.parse(text); } catch {}

      if (r.ok) {
        const reply = j.choices?.[0]?.message?.content;
        if (reply) {
          pending.textContent = `${reply}\n\n（模型：${model}）`;
          return;
        }
      }

      const errMsg = j?.error?.message || text.slice(0, 200) || `HTTP ${r.status}`;
      lastErr = `[${model}] HTTP ${r.status}：${errMsg}`;
      if (!/does not exist|decommissioned|no access/i.test(errMsg)) {
        break;
      }
    }

    pending.textContent = `Groq API 錯誤：${lastErr}\n（可點上方「偵測模型」改選帳號可用模型，或清空 Key 改用本地檢索）`;
  } catch (err) {
    pending.textContent = `連線失敗：${err?.message || err}，請改用本地檢索模式。`;
  }
});

/* 4. 復古電腦課「知識敵機射擊」小遊戲（平衡節奏：約 1.5 分鐘壓迫感） */
const canvas = document.getElementById("shooterCanvas");
const ctx = canvas?.getContext("2d");
const promptEl = document.getElementById("shooterPrompt");
const toastEl = document.getElementById("shooterToast");

function drawRoundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

const FALLBACK_WAVES = [
  {
    q: "Q1. 肌酸一水合物最常見的日常維持劑量是？",
    options: [
      { text: "3–5 g/天", correct: true },
      { text: "20 g/天", correct: false },
      { text: "只練腿吃", correct: false },
      { text: "0.1 g/天", correct: false }
    ],
    explain: "ISSN 建議每日 3–5g 維持肌酸飽和。"
  }
];

let bestScore = Number(localStorage.getItem("forge_shooter_best") || 0);
let gameState = {
  running: false, paused: false, gameOver: false,
  score: 0, combo: 1, lives: 3, wave: 1,
  playerX: (canvas?.width || 960) / 2,
  playerY: (canvas?.height || 520) - 46,
  keys: { left: false, right: false, fire: false },
  lastShot: 0, bullets: [], enemies: [], particles: [], floatingTexts: [],
  stars: Array.from({ length: 48 }, () => ({
    x: Math.random() * (canvas?.width || 960),
    y: Math.random() * (canvas?.height || 520),
    s: 1 + Math.random() * 2.2,
    v: 0.5 + Math.random() * 1.4
  })),
  currentWaveData: null, waveIdx: 0
};

function syncHud() {
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set("hudScore", `積分：${gameState.score}`);
  set("hudBest", `最高分：${bestScore}`);
  set("hudCombo", `Combo：x${gameState.combo}`);
  set("hudLives", `裝甲：${"❤️".repeat(Math.max(0, gameState.lives)) || "💀"}`);
  set("hudWave", `波次：${gameState.wave}`);
}

function spawnWave() {
  const waves = Array.isArray(D.shooterWaves) && D.shooterWaves.length ? D.shooterWaves : FALLBACK_WAVES;
  const wData = waves[gameState.waveIdx % waves.length];
  gameState.currentWaveData = wData;
  if (promptEl) promptEl.textContent = `🎯 ${wData.q}（擊落正確敵機拿高分，打錯扣裝甲並重置 Combo！）`;

  const shuffled = [...wData.options].sort(() => Math.random() - 0.5);
  const margin = 75;
  const span = (canvas.width - margin * 2) / shuffled.length;
  gameState.enemies = shuffled.map((opt, idx) => ({
    x: margin + span * (idx + 0.5),
    y: 78 + (idx % 2) * 34,
    w: 180, h: 52,
    // 水平巡航適度加速，保持可瞄準性
    vx: (idx % 2 === 0 ? 1 : -1) * Math.min(2.6, 0.95 + gameState.wave * 0.14),
    text: opt.text,
    correct: opt.correct
  }));
}

function startShooter() {
  if (!canvas || !ctx) return;
  gameState.running = true; gameState.paused = false; gameState.gameOver = false;
  gameState.score = 0; gameState.combo = 1; gameState.lives = 3; gameState.wave = 1; gameState.waveIdx = 0;
  gameState.bullets = []; gameState.particles = []; gameState.floatingTexts = [];
  gameState.playerX = canvas.width / 2;
  syncHud();
  spawnWave();
  if (toastEl) toastEl.textContent = "🚀 戰機已升空！瞄準正確知識敵機開火！";
}

function addExplosion(x, y, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const sp = 1.5 + Math.random() * 4.5;
    gameState.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
  }
}

function fireBullet(targetX = null) {
  const now = performance.now();
  if (now - gameState.lastShot < 220) return;
  gameState.lastShot = now;
  let vx = 0, vy = -8.5;
  if (targetX !== null) {
    const dx = targetX - gameState.playerX;
    const dy = 110 - gameState.playerY;
    const len = Math.hypot(dx, dy) || 1;
    vx = (dx / len) * 9.5;
    vy = (dy / len) * 9.5;
  }
  gameState.bullets.push({ x: gameState.playerX, y: gameState.playerY - 18, vx, vy });
}

function handleEnemyHit(enemy, idx) {
  if (enemy.correct) {
    const gain = 100 * gameState.combo;
    gameState.score += gain;
    gameState.combo = Math.min(8, gameState.combo + 1);
    if (gameState.score > bestScore) {
      bestScore = gameState.score;
      localStorage.setItem("forge_shooter_best", String(bestScore));
    }
    addExplosion(enemy.x, enemy.y, "#a3e635", 26);
    gameState.floatingTexts.push({ x: enemy.x, y: enemy.y, txt: `+${gain} HIT!`, color: "#a3e635", life: 1 });
    if (toastEl) toastEl.textContent = `✅ 擊落正確敵機！${gameState.currentWaveData?.explain || ""}`;
    gameState.wave++; gameState.waveIdx++;
    gameState.enemies = [];
    syncHud();
    setTimeout(() => { if (gameState.running && !gameState.gameOver) spawnWave(); }, 650);
  } else {
    gameState.lives--; gameState.combo = 1;
    addExplosion(enemy.x, enemy.y, "#fb7185", 22);
    gameState.floatingTexts.push({ x: enemy.x, y: enemy.y, txt: "WRONG! -1 HP", color: "#fb7185", life: 1 });
    if (toastEl) toastEl.textContent = `💥 打錯敵機（「${enemy.text}」不是正確答案）！裝甲 -1`;
    gameState.enemies.splice(idx, 1);
    syncHud();
    if (gameState.lives <= 0) {
      gameState.gameOver = true; gameState.running = false;
      if (promptEl) promptEl.textContent = `🏁 戰機墜毀！最終積分：${gameState.score}（最高分：${bestScore}）— 按「出擊 / 重新開始」再戰！`;
    }
  }
}

function updateGame() {
  if (!canvas) return;
  gameState.stars.forEach(st => {
    st.y += st.v;
    if (st.y > canvas.height) { st.y = 0; st.x = Math.random() * canvas.width; }
  });
  if (!gameState.running || gameState.paused || gameState.gameOver) return;

  const speed = 6.5;
  if (gameState.keys.left) gameState.playerX -= speed;
  if (gameState.keys.right) gameState.playerX += speed;
  gameState.playerX = Math.max(36, Math.min(canvas.width - 36, gameState.playerX));
  if (gameState.keys.fire) fireBullet();

  // 下沉速度調校：第 1 波約 13 秒壓線，隨波次加速並設上限避免無法遊玩（整局約 1.5 分鐘節奏）
  const dropSpeed = Math.min(1.15, 0.36 + gameState.wave * 0.085);
  gameState.enemies.forEach(en => {
    en.x += en.vx;
    en.y += dropSpeed;
    if (en.x - en.w / 2 < 16 || en.x + en.w / 2 > canvas.width - 16) en.vx *= -1;
    if (en.y + en.h / 2 >= gameState.playerY - 26) {
      en.y = 75; gameState.lives--; gameState.combo = 1;
      syncHud();
      if (toastEl) toastEl.textContent = "⚠️ 敵機突破防線！裝甲 -1";
      if (gameState.lives <= 0) {
        gameState.gameOver = true; gameState.running = false;
        if (promptEl) promptEl.textContent = `🏁 防線失守！最終積分：${gameState.score} — 按「出擊 / 重新開始」再戰！`;
      }
    }
  });

  for (let i = gameState.bullets.length - 1; i >= 0; i--) {
    const b = gameState.bullets[i];
    b.x += b.vx; b.y += b.vy;
    if (b.y < -20 || b.x < -20 || b.x > canvas.width + 20) { gameState.bullets.splice(i, 1); continue; }
    let hit = false;
    for (let j = gameState.enemies.length - 1; j >= 0; j--) {
      const en = gameState.enemies[j];
      if (Math.abs(b.x - en.x) < en.w / 2 && Math.abs(b.y - en.y) < en.h / 2) {
        gameState.bullets.splice(i, 1);
        handleEnemyHit(en, j);
        hit = true; break;
      }
    }
    if (hit) break;
  }

  gameState.particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.life *= 0.93; });
  gameState.particles = gameState.particles.filter(p => p.life > 0.05);
  gameState.floatingTexts.forEach(f => { f.y -= 1.1; f.life *= 0.95; });
  gameState.floatingTexts = gameState.floatingTexts.filter(f => f.life > 0.05);
}

function drawGame() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#060b14";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#bae6fd";
  gameState.stars.forEach(st => {
    ctx.globalAlpha = 0.55;
    ctx.fillRect(st.x, st.y, st.s, st.s);
  });
  ctx.globalAlpha = 1;

  gameState.enemies.forEach(en => {
    ctx.save();
    ctx.fillStyle = "#162033";
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    drawRoundRect(ctx, en.x - en.w / 2, en.y - en.h / 2, en.w, en.h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a3e635";
    ctx.fillRect(en.x - 18, en.y - en.h / 2 - 6, 36, 6);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 15px 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(en.text, en.x, en.y);
    ctx.restore();
  });

  ctx.fillStyle = "#a3e635";
  gameState.bullets.forEach(b => {
    drawRoundRect(ctx, b.x - 3, b.y - 10, 6, 18, 3);
    ctx.fill();
  });

  const px = gameState.playerX, py = gameState.playerY;
  ctx.save();
  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.moveTo(px, py - 24);
  ctx.lineTo(px + 24, py + 16);
  ctx.lineTo(px, py + 8);
  ctx.lineTo(px - 24, py + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#a3e635";
  ctx.fillRect(px - 4, py - 12, 8, 14);
  ctx.restore();

  gameState.particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  gameState.floatingTexts.forEach(f => {
    ctx.globalAlpha = f.life;
    ctx.fillStyle = f.color;
    ctx.font = "bold 18px 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(f.txt, f.x, f.y);
  });
  ctx.globalAlpha = 1;
}

function loop() {
  try {
    updateGame();
    drawGame();
  } catch (err) {
    console.error(err);
    if (toastEl) toastEl.textContent = "遊戲渲染發生錯誤：" + err.message;
  }
  requestAnimationFrame(loop);
}

syncHud();
drawGame();
loop();

document.getElementById("startShooterBtn")?.addEventListener("click", startShooter);
document.getElementById("pauseShooterBtn")?.addEventListener("click", () => {
  if (!gameState.running) return;
  gameState.paused = !gameState.paused;
  if (toastEl) toastEl.textContent = gameState.paused ? "⏸ 已暫停" : "▶ 繼續作戰";
});

window.addEventListener("keydown", e => {
  if (["ArrowLeft", "ArrowRight", "Space", " "].includes(e.key)) e.preventDefault();
  if (e.key === "ArrowLeft") gameState.keys.left = true;
  if (e.key === "ArrowRight") gameState.keys.right = true;
  if (e.key === " " || e.code === "Space") gameState.keys.fire = true;
});
window.addEventListener("keyup", e => {
  if (e.key === "ArrowLeft") gameState.keys.left = false;
  if (e.key === "ArrowRight") gameState.keys.right = false;
  if (e.key === " " || e.code === "Space") gameState.keys.fire = false;
});

canvas?.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  gameState.playerX = (e.clientX - rect.left) * scaleX;
});
canvas?.addEventListener("click", e => {
  if (!gameState.running) { startShooter(); return; }
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const clickX = (e.clientX - rect.left) * scaleX;
  gameState.playerX = clickX;
  fireBullet(clickX);
});

const btnLeft = document.getElementById("btnLeft");
const btnRight = document.getElementById("btnRight");
const btnFire = document.getElementById("btnFire");
if (btnLeft) { btnLeft.onpointerdown = () => gameState.keys.left = true; btnLeft.onpointerup = btnLeft.onpointerleave = () => gameState.keys.left = false; }
if (btnRight) { btnRight.onpointerdown = () => gameState.keys.right = true; btnRight.onpointerup = btnRight.onpointerleave = () => gameState.keys.right = false; }
if (btnFire) { btnFire.onclick = () => { if (!gameState.running) startShooter(); else fireBullet(); }; }


/* 0. v2.8 個人化一週訓練與營養規劃器 */
let lastCalculatedPlan = null;

const WEEKLY_TEMPLATES = {
  bulk: {
    label: "增肌取向（PPL 推拉腿＋漸進式超負荷）",
    sleep: "7.5–9 小時／晚",
    sleepTip: "重訓後深層睡眠有助於肌肉修復與生長激素分泌，建議固定就寢時間。",
    waterPerKg: 38,
    supp: (w) => [
      `乳清蛋白 (Whey)：每日缺口補 1 匙（約 25–30g 蛋白），練後或早餐搭配皆可。`,
      `肌酸一水合物 (Creatine)：每日固定 3–5g（體重 ${w}kg 維持飽和即可），記得多喝水。`,
      `咖啡因（選配）：練前 30–60 分鐘 ${Math.round(w * 2.5)}–${Math.round(w * 4)}mg（約 1–2 杯美式），傍晚後避免影響睡眠。`,
      `綜合維他命／魚油（選配）：隨餐補充協助微營養素與發炎平衡。`
    ],
    days: [
      { day: "週一｜Push（推）", focus: "胸・肩・三頭", items: ["槓鈴／啞鈴平板臥推 4×6–10", "上斜啞鈴臥推 3×8–12", "蝴蝶機夾胸 3×12–15", "啞鈴坐姿肩推 3×8–12", "啞鈴側平舉 4×12–15", "繩索三頭下壓 3×10–15"] },
      { day: "週二｜Pull（拉）", focus: "背・後三角・二頭", items: ["滑輪寬握下拉 4×8–12", "坐姿划船 4×10–12", "單臂啞鈴划船 3×10–12／邊", "繩索臉拉 3×12–15", "啞鈴交替彎舉 3×10–12", "上斜啞鈴彎舉 3×10–12"] },
      { day: "週三｜Legs（腿＋核心）", focus: "股四頭・後側鏈・核心", items: ["槓鈴背蹲舉／腿推 4×6–10", "羅馬尼亞硬舉 (RDL) 3×8–12", "保加利亞分腿蹲 3×8–12／邊", "棒式 (Plank) 3×45–60 秒", "死蟲式 3×10／邊"] },
      { day: "週四｜主動恢復日", focus: "伸展・低強度活動", rest: true, items: ["快走 20–30 分鐘或輕鬆騎飛輪", "胸／髖屈肌／胸椎活動度伸展 15 分鐘", "補齊當日蛋白質與水分"] },
      { day: "週五｜Upper（上肢強化）", focus: "胸背容量・肩臂", items: ["上斜啞鈴臥推 4×8–12", "槓鈴俯身划船 4×6–10", "雙槓臂屈伸（偏胸）3×8–12", "反向蝴蝶機飛鳥 3×12–15", "啞鈴側平舉 3×12–15", "過頭繩索三頭伸展 3×10–12"] },
      { day: "週六｜Lower（下肢＋核心）", focus: "腿部容量・抗旋核心", items: ["腿推機 4×10–12", "羅馬尼亞硬舉 3×8–12", "保加利亞分腿蹲 3×10／邊", "懸吊抬腿 3×10–15", "帕洛夫抗旋轉推 3×12／邊"] },
      { day: "週日｜完全休息", focus: "睡眠修復・備餐", rest: true, items: ["充足睡眠並整理本週訓練重量紀錄", "規劃下週食材與便當採買"] }
    ]
  },
  cut: {
    label: "減脂取向（保肌重訓＋高效率有氧）",
    sleep: "7.5–9 小時／晚",
    sleepTip: "熱量赤字期間睡不足 7 小時會提高飢餓素並增加肌肉流失風險，務必優先顧好睡眠。",
    waterPerKg: 42,
    supp: (w) => [
      `乳清蛋白 (Whey)：減脂期蛋白質拉高更有飽足感，缺口時補 1–2 匙分離式乳清。`,
      `肌酸一水合物 (Creatine)：每日 3–5g，協助維持力量與瘦體重，不會導致脂肪增加。`,
      `咖啡因（選配）：練前 ${Math.round(w * 2)}–${Math.round(w * 3.5)}mg，提升訓練精神並降低疲勞感。`,
      `電解質／膳食纖維：赤字期配合大量蔬菜與足夠飲水（避免抽筋與便祕）。`
    ],
    days: [
      { day: "週一｜全身重訓 A", focus: "胸・背・腿複合動作", items: ["槓鈴平板臥推 4×6–10", "滑輪寬握下拉 4×8–12", "腿推機 3×10–12", "啞鈴側平舉 3×12–15", "棒式 3×45 秒"] },
      { day: "週二｜Zone 2 有氧", focus: "低衝擊燃脂", items: ["快走爬坡／飛輪／慢跑 35–45 分鐘（可對話強度）", "死蟲式 3×10／邊", "下肢滾筒放鬆 10 分鐘"] },
      { day: "週三｜全身重訓 B", focus: "後側鏈・推拉", items: ["羅馬尼亞硬舉 (RDL) 4×8–10", "上斜啞鈴臥推 3×8–12", "坐姿划船 4×10–12", "繩索臉拉 3×12–15", "繩索三頭下壓 3×12–15"] },
      { day: "週四｜主動恢復日", focus: "日常步數達標", rest: true, items: ["累積日常步數 8,000–10,000 步", "肩頸與髖部伸展 15 分鐘"] },
      { day: "週五｜全身重訓 C", focus: "力量維持・核心", items: ["槓鈴背蹲舉／腿推 4×8–10", "單臂啞鈴划船 3×10–12／邊", "啞鈴坐姿肩推 3×8–12", "啞鈴交替彎舉 3×10–12", "帕洛夫抗旋轉推 3×12／邊"] },
      { day: "週六｜間歇＋中強度有氧", focus: "提升心肺與消耗", items: ["熱身 5 分鐘＋間歇快慢跑／飛輪 15 分鐘（30 秒快／60 秒慢）", "緩和快走 15 分鐘", "懸吊抬腿 3×10–12"] },
      { day: "週日｜完全休息", focus: "恢復・體重趨勢追蹤", rest: true, items: ["量測本週平均體重而非單日波動", "補足睡眠與水分，避免過度節食"] }
    ]
  },
  cardio: {
    label: "有氧健康取向（心肺耐力＋基礎肌力）",
    sleep: "7–8.5 小時／晚",
    sleepTip: "規律作息與足夠睡眠能穩定心率變異度（HRV）並降低慢性疲勞。",
    waterPerKg: 35,
    supp: (w) => [
      `乳清蛋白 (Whey)：日常飲食蛋白不足時補 1 匙即可，維持肌力與代謝健康。`,
      `電解質／運動飲料（長有氧）：連續流汗超過 60 分鐘時適度補充鈉與水分。`,
      `魚油 (Omega-3)／綜合維他命（選配）：支持心血管健康與日常營養均衡。`,
      `咖啡因（選配）：長跑或騎行前少量 ${Math.round(w * 1.5)}–${Math.round(w * 3)}mg 即可。`
    ],
    days: [
      { day: "週一｜Zone 2 基礎有氧", focus: "建立有氧底座", items: ["慢跑／飛輪／快走爬坡 35–45 分鐘", "維持可講完整句子的微喘強度", "小腿與臀部伸展 10 分鐘"] },
      { day: "週二｜基礎全身肌力 A", focus: "保護關節與核心", items: ["腿推機或徒手深蹲 3×10–12", "滑輪寬握下拉 3×10–12", "上斜啞鈴臥推 3×10–12", "死蟲式 3×10／邊", "棒式 3×45 秒"] },
      { day: "週三｜輕鬆恢復走", focus: "促進血液循環", rest: true, items: ["輕鬆散步 25–30 分鐘", "全身活動度伸展 15 分鐘"] },
      { day: "週四｜間歇心肺訓練", focus: "提升 VO2max", items: ["熱身 5 分鐘", "間歇 4–6 組（2 分鐘中高強度／2 分鐘慢走恢復）", "緩和伸展 5–10 分鐘"] },
      { day: "週五｜基礎全身肌力 B", focus: "後側鏈・姿勢矯正", items: ["羅馬尼亞硬舉 (RDL) 3×10–12", "坐姿划船 3×10–12", "繩索臉拉 3×12–15", "啞鈴側平舉 3×12–15", "帕洛夫抗旋轉推 3×10／邊"] },
      { day: "週六｜長距離中低強度", focus: "耐力與舒壓", items: ["戶外快走／慢跑／單車／游泳 50–60 分鐘", "運動後補充碳水與蛋白質"] },
      { day: "週日｜完全休息", focus: "放鬆與睡眠", rest: true, items: ["維持日常輕活動與 7–8.5 小時睡眠"] }
    ]
  }
};

function calculatePersonalPlan() {
  const sex = document.getElementById("planSex")?.value || "male";
  const age = Math.max(14, Math.min(85, Number(document.getElementById("planAge")?.value) || 19));
  const height = Math.max(130, Math.min(220, Number(document.getElementById("planHeight")?.value) || 175));
  const weight = Math.max(35, Math.min(180, Number(document.getElementById("planWeight")?.value) || 70));
  const activity = Number(document.getElementById("planActivity")?.value) || 1.55;
  const goal = document.getElementById("planGoal")?.value || "bulk";

  // Mifflin-St Jeor BMR
  const bmr = Math.round(10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161));
  const tdee = Math.round(bmr * activity);

  let targetKcal = tdee;
  let proteinPerKg = 1.8;
  let fatRatio = 0.25;
  if (goal === "bulk") {
    targetKcal = tdee + 250;
    proteinPerKg = 1.8;
    fatRatio = 0.24;
  } else if (goal === "cut") {
    targetKcal = Math.max(bmr + 100, tdee - 400);
    proteinPerKg = 2.1;
    fatRatio = 0.26;
  } else {
    targetKcal = tdee;
    proteinPerKg = 1.4;
    fatRatio = 0.28;
  }

  const proteinG = Math.round(weight * proteinPerKg);
  const fatG = Math.round((targetKcal * fatRatio) / 9);
  const carbG = Math.max(60, Math.round((targetKcal - proteinG * 4 - fatG * 9) / 4));
  const bmi = (weight / Math.pow(height / 100, 2)).toFixed(1);

  const tpl = WEEKLY_TEMPLATES[goal];
  const waterL = ((weight * tpl.waterPerKg) / 1000).toFixed(1);

  lastCalculatedPlan = { targetKcal, proteinG, carbG, fatG, waterL, bmr, tdee, bmi, goal, weight, age, height };

  const out = document.getElementById("plannerResult");
  if (!out) return;
  out.innerHTML = `
    <div class="stat-grid">
      <div class="stat-card">
        <span class="tag">推薦每日熱量</span>
        <div class="stat-val">${targetKcal} kcal</div>
        <div class="stat-sub">BMR ${bmr}｜TDEE ${tdee}｜BMI ${bmi}</div>
      </div>
      <div class="stat-card">
        <span class="tag">三大營養素</span>
        <div class="stat-val" style="font-size:1.1rem;color:var(--accent-2);">P ${proteinG}g / C ${carbG}g / F ${fatG}g</div>
        <div class="stat-sub">蛋白 ${proteinPerKg} g/kg・碳水主供訓練能量</div>
      </div>
      <div class="stat-card">
        <span class="tag">建議睡眠時間</span>
        <div class="stat-val">${tpl.sleep}</div>
        <div class="stat-sub">${tpl.sleepTip}</div>
      </div>
      <div class="stat-card">
        <span class="tag">建議飲水量</span>
        <div class="stat-val">${waterL} L / 天</div>
        <div class="stat-sub">訓練日流汗多可再多補 300–500 ml</div>
      </div>
    </div>

    <div>
      <h3 style="margin-bottom:10px;">本週推薦課表：${tpl.label}</h3>
      <div class="week-grid">
        ${tpl.days.map(d => `
          <div class="day-card ${d.rest ? "rest" : ""}">
            <span class="tag" style="font-size:0.7rem;">${d.focus}</span>
            <h4>${d.day}</h4>
            <ul>${d.items.map(it => `<li>${it}</li>`).join("")}</ul>
          </div>
        `).join("")}
      </div>
    </div>

    <div class="info-two-col">
      <div class="info-box">
        <h3>補給品攝取建議</h3>
        <ul>${tpl.supp(weight).map(s => `<li>${s}</li>`).join("")}</ul>
      </div>
      <div class="info-box">
        <h3>執行小提醒</h3>
        <ul>
          <li>每週觀察 <strong>2–3 天平均體重</strong>與訓練表現，再微調 ±150–200 kcal。</li>
          <li>重訓組數以「保留 1–3 下餘力」為原則，姿勢穩定再漸進加重量。</li>
          <li>如需搭配實際便當與點心，可直接點上方「同步熱量／蛋白到下方飲食生成器」。</li>
        </ul>
      </div>
    </div>
  `;
}

const plannerFormEl = document.getElementById("plannerForm");
if (plannerFormEl) {
  plannerFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      calculatePersonalPlan();
      const t = document.getElementById("plannerToast");
      if (t) t.textContent = "✅ 已根據你的數值更新一週課表與營養建議！";
      const resEl = document.getElementById("plannerResult");
      if (resEl) {
        resEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } catch (err) {
      console.error("planner error:", err);
      const out = document.getElementById("plannerResult");
      if (out) out.innerHTML = `<div class="info-box"><h3>計算發生錯誤</h3><p>${err?.message || err}</p></div>`;
    }
  });
}
document.getElementById("generatePlanBtn")?.addEventListener("click", () => {
  plannerFormEl?.requestSubmit ? plannerFormEl.requestSubmit() : calculatePersonalPlan();
});

document.getElementById("syncMealTargetBtn")?.addEventListener("click", () => {
  if (!lastCalculatedPlan) calculatePersonalPlan();
  const kEl = document.getElementById("targetKcal");
  const pEl = document.getElementById("targetP");
  if (kEl && pEl && lastCalculatedPlan) {
    kEl.value = lastCalculatedPlan.targetKcal;
    pEl.value = lastCalculatedPlan.proteinG;
    if (typeof renderMeals === "function") renderMeals();
    const t = document.getElementById("plannerToast");
    if (t) t.textContent = `🔄 已同步：${lastCalculatedPlan.targetKcal} kcal / 蛋白 ${lastCalculatedPlan.proteinG}g`;
  }
});

calculatePersonalPlan();
