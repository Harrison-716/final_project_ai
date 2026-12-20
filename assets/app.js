const D = window.FORGE_DATA;

/* 1. 肌群資料庫 */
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

/* 2. 隨機一日三餐＋點心 */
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

/* 3. 升級版語意 RAG 教練 */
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

/* 4. 復古電腦課「知識敵機射擊」小遊戲 */
const canvas = document.getElementById("shooterCanvas");
const ctx = canvas.getContext("2d");
const promptEl = document.getElementById("shooterPrompt");
const toastEl = document.getElementById("shooterToast");

let bestScore = Number(localStorage.getItem("forge_shooter_best") || 0);
let gameState = {
  running: false, paused: false, gameOver: false,
  score: 0, combo: 1, lives: 3, wave: 1,
  playerX: canvas.width / 2, playerY: canvas.height - 46,
  keys: { left: false, right: false, fire: false },
  lastShot: 0,
  bullets: [], enemies: [], particles: [], floatingTexts: [],
  stars: Array.from({ length: 48 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    s: 1 + Math.random() * 2.2,
    v: 0.5 + Math.random() * 1.4
  })),
  currentWaveData: null,
  waveIdx: 0
};

function syncHud() {
  document.getElementById("hudScore").textContent = `積分：${gameState.score}`;
  document.getElementById("hudBest").textContent = `最高分：${bestScore}`;
  document.getElementById("hudCombo").textContent = `Combo：x${gameState.combo}`;
  document.getElementById("hudLives").textContent = `裝甲：${"❤️".repeat(Math.max(0, gameState.lives)) || "💀"}`;
  document.getElementById("hudWave").textContent = `波次：${gameState.wave}`;
}

function spawnWave() {
  const waves = D.shooterWaves;
  const wData = waves[gameState.waveIdx % waves.length];
  gameState.currentWaveData = wData;
  promptEl.textContent = `🎯 ${wData.q}（擊落正確敵機拿高分，打錯扣裝甲並重置 Combo！）`;

  const shuffled = [...wData.options].sort(() => Math.random() - 0.5);
  const cols = shuffled.length;
  const margin = 75;
  const span = (canvas.width - margin * 2) / cols;

  gameState.enemies = shuffled.map((opt, idx) => ({
    x: margin + span * (idx + 0.5),
    y: 78 + (idx % 2) * 32,
    w: 176, h: 52,
    vx: (idx % 2 === 0 ? 1 : -1) * (0.65 + gameState.wave * 0.12),
    text: opt.text,
    correct: opt.correct,
    hp: 1
  }));
}

function startShooter() {
  gameState.running = true;
  gameState.paused = false;
  gameState.gameOver = false;
  gameState.score = 0;
  gameState.combo = 1;
  gameState.lives = 3;
  gameState.wave = 1;
  gameState.waveIdx = 0;
  gameState.bullets = [];
  gameState.particles = [];
  gameState.floatingTexts = [];
  gameState.playerX = canvas.width / 2;
  syncHud();
  spawnWave();
  toastEl.textContent = "🚀 戰機已升空！瞄準正確知識敵機開火！";
}

function addExplosion(x, y, color, count = 18) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const sp = 1.5 + Math.random() * 4.5;
    gameState.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color });
  }
}

function addFloatText(x, y, txt, color) {
  gameState.floatingTexts.push({ x, y, txt, color, life: 1 });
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
    addFloatText(enemy.x, enemy.y, `+${gain} HIT!`, "#a3e635");
    toastEl.textContent = `✅ 擊落正確敵機！${gameState.currentWaveData.explain}`;
    gameState.wave++;
    gameState.waveIdx++;
    syncHud();
    setTimeout(() => { if (gameState.running && !gameState.gameOver) spawnWave(); }, 650);
    gameState.enemies = [];
  } else {
    gameState.lives--;
    gameState.combo = 1;
    addExplosion(enemy.x, enemy.y, "#fb7185", 22);
    addFloatText(enemy.x, enemy.y, "WRONG! -1 HP", "#fb7185");
    toastEl.textContent = `💥 打錯敵機（「${enemy.text}」不是正確答案）！裝甲 -1`;
    gameState.enemies.splice(idx, 1);
    syncHud();
    if (gameState.lives <= 0) {
      gameState.gameOver = true;
      gameState.running = false;
      promptEl.textContent = `🏁 戰機墜毀！最終積分：${gameState.score}（最高分：${bestScore}）— 按「出擊 / 重新開始」再戰！`;
    }
  }
}

function updateGame() {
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

  // 移動敵機
  gameState.enemies.forEach(en => {
    en.x += en.vx;
    en.y += 0.16 + gameState.wave * 0.025;
    if (en.x - en.w / 2 < 16 || en.x + en.w / 2 > canvas.width - 16) en.vx *= -1;
    if (en.y + en.h / 2 >= gameState.playerY - 26) {
      en.y = 75;
      gameState.lives--;
      gameState.combo = 1;
      syncHud();
      toastEl.textContent = "⚠️ 敵機突破防線！裝甲 -1";
      if (gameState.lives <= 0) {
        gameState.gameOver = true;
        gameState.running = false;
        promptEl.textContent = `🏁 防線失守！最終積分：${gameState.score} — 按「出擊 / 重新開始」再戰！`;
      }
    }
  });

  // 子彈移動與碰撞
  for (let i = gameState.bullets.length - 1; i >= 0; i--) {
    const b = gameState.bullets[i];
    b.x += b.vx; b.y += b.vy;
    if (b.y < -20 || b.x < -20 || b.x > canvas.width + 20) {
      gameState.bullets.splice(i, 1);
      continue;
    }
    let hit = false;
    for (let j = gameState.enemies.length - 1; j >= 0; j--) {
      const en = gameState.enemies[j];
      if (Math.abs(b.x - en.x) < en.w / 2 && Math.abs(b.y - en.y) < en.h / 2) {
        gameState.bullets.splice(i, 1);
        handleEnemyHit(en, j);
        hit = true;
        break;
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
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 星空背景
  ctx.fillStyle = "#bae6fd";
  gameState.stars.forEach(st => {
    ctx.globalAlpha = 0.55;
    ctx.fillRect(st.x, st.y, st.s, st.s);
  });
  ctx.globalAlpha = 1;

  // 知識敵機
  gameState.enemies.forEach(en => {
    ctx.save();
    ctx.fillStyle = "#162033";
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(en.x - en.w / 2, en.y - en.h / 2, en.w, en.h, 10);
    ctx.fill();
    ctx.stroke();

    // 機翼裝飾
    ctx.fillStyle = "#a3e635";
    ctx.fillRect(en.x - 18, en.y - en.h / 2 - 6, 36, 6);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 15px 'Noto Sans TC', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(en.text, en.x, en.y);
    ctx.restore();
  });

  // 子彈
  ctx.fillStyle = "#a3e635";
  gameState.bullets.forEach(b => {
    ctx.beginPath();
    ctx.roundRect(b.x - 3, b.y - 10, 6, 18, 3);
    ctx.fill();
  });

  // 玩家戰機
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

  // 粒子
  gameState.particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  // 浮動得分文字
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
  updateGame();
  drawGame();
  requestAnimationFrame(loop);
}
syncHud();
loop();

/* 控制綁定 */
document.getElementById("startShooterBtn").onclick = startShooter;
document.getElementById("pauseShooterBtn").onclick = () => {
  if (!gameState.running) return;
  gameState.paused = !gameState.paused;
  toastEl.textContent = gameState.paused ? "⏸ 已暫停" : "▶ 繼續作戰";
};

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

canvas.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  gameState.playerX = (e.clientX - rect.left) * scaleX;
});
canvas.addEventListener("click", e => {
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
btnLeft.onpointerdown = () => gameState.keys.left = true;
btnLeft.onpointerup = btnLeft.onpointerleave = () => gameState.keys.left = false;
btnRight.onpointerdown = () => gameState.keys.right = true;
btnRight.onpointerup = btnRight.onpointerleave = () => gameState.keys.right = false;
btnFire.onclick = () => { if (!gameState.running) startShooter(); else fireBullet(); };
