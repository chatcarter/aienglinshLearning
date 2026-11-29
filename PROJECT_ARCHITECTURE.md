# AI 英文生活學習與情境對話助手 — 專案架構與雙 AI 協作開發規範

> **版號標記**：`第017版`  
> **最後更新**：`2026/11/30 00:58`  
> **同步規範**：本文件（`GEMINI.md`）與 `PROJECT_ARCHITECTURE.md` 必須保持 **100% 完全一致**（`SYNC_EQUAL = True`）。

---

## 區塊一：專案總覽與系統目標

1. **專案名稱**：AI 英文生活學習與情境對話助手（AI English Life Learning & Scenario Companion）
2. **專案定位**：跨平台（手機直向／橫向、平板、桌面瀏覽器）免安裝純前端響應式 Web App，聚焦「真實生活情境英語對話、雙語字卡記憶、耳機無間斷語音輪播、YouTube 教學影片解析匯入」。
3. **視覺與使用體驗規範**：
   - **高對比深色科技風格**：主背景 `#383838`（深石板灰），搭配卡片層次 `#2B2B2B` / `#424242`、亮青 `#00E5FF`、翠綠 `#2ED573`、琥珀金 `#FF9F43` 與純白 `#FFFFFF` 文字，確保戶外與夜間學習清晰不刺眼。
   - **版號浮水印（深層強制更新穿透按鈕）與「📜 更新日誌」視窗**：移至頁面最底端頁尾容器（`.app-footer`），僅在使用者滑到底部時自然呈現、不懸浮遮擋畫面；版本膠囊外觀精簡為純粹的 `<button type="button" id="versionWatermark">`（`第017版`），完整保留點擊後以 `cache: 'no-store'` 解析遠端最新版號、清除 Cache Storage 並以 `?_v=<timestamp>&ver=<version>` 強制重新載入穿透快取；其旁新增「📜 更新日誌」按鈕（`#openChangelogBtn`），點擊可展開第017版至第001版之完整歷史更新日誌視窗（`#changelogModal`，`z-index: 950`），頂部置頂固定關閉按鈕（`✕`）且支援 `Esc` 鍵關閉；點擊後先透過 `fetch('./index.html?nocache=' + Date.now(), { cache: 'no-store' })` 解析遠端最新版號與時間（支援 `第XXX版` / `第XXXA版` / `第XXXB版`），再清除 `Cache Storage` 與解除 Service Worker（完整保留 `localStorage` 設定與雲端狀態），並以 `?_v=<timestamp>&ver=<version>` 強制重載使 `index.html` 動態帶入版號查詢參數載入 `style.css` / `scenarios.js` / `app.js` 穿透手機端快取；若遠端版號仍與目前相同亦顯示友善提示。
   - **防背景縮放鎖定**：透過 Viewport `user-scalable=no`、CSS `touch-action: pan-y` / `manipulation` 與 JS 多點觸控／手勢／雙擊放大攔截，確保行動裝置操作時不誤觸背景縮放跑版。
4. **核心功能模組**：
   - **情境選擇與擴充面板 ＋ 雲端雙向同步（[GAS.txt](file:///D:/AG-APP/aienglinshLearning/GAS.txt)）**：精簡前排按鈕（`📷 場景拍攝`、`📖 情境故事／AI 共創` 與 `⋯ 管理` 選單），預設串接 `DEFAULT_GAS_URL`（Google Apps Script v009 中繼與 Google Sheets `Scenarios`／`Cards`／`Dialogs` 三表，含 `storyBriefJson` 第 7 欄、完整 `dialogs` 同步與 `ttsBatch` 批次語音合成），支援內建情境雲端合併、跨裝置刪除對齊與 `60` 秒 `AbortController` 逾時防護。
   - **「💬 雙語互動對話」Speak AI 自然對話引擎**：延續目前選定情境（含 `storyBrief` 與字卡詞彙）或一鍵切換生活主題（點餐／購物／問路／親子日常），自動生成 **3 個雙語角色扮演小任務** 並隨對話進展自動打勾 `✅`；支援「💡 幫我想一句」一鍵生成 2 句救命範例、**🇹🇼 ➔ 🇺🇸 中文卡詞救命**翻譯引導跟讀接續、**✨ 更自然說法**非打斷即時微調重念、以及「🎙️ 手動說話／📞 免持連續通話（AI 念完自動開麥、停頓 1.5 秒自動送出）」雙模式；所有控制列採 `flex-wrap` 防重疊排版，手機窄螢幕最小觸控高度 `38px`。
   - **「📷 場景拍攝」故事優先（Story-First）兩步驟多模態模組**：頂部置頂（`position: sticky`）固定 `44x44px` 右上角 `✕` 關閉鈕（隨時中止相機與麥克風串流、清空暫存並返回主頁），保留 `enumerateDevices()` 廣角多鏡頭切換、`object-fit: contain`、中央十字準星、拍後 `1.2` 秒原位確認與拇指好按快門區；拍後先進入「📖 分析情境故事與需求（`analyzeSceneStory`）」檢視／編輯／語音微調故事脈絡並勾選是否同步生成 20 句對話，定案後再依故事生成 `10 / 20 / 30 / 50` 組雙語字卡（亦保留 `⚡ 直接生成字卡` 捷徑）。
   - **「📖 情境故事與 AI 擴充工作台」**：整合既有情境故事摘要（`storyBrief`）、歷次補充時間軸與語音輸入，支援一鍵「➕ 依新敘述追加新字卡」（不重複追加，GAS `expandScenarioStory`）、「🎭 依最新故事重寫 20 句對話」，並完整保留 `scenarioDiscuss` 多輪討論與定案引擎。
   - **「🎧 耳機聽力控制台」（中英雙語同步點亮 × CSS 全螢幕倍速切換 × 🔒 原生 `<audio loop>` 鎖屏播放器）**：集中於 Tab 3（`#panel-player`），整合「單字＋例句交替」、「20句 A/B 配對」、「全題庫混排」三模式之統一**雙語同步跟讀方框（`#liveFollowBox`）**；英文僅針對單字本體（排除標點符號）透過 `onboundary`＋音節比例計時備援逐字亮燈，中文則依標點與自然語意切分為 `.tts-zh-segment`（排除標點符號），播英文時依英文進度比例即時同步點亮對應中文語意片段、播中文時逐段點亮；右下角提供 `⛶ 全螢幕練習 / 🗕 縮小回復` 純 CSS 全螢幕大字聚焦模式，並於全螢幕控制列內建 `0.8x / 1.0x / 1.15x / 1.3x` 倍速按鈕與主畫面語速雙向同步；另保留輕量化 **「🔒 鎖屏背景播放器」** 維持關螢幕省電穩定。
   - **標準雙語字卡（含重複發音、逐字顏色比對跟讀、本機錄音自檢、⚡ 核心句型換字快問快答與弱點閉環）與 YouTube 公開 CC 字幕解析匯入**：於字卡區內建 `#cardShadowCard`、`#patternDrillCard`（4–5 題連續換詞肌肉記憶訓練）與獨立視窗 `#shadowPracticeModal`（`z-index: 950`），提供前端零 API 逐字綠／橘紅亮燈比對（`compareShadowWords()`）、`🔊 原音`／`🐢 慢速重聽`／`🎤 再念一次`、`MediaRecorder` 記憶體暫存錄音回播（含 Android 單麥防搶佔保護 `startPureLocalRecording()`），並於對話區提供「👆 點英文單字即查氣泡（`z-index: 900`）＋ ➕ 收入本情境字卡」與「📋 整理本次 3～5 句重點句型小結卡」一鍵批次存入本情境字卡；YouTube 匯入區新增「📥 抓 CC 字幕」（GAS v011 `fetchYoutubeCaptions`），僅抓影片公開 CC 字幕軌並自動清時間軸，無 CC 字幕時友善提示改用手動貼上，零額外 AI 負擔。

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
├── app.js                     # 核心狀態管理、情境引擎、語音辨識、輪播控制器與匯入解析器
└── GAS.txt                    # Google Apps Script v012 完整雲端後端程式碼（與前端 100% 同步）
```

- **`scenarios.js`**：純資料層與 Schema 常數（`DEFAULT_SCENARIOS`、`SCENARIO_SCHEMA_VERSION`），掛載於全域 `window.ScenarioLibrary`，與核心 UI 邏輯完全解耦。
- **`app.js`**：核心骨幹寫死（雙語顯示模板、字卡渲染、TTS `onend` 序列控制器、對話結構強制器、`localStorage` 持久化管理器），動態讀取 `ScenarioLibrary` 與使用者匯入資料。

---

## 區塊三：雙 AI 協作與自動化開發核心規範

1. **雙 AI 協作分工原則**：
   - **對話 AI**：負責需求討論、架構規劃、協定設計與施工指令撰寫。
   - **AG（Antigravity）**：負責實際讀取／修改專案程式碼、本機與雲端腳本檔案（含 `GAS.txt`）、執行自動備份與驗證並推送版控。
2. **核心骨幹寫死 ＋ 情境資料動態抽離**：
   - 嚴禁將單字或對話內容寫死於 `index.html` 或 `app.js` 渲染模板中；所有學習內容必須透過標準化 Scenario JSON 物件驅動。
   - 修改或新增情境時，優先擴充 `scenarios.js` 或使用匯入介面，避免改動穩定渲染骨幹。
3. **雙檔同步鐵律（`SYNC_EQUAL = True`）**：
   - 任何對專案規範、架構、資料格式或工作日誌的更新，必須同時寫入 `GEMINI.md` 與 `PROJECT_ARCHITECTURE.md`，且位元組內容須 100% 相等。
4. **修改前自動備份快照原則**：
   - 每次修改既有專案檔案前，AG 須自動讀取系統時間（`YYYYMMDD_HHMMSS`），將即將修改的檔案備份至 `D:\AG-APP\aienglinshLearning\_backup\YYYYMMDD_HHMMSS\`，並確保 `.gitignore` 已排除 `_backup/`。
5. **檔案編碼、換行與品質驗證規範**：
   - 所有專案純文字檔案統一採用 **UTF-8（無 BOM）** 與 **Windows `CRLF`（`\r\n`）** 換行格式（`LF_ONLY = 0`）。
   - 每次施工交付前須確認全專案零語法錯誤（`syntaxErrors = 0`）、HTML 標籤／DOM ID／CSS 括號完整配對、Edge 無頭瀏覽器渲染通過，以及無未處理之非同步競爭條件（特別是 `speechSynthesis.onend` 佇列控制）。
6. **版本浮水印、工作日誌與 Git 自動推送**：
   - 每次施工完成須同步更新 `index.html` 左下角版本浮水印（含 `app.js` `APP_META`），並於 `GEMINI.md` 與 `PROJECT_ARCHITECTURE.md` 區塊五工作日誌**最頂端**自動寫入最新修改紀錄（含實際日期時間與 Git commit 雜湊值），確認同步無誤後執行 `git add .` / `git commit` / `git push origin main` 推送至 GitHub。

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
| `#017（第017版）` | `2026/11/30 00:58` | `4f59e11` | **全來源字卡淨化規則與標題／情境主題高關聯單字篩選**：(1) 於 [scenarios.js](file:///D:/AG-APP/aienglinshLearning/scenarios.js) 建立統一字卡淨化與關聯排序引擎 `sanitizeAndRankScenarioItems()`（含 `containsUrlOrDomain()`、`containsDigits()`、`isBlockedPersonalName()`、`sanitizeCardWord()`），嚴格過濾人名（`John`、`Mary`、`David`、`Ken`、`Mike`、`Tom`、`Lisa`、`Amy`、`小明`、`阿Ken` 等，保留 `April`、`May`、`Summer`、`Grace` 等一般生活詞義）、排除含數字或英數混搭字元（`00:12`、`1080p`、`5G`、`V70`、`No.1` 等 `[0-9]`）、排除網址與網域（`http`、`www`、`.com`、`.tw`、`.ai`、`youtu.be` 等），並徹底清除標點與特殊符號（如 `><+=` 等），僅保留乾淨字母與單字間距，若清理後主詞為空或無效即剔除；(2) 依當下「情境名稱／影片標題／辨識主題」計算候選單字與主題的關聯分數，將高度貼題的核心單字／短片語排序在前，並於 [app.js](file:///D:/AG-APP/aienglinshLearning/app.js) 全面整合至 `addOrUpdateScenario()`、`appendItemsToActiveScenario()`、`extractTopicVocabFromTranscript()`、`parseTextToItems()`、`handleYoutubeAiParse()`、`saveYoutubePack()`、`saveCustomTextScenario()`、`confirmStoryAndGenerateCards()`、`analyzeCapturedScene()`、`expandActiveScenarioStory()`、`runScenarioDiscuss()` 及所有 AI 提示詞；(3) 維持全站彈性排版與手機窄螢幕按鈕最小高度 `38px` 零重疊，頁尾版號膠囊與更新日誌同步更新為 `第017版`，Chrome 無頭瀏覽器於 `375×812` 與 `360×800` 實測淨化規則、主題優先排序、零例外及零水平溢出全數通過。 |
| `#016B（第016B版）` | `2026/11/30 00:48` | `87b8cbb` | **目前情境主標題支援點擊直接重新命名與即時持久化同步**：(1) 於 [index.html](file:///D:/AG-APP/aienglinshLearning/index.html) 目前選中情境顯示列（`#scenarioCurrentRow`）將主標題改為可點擊按鈕（`#activeScenarioTitleBtn`＋`✏️` 提示），點擊原地切換為重新命名輸入框（`#scenarioRenameBox`／`#scenarioRenameInput`，自動帶入並全選目前名稱，支援鍵盤／語音輸入）與「✓ 儲存」（`#saveScenarioRenameBtn`）／「✕ 取消」（`#cancelScenarioRenameBtn`）按鈕，不影響右側「🗂️ 切換情境」按鈕（`#openScenarioPickerBtn`）；(2) 於 [app.js](file:///D:/AG-APP/aienglinshLearning/app.js) 實作 `enterScenarioRenameMode()`、`cancelScenarioRename()`、`commitScenarioRename()`，支援 `Enter` 儲存、`Esc` 取消、失焦安全儲存／還原及空白名稱防呆還原，儲存後即時同步更新上方情境摘要列（`#activeScenarioSummary`）、對話主題提示（`#speakActiveTopicBadge`）、字卡與耳機佇列／鎖屏標題，並持久化寫入 `localStorage`（含 `CUSTOM_SCENARIOS` 與 `BUILTIN_OVERRIDES.title`）及雲端同步（`pushScenarioToCloud()` + `mergeCloudScenarios()`）；(3) 於 [style.css](file:///D:/AG-APP/aienglinshLearning/style.css) 為輸入框與操作按鈕採用彈性換行排版，桌機與手機窄螢幕按鈕最小高度 `38px` 零重疊、零水平溢出；頁尾版號膠囊與更新日誌彈窗同步更新為 `第016B版`，Chrome 無頭瀏覽器於 `375×812` 與 `1280×800` 實測重新命名與重整後持久化、空白／`Esc` 防呆、零例外及零水平溢出全數通過。 |
| `#016A（第016A版）` | `2026/11/29 21:11` | `73af5f9` | **離線智慧解析直接產出 50～60 個中英關鍵字單詞卡＋延伸短例句**：(1) 於 [scenarios.js](file:///D:/AG-APP/aienglinshLearning/scenarios.js) 內建涵蓋旅遊機場、地鐵轉乘、住宿飯店、餐廳點餐美食、購物退稅伴手禮、景點觀光、親子居家、職場會議、3C 開箱評測與健康運動生活共 **376 組離線雙語主題關鍵詞庫**（`OFFLINE_TOPIC_LEXICON`、`OFFLINE_TOPIC_META`），每筆皆含英文單字／短片語、詞性、繁體中文詞義、觸發關鍵詞及簡短英文延伸例句與中文翻譯；(2) 升級 [app.js](file:///D:/AG-APP/aienglinshLearning/app.js) `parseTextToItems()`、`extractChineseTopicVocabOffline()`、`extractTopicVocabFromTranscript()` 與 `trimConciseEnglishClause()`：情境 A（中文字幕，包含無標點中文旅遊長文）徹底根除被當成 1 張超長字卡的問題，依標題與字幕關鍵詞／主題權重免 Key 直接產出 **50～60 張中英對照單詞卡**；情境 B（英文字幕）精選 **50～60 個核心實詞與實用 2 字片語**並將延伸例句精簡於 **14 字以內子句**，且命中詞庫者即時帶出中文、其餘銜接背景補齊翻譯；(3) 同步調整「✨ Gemini AI 深度萃取」（`handleYoutubeAiParse()`）目標題數為 **50～60 題**主題相關生詞／短片語＋ 14 字內延伸短例句，並優化 `#ytParsedList` 預覽層次（英文單詞＋詞性 ➔ 中文詞義 ➔ 雙語短例句）與流暢捲動；(4) 頁尾版本膠囊與更新日誌彈窗同步更新為 `第016A版`，手機 375×812 實測無標點中文旅遊字幕產出 58 張中英單詞卡、零重疊且水平溢出為 0。 |
| `#016（第016版）` | `2026/11/29 20:43` | `c0c29d2` | **情境上下滑動視窗、來源分類圖示、頂部品牌快刷按鈕與 YouTube 主題生詞＋延伸例句**：(1) 將原本長橫向捲軸情境列改為「目前選中情境顯示列（`#scenarioCurrentRow`）＋『🗂️ 切換情境』按鈕（`#openScenarioPickerBtn`）」，點擊展開清爽深色上下滑動選擇視窗（`#scenarioPickerModal`，`z-index: 950`，含 `✕` 關閉鈕與 `#scenarioSearchInput` 搜尋篩選框），選取即切換並自動關閉；(2) 於 [scenarios.js](file:///D:/AG-APP/aienglinshLearning/scenarios.js) 與 [app.js](file:///D:/AG-APP/aienglinshLearning/app.js) 新增 `sourceType` 來源分類標記與自動推斷（`resolveSourceType()`）：拍照／場景拍攝顯示 `📷`、YouTube 匯入顯示 `▶️`、情境故事／AI 共創與預設情境顯示 `🪄`，同步呈現於目前選中列與選擇視窗；(3) 將頁首左上角品牌標題區塊升級為可點擊「版本確認與強制重新整理」快捷按鈕（`#brandRefreshBtn`），點擊直接執行與底部膠囊相同的 `cache: 'no-store'` 版本檢查與深層強制重載；(4) 升級 `stripUrlsFromLine()`、`isPromotionalTranscriptLine()`、`extractTopicVocabFromTranscript()` 與 `handleYoutubeAiParse()`，徹底過濾網址與 `youtube-transcript.ai` 宣傳結尾，回歸「辨識影片主題 ➔ 挑出主題相關生詞／短片語（上限 60 個）＋ 簡短延伸例句」字卡結構（AI 優先走 `geminiProxy`／個人 Key，離線改抓核心實詞／短片語搭配原句例句，生詞與例句嚴格分開）；(5) 所有新增控制列與視窗採彈性排版與手機最小 `38px` 觸控高度零重疊，頁尾版本膠囊與更新日誌同步更新為 `第016版`。 |
| `#015C（第015C版）` | `2026/11/29 20:19` | `1efcc24` | **純英文字幕自動批次補齊繁體中文翻譯、清理廣告結尾與點擊情境自動切換**：(1) 升級 [GAS.txt](file:///D:/AG-APP/aienglinshLearning/GAS.txt) 至 v012 新增 `action: 'geminiProxy'` 安全文字翻譯中繼；於 YouTube 解析預覽區（`#ytTranslateMissingBtn`）與「📁 雙語字卡練習」（`#cardTranslateMissingBar`、`#cardTranslateMissingBtn`）同步新增「🇹🇼 一鍵補齊全部／本包中文翻譯」，離線智慧解析偵測到純英文佔位字卡時自動以每批 15 句分段呼叫 `geminiProxy`（並支援本機 Gemini API Key 備援）補齊道地繁體中文翻譯，字卡區補齊後同步寫回 `localStorage`（含 `BUILTIN_OVERRIDES`）與雲端；(2) 新增 `isPromotionalTranscriptLine()` 並整合至 `cleanFetchedYoutubeCaptions()`、`parseTextToItems()` 與貼上監聽，自動濾除 `youtube-transcript.ai` 宣傳結尾（如 `Generated by https://youtube-transcript.ai...` 與 `Interactive version (ask the video...`）；(3) 升級 `selectScenario()`：點擊上方「學習情境」膠囊時，若目前停留在「YouTube 匯入」分頁，自動切換至「📁 雙語字卡練習」並同步刷新字卡、耳機播放器與對話開場白；(4) 所有新增按鈕採 `flex-wrap` 與手機最小高度 `38px` 零重疊排版，頁尾版本膠囊與更新日誌同步更新為 `第015C版`。 |
| `#015B（第015B版）` | `2026/11/29 20:03` | `b101aca` | **整合 `youtube-transcript.ai` API 雙層自動備援與一鍵開網頁複製**：(1) 於設定視窗（`#transcriptAiKeyInput`）與 YouTube 解析區塊折疊設定列（`#ytTranscriptAiDetails`、`#ytTranscriptAiKeyInput`、`#saveYtTranscriptAiKeyBtn`）同步新增「YouTube Transcript AI Key（選填，每日免費 10 次）」設定，金鑰安全儲存於本機 `localStorage`（`state.settings.transcriptAiKey`），嚴禁任何真實金鑰硬編碼於公開程式碼；(2) 升級 `fetchYoutubeCcCaptions()` 為雙層自動備援：第一層優先透過免費 GAS `fetchYoutubeCaptions` 抓取公開 CC 字幕（不扣額度），若未抓到或離線且已設定 API Key，第二層自動改走 `fetchYoutubeTranscriptAi()` 呼叫 `https://youtube-transcript.ai/transcript/<videoId>.txt`（支援 `Bearer` 標頭與查詢參數兼容認證），抓回後自動過濾 `[0:05]`/`[00:05]` 時間戳記、標題標頭與碎行，並針對 `429`（今日 10 次免費額度用完）或 `401`（金鑰無效）於 `#ytCcStatusBanner` 清楚提示原因；(3) 於「📥 抓 CC 字幕」旁新增「🌐 前往 Transcript AI 複製」快捷按鈕（`#ytOpenTranscriptAiBtn`），點擊自動複製目前 YouTube 網址至剪貼簿並開啟 `https://youtube-transcript.ai/`，同時於 `#ytTranscriptInput` 新增 `paste` 自動偵測清理 `[0:05]` 時間軸格式；(4) 所有新增控制列採 `flex-wrap` 與手機最小高度 `38px` 零重疊排版，頁尾版本膠囊與更新日誌視窗同步更新為 `第015B版`。 |
| `#015A（第015A版）` | `2026/11/29 19:49` | `9beab6c` | **強化 YouTube 抓 CC 字幕多來源／多語系備援（GAS v011）與清楚錯誤提示**：(1) 升級 [GAS.txt](file:///D:/AG-APP/aienglinshLearning/GAS.txt) 至 v011，`fetchYoutubeCaptions_` 依序嘗試 `youtubei/v1/player`（`ANDROID` client）、watch 頁面 `ytInitialPlayerResponse`（平衡大括號 JSON 解析）、`youtubei/v1/player`（`WEB` client）與公開 `timedtext` 多途徑備援，安全捕捉同意頁／機器人驗證／年齡限制例外；(2) 建立多語系候選排序備援清單（`en`/`en-US`/`en-GB` ➔ `zh-Hant`/`zh-TW` ➔ `zh-Hans`/`zh-CN` ➔ 其他可用語系，兼顧人工與 `asr` 自動字幕），單條字幕為空或解析失敗時自動嘗試下一條，並同時支援 XML（`<text>`/`<p>`）與 `json3` 格式解析、完整 HTML 實體解碼及時間軸清理；(3) 後端回傳明確 `reason` 與 `message`（區分 `NO_CAPTIONS`、`YOUTUBE_BLOCKED`、`CAPTION_FETCH_EMPTY`、`VIDEO_UNAVAILABLE`、`INVALID_VIDEO_ID`），前端 [app.js](file:///D:/AG-APP/aienglinshLearning/app.js) 強化 `gasPost()` 附帶 `reason`／`payload`，並於點擊「📥 抓 CC 字幕」時顯示進行中狀態與 `#ytCcStatusBanner` 提示列，成功顯示語系與來源，失敗明確區分未部署新版 GAS、YouTube 暫時阻擋驗證或無公開 CC 字幕，並引導改用 YouTube「顯示文字記錄」複製貼上（零額外 AI 消耗）；(4) 頁尾版本膠囊與更新日誌彈窗更新為 `第015A版`，保留深層強制更新穿透力與響應式防重疊排版。 |
| `#015（第015版）` | `2026/11/29 19:35` | `6c8375a` | **頁面最底部版號膠囊精簡 × 滑到底部「📜 更新日誌」視窗 × 全案收尾拋光**：(1) 精簡左下角版號膠囊外觀為純粹簡潔的 `第015版`，並移至頁面最底部的頁尾容器（`.app-footer`），僅在使用者滑到頁面最底端時自然呈現，不懸浮遮擋畫面亦不干擾操作；(2) 完整保留版本膠囊之深層強制更新穿透力（點擊後以 `cache: "no-store"` 解析遠端最新版號、清除 Cache Storage 並以 `?_v=<timestamp>&ver=<version>` 強制重新載入）；(3) 於版本膠囊旁新增「📜 更新日誌」按鈕（`#openChangelogBtn`），點擊展開自第015版至第001版之完整歷史更新日誌彈窗（`#changelogModal`，`z-index: 950`），頂部置頂固定關閉按鈕（`✕`），採高對比卡片列表並清晰標註版號、日期與白話重點項目；(4) 頁尾控制項與日誌視窗全面採用響應式彈性換行（`flex-wrap`）與手機窄螢幕（360px～430px）最小 `38px` 觸控高度，完美融合深石板灰 `#383838` 高對比科技風格。 |
| `#014（第014版）` | `2026/11/29 19:26` | `9968055` | **句型換字快問快答 × 對話點單字即查收藏 × 聊完 3～5 句重點小結卡 × YouTube 一鍵抓公開 CC 字幕**：(1) 統一安全分層與響應式防重疊排版（單字氣泡 `#wordLookupPopover` `z-index: 900`、跟讀彈窗 `#shadowPracticeModal` `z-index: 950`、全螢幕舞台 `#liveFollowBox.is-fullscreen` `z-index: 9999`，手機按鈕最小高度 `38px` 採 `flex-wrap`）；(2) 於字卡區新增 **⚡ 核心句型換字快問快答（`#patternDrillCard`）**，依目前情境動態抽出萬用句型與 4–5 組生活換詞提示（`buildPatternDrillSetsForScenario()`、`startPatternDrillSpeech()`），開口說整句後即時逐字比對並與弱點清單連動；(3) 對話 AI 英文回覆與例句全面升級為可點擊單字（`renderTappableEnglishText()`、`.tap-word`），點擊原地彈出視口防裁切氣泡顯示音標、🔊 發音、中文釋義與 **「➕ 收入本情境字卡」**（`appendItemsToActiveScenario()` 同步寫入 `localStorage`、`BUILTIN_OVERRIDES.addedItems` 與 GAS 雲端）；(4) 於對話工具列新增 **「📋 整理本次重點句型」**（`buildChatSummaryItems()`、`openChatSummaryCard()`），免額外 AI 即可由本機對話統整 3～5 句實用句型小結並支援 **「💾 一鍵全部存成本情境字卡」**；(5) YouTube 連結旁新增 **「📥 抓 CC 字幕」**（`fetchYoutubeCcCaptions()`）並同步升級 [GAS.txt](file:///D:/AG-APP/aienglinshLearning/GAS.txt) 至 v010 新增 `action: 'fetchYoutubeCaptions'`，僅抓公開掛載 CC 字幕軌並自動清除 `00:00` 時間軸與碎行，無開放 CC 時回報友善提示「此影片沒有開放 CC 字幕，請改用貼上文字」零額外 API 消耗；版本浮水印更新為 `第014版 2026/11/29 19:26`。 |
| `#013B（第013B版）` | `2026/11/29 19:17` | `a98e176` | **跟讀逐字顏色比對 × 本機錄音防搶佔回播 × 🔥 錯題自動收錄與弱點複習閉環**：(1) 建立前端零 API 逐字跟讀比對引擎（`compareShadowWords()`、`renderShadowTokens()`），支援單字／例句（`#cardShadowCard`）、對話「✨ 更自然說法」／AI 回覆、聽力跟讀框（`#followShadowChallengeBtn`）與獨立視窗（`#shadowPracticeModal`），念對亮綠燈（`.shadow-word.is-hit`）、漏念或念歪亮橘紅燈（`.shadow-word.is-miss`）並顯示實際辨識文字與 `🔊 原音`／`🐢 慢速重聽`／`🎤 再念一次`；(2) 新增本機 `MediaRecorder` 記憶體錄音與「🎧 聽聽看我剛剛念的聲音」回播（絕不上傳雲端），並實作 Android 麥克風防搶佔保護（`tryAttachShadowRecorder()` 與 `audio-capture` 偵測自動降級為純語音辨識，搭配釋放音軌後「🎙️ 單獨錄音試聽」`startPureLocalRecording()`，杜絕麥克風鎖死或未捕捉例外）；(3) 自動收錄對話「✨ 更自然說法」及跟讀未完全通過句子至情境「🔥 待加強／弱點複習」（`recordWeaknessItem()`、`removeWeaknessItem()`、`#chatWeaknessDetails`、`#cardWeaknessSection`），於 [scenarios.js](file:///D:/AG-APP/aienglinshLearning/scenarios.js) 擴充 `normalizeWeaknesses()` 並透過既有 `storyBriefJson` 與 `BUILTIN_OVERRIDES`／`WEAKNESS_REMOVED` 達成 `localStorage` 與 GAS 雙向防重覆／防復活同步，提供「🔊 聽發音 / 🎤 跟讀挑戰 / ✅ 已練熟移除」完整閉環；(4) 所有新增面板與按鈕採 `flex-wrap`（手機最小高度 `38px`）無重疊，版本浮水印更新為 `第013B版 2026/11/29 19:17`。 |
| `#013A（第013A版）` | `2026/11/29 18:39` | `7473cb4` | **Speak AI 自然對話引擎升級（生活主題快捷／3小任務／救命提示／中文卡詞救命／溫柔修正／免持連續通話）× 防重疊響應式排版**：(1) 於「💬 雙語互動對話」新增沿用目前情境＋生活主題快捷按鈕（餐廳點餐、購物結帳、問路交通、親子日常 `SPEAK_PRESET_TOPICS`）與 **✅ 3 個角色扮演小任務清單**（`initSpeakRoleplayForTopic()`、`evaluateSpeakTasks()`），隨對話進度自動達標打勾；(2) 新增 **💡 幫我想一句**（`buildSpeakHints()` 展開上下文 2 句範例＋發音／帶入／直接送出）、**🇹🇼 ➔ 🇺🇸 中文卡詞救命**（`detectChineseRescueIntent()`＋`buildChineseRescueOffline()`＋AI 回覆接續跟讀按鈕）、**✨ 更自然說法**非打斷即時標籤（`evaluateGentleCorrection()`＋`practiceSpeakPhraseOnce()` 聽示範與立即重念）與 **🎙️ 手動／📞 免持連續通話雙模式切換**（AI 念完自動開麥、停頓 1.5 秒自動送出，切換頁籤／播放音訊自動釋放）；(3) 所有新控制列採 `flex-wrap`（手機最小高度 `38px`）並補齊 `.app-shell`/容器 `min-width: 0`；版本浮水印更新為 `第013A版 2026/11/29 18:39` 並擴充 `triggerDeepForceUpdate()` 版號正則支援英文後綴。 |
| `#012（第012版）` | `2026/11/29 18:11` | `a9bc86a` | **中英雙語同步點亮（去標點＋中文語意分段）× 全螢幕 4 段倍速按鈕**：(1) 升級 `tokenizeKaraokeContainer()` 僅對英文單字本體（排除純標點符號）產生 `.tts-word-token` 亮燈；(2) 新增 `tokenizeChineseSegments()` 依中英文標點符號及 4–5 字自然語意切分 `.tts-zh-segment`（標點不亮燈），並升級 `speakText()` 於播英文時依英文進度比例即時同步點亮對應中文語意片段（`zhSyncTarget`），播中文時逐段點亮（`zhKaraokeTarget`），適用一般內嵌與全螢幕模式；(3) 全螢幕跟讀控制列新增 `0.8x / 1.0x / 1.15x / 1.3x` 四顆高對比倍速切換按鈕（`#followFsSpeedGroup`、`applyFollowSpeed()`），即時套用並與主畫面語速滑桿雙向同步不跳回舊值；(4) 鎖屏背景播放器維持輕量化無動畫，版本浮水印更新為 `第012版 2026/11/29 18:11`。 |
| `#011（第011版）` | `2026/11/29 17:58` | `2ffeaa6` | **雙語同步跟讀方框 × 逐字亮燈卡拉 OK × CSS 全螢幕模式 × 鎖屏介面輕量化**：(1) 於「🎧 耳機聽力」整併去除重複英文區塊，建立單一跨三模式共用之 **「雙語同步跟讀方框」**（`#liveFollowBox`），同步並列單字／音標／中文、英文句子／中文翻譯與 `shortTip`；(2) 新增 `tokenizeKaraokeContainer()` 與 `speakText()` 逐字亮燈引擎，優先監聽 `SpeechSynthesisUtterance.onboundary`（`name === 'word'`），並為不支援該事件之手機瀏覽器內建依語速與音節長度之計時器備援推進，朗讀中文與重點時亦同步高亮對應區塊；(3) 跟讀方框右下角新增 **`⛶ 全螢幕練習 / 🗕 縮小回復`** 切換按鈕（純 CSS `position: fixed; inset: 0; z-index: 9999` 覆蓋層＋大字級聚焦＋底部「⏮ 上一句 / ⏯ 暫停・繼續 / ⏭ 下一句」快捷列＋`Esc` 鍵回復）；(4) 鎖屏背景播放器移除上方重複整段英文預覽框（不加亮燈動畫維持省電穩定）並於下方章節補上簡潔中文翻譯；版本浮水印更新為 `第011版 2026/11/29 17:58`。 |
| `#010（第010版）` | `2026/11/29 17:38` | `ef740a9` | **強化左下角版號膠囊深層強制更新穿透力**：(1) 維持左下角同一顆 `#versionWatermark` 按鈕，點擊後先執行 `fetch('./index.html?nocache=' + Date.now(), { cache: 'no-store' })` 解析遠端 `第XXX版` 版號與發版時間，清除 `Cache Storage` 並解除/更新 Service Worker（完整保留 `localStorage` 設定與雲端狀態）；(2) 更新 [index.html](file:///D:/AG-APP/aienglinshLearning/index.html) 動態為 `style.css`、`scenarios.js` 與 `app.js` 帶入 `_v` 與 `ver` 查詢參數（並讓 [app.js](file:///D:/AG-APP/aienglinshLearning/app.js) 支援動態載入後立即執行 `init()`），重載時以 `?_v=<timestamp>&ver=<version>` 強制穿透手機快取；(3) 若遠端版號仍與本機相同或建置中，顯示「目前已是最新版本，或雲端建置中，稍後可再點一次」友善提示；版本浮水印更新為 `第010版 2026/11/29 17:38`。 |
| `#009（第009版）` | `2026/11/29 17:30` | `3b94f11` | **🔒 原生 `<audio loop>` 鎖屏背景播放器 × GAS `ttsBatch` 記憶體 WAV 音軌合成**：(1) 於「🎧 耳機聽力」控制台新增 **「🔒 準備鎖屏播放」** 按鈕與頁面內建 **「🔒 鎖屏背景播放器」**（`#lockscreenPlayerCard`），絕不自動黑屏或跳離頁面，依當下選定模式（單字例句交替／20句 A/B 配對／全題庫混排）與重複停頓參數去重整併片段；(2) [GAS.txt](file:///D:/AG-APP/aienglinshLearning/GAS.txt) 升級至 v009 新增 `action: 'ttsBatch'` 批次合成 Base64 音訊片段，前端透過 `AudioContext.decodeAudioData()` 與 24kHz 單聲道靜音取樣在記憶體組裝單一連續 WAV `Blob URL`，掛載至原生 `<audio controls loop playsinline>`；(3) 支援預設整輪 `loop` 開關、`0.8x / 1.0x / 1.15x / 1.3x` 倍速按鈕（`preservesPitch = true`）、`timeupdate` 章節時間軸即時高亮與「⏮ 上一句 / ⏭ 下一句」跳轉、`stopAllAudioLoops('lockscreen')` 防搶音、`MediaSession`（含 `setPositionState`）線控及 `URL.revokeObjectURL()` 釋放記憶體；版本浮水印更新為 `第009版 2026/11/29 17:30`。 |
| `#008（第008版）` | `2026/11/29 17:11` | `37625cd` | **深層強制更新膠囊 × 相機置頂關閉鈕 × 手機窄螢幕溢出修正 × 背景語音恢復**：(1) 將 `#versionWatermark` 升級為可互動 `<button type="button">` 膠囊按鈕，點擊執行 `triggerDeepForceUpdate()` 清除 `Cache Storage` 與解除 Service Worker（保留 `localStorage` 設定與同步資料），附 `?_v=` 強制重載並於載入後透過 `checkForceUpdateResult()` 回報最新狀態；(2) 將 `#cameraModal` 標題列改為 `position: sticky; top: 0;` 並設置 `44x44px` 圓形固定 `.camera-close-btn`（`✕`），點擊立即中止所有相機／麥克風串流並清空暫存返回主頁；(3) 針對 `.hearing-console`、`.voice-quality-bar`、`.voice-select-row .select-input` 與 `input[type="range"]` 加入 `min-width: 0` / `max-width: 100%` / `box-sizing: border-box` 與 `flex-wrap: wrap`，徹底解決 `360px–430px` 手機右側溢出問題；(4) 新增 `syncMediaPlaybackState()` 與 `setupVisibilityAudioRecovery()` 監聽 `visibilitychange` 與定時喚醒暫停的 `speechSynthesis`，於鎖屏或切回前景時自動恢復目前曲目並防重複排程；版本浮水印更新為 `第008版 2026/11/29 17:11`。 |
| `#007（第007版）` | `2026/11/29 16:51` | `9b58b4a` | **P0 穩定性修復 × 故事優先多模態流程 × 耳機控制台整合**：建立統一音訊／計時器排程中樞 `stopAllAudioLoops` 與 `playToken`、修復切換情境殘留題目與動態 `MediaSession` 鎖屏耳機按鍵派發；升級 `syncFromCloud()` 支援內建情境雲端資料合併與跨裝置刪除對齊、`gasPost` 加入 60 秒 `AbortController` 逾時保護、`startCameraStream` 關閉中斷防護與 `buildPairShortTip` 35 字精簡鎖定；將所有耳機播放模式整合至「🎧 耳機聽力」單一控制台並採用可摺疊細部設定與頂部大播放鍵；精簡情境列 `⋯ 管理` 選單，並推出「📷 先看圖分析情境故事（`analyzeSceneStory`）➔ 語音／文字微調定案 ➔ 生成字卡」及「📖 情境故事與 AI 擴充工作台（`expandScenarioStory` 不重複追加字卡／重寫對話）」；同步升級 `GAS.txt` 至 v007（含 `Scenarios` 第 7 欄 `storyBriefJson` 與 `Dialogs` JSON 安全防截斷）；版本浮水印更新為 `第007版`。 |
| `#006（第006版）` | `2026/11/29 16:13` | `94d28e2` | 聽力體驗與雙 AI 規範升級：重構 20 句 A/B 對話語音為「一問一答配對回合（A問B答英文兩遍微區分音調 ➔ 中文翻譯 ➔ 25–35字極簡重點 `shortTip`）」，全部 10 組播完自動回到第 1 句循環；新增高自然度神經網路語音自動推薦、英／中發音人下拉選擇與試聽按鈕、及英文（`0.7x–1.3x`）／中文（`0.8x–1.5x`）獨立語速滑桿；同步寫入完整 GAS v006 後端程式碼至 `GAS.txt`，並於區塊三正式寫入「雙 AI 協作與自動化開發核心規範」；版本浮水印更新為 `第006版`。 |
| `#005（第005版）` | `2026/11/29 15:53` | `3c3cd4c` | 實戰體驗全面升級：新增 `enumerateDevices()` 廣角多鏡頭切換（`鏡頭 1 / 2 / 3`＋最小 `zoom`）、`object-fit: contain` 等比預覽＋中央十字準星＋拍後 1.2 秒原位疊加核對層消除拍攝落差；支援 `10 / 20 / 30 / 50` 組場景單字例句生成（`targetCount`）；新增「🎧 耳機聽力迴圈控制台」含四段獨立次數之「單字＋例句交替迴圈（全部自動回到第1題循環）」與「20 句 A/B 情境對話生成（`generateDialog`）＆ 逐句問答深度解析循環播放」；版本浮水印更新為 `第005版`。 |
| `#004（第004版）` | `2026/11/29 15:31` | `5f1c9cb` | GAS v004 全協定對齊與 AI 情境共創升級：新增「✨ AI 共創情境」討論視窗（對接 `scenarioDiscuss` 多輪討論與定案生成＋`chatHistory` 延續）；完全對齊 GAS v004 資料欄位（`cards`、`meaning`、`example`、`note`、`starred`、`toggleStar`、`deleteScenario.scenarioId`、`analyzeYoutube`、`chat` 回傳格式、`analyzeScene` Data URL＋`focusTag`＋`sceneTitle`）；版本浮水印更新為 `第004版`。 |
| `#003（第003版）` | `2026/11/29 15:12` | `560dfb6` | 核心升級：內建 `DEFAULT_GAS_URL` 串接 Google Sheets 雙向雲端同步（CORS `text/plain` + `redirect: 'follow'`）與安全 AI 中繼（免重複填 API Key）；新增「📷 場景拍攝」多模態相機工作台（支援拍照最多 10 張、1 分鐘每 5 秒輕量抽幀、Canvas ≤1024px / JPEG ≤150KB 壓縮、零本機儲存與自動釋放鏡頭記憶體）；版本浮水印更新為 `第003版`。 |
| `#002（第002版）` | `2026/11/29 14:46` | `51082af` | 體驗優化：將版本浮水印統一固定於畫面左下角（`bottom: 12px; left: 12px;`）並由 `app.js` 同步渲染時間；鎖定行動裝置 Viewport 與 CSS／JS 防雙指縮放及雙擊放大機制，確保快速操作與字卡翻轉不跑版。 |
| `#001（第001版）` | `2026/11/29 14:14` | `6fdc2ae` | 新專案初始化：建立 `.gitignore`、雙檔同步開發規範（`GEMINI.md`、`PROJECT_ARCHITECTURE.md`）、高對比深色 RWD 主介面（`index.html`、`style.css`）、動態情境庫（`scenarios.js`）與語音對話／字卡／耳機輪播／YouTube 匯入核心引擎（`app.js`）。 |
