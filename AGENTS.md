# AGENTS.md｜Codex 專案執行規範：地鼠大作戰 Final Product

## 0. 專案定位

你是 Codex，請接手此專案並遵循本文件完成開發、檢查、優化、GitHub 版控與 Vercel 部署準備。

本專案不是 MVP，不是 Demo，而是要達到「可直接公開給使用者遊玩」的最終成品品質。

專案主題：打地鼠遊戲（Whack-a-Mole）
技術目標：本地端開發 + GitHub 管理 + Vercel 部署
前端技術：React + TypeScript + Vite
設計方向：街機感、親子友善、手機與桌機皆可順暢操作

---

## 1. 必須遵守的工作原則

1. 先讀完整專案，不要一開始就大改。
2. 每次修改前，先說明你要改哪裡、為什麼改、風險是什麼。
3. 採取最小必要變更，不要破壞既有功能。
4. 所有修改都要能通過：
   - npm install
   - npm run build
   - npm run preview
5. 不要使用未授權外部圖像素材。
6. 所有遊戲圖像必須由本專案內的原創 SVG、CSS 或後續 Image Tool 產生。
7. 若你具備 Image Tool，請用 Image Tool 產生完整遊戲視覺資產，並輸出到 `src/assets/` 或 `public/assets/`。
8. 若你沒有 Image Tool，請使用 CSS / SVG 繪製，不得從網路下載圖片。
9. 成品必須保留繁體中文介面。
10. 不要把遊戲做成簡陋 MVP；要檢查使用體驗、動效、手機版、得分邏輯與部署完整性。

---

## 2. 遊戲規則基準

請參照主流打地鼠遊戲規則，但不要抄襲任何特定商標或素材。

基本規則：

1. 地鼠會從洞口隨機出現。
2. 玩家需要在地鼠消失前點擊或敲擊。
3. 命中後得分，地鼠立即消失。
4. 遊戲有倒數時間。
5. 時間結束後結算分數。
6. 遊戲進行中速度逐步提升。
7. 高難度可同時出現多隻地鼠。
8. 不同地鼠類型有不同效果：
   - 普通地鼠：基本分
   - 金色地鼠：高分
   - 時間地鼠：加秒
   - 炸彈：扣分並中斷連擊
9. 需有最高分紀錄。
10. 手機觸控與桌機滑鼠都要好操作。

---

## 3. UI / UX 需求

成品需具備：

1. 首屏有明確遊戲名稱。
2. 分數、倒數、連擊、最高分清楚可見。
3. 開始、暫停、重新開始按鈕明確。
4. 難度選擇清楚。
5. 洞口與地鼠辨識度高。
6. 命中、炸彈、金色地鼠、時間地鼠需有不同視覺回饋。
7. 手機版不能太擠，按鈕尺寸要足夠。
8. 桌機版要有完整遊戲感，不要像表單頁。
9. 最終成品要有完成感、遊戲感、節奏感。

---

## 4. 圖像資產規範

所有圖像都必須是原創。

建議資產：

1. mole-normal.svg：普通地鼠
2. mole-gold.svg：金色地鼠
3. mole-clock.svg：時間地鼠
4. bomb.svg：炸彈
5. hammer.svg：槌子游標或命中效果
6. background.svg：遊戲背景
7. hole.svg：洞口
8. logo.svg：遊戲標誌

如果使用 Image Tool：

- 風格：可愛街機、溫暖橘黃色系、親子友善、略帶 3D 質感
- 比例：遊戲角色請輸出透明背景 PNG 或 SVG
- 禁止生成含有版權角色、商標、名人肖像的素材
- 所有檔名需語意清楚

如果不用 Image Tool：

- 請以 SVG 或 CSS 繪製
- 保持風格一致
- 不得下載網路素材

---

## 5. 專案結構要求

建議維持或優化為：

```txt
src/
  App.tsx
  main.tsx
  styles.css
  game/
    config.ts
    storage.ts
    types.ts
  components/
  assets/
public/
AGENTS.md
README.md
package.json
vite.config.ts
```

若新增檔案，請保持命名清楚，不要把全部邏輯塞在單一檔案。

---

## 6. 開發流程

請依照以下步驟執行：

### Step 1：讀取專案

- 閱讀 `README.md`
- 閱讀 `AGENTS.md`
- 閱讀 `src/App.tsx`
- 閱讀 `src/game/*`
- 閱讀 `src/styles.css`

### Step 2：本地安裝

```bash
npm install
```

### Step 3：本地啟動

```bash
npm run dev
```

檢查：

- 首頁是否正常
- 遊戲是否能開始
- 點擊地鼠是否得分
- 炸彈是否扣分
- 暫停與重來是否正常
- 難度切換是否正常

### Step 4：品質優化

依序檢查：

1. 遊戲邏輯
2. UI 完成度
3. 手機 RWD
4. 動效
5. 圖像資產
6. 分數平衡
7. 無障礙基本標籤
8. build 是否通過

### Step 5：建置測試

```bash
npm run build
npm run preview
```

### Step 6：GitHub

```bash
git init
git add .
git commit -m "Initial final whack-a-mole game"
git branch -M main
git remote add origin <你的 GitHub repo URL>
git push -u origin main
```

### Step 7：Vercel 部署

- Framework：Vite
- Build Command：npm run build
- Output Directory：dist
- Install Command：npm install

部署後需檢查：

1. 首頁可開啟
2. 手機可操作
3. 遊戲不報錯
4. 重新整理後最高分可保留在同一瀏覽器

---

## 7. 驗收標準

完成後必須符合：

1. `npm run build` 成功。
2. 無 TypeScript 錯誤。
3. 無明顯 Console Error。
4. 手機版可玩。
5. 桌機版可玩。
6. 至少 4 種難度。
7. 至少 4 種目標/陷阱類型。
8. 有分數、連擊、時間、最高分。
9. 有完整視覺風格。
10. 可部署到 Vercel。

---

## 8. 禁止事項

1. 不要把專案降級成 MVP。
2. 不要移除 TypeScript。
3. 不要使用外部未授權圖片。
4. 不要大幅改變專案方向。
5. 不要加入需要後端才能運作的核心功能。
6. 不要加入需要付費 API 才能玩的功能。
7. 不要把部署流程寫得模糊。

---

## 9. 最終回報格式

完成後請回報：

1. 完成了哪些修改。
2. 遊戲目前有哪些功能。
3. 本地測試結果。
4. build 結果。
5. GitHub 推送狀態。
6. Vercel 部署狀態。
7. 後續可加強項目。

回報要具體，不要只說「完成」。
