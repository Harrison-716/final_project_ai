# AGENTS.md

## 專案定位
FORGE FIT v2.0 為科學化健身知識與互動學習網站，維持資料與介面分離。

## 檔案分工
- `index.html`：結構與錨點
- `assets/style.css`：CSS 變數與響應式樣式
- `assets/app.js`：互動邏輯、檢索與遊戲引擎
- `content/data.js`：唯一資料來源（`window.FORGE_DATA`）

## 開發與驗收原則
- 修改前先確認 `content/data.js` 欄位一致性。
- 健身與營養建議以合理、可實踐原則為主，不提供極端減重或醫療診斷。
- 完成後檢查導覽、肌群切換、三餐重抽、AI 教練與雙模式小遊戲。
