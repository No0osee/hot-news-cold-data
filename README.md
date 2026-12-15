# 當熱新聞遇上冷數據：島嶼互動專案

以 Three.js 六角島嶼地圖呈現 13 個新聞與官方統計對照議題。玩家依序走完「先猜猜看、讀新聞、看數據、再想一想」四個階段，從自身印象出發，對照選錄新聞與官方統計數據，在互動圖表上作預測後揭曉實際數字並完成反思。

地圖提供類群篩選、時間與視角操作、議題連線及島嶼進出動畫，各島嶼的草稿、進行中步驟與完成狀態會儲存在目前瀏覽器的 `localStorage`（鍵值：`catan_news_framing_progress_v2`）。

## 島嶼清單（共 13 座）

| ID | 島嶼名稱 | 類群 |
| --- | --- | --- |
| `elderly_driver` | 高齡駕駛島 | 國旅交通 |
| `topic-01` | 空污迷霧島 | 生活 |
| `topic-02` | 國旅人潮島 | 國旅交通 |
| `topic-03` | 職場心聲島 | 生活 |
| `topic-04` | 婚姻冷暖島 | 生活 |
| `topic-05` | 祝融警戒島 | 社會安全 |
| `topic-06` | 治安暗影島 | 社會安全 |
| `topic-07` | 薪資天平島 | 生活 |
| `topic-10` | 綠能風電島 | 生活 |
| `topic-11` | 旅宿燈火島 | 國旅交通 |
| `topic-12` | 斑馬線口島 | 國旅交通 |
| `topic-13` | 測速分心島 | 國旅交通 |
| `topic-14` | 廚餘去化島 | 生活 |

## 開發指令

```powershell
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

## 檔案架構

| 路徑 | 說明 |
| --- | --- |
| [App.tsx](src/App.tsx) | 島嶼地圖控制列、四關卡流程切換與本機進度保存 |
| [CatanWorldStage.tsx](src/components/CatanWorldStage.tsx) | Three.js 六角島嶼場景、鏡頭動態與點選互動 |
| [islandZones.ts](src/data/islandZones.ts) | 島嶼名稱、座標配置、模型類型與議題連線 |
| [cases.ts](src/data/cases.ts) | 高齡駕駛案例與主遊戲案例清單匯出 |
| [topics.ts](src/data/topics.ts) | 12 筆議題定義、題目與圖表設定 |
| [topicNews.ts](src/data/topicNews.ts) | 各議題新聞選例、媒體來源與摘要 |
| [topicWorkbooks.json](src/data/topicWorkbooks.json) | 官方統計數列、來源連結與統計定義 |
| [scenes/](src/scenes/) | 四階段互動關卡畫面（猜想、新聞、數據、反思） |
| [YouDrawItChart.tsx](src/components/YouDrawItChart.tsx)、[TopicPredictionChart.tsx](src/components/TopicPredictionChart.tsx) | 互動預測圖表元件 |
| [HowToPlay.tsx](src/components/HowToPlay.tsx) | 操作說明彈窗 |
| [public/sources/](public/sources/) | 原始工作簿與資料方法說明檔案 |
