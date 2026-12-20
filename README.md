# FORGE FIT v2.5｜科學化健身與 AI 智慧助教

中央大學 電機二B｜114501558 石又齊

## v2.5 更新
- 在 `index.html` 載入資源加上 `?v=2.5` 版本參數，徹底解決 GitHub Pages 瀏覽器快取到舊版 `assets/app.js` 的問題。
- 內建 PPL（推／拉／腿）訓練菜單與漸進式超負荷本地檢索知識。
- Groq API 錯誤訊息透明化：若 API 回應失敗，會直接顯示 HTTP 狀態碼與 `error.message`。
