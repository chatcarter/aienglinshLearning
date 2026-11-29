# AI 英文生活學習與情境對話助手 — 專案架構與雙 AI 協作開發規範

> **版號標記**：`第005版`  
> **最後更新**：`2026/11/29 15:53`  
> **同步規範**：本文件（`GEMINI.md`）與 `PROJECT_ARCHITECTURE.md` 必須保持 **100% 完全一致**（`SYNC_EQUAL = True`）。

---

## 區塊一：專案總覽與系統目標

1. **專案名稱**：AI 英文生活學習與情境對話助手（AI English Life Learning & Scenario Companion）
2. **專案定位**：跨平台（手機直向／橫向、平板、桌面瀏覽器）免安裝純前端響應式 Web App，聚焦「真實生活情境英語對話、雙語字卡記憶、耳機無間斷語音輪播、YouTube 教學影片解析匯入」。
3. **視覺與使用體驗規範**：
   - **高對比深色科技風格**：主背景 `#383838`（深石板灰），搭配卡片層次 `#2B2B2B` / `#424242`、亮青 `#00E5FF`、翠綠 `#2ED573`、琥珀金 `#FF9F43` 與純白 `#FFFFFF` 文字，確保戶外與夜間學習清晰不刺眼。
   - **版號浮水印**：主介面左下角固定顯示（`position: fixed; bottom: 12px; left: 12px;`）`第005版 YYYY/MM/DD HH:mm`，須與本文件區塊五最新紀錄一致。
   - **防背景縮放鎖定**：透過 Viewport `user-scalable=no`、CSS `touch-action: pan-y` / `manipulation` 與 JS 多點觸控／手勢／雙擊放大攔截，確保行動裝置操作時不誤觸背景縮放跑版。
4. **核心功能模組**：
   - **情境選擇與擴充面板 ＋ 雲端雙向同步**：預設串接 `DEFAULT_GAS_URL`（Google Apps Script 中繼與 Google Sheets `Scenarios`／`Cards`／`Dialogs` 試算表），透過 `ScenarioLibrary.toGasScenario` / `normalizeScenario` / `normalizeDialog` 雙向對齊 `cards`、`chatHistory` 與 20 句 `dialog`。
   - **「✨ AI 共創情境」討論與定案引擎**：支援 GAS `scenarioDiscuss`（`finalize: false` 多輪討論微調 ＋ `finalize: true` 一鍵定案生成雙語字卡），並完整保留既有情境之 `chatHistory` 供後續接續擴充。
   - **「📷 場景拍攝」廣角多鏡頭與零偏差模組**：透過 `enumerateDevices()` 動態列舉並優先啟用超廣角／廣角實體鏡頭（`鏡頭 1 / 鏡頭 2 / 鏡頭 3`）並套用最小 `zoom`；預覽採用 `object-fit: contain` 等比呈現＋中央對準十字準星（`＋`）＋拍後 `1.2` 秒原位疊加確認，支援 `10 / 20 / 30 / 50` 組分層生成數量（`targetCount`）與 1 分鐘每 5 秒輕量抽幀。
   - **「🎧 耳機聽力迴圈控制台」（單字＋例句交替迴圈 ＆ 20 句 A/B 對話深度解析）**：
     - **單字＋例句交替迴圈**：依序播報 `英文單字 ➔ 單字中文 ➔ 英文例句 ➔ 例句中文`，支援 4 項獨立「念幾次」（`0/1/2/3`）、段間停頓、語速與播完最後一題自動回到第 1 題全部循環。
     - **20 句 A/B 對話與逐句問答解析**：串接 GAS `generateDialog` 生成 A/B 各 10 句（共 20 句）與逐句問答深度解析，支援深度解析／快速連貫／純英文模式與重複循環播放（約 10–15 分鐘聽力輸入）。
   - **雙語互動對話區、標準雙語字卡、耳機輪播聽力播放器與 YouTube 解析匯入**：完整保留並與雲端雙向同步。

---

## 區塊二：檔案結構與模組職責

```text
D:\AG-APP\aienglinshLearning\
├── GEMINI.md                  # 專案規範與開發紀錄（與 PROJECT_ARCHITECTURE.md 100% 同步）
├── PROJECT_ARCHITECTURE.md    # 專案架構文件（與 GEMINI.md 100% 同步）
├── .gitignore                 # 排除 _backup/、.env、*.local 與系統暫存檔
├── index.html                 # 響應式主介面結構、分頁與版本浮水印
├── style.css                  # 高對比深色 RWD 排版、字卡翻轉動畫、播放器與面板樣式
├── scenarios.js               # 標準化 JSON Schema 預設情境庫與擴充資料介面
└── app.js                     # 核心狀態管理、情境引擎、語音辨識、輪播控制器與匯入解析器
```

- **`scenarios.js`**：純資料層與 Schema 常數（`DEFAULT_SCENARIOS`、`SCENARIO_SCHEMA_VERSION`），掛載於全域 `window.ScenarioLibrary`，與核心 UI 邏輯完全解耦。
- **`app.js`**：核心骨幹寫死（雙語顯示模板、字卡渲染、TTS `onend` 序列控制器、對話結構強制器、`localStorage` 持久化管理器），動態讀取 `ScenarioLibrary` 與使用者匯入資料。

---

## 區塊三：雙 AI 協作與開發規範

1. **核心骨幹寫死 ＋ 情境資料動態抽離**：
   - 嚴禁將單字或對話內容寫死於 `index.html` 或 `app.js` 渲染模板中；所有學習內容必須透過標準化 Scenario JSON 物件驅動。
   - 修改或新增情境時，優先擴充 `scenarios.js` 或使用匯入介面，避免改動穩定渲染骨幹。
2. **雙檔同步鐵律（`SYNC_EQUAL = True`）**：
   - 任何對專案規範、架構、資料格式或工作日誌的更新，必須同時寫入 `GEMINI.md` 與 `PROJECT_ARCHITECTURE.md`，且位元組內容須 100% 相等。
3. **修改前備份原則**：
   - 凡對既有專案檔案進行修改，須先讀取系統時間（`YYYYMMDD_HHMMSS`），將受影響檔案備份至 `D:\AG-APP\aienglinshLearning\_backup\YYYYMMDD_HHMMSS\`，並確保 `.gitignore` 已排除 `_backup/`。
4. **檔案編碼與換行規範**：
   - 所有專案純文字檔案統一採用 **UTF-8（無 BOM）** 與 **Windows `CRLF`（`\r\n`）** 換行格式（`LF_ONLY = 0`）。
5. **語法與品質驗證規範**：
   - 每次施工交付前須確認全專案零語法錯誤（`syntaxErrors = 0`）、HTML 標籤與 CSS 括號完整配對、無重複邏輯與無未處理之非同步競爭條件（特別是 `speechSynthesis.onend` 佇列控制）。
6. **版本浮水印對齊**：
   - 每次正式提交版本遞增（如 `第001版` ➔ `第002版`），須同步更新 `index.html` 左下角版本浮水印（含 `app.js` `APP_META`）與本文件區塊五工作日誌（含實際日期時間與 Git commit 雜湊值）。

---

## 區塊四：資料結構規範

### 4.1 情境資料 JSON Schema（`scenarios.js` & `localStorage`）

```json
{
  "id": "parent-child-daily",
  "title": "親子日常英文",
  "subtitle": "居家生活高頻互動句與單字",
  "category": "日常生活",
  "icon": "🏠",
  "source": "builtin | custom | youtube",
  "youtubeUrl": "",
  "createdAt": "2026/11/29 14:10",
  "items": [
    {
      "id": "pc-001",
      "word": "Time to brush your teeth",
      "phonetic": "/taɪm tuː brʌʃ jʊr tiːθ/",
      "partOfSpeech": "phrase",
      "meaningZh": "該刷牙囉",
      "exampleEn": "It is time to brush your teeth before going to bed.",
      "exampleZh": "睡覺前該去刷牙囉。",
      "tags": ["睡前", "習慣"]
    }
  ],
  "dialogues": [
    {
      "keywords": ["tooth", "teeth", "brush", "sleep", "bed", "刷牙", "睡覺"],
      "userPromptHint": "該睡覺刷牙了怎麼說？",
      "replyEn": "Hey sweetie, it's getting late. Time to brush your teeth and get ready for bed!",
      "replyZh": "寶貝，時間不早了。該刷牙準備睡覺囉！",
      "exampleEn": "Don't forget to rinse your mouth after brushing your teeth.",
      "exampleZh": "刷完牙別忘了漱口喔。",
      "vocab": [
        {
          "word": "brush your teeth",
          "meaningZh": "刷牙",
          "partOfSpeech": "phrase"
        },
        {
          "word": "get ready for bed",
          "meaningZh": "準備上床睡覺",
          "partOfSpeech": "phrase"
        }
      ]
    }
  ]
}
```

### 4.2 AI／系統對話回應強制四段結構

每次對話回應物件固定包含以下欄位，缺一不可：
- `replyEn`：英文回覆
- `replyZh`：中文翻譯
- `exampleEn` / `exampleZh`：延伸例句（英／中）
- `vocab`：重點單字解析陣列（`word`、`meaningZh`、`partOfSpeech`）

---

## 區塊五：工作日誌與版本紀錄

| 版次 | 施工日期時間 | Commit Hash | 施工項目與異動摘要 |
| :--- | :--- | :--- | :--- |
| `#005（第005版）` | `2026/11/29 15:53` | `PENDING_COMMIT` | 實戰體驗全面升級：新增 `enumerateDevices()` 廣角多鏡頭切換（`鏡頭 1 / 2 / 3`＋最小 `zoom`）、`object-fit: contain` 等比預覽＋中央十字準星＋拍後 1.2 秒原位疊加核對層消除拍攝落差；支援 `10 / 20 / 30 / 50` 組場景單字例句生成（`targetCount`）；新增「🎧 耳機聽力迴圈控制台」含四段獨立次數之「單字＋例句交替迴圈（全部自動回到第1題循環）」與「20 句 A/B 情境對話生成（`generateDialog`）＆ 逐句問答深度解析循環播放」；版本浮水印更新為 `第005版`。 |
| `#004（第004版）` | `2026/11/29 15:31` | `5f1c9cb` | GAS v004 全協定對齊與 AI 情境共創升級：新增「✨ AI 共創情境」討論視窗（對接 `scenarioDiscuss` 多輪討論與定案生成＋`chatHistory` 延續）；完全對齊 GAS v004 資料欄位（`cards`、`meaning`、`example`、`note`、`starred`、`toggleStar`、`deleteScenario.scenarioId`、`analyzeYoutube`、`chat` 回傳格式、`analyzeScene` Data URL＋`focusTag`＋`sceneTitle`）；版本浮水印更新為 `第004版`。 |
| `#003（第003版）` | `2026/11/29 15:12` | `560dfb6` | 核心升級：內建 `DEFAULT_GAS_URL` 串接 Google Sheets 雙向雲端同步（CORS `text/plain` + `redirect: 'follow'`）與安全 AI 中繼（免重複填 API Key）；新增「📷 場景拍攝」多模態相機工作台（支援拍照最多 10 張、1 分鐘每 5 秒輕量抽幀、Canvas ≤1024px / JPEG ≤150KB 壓縮、零本機儲存與自動釋放鏡頭記憶體）；版本浮水印更新為 `第003版`。 |
| `#002（第002版）` | `2026/11/29 14:46` | `51082af` | 體驗優化：將版本浮水印統一固定於畫面左下角（`bottom: 12px; left: 12px;`）並由 `app.js` 同步渲染時間；鎖定行動裝置 Viewport 與 CSS／JS 防雙指縮放及雙擊放大機制，確保快速操作與字卡翻轉不跑版。 |
| `#001（第001版）` | `2026/11/29 14:14` | `6fdc2ae` | 新專案初始化：建立 `.gitignore`、雙檔同步開發規範（`GEMINI.md`、`PROJECT_ARCHITECTURE.md`）、高對比深色 RWD 主介面（`index.html`、`style.css`）、動態情境庫（`scenarios.js`）與語音對話／字卡／耳機輪播／YouTube 匯入核心引擎（`app.js`）。 |
