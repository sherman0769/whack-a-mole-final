# 地鼠大作戰｜Whack-a-Mole Final Product

這是一個可本地端執行、可推上 GitHub、可部署到 Vercel 的完整打地鼠遊戲專案。

## 技術棧

- React
- TypeScript
- Vite
- CSS 動畫與響應式設計
- 原創 SVG 背景資產與真人形象 PNG 角色資產
- localStorage 最高分紀錄

## 本地啟動

```bash
npm install
npm run dev
```

## 建置

```bash
npm run build
npm run preview
```

## 部署到 Vercel

1. 將此專案推送到 GitHub。
2. 在 Vercel 新增專案並選擇此 GitHub repository。
3. Framework 選擇 Vite。
4. Build Command：`npm run build`
5. Output Directory：`dist`
6. Install Command：`npm install`

本專案是純前端 Vite 應用，不需要後端服務或環境變數。

## 遊戲內容

- 暖身、標準、高手、魔王四種難度
- 9 / 12 洞位配置
- 普通地鼠、金色地鼠、時間地鼠、炸彈
- 真人形象版地鼠，包含 4 種挑釁表情與 4 種命中反應
- 分數、連擊、最高分、倒數計時
- 命中分數提示、暫停、重新開始與結算面板
- 手機與桌機皆可遊玩
