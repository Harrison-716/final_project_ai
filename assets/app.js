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
const BUILD_TAG = "v2.7-model-fix";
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
