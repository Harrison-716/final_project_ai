window.FORGE_DATA = {
  muscles: [
    {
      id: "chest",
      name: "胸部 (Chest)",
      exercises: [
        { name: "槓鈴平板臥推", type: "複合", level: "新手/進階", sets: "4x6-10", safety: "肩胛後收下沉，手肘內收約 45-60 度，避免肩峰夾擠。" },
        { name: "上斜啞鈴臥推", type: "複合", level: "新手/進階", sets: "3x8-12", safety: "椅背角度設在 30-45 度，避免過高變成練肩。" },
        { name: "蝴蝶機夾胸", type: "孤立", level: "新手", sets: "3x12-15", safety: "手肘微彎鎖定，離心放慢不要讓肩前側過度拉扯。" },
        { name: "雙槓臂屈伸 (偏胸)", type: "複合", level: "進階", sets: "3x8-12", safety: "身體略微前傾，下放至大臂與地面平行即可。" }
      ]
    },
    {
      id: "back",
      name: "背部 (Back)",
      exercises: [
        { name: "滑輪下拉 (寬握)", type: "複合", level: "新手", sets: "4x8-12", safety: "先沉肩再拉，槓鈴拉至上胸鎖骨處，不要後仰借力。" },
        { name: "坐姿划船", type: "複合", level: "新手/進階", sets: "4x10-12", safety: "軀幹挺直不駝背，動作頂點夾緊肩胛骨。" },
        { name: "槓鈴俯身划船", type: "複合", level: "進階", sets: "4x6-10", safety: "核心繃緊維持腰椎中立，避免圓背硬拉。" },
        { name: "單臂啞鈴划船", type: "複合", level: "新手/進階", sets: "3x10-12/邊", safety: "骨盆不要過度翻轉，拉向髖部方向刺激闊背。" }
      ]
    },
    {
      id: "legs",
      name: "腿部 (Legs)",
      exercises: [
        { name: "槓鈴背蹲舉", type: "複合", level: "進階", sets: "4x6-10", safety: "膝蓋對準腳尖方向，核心出力避免腰部折疊。" },
        { name: "腿推機 (Leg Press)", type: "複合", level: "新手", sets: "4x10-12", safety: "下放時屁股不要離開椅墊，頂點不要鎖死膝蓋。" },
        { name: "羅馬尼亞硬舉 (RDL)", type: "複合", level: "新手/進階", sets: "3x8-12", safety: "槓鈴貼近大腿滑動，以髖部往後推為主。" },
        { name: "保加利亞分腿蹲", type: "複合", level: "進階", sets: "3x8-12/邊", safety: "前腳穩定踩實，下放重心微前傾強化臀腿。" }
      ]
    },
    {
      id: "shoulders",
      name: "肩部 (Shoulders)",
      exercises: [
        { name: "啞鈴坐姿肩推", type: "複合", level: "新手/進階", sets: "4x8-12", safety: "大臂在肩胛骨平面（微向前 30 度），不要聳肩。" },
        { name: "啞鈴側平舉", type: "孤立", level: "新手", sets: "4x12-15", safety: "手腕低於手肘微前傾，避免用斜方肌甩動。" },
        { name: "繩索臉拉 (Face Pull)", type: "孤立", level: "新手/進階", sets: "3x12-15", safety: "拉向額頭並做外旋，保護肩關節旋轉肌袖。" },
        { name: "反向蝴蝶機飛鳥", type: "孤立", level: "新手", sets: "3x12-15", safety: "控制離心回放，專注後三角肌發力。" }
      ]
    },
    {
      id: "arms",
      name: "手臂 (Arms)",
      exercises: [
        { name: "啞鈴交替彎舉", type: "孤立", level: "新手", sets: "3x10-12", safety: "大臂貼身固定，頂峰稍作停頓不甩腰。" },
        { name: "上斜啞鈴彎舉", type: "孤立", level: "進階", sets: "3x10-12", safety: "椅子 45 度讓二頭肌處於拉長位，下放控制速度。" },
        { name: "繩索三頭下壓", type: "孤立", level: "新手", sets: "3x10-15", safety: "手肘固定在身體兩側，底部稍微向外撇開。" },
        { name: "過頭繩索三頭伸展", type: "孤立", level: "進階", sets: "3x10-12", safety: "核心穩定不挺腰，感受長頭拉伸。" }
      ]
    },
    {
      id: "core",
      name: "核心 (Core)",
      exercises: [
        { name: "棒式 (Plank)", type: "穩定", level: "新手", sets: "3x45-60s", safety: "夾臀收腹，避免塌腰或屁股過高。" },
        { name: "死蟲式 (Dead Bug)", type: "穩定", level: "新手", sets: "3x10/邊", safety: "下背全程緊貼地面，動作放慢配合呼吸。" },
        { name: "懸吊抬腿", type: "屈曲", level: "進階", sets: "3x10-15", safety: "捲動骨盆抬起而非單純甩腿。" },
        { name: "帕洛夫抗旋轉推", type: "抗旋", level: "新手/進階", sets: "3x12/邊", safety: "抵抗繩索側向拉力，骨盆朝前不動。" }
      ]
    }
  ],
  supplements: [
    { name: "乳清蛋白 (Whey)", tag: "蛋白補劑", dose: "每次 20–40g（依每日缺口）", desc: "高生物價、吸收快，主要用途是方便補齊每日蛋白質總量，乳糖不耐者可選分離式乳清。" },
    { name: "肌酸一水合物 (Creatine)", tag: "表現提升", dose: "每日 3–5g（不須硬性負荷期）", desc: "研究最完整的運動補劑，協助 ATP 快速再生，提升高強度反覆訓練表現，建議每天固定補充並多喝水。" },
    { name: "咖啡因 (Caffeine)", tag: "練前專注", dose: "3–6 mg/kg（練前 30–60 分）", desc: "提升專注度與肌耐力感受，避免傍晚後使用以免影響睡眠恢復。" }
  ],
  meals: {
    breakfast: [
      { name: "嫩雞蛋餅＋無糖高纖豆漿＋香蕉", kcal: 460, p: 28, c: 56, f: 13 },
      { name: "燕麥片＋乳清 1 匙＋藍莓＋堅果", kcal: 430, p: 34, c: 48, f: 11 },
      { name: "里肌肉全麥吐司＋水煮蛋 2 顆＋美式", kcal: 490, p: 35, c: 44, f: 18 },
      { name: "希臘優格杯＋麥片＋奇亞籽＋蘋果", kcal: 360, p: 24, c: 42, f: 9 }
    ],
    lunch: [
      { name: "舒肥雞胸便當（糙米＋雙份時蔬）", kcal: 610, p: 46, c: 68, f: 14 },
      { name: "自助餐：滷雞腿去皮＋豆腐＋燙青菜＋1碗飯", kcal: 650, p: 42, c: 72, f: 18 },
      { name: "牛肉藜麥溫沙拉＋溏心蛋", kcal: 510, p: 38, c: 42, f: 19 },
      { name: "鮭魚烤飯糰 2 顆＋茶葉蛋 2 顆＋毛豆", kcal: 620, p: 36, c: 66, f: 22 }
    ],
    dinner: [
      { name: "嫩煎牛排 200g＋地瓜 1 條＋花椰菜", kcal: 640, p: 48, c: 45, f: 26 },
      { name: "清蒸鯛魚＋豆腐湯＋半碗五穀飯＋青菜", kcal: 490, p: 42, c: 46, f: 12 },
      { name: "雞胸義大利麵（清炒）＋凱撒沙拉", kcal: 660, p: 44, c: 76, f: 18 },
      { name: "健康火鍋：板腱牛＋大量蔬菜＋豆腐＋冬粉", kcal: 560, p: 44, c: 52, f: 17 }
    ],
    snack: [
      { name: "分離式乳清 1 匙＋香蕉 1 根", kcal: 230, p: 26, c: 28, f: 2 },
      { name: "無糖優格＋15g 杏仁果", kcal: 190, p: 13, c: 12, f: 10 },
      { name: "茶葉蛋 2 顆＋無糖豆漿 400ml", kcal: 280, p: 29, c: 12, f: 12 },
      { name: "全麥花生醬吐司 1 片", kcal: 220, p: 9, c: 24, f: 10 }
    ]
  },
  shooterWaves: [
    {
      q: "Q1. 肌酸一水合物最常見的日常維持劑量是？",
      options: [
        { text: "3–5 g/天", correct: true },
        { text: "20 g/天", correct: false },
        { text: "只練腿吃", correct: false },
        { text: "0.1 g/天", correct: false }
      ],
      explain: "ISSN 建議每日 3–5g 維持肌酸飽和，不須天天爆量。"
    },
    {
      q: "Q2. 平板臥推時，手肘角度通常建議控制在？",
      options: [
        { text: "45–60°", correct: true },
        { text: "95° 外展", correct: false },
        { text: "完全貼死", correct: false },
        { text: "越高越好", correct: false }
      ],
      explain: "適度內收可兼顧胸肌張力與肩峰空間。"
    },
    {
      q: "Q3. 增肌期每日蛋白質常見參考範圍是？",
      options: [
        { text: "1.6–2.2 g/kg", correct: true },
        { text: "0.4 g/kg", correct: false },
        { text: "5.0 g/kg", correct: false },
        { text: "不用算", correct: false }
      ],
      explain: "1.6–2.2 g/kg/day 已接近肌蛋白合成效益上限。"
    },
    {
      q: "Q4. 以下哪一項屬於「健身迷思」？",
      options: [
        { text: "穿暴汗服瘦脂", correct: true },
        { text: "漸進式超負荷", correct: false },
        { text: "充足睡眠恢復", correct: false },
        { text: "複合動作打底", correct: false }
      ],
      explain: "流汗主要是排水散熱，無法局部燃燒脂肪。"
    },
    {
      q: "Q5. 哪種器材最適合做穩定、均勻張力的孤立收尾？",
      options: [
        { text: "滑輪 Cable 機", correct: true },
        { text: "彈力帶亂甩", correct: false },
        { text: "單腳跳繩", correct: false },
        { text: "硬拉借力", correct: false }
      ],
      explain: "滑輪機在特定角度能提供較均勻的阻力。"
    }
  ]
};
