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
  quizMyth: [
    { q: "流汗越多代表燃脂越有效，所以穿暴汗服減脂最快。", ans: false, exp: "流汗主要是散熱與排水，體重下降大多是水分，並非脂肪燃燒。" },
    { q: "平板臥推時手肘適度內收（約 45–60 度）較能保護肩關節。", ans: true, exp: "過度外展接近 90 度會增加肩峰夾擠風險。" },
    { q: "想練出馬甲線或局部瘦肚，每天狂做 200 下仰臥起坐最有效。", ans: false, exp: "脂肪無法局部燃燒，必須靠整體熱量赤字搭配肌力訓練。" },
    { q: "肌酸一水合物建議每天固定吃 3–5g，包含沒有訓練的休息日。", ans: true, exp: "肌酸靠長期維持體內飽和度發揮效果，而非只靠當次訓練。" },
    { name: "q", q: "練完 30 分鐘內沒喝乳清蛋白，肌肉就完全不會長了。", ans: false, exp: "合成窗口比想像中長，整日總蛋白與熱量達標更關鍵。" }
  ],
  comparePairs: [
    { a: { name: "舒肥雞胸 100g", kcal: 110, p: 24 }, b: { name: "酥炸雞排 100g", kcal: 265, p: 18 }, metric: "protein", q: "每 100g 誰的【蛋白質】更高？" },
    { a: { name: "地瓜 100g", kcal: 110, p: 1.5 }, b: { name: "白飯 100g", kcal: 130, p: 2.6 }, metric: "lowKcal", q: "每 100g 誰的【熱量】更低？" },
    { a: { name: "毛豆 100g", kcal: 120, p: 11 }, b: { name: "香蕉 100g", kcal: 89, p: 1.1 }, metric: "protein", q: "每 100g 誰的【蛋白質】更高？" },
    { a: { name: "希臘優格 100g", kcal: 97, p: 10 }, b: { name: "含糖布丁 100g", kcal: 135, p: 2.5 }, metric: "protein", q: "每 100g 誰的【蛋白質】更高？" }
  ]
};
