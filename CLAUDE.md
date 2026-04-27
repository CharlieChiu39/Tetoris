# Tetoris — 俄羅斯方塊 (HTML/Canvas)

純前端俄羅斯方塊遊戲,使用 HTML + CSS + 原生 JavaScript (Canvas API) 實作,零依賴。

## 執行方式
直接用瀏覽器開啟 `index.html` 即可遊玩 (或以任何靜態伺服器如 `python -m http.server` 提供)。

## 評分對應 (作業檢核)
| 配分 | 項目 | 對應實作 |
|---|---|---|
| 10% | 視覺設計 | `style.css` CSS variables + `[data-theme]` 暗亮切換 |
| 40% | 基本操作 | `js/input.js` + `js/piece.js` (←→ 移動、↑/W 旋轉、↓/S 軟降、Space 硬降) |
| 20% | 遊戲邏輯 | `js/board.js` (碰撞檢測、鎖定、頂出判斷) |
| 15% | 消除計分 | `js/board.js::clearLines()` + `js/game.js` 計分公式 |
| 5%  | 遊戲流程 | `js/game.js` 狀態機 (menu → playing → paused → gameover → restart) |
| 10% | 加分項目 | 消行特效 (`effects.js`)、等級加速、Next/Hold/Ghost |

## 操作說明
| 動作 | 鍵位 |
|---|---|
| 左/右移動 | ← → 或 A D |
| 軟降 | ↓ 或 S |
| 旋轉 | ↑ 或 W |
| 硬降 | Space |
| Hold | C |
| 暫停 | P |
| 重新開始 | R |
| 切換暗/亮 | T |

## 遊戲規則
- 場地 10 (寬) × 20 (高) 格,Canvas 渲染。
- 7 種標準 Tetromino (I, O, T, S, Z, J, L),採 SRS 旋轉系統 (含基本 wall kick)。
- 計分: 1 行 100、2 行 300、3 行 500、4 行 (Tetris) 800,× 當前等級。
- 等級: 每消除 10 行升 1 級,下落間隔依等級遞減 (參考 NES 公式)。
- 結束條件: 新方塊生成時與既有方塊重疊 (top out)。

## 檔案結構
```
Tetoris/
├── CLAUDE.md
├── index.html
├── style.css
└── js/
    ├── main.js     遊戲入口、主迴圈 (requestAnimationFrame)
    ├── board.js    場地矩陣、碰撞、消行
    ├── piece.js    7 種 tetromino 定義 + SRS 旋轉
    ├── render.js   Canvas 繪製、Ghost、Next/Hold
    ├── input.js    鍵盤事件、DAS/ARR 處理
    ├── effects.js  消行動畫、粒子系統
    └── game.js     狀態機、計分、等級
```

## 開發守則 (給 Claude)
- **零依賴**: 不要引入任何 npm 套件或 CDN 框架。所有功能用原生 JS。
- **單檔 HTML 可直開**: 不需 build 步驟,雙擊 `index.html` 必須能玩。
- **模組化**: 用 ES Modules (`<script type="module">`),每個 `.js` 各司其職,勿全擠進一個檔。
- **Canvas 繪製**: 主場地、Next、Hold、Ghost 都走 Canvas;UI 文字 (分數/等級) 用 DOM。
- **暗亮模式**: 全部顏色透過 CSS variables;JS 切換 `document.documentElement.dataset.theme`。Canvas 方塊色也要從 CSS variable 讀取以同步主題。
- **不要過度抽象**: 這是小型作業,直白的程式碼勝過花俏架構。
- **註解原則**: 預設不寫註解;只在 SRS wall-kick 表、計分公式等「為什麼」不直觀處加一行說明。
- **測試方式**: 手動於瀏覽器測試;需驗證的場景在交付時列出 (golden path + 邊界,如旋轉貼牆、頂部生成失敗、4 行同消)。

## 待辦進度
- [x] 對齊開發方向 + 建立 CLAUDE.md
- [ ] index.html 骨架 + style.css 主題
- [ ] board / piece / render / input 核心
- [ ] 計分、等級、Next、Hold、Ghost
- [ ] 消行動畫 + 粒子
- [ ] 流程狀態機 (開始/結束/重啟) + 暗亮切換按鈕
- [ ] 整體手動測試
