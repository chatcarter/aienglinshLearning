/**
 * 動態情境資料庫與標準化 Schema 模組 (scenarios.js)
 * 核心架構：與 app.js 渲染骨幹解耦，支援無限擴充與 JSON 匯入匯出。
 */
(function (global) {
  "use strict";

  const SCHEMA_VERSION = "1.0.0";

  const DEFAULT_SCENARIOS = [
    {
      id: "parent-child-daily",
      title: "親子日常英文",
      subtitle: "居家生活高頻互動句與起床／用餐／睡前習慣",
      category: "日常生活",
      icon: "🏠",
      source: "builtin",
      youtubeUrl: "",
      createdAt: "2026/11/29 14:10",
      items: [
        {
          id: "pc-001",
          word: "Time to wake up",
          phonetic: "/taɪm tuː weɪk ʌp/",
          partOfSpeech: "phrase",
          meaningZh: "該起床囉",
          exampleEn: "Good morning! It is time to wake up and stretch your arms.",
          exampleZh: "早安！該起床伸伸懶腰囉。",
          tags: ["早晨", "作息"]
        },
        {
          id: "pc-002",
          word: "brush your teeth",
          phonetic: "/brʌʃ jʊr tiːθ/",
          partOfSpeech: "phrase",
          meaningZh: "刷牙",
          exampleEn: "Remember to brush your teeth for two minutes before bed.",
          exampleZh: "睡前記得刷牙兩分鐘喔。",
          tags: ["睡前", "衛生"]
        },
        {
          id: "pc-003",
          word: "wash your hands",
          phonetic: "/wɑːʃ jʊr hændz/",
          partOfSpeech: "phrase",
          meaningZh: "洗手",
          exampleEn: "Please wash your hands with soap before eating dinner.",
          exampleZh: "吃晚餐前請用肥皂洗手。",
          tags: ["用餐", "衛生"]
        },
        {
          id: "pc-004",
          word: "put away your toys",
          phonetic: "/pʊt əˈweɪ jʊr tɔɪz/",
          partOfSpeech: "phrase",
          meaningZh: "把玩具收好",
          exampleEn: "Let us put away your toys together before story time.",
          exampleZh: "我們在講故事前一起把玩具收好吧。",
          tags: ["收納", "規矩"]
        },
        {
          id: "pc-005",
          word: "be careful",
          phonetic: "/biː ˈkɛrfəl/",
          partOfSpeech: "phrase",
          meaningZh: "小心一點",
          exampleEn: "Be careful! The floor is still wet after mopping.",
          exampleZh: "小心！剛拖完地，地板還是濕的。",
          tags: ["安全", "提醒"]
        },
        {
          id: "pc-006",
          word: "put on your shoes",
          phonetic: "/pʊt ɑːn jʊr ʃuːz/",
          partOfSpeech: "phrase",
          meaningZh: "穿上鞋子",
          exampleEn: "Hurry up and put on your shoes, or we will miss the bus.",
          exampleZh: "快點穿上鞋子，不然我們會錯過公車。",
          tags: ["出門", "穿搭"]
        },
        {
          id: "pc-007",
          word: "finish your vegetables",
          phonetic: "/ˈfɪnɪʃ jʊr ˈvɛdʒtəbəlz/",
          partOfSpeech: "phrase",
          meaningZh: "把青菜吃完",
          exampleEn: "If you finish your vegetables, you can have some fruit.",
          exampleZh: "如果你把青菜吃完，就可以吃點水果喔。",
          tags: ["用餐", "飲食"]
        },
        {
          id: "pc-008",
          word: "take a deep breath",
          phonetic: "/teɪk ə diːp brɛθ/",
          partOfSpeech: "phrase",
          meaningZh: "深呼吸一下",
          exampleEn: "When you feel upset, take a deep breath and count to five.",
          exampleZh: "當你覺得沮喪時，深呼吸並數到五。",
          tags: ["情緒", "安撫"]
        },
        {
          id: "pc-009",
          word: "share with your sister",
          phonetic: "/ʃɛr wɪð jʊr ˈsɪstər/",
          partOfSpeech: "phrase",
          meaningZh: "跟妹妹（姊姊）分享",
          exampleEn: "Thank you for being kind and choosing to share with your sister.",
          exampleZh: "謝謝你這麼貼心，願意和妹妹分享。",
          tags: ["禮貌", "互動"]
        },
        {
          id: "pc-010",
          word: "sweet dreams",
          phonetic: "/swiːt driːmz/",
          partOfSpeech: "phrase",
          meaningZh: "祝你有個好夢",
          exampleEn: "Good night, honey. Close your eyes and sweet dreams.",
          exampleZh: "晚安，寶貝。閉上眼睛，做個好夢。",
          tags: ["睡前", "道別"]
        }
      ],
      dialogues: [
        {
          keywords: ["brush", "teeth", "sleep", "bed", "刷牙", "睡覺", "晚安"],
          userPromptHint: "該刷牙睡覺了怎麼說？",
          replyEn: "Hey sweetie, it is getting late. Time to brush your teeth and get ready for bed!",
          replyZh: "寶貝，時間不早了。該刷牙準備睡覺囉！",
          exampleEn: "Don't forget to rinse your mouth after brushing your teeth.",
          exampleZh: "刷完牙別忘了漱口喔。",
          vocab: [
            { word: "brush your teeth", meaningZh: "刷牙", partOfSpeech: "phrase" },
            { word: "get ready for bed", meaningZh: "準備上床睡覺", partOfSpeech: "phrase" }
          ]
        },
        {
          keywords: ["eat", "dinner", "wash", "hands", "吃飯", "洗手", "青菜"],
          userPromptHint: "吃飯前提醒洗手與吃青菜",
          replyEn: "Dinner is ready! Please go wash your hands first and come to the table.",
          replyZh: "晚餐準備好了！請先去洗手再過來餐桌。",
          exampleEn: "Try one bite of broccoli; it helps you grow strong.",
          exampleZh: "試吃一口花椰菜，它能讓你長得強壯喔。",
          vocab: [
            { word: "wash your hands", meaningZh: "洗手", partOfSpeech: "phrase" },
            { word: "try one bite", meaningZh: "試吃一口", partOfSpeech: "phrase" }
          ]
        },
        {
          keywords: ["toy", "toys", "clean", "mess", "玩具", "收拾", "整理"],
          userPromptHint: "請孩子把玩具收好",
          replyEn: "Look at the living room. Let us put away your toys together in five minutes!",
          replyZh: "看看客廳吧。我們五分鐘內一起把玩具收好！",
          exampleEn: "Put the blocks back into the blue box, please.",
          exampleZh: "請把積木放回藍色箱子裡。",
          vocab: [
            { word: "put away", meaningZh: "收好、放回原位", partOfSpeech: "phrasal verb" },
            { word: "living room", meaningZh: "客廳", partOfSpeech: "noun" }
          ]
        },
        {
          keywords: ["out", "shoes", "hurry", "school", "出門", "鞋子", "上學"],
          userPromptHint: "趕著出門穿鞋怎麼催促？",
          replyEn: "We are leaving in two minutes! Please put on your shoes and grab your backpack.",
          replyZh: "我們兩分鐘後就要出門了！請穿上鞋子並拿好書包。",
          exampleEn: "Make sure your shoelaces are tied tightly.",
          exampleZh: "確認一下你的鞋帶有綁緊喔。",
          vocab: [
            { word: "put on your shoes", meaningZh: "穿上鞋子", partOfSpeech: "phrase" },
            { word: "grab your backpack", meaningZh: "拿好書包", partOfSpeech: "phrase" }
          ]
        }
      ]
    },
    {
      id: "kids-textbook-basic",
      title: "兒童課本基礎單字",
      subtitle: "繪本與國小基礎高頻單字、動物／天氣／學校主題",
      category: "課本單字",
      icon: "📚",
      source: "builtin",
      youtubeUrl: "",
      createdAt: "2026/11/29 14:10",
      items: [
        {
          id: "kt-001",
          word: "library",
          phonetic: "/ˈlaɪbreri/",
          partOfSpeech: "noun",
          meaningZh: "圖書館",
          exampleEn: "We borrow picture books from the school library every Friday.",
          exampleZh: "我們每個星期五都會從學校圖書館借繪本。",
          tags: ["學校", "地點"]
        },
        {
          id: "kt-002",
          word: "umbrella",
          phonetic: "/ʌmˈbrɛlə/",
          partOfSpeech: "noun",
          meaningZh: "雨傘",
          exampleEn: "Take an umbrella with you because it looks like rain.",
          exampleZh: "帶一把雨傘出門吧，看起來快下雨了。",
          tags: ["天氣", "物品"]
        },
        {
          id: "kt-003",
          word: "hungry",
          phonetic: "/ˈhʌŋɡri/",
          partOfSpeech: "adjective",
          meaningZh: "飢餓的、肚子餓的",
          exampleEn: "I am so hungry after playing soccer in the park.",
          exampleZh: "在公園踢完足球後我好餓喔。",
          tags: ["感受", "形容詞"]
        },
        {
          id: "kt-004",
          word: "breakfast",
          phonetic: "/ˈbrɛkfəst/",
          partOfSpeech: "noun",
          meaningZh: "早餐",
          exampleEn: "I usually have toast and warm milk for breakfast.",
          exampleZh: "我早餐通常吃吐司配溫牛奶。",
          tags: ["食物", "三餐"]
        },
        {
          id: "kt-005",
          word: "playground",
          phonetic: "/ˈpleɪɡraʊnd/",
          partOfSpeech: "noun",
          meaningZh: "操場、遊戲場",
          exampleEn: "The children are playing on the slide at the playground.",
          exampleZh: "孩子們正在遊戲場玩溜滑梯。",
          tags: ["學校", "戶外"]
        },
        {
          id: "kt-006",
          word: "favorite",
          phonetic: "/ˈfeɪvərɪt/",
          partOfSpeech: "adjective",
          meaningZh: "最喜歡的",
          exampleEn: "Blue is my favorite color, and strawberries are my favorite fruit.",
          exampleZh: "藍色是我最喜歡的顏色，草莓是我最喜歡的水果。",
          tags: ["喜好", "形容詞"]
        },
        {
          id: "kt-007",
          word: "weather",
          phonetic: "/ˈwɛðər/",
          partOfSpeech: "noun",
          meaningZh: "天氣",
          exampleEn: "How is the weather today? It is sunny and warm.",
          exampleZh: "今天天氣如何？今天晴朗又溫暖。",
          tags: ["天氣", "對話"]
        },
        {
          id: "kt-008",
          word: "homework",
          phonetic: "/ˈhoʊmwɜːrk/",
          partOfSpeech: "noun",
          meaningZh: "家庭作業",
          exampleEn: "Have you finished your math homework yet?",
          exampleZh: "你寫完數學作業了嗎？",
          tags: ["學校", "學習"]
        },
        {
          id: "kt-009",
          word: "elephant",
          phonetic: "/ˈɛlɪfənt/",
          partOfSpeech: "noun",
          meaningZh: "大象",
          exampleEn: "The elephant uses its long trunk to drink water.",
          exampleZh: "大象用牠長長的鼻子喝水。",
          tags: ["動物", "繪本"]
        },
        {
          id: "kt-010",
          word: "backpack",
          phonetic: "/ˈbækpæk/",
          partOfSpeech: "noun",
          meaningZh: "雙肩背包、書包",
          exampleEn: "Put your pencil case and notebook inside your backpack.",
          exampleZh: "把你的鉛筆盒和筆記本放進書包裡。",
          tags: ["學校", "文具"]
        },
        {
          id: "kt-011",
          word: "excited",
          phonetic: "/ɪkˈsaɪtɪd/",
          partOfSpeech: "adjective",
          meaningZh: "感到興奮的",
          exampleEn: "Everyone is excited about the weekend field trip.",
          exampleZh: "大家對週末的戶外教學都感到很興奮。",
          tags: ["情緒", "形容詞"]
        },
        {
          id: "kt-012",
          word: "bicycle",
          phonetic: "/ˈbaɪsɪkəl/",
          partOfSpeech: "noun",
          meaningZh: "腳踏車",
          exampleEn: "She rides her bicycle along the river every Sunday morning.",
          exampleZh: "她每個星期天早上都會沿著河邊騎腳踏車。",
          tags: ["交通", "運動"]
        }
      ],
      dialogues: [
        {
          keywords: ["weather", "rain", "sunny", "umbrella", "天氣", "下雨", "雨傘"],
          userPromptHint: "問今天天氣如何與記得帶傘",
          replyEn: "The weather forecast says it might rain this afternoon, so bring your umbrella!",
          replyZh: "氣象預報說今天下午可能會下雨，記得帶上雨傘喔！",
          exampleEn: "It is sunny right now, but dark clouds are coming.",
          exampleZh: "現在雖然出太陽，但烏雲正在飄過來。",
          vocab: [
            { word: "weather forecast", meaningZh: "氣象預報", partOfSpeech: "noun phrase" },
            { word: "umbrella", meaningZh: "雨傘", partOfSpeech: "noun" }
          ]
        },
        {
          keywords: ["library", "book", "read", "homework", "圖書館", "作業", "書"],
          userPromptHint: "放學去圖書館寫作業怎麼說？",
          replyEn: "Let us go to the school library after class to finish our homework together.",
          replyZh: "我們下課後一起去學校圖書館把作業寫完吧。",
          exampleEn: "Please keep your voice down inside the library.",
          exampleZh: "在圖書館裡面請放低音量。",
          vocab: [
            { word: "library", meaningZh: "圖書館", partOfSpeech: "noun" },
            { word: "homework", meaningZh: "家庭作業", partOfSpeech: "noun" }
          ]
        },
        {
          keywords: ["favorite", "color", "fruit", "hungry", "最喜歡", "餓", "早餐"],
          userPromptHint: "詢問對方最喜歡的食物或動物",
          replyEn: "What is your favorite food? I really love eating warm pancakes for breakfast!",
          replyZh: "你最喜歡什麼食物？我超喜歡早餐吃熱騰騰的鬆餅！",
          exampleEn: "My favorite animal at the zoo is the friendly elephant.",
          exampleZh: "我在動物園最喜歡的動物是友善的大象。",
          vocab: [
            { word: "favorite", meaningZh: "最喜歡的", partOfSpeech: "adjective" },
            { word: "breakfast", meaningZh: "早餐", partOfSpeech: "noun" }
          ]
        }
      ]
    },
    {
      id: "dining-cafe-daily",
      title: "餐廳點餐與外帶",
      subtitle: "咖啡廳客製化飲料、餐廳點餐與結帳實用句",
      category: "生活消費",
      icon: "☕",
      source: "builtin",
      youtubeUrl: "",
      createdAt: "2026/11/29 14:10",
      items: [
        {
          id: "dc-001",
          word: "for here or to go",
          phonetic: "/fɔːr hɪr ɔːr tuː ɡoʊ/",
          partOfSpeech: "phrase",
          meaningZh: "內用還是外帶",
          exampleEn: "Would you like your coffee for here or to go?",
          exampleZh: "請問您的咖啡要內用還是外帶呢？",
          tags: ["點餐", "咖啡廳"]
        },
        {
          id: "dc-002",
          word: "less ice and less sugar",
          phonetic: "/lɛs aɪs ænd lɛs ˈʃʊɡər/",
          partOfSpeech: "phrase",
          meaningZh: "少冰少糖",
          exampleEn: "Could I have an iced green tea with less ice and less sugar?",
          exampleZh: "請問可以給我一杯少冰少糖的冰綠茶嗎？",
          tags: ["飲料", "客製"]
        },
        {
          id: "dc-003",
          word: "table for two",
          phonetic: "/ˈteɪbəl fɔːr tuː/",
          partOfSpeech: "phrase",
          meaningZh: "兩位內用座位",
          exampleEn: "Hi, do you have a table for two near the window?",
          exampleZh: "您好，請問有靠窗的兩人座位嗎？",
          tags: ["候位", "餐廳"]
        },
        {
          id: "dc-004",
          word: "recommend",
          phonetic: "/ˌrɛkəˈmɛnd/",
          partOfSpeech: "verb",
          meaningZh: "推薦",
          exampleEn: "What dish do you recommend for someone who likes spicy food?",
          exampleZh: "對於喜歡吃辣的人，您推薦哪一道菜呢？",
          tags: ["點餐", "詢問"]
        },
        {
          id: "dc-005",
          word: "separate checks",
          phonetic: "/ˈsɛpərət tʃɛks/",
          partOfSpeech: "phrase",
          meaningZh: "分開結帳",
          exampleEn: "Excuse me, could we have separate checks, please?",
          exampleZh: "不好意思，請問我們可以分開結帳嗎？",
          tags: ["結帳", "禮貌"]
        },
        {
          id: "dc-006",
          word: "allergic to peanuts",
          phonetic: "/əˈlɜːrdʒɪk tuː ˈpiːnʌts/",
          partOfSpeech: "phrase",
          meaningZh: "對花生過敏",
          exampleEn: "My son is allergic to peanuts, so please check the sauce.",
          exampleZh: "我兒子對花生過敏，請幫我們確認一下醬料成分。",
          tags: ["飲食", "安全"]
        },
        {
          id: "dc-007",
          word: "kids menu",
          phonetic: "/kɪdz ˈmɛnjuː/",
          partOfSpeech: "noun phrase",
          meaningZh: "兒童菜單",
          exampleEn: "Do you happen to have a kids menu and a high chair?",
          exampleZh: "請問你們有兒童菜單和兒童餐椅嗎？",
          tags: ["親子", "餐廳"]
        },
        {
          id: "dc-008",
          word: "tap water",
          phonetic: "/tæp ˈwɔːtər/",
          partOfSpeech: "noun phrase",
          meaningZh: "免費飲用水（自來水過濾）",
          exampleEn: "Could we just have two glasses of tap water, please?",
          exampleZh: "請問可以給我們兩杯白開水嗎？",
          tags: ["飲品", "餐廳"]
        },
        {
          id: "dc-009",
          word: "pack this up",
          phonetic: "/pæk ðɪs ʌp/",
          partOfSpeech: "phrase",
          meaningZh: "把這份打包外帶",
          exampleEn: "We are quite full. Could you help us pack this up to go?",
          exampleZh: "我們很飽了，可以幫我們把這份打包外帶嗎？",
          tags: ["外帶", "打包"]
        },
        {
          id: "dc-010",
          word: "pay by credit card",
          phonetic: "/peɪ baɪ ˈkrɛdɪt kɑːrd/",
          partOfSpeech: "phrase",
          meaningZh: "用信用卡付款",
          exampleEn: "Can I pay by credit card or Apple Pay here?",
          exampleZh: "這裡可以使用信用卡或 Apple Pay 付款嗎？",
          tags: ["結帳", "支付"]
        }
      ],
      dialogues: [
        {
          keywords: ["coffee", "latte", "ice", "sugar", "takeout", "to go", "咖啡", "外帶", "少冰"],
          userPromptHint: "點一杯少冰外帶拿鐵怎麼說？",
          replyEn: "I would like a medium iced latte with less ice to go, please.",
          replyZh: "你好，我想要點一杯中杯冰拿鐵，少冰外帶，謝謝。",
          exampleEn: "Would you like oat milk instead of regular milk?",
          exampleZh: "請問您要換成燕麥奶嗎？",
          vocab: [
            { word: "to go", meaningZh: "外帶", partOfSpeech: "phrase" },
            { word: "less ice", meaningZh: "少冰", partOfSpeech: "phrase" }
          ]
        },
        {
          keywords: ["menu", "table", "recommend", "eat", "點餐", "推薦", "菜單", "位子"],
          userPromptHint: "請店員推薦招牌菜",
          replyEn: "We have a table for two. Could you tell us what your signature dish is today?",
          replyZh: "我們有兩位。請問今天有什麼推薦的招牌菜嗎？",
          exampleEn: "Our grilled salmon is very popular with families.",
          exampleZh: "我們的香煎鮭魚非常受家庭客人歡迎。",
          vocab: [
            { word: "table for two", meaningZh: "兩位座位", partOfSpeech: "phrase" },
            { word: "signature dish", meaningZh: "招牌菜", partOfSpeech: "noun phrase" }
          ]
        },
        {
          keywords: ["bill", "check", "pay", "card", "pack", "結帳", "刷卡", "打包"],
          userPromptHint: "請店員結帳並打包剩餘餐點",
          replyEn: "Excuse me, could we get the check please? Also, could we pack this up?",
          replyZh: "不好意思，請問可以幫我們結帳嗎？另外這份想請您幫忙打包。",
          exampleEn: "No problem! I will bring a takeout box and the card reader right away.",
          exampleZh: "沒問題！我馬上拿外帶盒跟刷卡機過來。",
          vocab: [
            { word: "get the check", meaningZh: "結帳買單", partOfSpeech: "phrase" },
            { word: "pack this up", meaningZh: "打包這份餐點", partOfSpeech: "phrase" }
          ]
        }
      ]
    },
    {
      id: "travel-airport-hotel",
      title: "旅遊機場與問路",
      subtitle: "搭機報到、海關問答、飯店 Check-in 與問路對話",
      category: "旅遊出行",
      icon: "✈️",
      source: "builtin",
      youtubeUrl: "",
      createdAt: "2026/11/29 14:10",
      items: [
        {
          id: "ta-001",
          word: "boarding pass",
          phonetic: "/ˈbɔːrdɪŋ pæs/",
          partOfSpeech: "noun phrase",
          meaningZh: "登機證",
          exampleEn: "Please have your passport and boarding pass ready at the gate.",
          exampleZh: "在登機門請準備好您的護照與登機證。",
          tags: ["機場", "登機"]
        },
        {
          id: "ta-002",
          word: "check in",
          phonetic: "/tʃɛk ɪn/",
          partOfSpeech: "phrasal verb",
          meaningZh: "辦理報到／入住手續",
          exampleEn: "Hello, I have a reservation under Chen and would like to check in.",
          exampleZh: "您好，我有一個姓陳的訂房，想辦理入住手續。",
          tags: ["飯店", "機場"]
        },
        {
          id: "ta-003",
          word: "baggage claim",
          phonetic: "/ˈbæɡɪdʒ kleɪm/",
          partOfSpeech: "noun phrase",
          meaningZh: "行李提領區",
          exampleEn: "Follow the signs to the baggage claim area after passport control.",
          exampleZh: "過了護照查驗後，請跟著指標前往行李提領區。",
          tags: ["機場", "行李"]
        },
        {
          id: "ta-004",
          word: "window seat",
          phonetic: "/ˈwɪndoʊ siːt/",
          partOfSpeech: "noun phrase",
          meaningZh: "靠窗座位",
          exampleEn: "Is it possible to request a window seat for my daughter?",
          exampleZh: "請問可以幫我女兒安排一個靠窗座位嗎？",
          tags: ["搭機", "座位"]
        },
        {
          id: "ta-005",
          word: "subway station",
          phonetic: "/ˈsʌbweɪ ˈsteɪʃən/",
          partOfSpeech: "noun phrase",
          meaningZh: "地鐵站／捷運站",
          exampleEn: "Excuse me, how long does it take to walk to the nearest subway station?",
          exampleZh: "不好意思，請問走路到最近的地鐵站需要多久？",
          tags: ["問路", "交通"]
        },
        {
          id: "ta-006",
          word: "turn left at the corner",
          phonetic: "/tɜːrn lɛft æt ðə ˈkɔːrnər/",
          partOfSpeech: "phrase",
          meaningZh: "在轉角處左轉",
          exampleEn: "Walk two blocks straight and turn left at the corner.",
          exampleZh: "直走兩個街區，然後在轉角處左轉。",
          tags: ["問路", "方向"]
        },
        {
          id: "ta-007",
          word: "Wi-Fi password",
          phonetic: "/ˈwaɪfaɪ ˈpæswɜːrd/",
          partOfSpeech: "noun phrase",
          meaningZh: "無線網路密碼",
          exampleEn: "Could you tell me the Wi-Fi password and what time breakfast starts?",
          exampleZh: "請問可以告訴我 Wi-Fi 密碼跟早餐幾點開始嗎？",
          tags: ["飯店", "設施"]
        },
        {
          id: "ta-008",
          word: "store our luggage",
          phonetic: "/stɔːr aʊər ˈlʌɡɪdʒ/",
          partOfSpeech: "phrase",
          meaningZh: "寄放我們的行李",
          exampleEn: "We arrived early. Can we store our luggage at the front desk?",
          exampleZh: "我們提早到了，請問可以在櫃檯寄放行李嗎？",
          tags: ["飯店", "服務"]
        },
        {
          id: "ta-009",
          word: "sightseeing",
          phonetic: "/ˈsaɪtsiːɪŋ/",
          partOfSpeech: "noun",
          meaningZh: "觀光、遊覽",
          exampleEn: "We are here for a five-day family sightseeing trip.",
          exampleZh: "我們來這裡進行五天的家庭觀光旅遊。",
          tags: ["海關", "旅遊"]
        },
        {
          id: "ta-010",
          word: "exchange money",
          phonetic: "/ɪksˈtʃeɪndʒ ˈmʌni/",
          partOfSpeech: "phrase",
          meaningZh: "兌換外幣",
          exampleEn: "Where can I exchange money near the arrival hall?",
          exampleZh: "請問入境大廳附近哪裡可以換匯？",
          tags: ["機場", "金錢"]
        }
      ],
      dialogues: [
        {
          keywords: ["hotel", "check in", "room", "luggage", "wifi", "飯店", "入住", "寄放行李"],
          userPromptHint: "飯店提早到想先寄放行李",
          replyEn: "Hello! Our room is not ready yet. Could we store our luggage here until 3 PM?",
          replyZh: "您好！我們的房間還沒好，請問可以先在這裡寄放行李到下午三點嗎？",
          exampleEn: "Certainly! Here is your claim tag for the two suitcases.",
          exampleZh: "當然可以！這是您兩件行李箱的領取牌。",
          vocab: [
            { word: "store our luggage", meaningZh: "寄放行李", partOfSpeech: "phrase" },
            { word: "claim tag", meaningZh: "行李領取牌", partOfSpeech: "noun phrase" }
          ]
        },
        {
          keywords: ["way", "station", "lost", "left", "right", "問路", "地鐵", "怎麼走"],
          userPromptHint: "詢問附近地鐵站怎麼走",
          replyEn: "Excuse me, could you show me the way to the nearest subway station on this map?",
          replyZh: "不好意思，請問您可以在地圖上指給我看最近的地鐵站怎麼走嗎？",
          exampleEn: "Go straight down this street and turn left at the traffic light.",
          exampleZh: "沿著這條街直走，在紅綠燈處左轉就到了。",
          vocab: [
            { word: "subway station", meaningZh: "地鐵站", partOfSpeech: "noun phrase" },
            { word: "turn left", meaningZh: "左轉", partOfSpeech: "phrase" }
          ]
        },
        {
          keywords: ["airport", "passport", "boarding", "customs", "機場", "海關", "登機"],
          userPromptHint: "海關問旅遊目的怎麼回答？",
          replyEn: "We are here for sightseeing with my family and staying for five days.",
          replyZh: "我們全家人來這裡觀光旅遊，預計停留五天。",
          exampleEn: "Here is our return flight itinerary and hotel booking.",
          exampleZh: "這是我們的回程機票行程單與飯店訂房紀錄。",
          vocab: [
            { word: "sightseeing", meaningZh: "觀光遊覽", partOfSpeech: "noun" },
            { word: "itinerary", meaningZh: "行程表", partOfSpeech: "noun" }
          ]
        }
      ]
    }
  ];

  function createItemId(prefix, index) {
    return (prefix || "item") + "-" + String(index + 1).padStart(3, "0");
  }

  function normalizeItem(item, index, prefix) {
    if (!item || typeof item !== "object") return null;
    const word = String(item.word || item.en || "").trim();
    if (!word) return null;
    const meaningZh = String(item.meaningZh || item.zh || item.meaning || "（待補充中文釋義）").trim();
    const exampleEn = String(
      item.exampleEn || item.example || "Let us practice using \"" + word + "\" in daily life."
    ).trim();
    const exampleZh = String(
      item.exampleZh || "我們在日常生活中練習使用「" + word + "」吧。"
    ).trim();

    return {
      id: String(item.id || createItemId(prefix, index)),
      word: word,
      phonetic: String(item.phonetic || "").trim(),
      partOfSpeech: String(item.partOfSpeech || item.pos || "phrase").trim(),
      meaningZh: meaningZh,
      exampleEn: exampleEn,
      exampleZh: exampleZh,
      note: String(item.note || "").trim(),
      starred: Boolean(item.starred),
      tags: Array.isArray(item.tags) ? item.tags.map(String) : []
    };
  }

  function pickDefaultIcon(source) {
    if (source === "camera") return "📷";
    if (source === "youtube") return "📺";
    if (source === "ai_chat") return "✨";
    if (source === "cloud") return "☁️";
    return "📝";
  }

  function normalizeScenario(raw, fallbackIndex) {
    if (!raw || typeof raw !== "object") return null;
    const title = String(raw.title || raw.name || "自訂學習情境 " + ((fallbackIndex || 0) + 1)).trim();
    const rawId = raw.id ? String(raw.id).trim() : "";
    const idBase = rawId
      ? rawId
      : title
          .toLowerCase()
          .replace(/[^a-z0-9\u4e00-\u9fff_-]+/g, "-")
          .replace(/^-+|-+$/g, "");
    const id = idBase || "sc_" + Date.now();
    const rawItems = Array.isArray(raw.items)
      ? raw.items
      : Array.isArray(raw.cards)
      ? raw.cards
      : [];
    const items = rawItems
      .map(function (it, idx) {
        return normalizeItem(it, idx, id.slice(0, 8));
      })
      .filter(Boolean);

    if (items.length === 0) return null;

    const dialogues = Array.isArray(raw.dialogues)
      ? raw.dialogues
          .filter(function (d) {
            return d && typeof d === "object" && (d.replyEn || d.replyZh || d.enReply || d.zhReply);
          })
          .map(function (d) {
            return {
              keywords: Array.isArray(d.keywords) ? d.keywords.map(String) : [],
              userPromptHint: String(d.userPromptHint || d.replyZh || d.zhReply || "情境練習提問"),
              replyEn: String(d.replyEn || d.enReply || ""),
              replyZh: String(d.replyZh || d.zhReply || ""),
              exampleEn: String(d.exampleEn || ""),
              exampleZh: String(d.exampleZh || ""),
              vocab: Array.isArray(d.vocab) ? d.vocab : Array.isArray(d.vocabNotes) ? d.vocabNotes : []
            };
          })
      : [];

    const source = String(raw.source || "custom");
    const sourceType = resolveSourceType(raw);
    const chatHistory = Array.isArray(raw.chatHistory)
      ? raw.chatHistory
          .filter(function (m) {
            return m && typeof m === "object" && m.text;
          })
          .map(function (m) {
            return {
              role: m.role === "user" ? "user" : "ai",
              text: String(m.text)
            };
          })
      : [];

    const dialog = normalizeDialog(raw.dialog || raw.dialogLines || raw.abDialog);
    const storyBrief = normalizeStoryBrief(raw.storyBrief);
    const rawWeaknesses = Array.isArray(raw.weaknesses)
      ? raw.weaknesses
      : raw.storyBrief && Array.isArray(raw.storyBrief.weaknesses)
      ? raw.storyBrief.weaknesses
      : [];
    const weaknesses = normalizeWeaknesses(rawWeaknesses);

    return {
      id: id,
      title: title,
      subtitle: String(raw.subtitle || "共收錄 " + items.length + " 組雙語學習內容"),
      category: String(raw.category || "自訂情境"),
      icon: String(raw.icon || pickSourceTypeIcon(sourceType) || pickDefaultIcon(source)),
      source: source,
      sourceType: sourceType,
      youtubeUrl: String(raw.youtubeUrl || ""),
      createdAt: String(raw.createdAt || ""),
      items: items,
      dialogues: dialogues,
      chatHistory: chatHistory,
      storyBrief: storyBrief,
      weaknesses: weaknesses,
      dialog: dialog
    };
  }

  function resolveSourceType(raw) {
    if (!raw || typeof raw !== "object") return "ai";
    const explicit = String(raw.sourceType || "").toLowerCase().trim();
    if (explicit === "camera" || explicit === "youtube" || explicit === "ai") {
      return explicit;
    }
    const src = String(raw.source || "").toLowerCase().trim();
    if (src === "camera") return "camera";
    if (src === "youtube" || raw.youtubeUrl) return "youtube";
    if (src === "builtin" || src === "ai" || src === "discuss") return "ai";

    const id = String(raw.id || "").toLowerCase();
    const cat = String(raw.category || "").toLowerCase();
    const title = String(raw.title || "").toLowerCase();
    if (id.indexOf("cam") === 0 || cat.indexOf("拍攝") >= 0 || title.indexOf("場景拍攝") >= 0) {
      return "camera";
    }
    if (id.indexOf("yt_") === 0 || cat.indexOf("youtube") >= 0 || title.indexOf("youtube") >= 0) {
      return "youtube";
    }
    return "ai";
  }

  function pickSourceTypeIcon(sourceType) {
    if (sourceType === "camera") return "📷";
    if (sourceType === "youtube") return "▶️";
    return "🪄";
  }

  function normalizeWeaknessKey(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9'\s]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeWeaknessItem(raw, idx) {
    if (!raw) return null;
    const obj = typeof raw === "string" ? { en: raw } : raw;
    if (typeof obj !== "object") return null;
    const en = String(obj.en || obj.sentence || obj.betterEn || obj.text || "").trim();
    if (!en) return null;
    const missed = Array.isArray(obj.missedWords)
      ? obj.missedWords.map(function (w) { return String(w || "").trim(); }).filter(Boolean).slice(0, 12)
      : [];
    const failCount = Math.max(1, parseInt(obj.failCount, 10) || 1);
    const acc =
      typeof obj.lastAccuracy === "number" && isFinite(obj.lastAccuracy)
        ? Math.max(0, Math.min(100, Math.round(obj.lastAccuracy)))
        : null;
    return {
      id: String(obj.id || "wk_" + (idx || 0) + "_" + Math.abs(en.length * 31)),
      en: en,
      zh: String(obj.zh || obj.meaningZh || obj.translation || "").trim(),
      note: String(obj.note || "").trim(),
      source: obj.source === "correction" ? "correction" : "shadow",
      missedWords: missed,
      failCount: failCount,
      lastAccuracy: acc,
      addedAt: String(obj.addedAt || "")
    };
  }

  function normalizeWeaknesses(rawList) {
    if (!Array.isArray(rawList)) return [];
    const map = new Map();
    rawList.forEach(function (entry, idx) {
      const item = normalizeWeaknessItem(entry, idx);
      if (!item) return;
      const key = normalizeWeaknessKey(item.en);
      if (!key) return;
      if (map.has(key)) {
        const prev = map.get(key);
        map.set(key, {
          id: prev.id || item.id,
          en: item.en || prev.en,
          zh: item.zh || prev.zh,
          note: item.note || prev.note,
          source: item.source || prev.source,
          missedWords: item.missedWords.length ? item.missedWords : prev.missedWords,
          failCount: Math.max(prev.failCount || 1, item.failCount || 1),
          lastAccuracy: item.lastAccuracy !== null ? item.lastAccuracy : prev.lastAccuracy,
          addedAt: item.addedAt || prev.addedAt
        });
      } else {
        map.set(key, item);
      }
    });
    return Array.from(map.values()).slice(-80);
  }

  function normalizeStoryBrief(rawStory) {
    if (!rawStory || typeof rawStory !== "object") return null;
    const summary = String(rawStory.summary || rawStory.sceneSummary || "").trim();
    const whoAndRelationship = String(rawStory.whoAndRelationship || "").trim();
    const coreNeeds = String(rawStory.coreNeeds || "").trim();
    const detectedObjects = Array.isArray(rawStory.detectedObjects)
      ? rawStory.detectedObjects.map(function (x) { return String(x || "").trim(); }).filter(Boolean)
      : [];
    const additions = Array.isArray(rawStory.additions)
      ? rawStory.additions
          .filter(function (a) { return a && (a.text || typeof a === "string"); })
          .map(function (a) {
            if (typeof a === "string") return { time: "", text: a.trim() };
            return { time: String(a.time || "").trim(), text: String(a.text || "").trim() };
          })
          .filter(function (a) { return Boolean(a.text); })
      : [];
    if (!summary && !whoAndRelationship && !coreNeeds && detectedObjects.length === 0 && additions.length === 0) {
      return null;
    }
    return {
      summary: summary,
      whoAndRelationship: whoAndRelationship,
      coreNeeds: coreNeeds,
      detectedObjects: detectedObjects,
      additions: additions
    };
  }

  function normalizeDialogLine(line, idx) {
    if (!line || typeof line !== "object") return null;
    const en = String(line.en || line.english || line.text || line.sentence || line.lineEn || "").trim();
    if (!en) return null;
    const speakerRaw = String(line.speaker || line.role || (idx % 2 === 0 ? "A" : "B")).trim().toUpperCase();
    const speaker = speakerRaw.startsWith("B") ? "B" : "A";
    const zh = String(line.zh || line.chinese || line.translation || line.meaning || line.lineZh || "").trim();

    let analysis = "";
    if (line.analysis && typeof line.analysis === "object") {
      analysis = [line.analysis.what, line.analysis.why, line.analysis.replace]
        .filter(Boolean)
        .join(" ");
    } else {
      analysis = String(
        line.analysis || line.qaNote || line.explanation || line.note || ""
      ).trim();
    }

    const replaceTip = String(line.replaceTip || line.alternative || line.variation || "").trim();
    const fullAnalysis = [analysis, replaceTip ? "可替換說法：" + replaceTip : ""]
      .filter(Boolean)
      .join("｜");

    // Extract or synthesize concise voice-only tip (25-35 chars max, no lecturing)
    let shortTip = String(line.shortTip || line.conciseTip || line.voiceTip || "").trim();
    if (!shortTip) {
      const cleaned = (analysis || replaceTip || "")
        .replace(/^(問答解析|解析|說明|這裡|這句|這題)[：:\s]*/g, "")
        .replace(/可搭配前後句重複跟讀.*/g, "")
        .trim();
      if (cleaned) {
        if (cleaned.length <= 35) {
          shortTip = cleaned;
        } else {
          const cut = cleaned.slice(0, 35);
          const pIdx = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("；"), cut.lastIndexOf("，"));
          shortTip = (pIdx >= 14 ? cut.slice(0, pIdx) : cut) + "。";
        }
      }
    }

    return {
      index: idx + 1,
      speaker: speaker,
      en: en,
      zh: zh || "（中文翻譯待補充）",
      shortTip: shortTip,
      analysis: fullAnalysis || "可搭配前後句重複跟讀，熟悉此生活情境語氣。"
    };
  }

  function normalizeDialog(rawDialog) {
    if (!rawDialog) return null;
    let parsed = rawDialog;
    if (typeof rawDialog === "string") {
      try {
        parsed = JSON.parse(rawDialog);
      } catch (_) {
        return null;
      }
    }

    let rawLines = [];
    let title = "";
    let summary = "";

    if (Array.isArray(parsed)) {
      rawLines = parsed;
    } else if (parsed && typeof parsed === "object") {
      title = String(parsed.title || parsed.topic || "").trim();
      summary = String(parsed.summary || parsed.description || "").trim();
      rawLines = Array.isArray(parsed.lines)
        ? parsed.lines
        : Array.isArray(parsed.dialog)
        ? parsed.dialog
        : Array.isArray(parsed.items)
        ? parsed.items
        : [];
    }

    const lines = rawLines.map(normalizeDialogLine).filter(Boolean);
    if (lines.length === 0) return null;

    return {
      title: title || "20 句 A/B 情境對話與逐句深度解析",
      summary: summary || "共 " + lines.length + " 句雙人情境對話",
      lines: lines
    };
  }

  function toGasScenario(sc) {
    if (!sc || typeof sc !== "object") return null;
    const items = Array.isArray(sc.items) ? sc.items : [];
    const payload = {
      id: sc.id,
      title: sc.title,
      source: sc.source || "custom",
      sourceType: resolveSourceType(sc),
      createdAt: sc.createdAt || "",
      chatHistory: Array.isArray(sc.chatHistory) ? sc.chatHistory : [],
      cards: items.map(function (it, idx) {
        return {
          id: it.id || sc.id + "_c" + (idx + 1),
          word: it.word || "",
          phonetic: it.phonetic || "",
          meaning: it.meaningZh || "",
          example: it.exampleEn || "",
          exampleZh: it.exampleZh || "",
          note: it.note || (it.partOfSpeech ? "[" + it.partOfSpeech + "]" : ""),
          starred: Boolean(it.starred)
        };
      })
    };
    const weaknesses = normalizeWeaknesses(sc.weaknesses || []);
    if (sc.storyBrief || weaknesses.length > 0) {
      payload.storyBrief = Object.assign({}, sc.storyBrief || {}, {
        weaknesses: weaknesses
      });
    }
    if (weaknesses.length > 0) {
      payload.weaknesses = weaknesses;
    }
    if (sc.dialog) {
      payload.dialog = sc.dialog;
    }
    return payload;
  }

  // =========================================================================
  // v016A 離線雙語主題關鍵詞庫（370+ 組高頻實用單字／短片語＋延伸短例句）
  // =========================================================================
  const OFFLINE_TOPIC_META = {
  "travel-flight": {
    "label": "旅遊機場航班",
    "triggers": "旅遊|出國|自由行|機場|航班|飛機|登機|行李|海關|護照|簽證|轉機|機票|日本|東京|大阪|京都|韓國|首爾|歐洲|泰國|曼谷|攻略|行程"
  },
  "transit-city": {
    "label": "地鐵轉乘交通",
    "triggers": "地鐵|捷運|電車|火車|新幹線|轉乘|月台|車站|公車|巴士|計程車|交通|西瓜卡|Suica|IC卡|JR|出口|路線|導航|租車|自駕|票券|乘車"
  },
  "hotel-stay": {
    "label": "住宿飯店民宿",
    "triggers": "飯店|酒店|旅館|民宿|住宿|入住|退房|房卡|早餐|寄放行李|櫃檯|大廳|冷氣|Wi-Fi|房間|溫泉|浴缸|訂房|check-in|check-out"
  },
  "dining-food": {
    "label": "餐廳點餐美食",
    "triggers": "餐廳|點餐|美食|必吃|咖啡|拉麵|壽司|燒肉|居酒屋|夜市|小吃|菜單|結帳|外帶|內用|預約|排隊|飲料|甜點|早餐|午餐|晚餐|好吃|推薦"
  },
  "shopping-tax": {
    "label": "購物退稅伴手禮",
    "triggers": "購物|必買|退稅|免稅|藥妝|伴手禮|折扣|刷卡|現金|試穿|尺寸|收據|百貨|超商|便利商店|超市|便宜|特價|限量|結帳|唐吉訶德|outlet"
  },
  "sightseeing-tour": {
    "label": "景點行程觀光",
    "triggers": "景點|觀光|拍照|打卡|門票|纜車|展望台|神社|寺廟|博物館|樂園|海邊|公園|櫻花|楓葉|夜景|行程|一日遊|散步|導覽|體驗|溫泉|老街"
  },
  "family-home": {
    "label": "親子居家日常",
    "triggers": "親子|小孩|孩子|寶寶|媽媽|爸爸|家裡|居家|整理|收納|打掃|洗衣|煮飯|睡前|刷牙|功課|學校|公園|日常|習慣|家事|生活"
  },
  "work-office": {
    "label": "職場辦公會議",
    "triggers": "職場|工作|上班|會議|簡報|報告|同事|主管|客戶|專案|進度|截止|郵件|遠距|效率|時間管理|面試|履歷|溝通|合作|企劃"
  },
  "tech-gadget": {
    "label": "3C家電開箱評測",
    "triggers": "開箱|評測|手機|筆電|耳機|相機|家電|充電|續航|電池|螢幕|畫質|降噪|藍牙|防水|容量|規格|效能|APP|設定|軟體|AI|科技|3C"
  },
  "health-life": {
    "label": "健康運動保養",
    "triggers": "健康|運動|健身|減脂|飲食|保養|護膚|睡眠|伸展|暖身|喝水|維他命|看醫生|診所|藥局|感冒|過敏|放鬆|舒壓|冥想|跑步|瑜珈"
  }
};

  const OFFLINE_TOPIC_LEXICON_RAW = [["travel-flight", "boarding pass", "noun", "登機證", "登機證|登機|報到|機票|航班", "Please show your boarding pass at the gate.", "請在登機口出示您的登機證。"], ["travel-flight", "carry-on luggage", "noun", "隨身手提行李", "手提行李|隨身行李|行李|登機箱", "Is this bag small enough for carry-on luggage?", "這個包包可以當隨身手提行李嗎？"], ["travel-flight", "checked baggage", "noun", "託運行李", "託運|托運|行李|重量", "How many kilograms are allowed for checked baggage?", "託運行李限重幾公斤？"], ["travel-flight", "departure gate", "noun", "登機門", "登機門|登機口|起飛|候機", "Our departure gate changed to Gate 12.", "我們的登機門改到 12 號了。"], ["travel-flight", "baggage claim", "noun", "行李轉盤／提領處", "行李轉盤|領行李|提領行李|抵達", "Let's head to baggage claim right away.", "我們馬上去行李提領處吧。"], ["travel-flight", "passport control", "noun", "護照查驗處", "護照|入境|審查|海關", "The line at passport control is moving fast.", "護照查驗處的隊伍前進得很快。"], ["travel-flight", "customs declaration", "noun", "海關申報", "海關|申報|入境|免稅", "Do I need to fill out a customs declaration?", "我需要填寫海關申報單嗎？"], ["travel-flight", "window seat", "noun", "靠窗座位", "靠窗|座位|選位|飛機", "Could I have a window seat, please?", "請問我可以選靠窗座位嗎？"], ["travel-flight", "aisle seat", "noun", "靠走道座位", "走道|座位|選位|飛機", "I prefer an aisle seat on long flights.", "長途飛行我比較喜歡靠走道座位。"], ["travel-flight", "direct flight", "noun", "直飛航班", "直飛|航班|機票|飛機", "We booked a direct flight to Tokyo.", "我們訂了直飛東京的航班。"], ["travel-flight", "layover", "noun", "中轉停留", "轉機|中轉|停留|航班", "We have a two-hour layover in Seoul.", "我們在首爾有兩小時的轉機停留。"], ["travel-flight", "round-trip ticket", "noun", "來回機票", "來回|機票|訂票|航班", "A round-trip ticket is usually cheaper.", "買來回機票通常比較便宜。"], ["travel-flight", "travel insurance", "noun", "旅遊平安險", "保險|旅平險|旅遊險|出國", "Always buy travel insurance before your trip.", "出國前記得一定要買旅遊險。"], ["travel-flight", "security check", "noun", "安全檢查／安檢", "安檢|檢查|液體|機場", "Take your laptop out for security check.", "過安檢時請把筆電拿出來。"], ["travel-flight", "flight delay", "noun", "航班延誤", "延誤|誤點|航班|起飛", "Sorry, there is a one-hour flight delay.", "抱歉，航班延誤了一個小時。"], ["travel-flight", "boarding time", "noun", "登機時間", "登機|時間|起飛|準時", "Check the screen for our boarding time.", "看一下螢幕確認我們的登機時間。"], ["travel-flight", "immigration", "noun", "入境移民官檢查", "入境|移民官|海關|護照", "Keep your passport ready for immigration.", "請準備好護照以備入境檢查。"], ["travel-flight", "currency exchange", "noun", "外幣兌換／換匯", "換匯|換錢|日幣|匯率|現金", "Where is the currency exchange counter?", "請問外幣兌換櫃檯在哪裡？"], ["travel-flight", "SIM card", "noun", "網卡／SIM 卡", "網卡|eSIM|上網|網路|漫遊", "I picked up a local SIM card at the airport.", "我在機場領了當地的上網 SIM 卡。"], ["travel-flight", "portable Wi-Fi", "noun", "隨身 Wi-Fi 機", "網路|Wi-Fi|分享器|上網", "We rented a portable Wi-Fi for the trip.", "我們這趟旅程租了一台隨身 Wi-Fi 機。"], ["travel-flight", "terminal", "noun", "航廈", "航廈|機場|報到|起飛", "Which terminal does our flight depart from?", "請問我們的班機從哪一個航廈起飛？"], ["travel-flight", "check-in counter", "noun", "報到櫃檯", "報到|櫃檯|託運|機場", "The check-in counter opens three hours early.", "報到櫃檯會在起飛前三小時開放。"], ["travel-flight", "overhead bin", "noun", "座位上方置物櫃", "置物櫃|行李|飛機|座位", "Can you help me lift this into the overhead bin?", "可以幫我把這個放到上方置物櫃嗎？"], ["travel-flight", "jet lag", "noun", "時差反應", "時差|疲勞|長途|飛機", "Drink plenty of water to reduce jet lag.", "多喝水可以減緩時差反應。"], ["travel-flight", "travel adapter", "noun", "萬國轉接頭", "轉接頭|插座|充電|電壓|行李", "Don't forget to pack a travel adapter.", "別忘了帶萬國轉接頭。"], ["travel-flight", "power bank", "noun", "行動電源", "行動電源|充電|隨身|安檢", "Keep your power bank in your carry-on bag.", "行動電源請放在隨身行李裡。"], ["travel-flight", "visa-free", "adj", "免簽證的", "免簽|簽證|護照|出國", "Taiwanese passport holders enjoy visa-free entry.", "台灣護照持有人享有免簽證入境。"], ["travel-flight", "duty-free shop", "noun", "機場免稅店", "免稅店|機場|購物|伴手禮", "Let's browse the duty-free shop before boarding.", "登機前我們去逛一下免稅店吧。"], ["travel-flight", "departure hall", "noun", "出境大廳", "出境|大廳|機場|報到", "Meet me at the departure hall at six.", "六點在出境大廳跟我會合。"], ["travel-flight", "arrival hall", "noun", "入境大廳", "入境|大廳|接機|機場", "Our driver is waiting in the arrival hall.", "我們的司機在入境大廳等我們。"], ["travel-flight", "airport lounge", "noun", "機場貴賓室", "貴賓室|休息|機場|候機", "We relaxed in the airport lounge before takeoff.", "起飛前我們在機場貴賓室休息。"], ["travel-flight", "liquid limit", "noun", "液體攜帶限制", "液體|安檢|隨身|毫升", "Remember the 100ml liquid limit for carry-ons.", "記得隨身行李的 100 毫升液體限制。"], ["travel-flight", "fasten seatbelt", "phrase", "繫好安全帶", "安全帶|起飛|降落|飛機", "Please fasten your seatbelt during turbulence.", "遇到亂流時請繫好安全帶。"], ["travel-flight", "luggage tag", "noun", "行李吊牌", "行李|吊牌|遺失|託運", "Put a bright luggage tag on your suitcase.", "在行李箱上掛一個顯眼的行李吊牌。"], ["travel-flight", "travel itinerary", "noun", "旅遊行程表", "行程|攻略|規劃|自由行", "I saved our travel itinerary on my phone.", "我把旅遊行程表存在手機裡了。"], ["travel-flight", "solo travel", "noun", "獨自旅行／獨旅", "獨旅|自由行|一個人|旅遊", "Solo travel gives you complete freedom.", "獨自旅行給你完全的自由。"], ["travel-flight", "budget airline", "noun", "廉價航空", "廉航|機票|省錢|行李", "Budget airlines charge extra for checked bags.", "廉價航空託運行李需要另外加價。"], ["travel-flight", "flight attendant", "noun", "空服員", "空服員|飛機|機上|服務", "Ask the flight attendant for a blanket.", "跟空服員要一條毛毯吧。"], ["travel-flight", "in-flight meal", "noun", "機上餐點", "飛機餐|機上|餐點|航班", "Would you like chicken or beef for the in-flight meal?", "機上餐點您要雞肉還是牛肉？"], ["travel-flight", "lost luggage", "noun", "遺失行李", "遺失|行李|機場|轉盤", "Report lost luggage at the airline desk immediately.", "行李遺失請立刻到航空公司櫃檯申報。"], ["travel-flight", "airport shuttle", "noun", "機場接駁車", "接駁車|機場|巴士|交通", "The airport shuttle runs every twenty minutes.", "機場接駁車每二十分鐘一班。"], ["travel-flight", "packing list", "noun", "行李打包清單", "打包|行李|清單|出國", "Double-check your packing list tonight.", "今晚再確認一次行李打包清單。"], ["transit-city", "subway station", "noun", "地鐵站／捷運站", "地鐵|捷運|車站|交通", "The nearest subway station is five minutes away.", "最近的地鐵站走路只要五分鐘。"], ["transit-city", "transfer line", "phrase", "轉乘路線", "轉乘|換車|地鐵|路線", "We need to transfer to the green line.", "我們需要轉乘綠線。"], ["transit-city", "ticket machine", "noun", "自動售票機", "售票機|買票|儲值|車站", "You can buy a day pass at the ticket machine.", "你可以在自動售票機買一日券。"], ["transit-city", "IC card", "noun", "交通儲值卡", "西瓜卡|Suica|IC卡|悠遊卡|刷卡|儲值", "Just tap your IC card at the gate.", "在閘門輕輕感應交通卡就可以了。"], ["transit-city", "top up", "verb", "儲值／加值", "儲值|加值|西瓜卡|餘額", "I need to top up my transit card.", "我需要幫我的交通卡儲值。"], ["transit-city", "platform number", "noun", "月台號碼", "月台|搭車|車站|電車", "Check the board for our platform number.", "看一下看板確認我們的月台號碼。"], ["transit-city", "express train", "noun", "特快列車／急行電車", "特快|急行|電車|新幹線|火車", "Take the express train to save twenty minutes.", "搭特快列車可以省下二十分鐘。"], ["transit-city", "local train", "noun", "普通列車／區間車", "普通車|區間車|站站停|電車", "The local train stops at every station.", "普通列車每一站都會停。"], ["transit-city", "rush hour", "noun", "尖峰時段", "尖峰|人擠人|通勤|塞車", "Avoid taking the subway during rush hour.", "尖峰時段盡量避開搭地鐵。"], ["transit-city", "exit number", "noun", "出口編號", "出口|方向|地鐵|車站", "Leave through Exit 4 for the shopping street.", "從 4 號出口出去就是商店街。"], ["transit-city", "ticket gate", "noun", "驗票閘門", "閘門|進站|出站|刷卡", "Wait for me right outside the ticket gate.", "在驗票閘門外面等我。"], ["transit-city", "one-way ticket", "noun", "單程票", "單程|買票|車票|車站", "How much is a one-way ticket downtown?", "請問到市區的單程票多少錢？"], ["transit-city", "day pass", "noun", "一日無限搭乘券", "一日券|周遊券|Pass|省錢|交通", "A day pass pays off if you ride four times.", "一天搭四次以上買一日券就划算。"], ["transit-city", "reserved seat", "noun", "指定席／對號座", "指定席|對號座|新幹線|座位", "Let's book reserved seats for the bullet train.", "我們新幹線訂指定席吧。"], ["transit-city", "non-reserved seat", "noun", "自由座", "自由座|新幹線|排隊|座位", "Cars one to three are non-reserved seats.", "第一到第三節車廂是自由座。"], ["transit-city", "bullet train", "noun", "新幹線／高鐵", "新幹線|高鐵|火車|快速", "The bullet train reaches Kyoto in two hours.", "新幹線兩小時就能抵達京都。"], ["transit-city", "bus stop", "noun", "公車站牌", "公車|巴士|站牌|搭車", "The bus stop is right across the street.", "公車站牌就在馬路對面。"], ["transit-city", "taxi stand", "noun", "計程車招呼站", "計程車|搭車|車站|行李", "There is a taxi stand outside the main exit.", "主要出口外面有計程車招呼站。"], ["transit-city", "ride-hailing app", "noun", "叫車軟體", "叫車|Uber|計程車|APP", "It's super easy to use a ride-hailing app.", "用叫車軟體真的非常方便。"], ["transit-city", "last train", "noun", "末班車", "末班車|晚上|電車|時間", "Don't miss the last train back to the hotel.", "別錯過回飯店的末班車。"], ["transit-city", "timetable", "noun", "時刻表", "時刻表|班次|發車|時間", "Let's check the bus timetable online.", "我們上網查一下公車時刻表。"], ["transit-city", "walking distance", "noun", "步行可達距離", "走路|步行|距離|附近", "All the main sights are within walking distance.", "主要景點都在步行可達的距離內。"], ["transit-city", "pedestrian crossing", "noun", "斑馬線／行人穿越道", "過馬路|斑馬線|行人|路口", "Cross the road at the pedestrian crossing.", "請走斑馬線過馬路。"], ["transit-city", "traffic jam", "noun", "塞車／交通堵塞", "塞車|堵車|巴士|開車", "We got stuck in a heavy traffic jam.", "我們遇上了嚴重塞車。"], ["transit-city", "rental car", "noun", "租車", "租車|自駕|開車|駕照", "Pick up the rental car near the station.", "在車站附近取租來的車。"], ["transit-city", "toll road", "noun", "收費公路／高速公路", "高速公路|過路費|自駕|開車", "The highway is a toll road, so prepare cash.", "這條高速公路要收過路費，請準備現金。"], ["transit-city", "parking lot", "noun", "停車場", "停車|停車場|自駕|開車", "Is there a free parking lot nearby?", "請問附近有免費停車場嗎？"], ["transit-city", "navigation", "noun", "地圖導航", "導航|地圖|Google|路線|迷路", "Turn on navigation so we don't get lost.", "打開導航才不會迷路。"], ["transit-city", "get lost", "phrase", "迷路", "迷路|方向|找路|導航", "I think we got lost near the station.", "我想我們在車站附近迷路了。"], ["transit-city", "turn right", "phrase", "向右轉", "右轉|方向|路口|問路", "Turn right at the next traffic light.", "在下一個紅綠燈向右轉。"], ["transit-city", "go straight", "phrase", "直走", "直走|方向|問路|路標", "Go straight for two blocks and you'll see it.", "直走兩個街區你就會看到了。"], ["transit-city", "coin locker", "noun", "投幣式寄物櫃", "寄物櫃|寄放|行李|車站", "Let's store our bags in a coin locker.", "我們把包包放到投幣式寄物櫃吧。"], ["transit-city", "airport express", "noun", "機場快線", "機場快線|直達|市區|電車", "The airport express goes straight to downtown.", "機場快線直達市中心。"], ["transit-city", "final stop", "noun", "終點站", "終點站|下站|電車|公車", "Stay on the bus until the final stop.", "搭這班公車一直到終點站再下車。"], ["transit-city", "next stop", "noun", "下一站", "下一站|下車|廣播|地鐵", "Get ready, the next stop is ours.", "準備一下，下一站就是我們要下車的地方。"], ["transit-city", "route map", "noun", "路線圖", "路線圖|地鐵|轉乘|車站", "Grab a subway route map at the counter.", "在櫃檯拿一張地鐵路線圖吧。"], ["transit-city", "shuttle bus", "noun", "接駁巴士", "接駁車|巴士|飯店|景點", "The hotel offers a free shuttle bus.", "這間飯店提供免費接駁巴士。"], ["transit-city", "fare", "noun", "車資／票價", "車資|票價|多少錢|交通", "How much is the fare to the city center?", "請問到市中心的車資是多少？"], ["hotel-stay", "check in", "phrase", "辦理入住", "入住|飯店|櫃檯|check-in", "Hi, I would like to check in, please.", "你好，我想辦理入住。"], ["hotel-stay", "check out", "phrase", "辦理退房", "退房|飯店|時間|check-out", "What time do we need to check out tomorrow?", "明天我們幾點前需要退房？"], ["hotel-stay", "late checkout", "noun", "延遲退房", "延遲退房|退房|飯店|時間", "Is it possible to request a late checkout?", "請問可以申請延遲退房嗎？"], ["hotel-stay", "room key card", "noun", "房卡", "房卡|鑰匙|電梯|房間", "Tap your room key card in the elevator.", "在電梯裡感應一下你的房卡。"], ["hotel-stay", "luggage storage", "noun", "行李寄放服務", "寄放行李|寄放|行李|退房|飯店", "Can we use luggage storage after checkout?", "退房後可以寄放行李嗎？"], ["hotel-stay", "complimentary breakfast", "noun", "免費附贈早餐", "早餐|免費|飯店|自助餐", "Complimentary breakfast is served from seven.", "免費早餐從七點開始供應。"], ["hotel-stay", "twin room", "noun", "雙床房", "雙床房|房型|床|飯店", "We reserved a non-smoking twin room.", "我們預訂了一間禁菸雙床房。"], ["hotel-stay", "double room", "noun", "一大床雙人房", "雙人房|大床|房型|飯店", "This double room has a great city view.", "這間雙人房有很棒的市景。"], ["hotel-stay", "front desk", "noun", "飯店大廳櫃檯", "櫃檯|大廳|服務|飯店", "Call the front desk if you need extra towels.", "如果需要額外毛巾請打給櫃檯。"], ["hotel-stay", "housekeeping", "noun", "房務清潔服務", "打掃|清潔|房務|毛巾|房間", "Please send housekeeping to clean our room.", "請派房務人員來打掃我們的房間。"], ["hotel-stay", "Wi-Fi password", "noun", "Wi-Fi 密碼", "Wi-Fi|網路|密碼|上網|房間", "Could you tell me the Wi-Fi password?", "請問可以告訴我 Wi-Fi 密碼嗎？"], ["hotel-stay", "air conditioning", "noun", "冷氣／空調", "冷氣|空調|暖氣|溫度|房間", "The air conditioning in our room is too cold.", "我們房間的冷氣太冷了。"], ["hotel-stay", "extra towel", "noun", "額外毛巾", "毛巾|浴巾|備品|浴室", "May I have two extra towels, please?", "請問可以給我兩條額外的毛巾嗎？"], ["hotel-stay", "amenities", "noun", "飯店備品設施", "備品|牙刷|盥洗|設施|飯店", "Free toiletries and amenities are in the lobby.", "免費的盥洗備品在大廳可以拿。"], ["hotel-stay", "hot spring", "noun", "溫泉／湯屋", "溫泉|泡湯|湯屋|大浴場|飯店", "The hotel has an outdoor hot spring bath.", "這間飯店有露天溫泉浴池。"], ["hotel-stay", "room upgrade", "noun", "房間升等", "升等|房型|飯店|優惠", "They surprised us with a free room upgrade.", "他們給了我們免費房間升等的驚喜。"], ["hotel-stay", "booking confirmation", "noun", "訂房確認單", "訂房|確認單|預約|飯店", "Here is my booking confirmation number.", "這是我的訂房確認編號。"], ["hotel-stay", "deposit", "noun", "押金", "押金|信用卡|入住|退還", "The hotel requires a refundable deposit.", "飯店需要一筆可退還的押金。"], ["hotel-stay", "wake-up call", "noun", "晨喚叫床服務", "叫床|鬧鐘|早上|飯店", "Can I schedule a wake-up call for six?", "我可以預約早上六點的叫床服務嗎？"], ["hotel-stay", "do not disturb", "phrase", "請勿打擾", "打擾|掛牌|休息|房間", "Hang the do not disturb sign on the door.", "把請勿打擾的牌子掛在門上。"], ["hotel-stay", "non-smoking room", "noun", "禁菸房", "禁菸|吸菸|房型|味道", "We strictly requested a non-smoking room.", "我們明確要求要禁菸房。"], ["hotel-stay", "bathtub", "noun", "浴缸", "浴缸|泡澡|浴室|房間", "Soaking in the bathtub feels amazing after walking.", "走了一整天後在浴缸泡澡超舒服。"], ["hotel-stay", "hair dryer", "noun", "吹風機", "吹風機|浴室|備品|頭髮", "The hair dryer is inside the bathroom drawer.", "吹風機在浴室的抽屜裡面。"], ["hotel-stay", "vending machine", "noun", "自動販賣機", "販賣機|飲料|投幣|樓層", "There is a vending machine on the third floor.", "三樓有一台自動販賣機。"], ["hotel-stay", "laundry room", "noun", "自助洗衣房", "洗衣|烘衣|自助|飯店", "Is there a coin laundry room in this hotel?", "請問飯店裡有投幣式洗衣房嗎？"], ["hotel-stay", "power outlet", "noun", "電源插座", "插座|充電|床頭|房間", "There are two power outlets beside the bed.", "床頭旁邊有兩個電源插座。"], ["hotel-stay", "city view", "noun", "市景房視野", "景觀|夜景|視野|窗戶|飯店", "We booked a high-floor room with a city view.", "我們訂了有市景的高樓層房間。"], ["hotel-stay", "breakfast buffet", "noun", "自助式早餐", "自助餐|早餐|吃到飽|飯店", "The breakfast buffet has both local and Western food.", "自助早餐有當地料理也有西式餐點。"], ["hotel-stay", "concierge", "noun", "飯店禮賓服務員", "禮賓|代訂|餐廳|櫃檯", "Ask the concierge to help book a restaurant.", "可以請飯店禮賓員幫忙訂餐廳。"], ["hotel-stay", "elevator", "noun", "電梯", "電梯|樓層|行李|大廳", "The elevator is right around the corner.", "電梯就在轉角處。"], ["hotel-stay", "cancellation policy", "noun", "免費取消政策", "取消|退費|訂房|規定", "Check the cancellation policy before booking.", "訂房前先看清楚取消政策。"], ["hotel-stay", "room service", "noun", "客房送餐服務", "送餐|宵夜|房間|點餐", "Let's order room service tonight.", "我們今晚叫客房送餐吧。"], ["hotel-stay", "guesthouse", "noun", "民宿／青年旅館", "民宿|青旅|住宿|老闆", "The guesthouse owner gave us great local tips.", "民宿老闆給了我們超棒的在地建議。"], ["hotel-stay", "soundproofing", "noun", "隔音效果", "隔音|安靜|吵|睡眠|房間", "The room has surprisingly good soundproofing.", "這間房間的隔音效果意外地好。"], ["hotel-stay", "slippers", "noun", "室內拖鞋", "拖鞋|房間|備品|飯店", "Disposable slippers are provided in the closet.", "衣櫃裡有提供免洗室內拖鞋。"], ["hotel-stay", "safe box", "noun", "保險箱", "保險箱|護照|貴重|房間", "Keep your extra cash inside the safe box.", "多餘的現金可以放進房間保險箱。"], ["dining-food", "table for two", "phrase", "兩位用餐", "兩位|幾位|座位|餐廳|帶位", "Hello, a table for two, please.", "你好，請問有兩位的位子嗎？"], ["dining-food", "make a reservation", "phrase", "提前訂位", "訂位|預約|排隊|餐廳", "We should make a reservation for dinner.", "我們晚餐應該要先訂位。"], ["dining-food", "today's special", "noun", "今日特餐／主廚推薦", "推薦|招牌|必點|特餐|菜單", "What is today's special here?", "請問這裡的今日特餐是什麼？"], ["dining-food", "signature dish", "noun", "招牌菜", "招牌|必吃|必點|推薦|美食", "You must try their signature dish.", "你一定要試試他們的招牌菜。"], ["dining-food", "takeout", "noun", "外帶", "外帶|帶走|內用|點餐", "Could I get this order for takeout?", "請問這份餐點可以外帶嗎？"], ["dining-food", "for here", "phrase", "內用", "內用|這裡吃|外帶|咖啡", "Is your coffee for here or to go?", "您的咖啡要內用還是外帶？"], ["dining-food", "split the bill", "phrase", "分開結帳／AA制", "分開|結帳|AA|買單", "Can we split the bill, please?", "請問我們可以分開結帳嗎？"], ["dining-food", "have the bill", "phrase", "請幫忙結帳", "結帳|買單|帳單|付款", "Excuse me, could we have the bill?", "不好意思，可以幫我們結帳嗎？"], ["dining-food", "English menu", "noun", "英文菜單", "菜單|英文|點餐|翻譯", "Do you have an English menu?", "請問有英文菜單嗎？"], ["dining-food", "food allergy", "noun", "食物過敏", "過敏|不能吃|花生|海鮮", "I have a mild peanut food allergy.", "我對花生有輕微的食物過敏。"], ["dining-food", "vegetarian option", "noun", "素食選擇", "素食|蔬食|吃素|菜單", "Do you have any vegetarian options?", "請問你們有素食餐點的選擇嗎？"], ["dining-food", "no ice", "phrase", "去冰", "去冰|少冰|冰塊|飲料", "I'd like an iced green tea with no ice.", "我要一杯冰綠茶去冰。"], ["dining-food", "less sugar", "phrase", "少糖／微糖", "微糖|少糖|無糖|甜度|飲料", "Could you make it half sweet or less sugar?", "可以幫我做半糖或少糖嗎？"], ["dining-food", "tap water", "noun", "免費白開水", "開水|水|冰水|餐廳", "Could we get two glasses of tap water?", "請問可以給我們兩杯白開水嗎？"], ["dining-food", "sparkling water", "noun", "氣泡水", "氣泡水|飲料|水|餐廳", "Would you prefer still or sparkling water?", "請問您要一般水還是氣泡水？"], ["dining-food", "extra napkins", "noun", "多給一點餐巾紙", "餐巾紙|紙巾|衛生紙|餐廳", "Could we have some extra napkins, please?", "請問可以多給我們一些餐巾紙嗎？"], ["dining-food", "medium rare", "adj", "三分熟（牛排）", "牛排|熟度|五分熟|三分熟|燒肉", "I would like my steak medium rare.", "我的牛排要三分熟。"], ["dining-food", "street food", "noun", "街頭小吃", "小吃|夜市|路邊攤|美食", "The street food here is cheap and tasty.", "這裡的街頭小吃便宜又好吃。"], ["dining-food", "night market", "noun", "夜市", "夜市|小吃|攤販|逛街", "Let's explore the night market tonight.", "我們今晚去逛夜市吧。"], ["dining-food", "wait in line", "phrase", "排隊等候", "排隊|候位|名店|人潮", "We had to wait in line for thirty minutes.", "我們排隊等了三十分鐘。"], ["dining-food", "waiting list", "noun", "候位名單", "候位|排隊|登記|餐廳", "Please write your name on the waiting list.", "請在候位名單上寫下您的名字。"], ["dining-food", "all-you-can-eat", "adj", "吃到飽的", "吃到飽|自助餐|燒肉|火鍋", "This restaurant offers an all-you-can-eat buffet.", "這家餐廳提供吃到飽自助餐。"], ["dining-food", "side dish", "noun", "配菜／小菜", "小菜|配菜|附餐|點餐", "This set meal comes with two side dishes.", "這份套餐附有兩樣小菜。"], ["dining-food", "set meal", "noun", "套餐／定食", "套餐|定食|商業午餐|划算", "The lunch set meal is really good value.", "午餐定食非常划算。"], ["dining-food", "appetizer", "noun", "開胃前菜", "前菜|開胃菜|點餐|餐廳", "Let's share an appetizer first.", "我們先一起點一道開胃菜吧。"], ["dining-food", "dessert", "noun", "甜點", "甜點|蛋糕|布丁|冰淇淋|下午茶", "Save some room for dessert!", "留一點肚子吃甜點喔！"], ["dining-food", "iced latte", "noun", "冰拿鐵", "拿鐵|咖啡|下午茶|咖啡廳", "I need an iced latte to wake up.", "我需要一杯冰拿鐵提神。"], ["dining-food", "rich broth", "noun", "濃郁湯頭", "湯頭|拉麵|濃郁|湯底", "This ramen has an amazingly rich broth.", "這碗拉麵的湯頭濃郁得驚人。"], ["dining-food", "crispy texture", "noun", "酥脆口感", "酥脆|口感|炸物|好吃", "I love the crispy texture of fried chicken.", "我超愛炸雞酥脆的口感。"], ["dining-food", "spicy level", "noun", "辣度", "辣度|小辣|不辣|辣", "Can I choose a mild spicy level?", "我可以選微辣的辣度嗎？"], ["dining-food", "refill", "noun", "續杯／加湯", "續杯|續碗|加湯|免費", "Do they offer free refills on iced tea?", "請問冰紅茶可以免費續杯嗎？"], ["dining-food", "service charge", "noun", "服務費", "服務費|小費|結帳|帳單", "A ten percent service charge is included.", "帳單已經包含百分之十的服務費。"], ["dining-food", "local delicacy", "noun", "在地特色美食", "在地|名產|特色|美食|必吃", "Don't miss this famous local delicacy.", "千萬別錯過這道著名的在地美食。"], ["dining-food", "cozy cafe", "noun", "溫馨咖啡廳", "咖啡廳|下午茶|氣氛|休息", "We found a cozy cafe in a quiet alley.", "我們在安靜巷子裡發現一家溫馨咖啡廳。"], ["dining-food", "fresh ingredients", "noun", "新鮮食材", "新鮮|食材|海鮮|生魚片", "Everything tastes great because of the fresh ingredients.", "食材很新鮮，所以每道菜都很好吃。"], ["dining-food", "portion size", "noun", "餐點份量", "份量|大碗|飽|點餐", "The portion size here is very generous.", "這裡的餐點份量非常大方。"], ["dining-food", "chopsticks", "noun", "筷子", "筷子|餐具|湯匙|叉子", "Could I have a pair of chopsticks, please?", "請問可以給我一雙筷子嗎？"], ["dining-food", "leftovers", "noun", "吃不完打包的食物", "打包|剩菜|外帶|盒裝", "Can I get a box for my leftovers?", "請問可以給我一個盒子打包嗎？"], ["dining-food", "sold out", "phrase", "賣完了／售罄", "賣完|售完|限量|排隊", "Their famous cheesecake is already sold out.", "他們招牌的起司蛋糕已經賣完了。"], ["dining-food", "mouthwatering", "adj", "令人垂涎欲滴的", "流口水|超香|美味|好吃", "The barbecue smells absolutely mouthwatering.", "這烤肉聞起來簡直令人垂涎欲滴。"], ["dining-food", "must-try", "adj", "必吃的／必試的", "必吃|必點|推薦|名店", "Matcha ice cream is a must-try in Kyoto.", "抹茶冰淇淋是京都必吃的美食。"], ["dining-food", "hidden gem", "noun", "巷弄私房名店", "私房|隱藏版|巷弄|秘境", "This tiny sushi bar is a true hidden gem.", "這間小壽司吧真是隱藏版名店。"], ["dining-food", "brunch", "noun", "早午餐", "早午餐|早餐|咖啡|週末", "Let's grab brunch before we start sightseeing.", "開始觀光前我們先去吃早午餐吧。"], ["dining-food", "izakaya", "noun", "日式居酒屋", "居酒屋|串燒|啤酒|宵夜|日本", "We enjoyed skewers and drinks at an izakaya.", "我們在居酒屋吃了串燒和小酌。"], ["shopping-tax", "tax-free shopping", "noun", "免稅退稅購物", "退稅|免稅|護照|藥妝|購物", "Do you offer tax-free shopping for tourists?", "請問有提供觀光客退稅購物嗎？"], ["shopping-tax", "fitting room", "noun", "試衣間", "試穿|試衣間|衣服|尺寸", "Excuse me, where is the fitting room?", "不好意思，請問試衣間在哪裡？"], ["shopping-tax", "try it on", "phrase", "試穿看看", "試穿|衣服|鞋子|尺寸", "Can I try this jacket on?", "我可以試穿這件外套嗎？"], ["shopping-tax", "different size", "noun", "不同尺寸", "尺寸|大一號|小一號|衣服|鞋子", "Do you have this in a larger size?", "請問這件有大一號的尺寸嗎？"], ["shopping-tax", "credit card", "noun", "信用卡", "刷卡|信用卡|付款|結帳", "Do you accept credit cards here?", "請問這裡可以刷信用卡嗎？"], ["shopping-tax", "cash only", "phrase", "只收現金", "現金|只收現金|零錢|付款", "Be careful, this small shop is cash only.", "注意喔，這間小店只收現金。"], ["shopping-tax", "receipt", "noun", "收據／發票", "收據|發票|退稅|明細", "Keep your receipt for the tax refund.", "保留好收據以便辦理退稅。"], ["shopping-tax", "souvenir", "noun", "伴手禮／紀念品", "伴手禮|紀念品|名產|送人", "I bought some local snacks as souvenirs.", "我買了一些當地零食當伴手禮。"], ["shopping-tax", "discount coupon", "noun", "折價券／優惠券", "優惠券|折價券|折扣|省錢", "Show this discount coupon at checkout.", "結帳時出示這張折價券。"], ["shopping-tax", "on sale", "phrase", "特價中／打折中", "特價|打折|促銷|便宜", "All winter coats are thirty percent on sale.", "所有冬季大衣都在打七折特價。"], ["shopping-tax", "limited edition", "noun", "期間限定／限量版", "限定|限量|必買|聯名", "This snack is a seasonal limited edition.", "這款零食是季節限定版。"], ["shopping-tax", "out of stock", "phrase", "缺貨／沒貨了", "缺貨|賣完|補貨|購物", "Sorry, the popular color is out of stock.", "抱歉，最熱門的顏色已經缺貨了。"], ["shopping-tax", "drugstore", "noun", "藥妝店", "藥妝|美妝|必買|退稅|日本", "Japanese drugstores have amazing skincare items.", "日本藥妝店有很多超棒的保養品。"], ["shopping-tax", "convenience store", "noun", "便利商店／超商", "超商|便利商店|7-11|全家|Lawson", "Grab a quick snack at the convenience store.", "去便利商店順手買個點心吧。"], ["shopping-tax", "department store", "noun", "百貨公司", "百貨|商場|專櫃|退稅", "The tax refund desk is on the top floor of the department store.", "百貨公司的退稅櫃檯在頂樓。"], ["shopping-tax", "shopping bag", "noun", "購物袋", "購物袋|塑膠袋|環保袋|結帳", "Would you like a shopping bag for five yen?", "需要加五日圓買購物袋嗎？"], ["shopping-tax", "tax refund", "noun", "退稅手續", "退稅|免稅|護照|金額", "Remember to bring your passport for tax refund.", "記得帶護照才能辦理退稅。"], ["shopping-tax", "exchange rate", "noun", "匯率", "匯率|日幣|換算|便宜|划算", "The exchange rate is really favorable right now.", "現在的匯率真的很划算。"], ["shopping-tax", "just looking", "phrase", "我先隨便看看", "看看|逛街|店員|不用", "Thanks, I'm just looking around for now.", "謝謝，我先隨便看看就好。"], ["shopping-tax", "best seller", "noun", "暢銷熱賣品", "熱賣|人氣|必買|第一名", "Which item is your number one best seller?", "請問哪一款是你們最熱賣的商品？"], ["shopping-tax", "gift wrap", "phrase", "禮品包裝", "包裝|送禮|禮盒|伴手禮", "Could you gift wrap this for me?", "請問可以幫我做禮品包裝嗎？"], ["shopping-tax", "price tag", "noun", "價格標籤", "價格|標價|多少錢|含稅", "Check if the price tag includes tax.", "看一下標價有沒有含稅。"], ["shopping-tax", "duty-free", "adj", "免稅的", "免稅|退稅|機場|專櫃", "This cosmetics set is cheaper at the duty-free counter.", "這組化妝品在免稅專櫃買更便宜。"], ["shopping-tax", "contactless payment", "noun", "感應式行動支付", "行動支付|Apple Pay|刷卡|感應", "They support contactless payment like Apple Pay.", "他們支援像 Apple Pay 的感應支付。"], ["shopping-tax", "return policy", "noun", "退換貨規定", "退貨|換貨|瑕疵|規定", "Ask about the return policy before paying.", "付款前先問一下退換貨規定。"], ["shopping-tax", "sealed bag", "noun", "免稅密封袋", "密封袋|退稅|消耗品|打開", "Don't open the sealed tax-free bag before leaving.", "離境前不要拆開免稅密封袋。"], ["shopping-tax", "shopping district", "noun", "商圈／商店街", "商圈|商店街|逛街|鬧區", "This shopping district stays lively until midnight.", "這個商圈熱鬧到半夜。"], ["shopping-tax", "bargain", "noun", "超值划算好貨", "划算|便宜|撿便宜|CP值", "I found a real bargain at the outlet mall.", "我在暢貨中心撿到超值好貨。"], ["shopping-tax", "outlet mall", "noun", "暢貨中心／Outlet", "Outlet|暢貨|名牌|折扣|購物", "We spent a whole afternoon at the outlet mall.", "我們在 Outlet 逛了一整個下午。"], ["shopping-tax", "supermarket", "noun", "當地超市", "超市|水果|草莓|零食|省錢", "Supermarkets discount bento boxes after eight.", "超市晚上八點後便當會打折。"], ["shopping-tax", "new arrival", "noun", "最新上市商品", "新品|新款|上市|流行", "Check out the new arrivals near the entrance.", "去看看入口處最新上市的新品吧。"], ["shopping-tax", "brand new", "adj", "全新的", "全新|未拆封|瑕疵|更換", "Could I get a brand new one from the back?", "請問可以從裡面拿一個全新的給我嗎？"], ["shopping-tax", "receipt holder", "noun", "收據整理夾", "記帳|收據|花費|預算", "Keep all receipts organized for budgeting.", "把所有收據整理好方便記帳。"], ["shopping-tax", "spend limit", "noun", "購物預算上限", "預算|花費|省錢|購物", "Set a clear spend limit before shopping.", "逛街前先設好購物預算上限。"], ["shopping-tax", "checkout counter", "noun", "結帳櫃檯", "結帳|櫃檯|排隊|付款", "Head to the checkout counter on the left.", "請到左邊的結帳櫃檯結帳。"], ["shopping-tax", "worth buying", "phrase", "非常值得買", "值得買|必買|推薦|CP值", "This lightweight umbrella is totally worth buying.", "這把輕量雨傘真的非常值得買。"], ["shopping-tax", "skincare product", "noun", "保養品", "保養品|面膜|藥妝|美妝", "Sheet masks are my favorite skincare product to buy.", "面膜是我最愛買的保養品。"], ["shopping-tax", "tax included", "phrase", "已含稅價", "含稅|未稅|價格|標價", "The total price shown is already tax included.", "顯示的總價已經是含稅價了。"], ["sightseeing-tour", "observation deck", "noun", "高空展望台／觀景台", "展望台|觀景台|夜景|高空|晴空塔|東京鐵塔", "The sunset from the observation deck is breathtaking.", "從展望台看出去的夕陽美得令人屏息。"], ["sightseeing-tour", "admission ticket", "noun", "入場門票", "門票|入場|購票|景點|樂園", "Book your admission ticket online to skip the line.", "先上網買門票可以免排隊。"], ["sightseeing-tour", "skip the line", "phrase", "快速通關／免排隊", "快速通關|免排隊|排隊|門票", "Fast passes let you skip the line at rides.", "快速通關可以讓你玩設施免排隊。"], ["sightseeing-tour", "scenic view", "noun", "絕美風景", "風景|美景|視野|拍照", "Stop here and enjoy the scenic view.", "在這裡停一下欣賞絕美風景吧。"], ["sightseeing-tour", "photo spot", "noun", "必拍打卡點", "拍照|打卡|景點|構圖", "This bridge is a famous photo spot.", "這座橋是很有名的拍照打卡點。"], ["sightseeing-tour", "take a picture", "phrase", "幫忙拍張照", "拍照|合影|相機|手機", "Excuse me, could you take a picture for us?", "不好意思，可以幫我們拍張照嗎？"], ["sightseeing-tour", "guided tour", "noun", "專人導覽行程", "導覽|一日遊|跟團|解說", "We joined a half-day guided tour.", "我們參加了半日的專人導覽行程。"], ["sightseeing-tour", "audio guide", "noun", "語音導覽機", "語音導覽|博物館|展覽|耳機", "Rent an audio guide in Chinese at the museum.", "在博物館租一台中文語音導覽機吧。"], ["sightseeing-tour", "opening hours", "noun", "營業時間／開放時間", "營業時間|開放時間|公休|景點", "Check the opening hours before heading out.", "出發前先確認一下營業時間。"], ["sightseeing-tour", "cable car", "noun", "高空纜車", "纜車|山頂|風景|交通", "Ride the cable car up to the mountain top.", "搭高空纜車上到山頂吧。"], ["sightseeing-tour", "shrine", "noun", "神社", "神社|參拜|御守|鳥居|日本", "We bought lucky charms at the historic shrine.", "我們在古老的神社買了御守。"], ["sightseeing-tour", "temple", "noun", "寺廟", "寺廟|古蹟|京都|參拜", "Visit the temple early morning to avoid crowds.", "一大早去寺廟可以避開人潮。"], ["sightseeing-tour", "museum", "noun", "博物館／美術館", "博物館|美術館|展覽|藝術", "The art museum is closed on Mondays.", "這間美術館星期一公休。"], ["sightseeing-tour", "theme park", "noun", "主題樂園", "樂園|迪士尼|環球影城|遊樂設施", "Arrive early to enjoy the whole theme park.", "早點到才能玩遍整個主題樂園。"], ["sightseeing-tour", "night view", "noun", "夜景", "夜景|晚上|燈光|展望台", "The city night view looks like a sea of stars.", "這座城市的夜景美得像一片星海。"], ["sightseeing-tour", "cherry blossom", "noun", "櫻花季／賞櫻", "櫻花|賞櫻|春天|公園", "Spring is the best season for cherry blossoms.", "春天是賞櫻最棒的季節。"], ["sightseeing-tour", "autumn foliage", "noun", "賞楓／秋葉", "楓葉|賞楓|秋天|紅葉", "The temple looks stunning with autumn foliage.", "寺廟搭配秋天的楓葉美極了。"], ["sightseeing-tour", "old town", "noun", "老街／歷史古城區", "老街|古城|散步|傳統", "Strolling through the old town feels timeless.", "在老街漫步彷彿穿越時空。"], ["sightseeing-tour", "day trip", "noun", "一日輕旅行", "一日遊|郊區|行程|出發", "We planned a relaxing day trip to the coast.", "我們安排了一趟輕鬆的海岸一日遊。"], ["sightseeing-tour", "cultural experience", "noun", "在地文化體驗", "體驗|和服|茶道|文化", "Wearing a kimono was a fun cultural experience.", "穿和服是一次很有趣的文化體驗。"], ["sightseeing-tour", "landmark", "noun", "著名地標", "地標|必去|代表|景點", "The tower is the most iconic landmark here.", "這座塔是這裡最具代表性的地標。"], ["sightseeing-tour", "crowded", "adj", "人潮擁擠的", "人多|擁擠|人潮|避開", "It gets really crowded on weekends.", "週末這裡人潮會非常擁擠。"], ["sightseeing-tour", "peaceful", "adj", "寧靜愜意的", "安靜|寧靜|放鬆|舒服", "The garden feels so peaceful in the morning.", "早上的花園感覺非常寧靜愜意。"], ["sightseeing-tour", "breathtaking", "adj", "令人驚豔的", "絕美|驚豔|壯觀|風景", "The mountain scenery was truly breathtaking.", "山上的風景真的令人驚豔。"], ["sightseeing-tour", "souvenir stamp", "noun", "景點紀念章", "集章|紀念章|車站|本子", "Bring a notebook to collect souvenir stamps.", "帶一本小本子收集景點紀念章。"], ["sightseeing-tour", "free admission", "noun", "免費入場", "免費|免門票|入場|公園", "The park offers free admission all year round.", "這座公園全年都免費入場。"], ["sightseeing-tour", "sunset", "noun", "日落／夕陽", "夕陽|日落|海邊|黃昏", "Don't miss the golden sunset by the beach.", "別錯過海邊金黃色的夕陽。"], ["sightseeing-tour", "stroll around", "phrase", "悠閒散步逛逛", "散步|逛逛|漫步|街區", "Let's stroll around the neighborhood after dinner.", "晚餐後我們在附近悠閒散步吧。"], ["sightseeing-tour", "weather forecast", "noun", "天氣預報", "天氣|下雨|氣溫|預報", "Check the weather forecast before packing.", "打包前先查一下天氣預報。"], ["sightseeing-tour", "rainy day plan", "noun", "雨天備案行程", "雨天|下雨|室內|備案", "Always prepare a rainy day plan for museums.", "記得準備博物館等室內雨天備案。"], ["sightseeing-tour", "local festival", "noun", "在地祭典／慶典", "祭典|煙火|活動|熱鬧", "We were lucky to catch a local festival.", "我們很幸運剛好遇到當地祭典。"], ["sightseeing-tour", "boat cruise", "noun", "遊船體驗", "遊船|搭船|河岸|海灣", "A sunset boat cruise is super romantic.", "黃昏遊船體驗超級浪漫。"], ["sightseeing-tour", "botanical garden", "noun", "植物園", "植物園|花海|公園|散步", "The botanical garden is full of blooming flowers.", "植物園裡開滿了盛開的花朵。"], ["sightseeing-tour", "hiking trail", "noun", "健行步道", "步道|爬山|健行|自然", "This easy hiking trail takes only forty minutes.", "這條輕鬆的健行步道只要四十分鐘。"], ["sightseeing-tour", "panoramic view", "noun", "全景視野", "全景|360度|展望台|視野", "The rooftop offers a 360-degree panoramic view.", "頂樓提供 360 度的全景視野。"], ["sightseeing-tour", "tourist information", "noun", "旅客服務中心", "旅客中心|服務台|地圖|詢問", "Pick up free maps at the tourist information desk.", "可以在旅客服務中心拿免費地圖。"], ["sightseeing-tour", "must-see", "adj", "必訪的／必看的", "必去|必看|推薦|景點", "This historic castle is a must-see attraction.", "這座歷史城堡是必訪景點。"], ["sightseeing-tour", "memorable", "adj", "難忘的", "難忘|回憶|感動|旅行", "It was the most memorable trip of the year.", "這是今年最難忘的一趟旅行。"], ["family-home", "bedtime story", "noun", "睡前故事", "睡前|故事|繪本|小孩|親子", "Let's read a short bedtime story tonight.", "我們今晚來念一個短短的睡前故事。"], ["family-home", "brush your teeth", "phrase", "刷牙", "刷牙|睡前|起床|習慣", "Time to brush your teeth before bed!", "睡覺前該去刷牙囉！"], ["family-home", "wash your hands", "phrase", "洗手", "洗手|回家|吃飯|衛生", "Wash your hands before eating dinner.", "吃晚餐前要先洗手喔。"], ["family-home", "clean up", "phrase", "收拾整理", "收拾|整理|玩具|打掃", "Let's clean up the toys together.", "我們一起把玩具收好吧。"], ["family-home", "pack your backpack", "phrase", "整理書包", "書包|上學|出門|準備", "Did you pack your backpack for school?", "你上學的書包整理好了嗎？"], ["family-home", "snack time", "noun", "點心時間", "點心|零食|下午|小孩", "It's snack time—would you like some fruit?", "點心時間到了，想吃點水果嗎？"], ["family-home", "playground", "noun", "兒童遊戲場／公園", "公園|溜滑梯|遊戲場|放電", "Let's go to the playground after school.", "放學後我們去公園玩吧。"], ["family-home", "do homework", "phrase", "寫功課", "功課|作業|複習|學校", "Finish your homework before watching TV.", "看電視前先把功課寫完。"], ["family-home", "household chores", "noun", "家事／家務", "家事|打掃|洗碗|分工", "Everyone helps with household chores on Sunday.", "星期天大家一起幫忙做家事。"], ["family-home", "do the laundry", "phrase", "洗衣服", "洗衣服|晾衣|洗衣機|家事", "I need to do the laundry this afternoon.", "我今天下午需要洗衣服。"], ["family-home", "grocery list", "noun", "採買清單", "買菜|採買|超市|清單", "Add milk and eggs to the grocery list.", "把牛奶和雞蛋加進採買清單裡。"], ["family-home", "storage box", "noun", "收納箱", "收納|整理|箱子|空間", "Put winter clothes in a clear storage box.", "把冬天的衣服放進透明收納箱。"], ["family-home", "declutter", "verb", "斷捨離／整理雜物", "斷捨離|整理|雜物|居家", "We spent the weekend decluttering the living room.", "我們花了一個週末整理客廳雜物。"], ["family-home", "home-cooked meal", "noun", "家常菜", "煮飯|家常菜|料理|廚房", "Nothing beats a warm home-cooked meal.", "沒有什麼比熱騰騰的家常菜更棒了。"], ["family-home", "morning routine", "noun", "早晨固定作息", "早起|作息|習慣|日常", "A smooth morning routine keeps everyone calm.", "順暢的早晨作息讓大家都很從容。"], ["family-home", "take turns", "phrase", "輪流玩／輪流來", "輪流|分享|排隊|小孩", "Remember to take turns on the swing.", "玩盪鞦韆要記得輪流喔。"], ["family-home", "be patient", "phrase", "要有耐心", "耐心|等等|情緒|引導", "Please be patient, dinner is almost ready.", "請耐心等一下，晚餐快好了。"], ["family-home", "good job", "phrase", "做得好／好棒", "稱讚|好棒|鼓勵|親子", "Good job putting your shoes away neatly!", "把鞋子放整齊了，做得好棒！"], ["family-home", "watch out", "phrase", "小心注意", "小心|注意|安全|馬路", "Watch out for bikes on the sidewalk.", "小心人行道上的腳踏車。"], ["family-home", "tie your shoelaces", "phrase", "綁鞋帶", "鞋帶|穿鞋|出門|小孩", "Stop and tie your shoelaces so you don't trip.", "停下來把鞋帶綁好才不會絆倒。"], ["family-home", "put on a jacket", "phrase", "穿上外套", "外套|保暖|天冷|穿衣", "It's windy outside—put on a jacket.", "外面風很大，穿上外套吧。"], ["family-home", "nap time", "noun", "午睡時間", "午睡|睡覺|休息|寶寶", "The baby is getting sleepy for nap time.", "寶寶想睡了，午睡時間到了。"], ["family-home", "quality time", "noun", "高品質陪伴時光", "陪伴|親子|家人|週末", "We love spending quality time together outdoors.", "我們很喜歡在戶外享受親子陪伴時光。"], ["family-home", "water bottle", "noun", "水壺", "水壺|喝水|出門|學校", "Don't forget to bring your water bottle.", "出門別忘了帶水壺。"], ["family-home", "meal prep", "noun", "提前備餐", "備餐|便當|煮飯|省時", "Sunday meal prep saves so much time on weekdays.", "星期天先備餐平日能省下超多時間。"], ["family-home", "vacuum cleaner", "noun", "吸塵器", "吸塵器|打掃|地板|家電", "Run the vacuum cleaner over the carpet.", "用吸塵器吸一下地毯吧。"], ["family-home", "air purifier", "noun", "空氣清淨機", "空氣清淨機|過敏|家電|居家", "Turn on the air purifier in the bedroom.", "把臥室的空氣清淨機打開。"], ["family-home", "dehumidifier", "noun", "除濕機", "除濕機|潮濕|下雨|家電", "A dehumidifier helps dry clothes indoors.", "除濕機可以幫助室內晾乾衣服。"], ["family-home", "first aid kit", "noun", "急救醫藥箱", "醫藥箱|OK繃|受傷|居家", "Keep a small first aid kit in the cabinet.", "在櫃子裡放一個小型急救醫藥箱。"], ["family-home", "set the table", "phrase", "擺好餐具", "餐具|吃飯|幫忙|晚餐", "Can you help me set the table?", "可以幫我擺一下餐具嗎？"], ["family-home", "take out the trash", "phrase", "倒垃圾", "垃圾|倒垃圾|回收|家事", "It's my turn to take out the trash tonight.", "今晚輪到我倒垃圾。"], ["family-home", "picnic", "noun", "野餐", "野餐|草地|公園|週末", "Let's pack sandwiches for a park picnic.", "我們準備三明治去公園野餐吧。"], ["family-home", "story book", "noun", "兒童繪本故事書", "繪本|故事書|閱讀|親子", "Pick your favorite story book from the shelf.", "從書架挑一本你最愛的故事書吧。"], ["family-home", "screen time", "noun", "3C 螢幕使用時間", "螢幕|手機|平板|眼睛|限制", "We limit screen time to thirty minutes a day.", "我們限制每天使用螢幕三十分鐘。"], ["family-home", "family dinner", "noun", "家庭晚餐", "晚餐|家人|聚餐|聊天", "Family dinner is our favorite time to chat.", "家庭晚餐是我們最愛聊天的時刻。"], ["work-office", "deadline", "noun", "截止日期", "截止|期限|進度|專案|工作", "We need to finish this report before the deadline.", "我們需要在截止日前完成這份報告。"], ["work-office", "meeting agenda", "noun", "會議議程", "議程|會議|開會|討論", "Please review the meeting agenda before we start.", "開會前請先看過會議議程。"], ["work-office", "follow up", "phrase", "追蹤後續進度", "追蹤|後續|進度|回覆|郵件", "I'll follow up with the client tomorrow morning.", "我明天早上會再跟客戶追蹤進度。"], ["work-office", "brainstorm", "verb", "腦力激盪／發想點子", "點子|發想|討論|企劃", "Let's brainstorm some fresh marketing ideas.", "我們一起腦力激盪一些新的行銷點子吧。"], ["work-office", "presentation", "noun", "簡報發表", "簡報|報告|投影片|演講", "Your presentation slides look super clear.", "你的簡報投影片看起來非常清楚。"], ["work-office", "action item", "noun", "待辦執行事項", "待辦|任務|執行|會議", "Let's list all action items at the end.", "會議最後我們把待辦事項列出來。"], ["work-office", "feedback", "noun", "回饋意見", "回饋|建議|修改|主管", "Thank you for your helpful feedback.", "謝謝你提供很有幫助的回饋意見。"], ["work-office", "schedule a meeting", "phrase", "安排預約會議", "排會議|約時間|開會|行事曆", "Let's schedule a quick meeting for Tuesday.", "我們約星期二開個簡短的會吧。"], ["work-office", "remote work", "noun", "遠距居家辦公", "遠距|在家工作|WFH|彈性", "Remote work saves me an hour of commuting.", "遠距工作幫我省下一小時通勤時間。"], ["work-office", "collaborate", "verb", "跨團隊協作", "合作|協作|團隊|專案", "Our design and tech teams collaborate closely.", "我們的設計與技術團隊緊密協作。"], ["work-office", "priority", "noun", "優先順序", "優先|重要|排序|效率", "Tackle your top priority task first.", "先把最優先的重要任務處理掉。"], ["work-office", "productivity", "noun", "工作效率／生產力", "效率|生產力|專注|時間管理", "Short breaks actually boost your productivity.", "短暫休息其實能提升工作效率。"], ["work-office", "time management", "noun", "時間管理", "時間管理|規劃|效率|排程", "Good time management reduces work stress.", "良好的時間管理能減少工作壓力。"], ["work-office", "reschedule", "verb", "改期／重新排時間", "改期|改時間|會議|行程", "Could we reschedule our call to Thursday?", "我們可以把通話改到星期四嗎？"], ["work-office", "briefing", "noun", "簡短說明會", "說明|同步|會議|報告", "We have a ten-minute morning briefing.", "我們早上有十分鐘的簡短同步會。"], ["work-office", "spreadsheet", "noun", "試算表", "Excel|表格|數據|統計", "Update the budget numbers in the spreadsheet.", "請在試算表裡更新預算數字。"], ["work-office", "workflow", "noun", "工作流程", "流程|自動化|步驟|效率", "This tool simplifies our daily workflow.", "這個工具簡化了我們的日常工作流程。"], ["work-office", "milestone", "noun", "專案里程碑", "里程碑|階段|進度|目標", "We reached a major milestone this week.", "我們這週達成了一個重要的專案里程碑。"], ["work-office", "take notes", "phrase", "做會議筆記", "筆記|紀錄|重點|開會", "I'll take notes and share the summary.", "我來做筆記並分享重點摘要。"], ["work-office", "on the same page", "phrase", "達成共識／資訊同步", "共識|同步|確認|溝通", "Let's make sure everyone is on the same page.", "我們確認一下大家都達成共識了。"], ["work-office", "pitch an idea", "phrase", "提案推銷想法", "提案|企劃|簡報|想法", "She pitched a brilliant idea to the team.", "她向團隊提出了一個超棒的企劃。"], ["work-office", "job interview", "noun", "求職面試", "面試|求職|履歷|轉職", "Prepare clear examples for your job interview.", "面試前準備幾個清楚的實戰案例。"], ["work-office", "resume", "noun", "履歷表", "履歷|求職|經歷|面試", "Keep your resume concise and well-structured.", "讓你的履歷保持精簡且結構清楚。"], ["work-office", "work-life balance", "noun", "工作與生活平衡", "平衡|生活|加班|下班", "Protect your work-life balance after six.", "六點下班後要守護工作與生活的平衡。"], ["work-office", "troubleshooting", "noun", "問題排解／除錯", "排解|問題|錯誤|解決", "Good troubleshooting saves hours of guesswork.", "良好的問題排解能省下好幾小時摸索。"], ["work-office", "delegate", "verb", "授權分工", "分工|指派|團隊|管理", "Learn to delegate routine tasks effectively.", "學會有效分工處理例行任務。"], ["work-office", "confirm", "verb", "再次確認", "確認|核對|回覆|郵件", "Please confirm once you receive the file.", "收到檔案後請回覆確認一下。"], ["work-office", "wrap up", "phrase", "總結收尾", "總結|收尾|結束|會議", "Let's wrap up today's meeting on time.", "我們準時為今天的會議做個總結吧。"], ["work-office", "multitask", "verb", "同時處理多工", "多工|分心|專注|效率", "Avoid multitasking when doing deep work.", "做深度工作時盡量避免分心多工。"], ["work-office", "focus mode", "noun", "專注模式", "專注|通知|靜音|效率", "Turn on focus mode to silence notifications.", "開啟專注模式把通知靜音吧。"], ["work-office", "client", "noun", "客戶", "客戶|合作|需求|溝通", "Always listen carefully to the client's needs.", "永遠要仔細傾聽客戶的需求。"], ["work-office", "proposal", "noun", "企劃提案書", "提案|企劃|報價|專案", "We sent out the project proposal yesterday.", "我們昨天寄出了專案企劃書。"], ["work-office", "update", "noun", "最新進度回報", "更新|進度|同步|回報", "Could you give us a quick status update?", "可以給我們一個簡短的進度回報嗎？"], ["work-office", "teamwork", "noun", "團隊合作", "團隊|合作|默契|專案", "Great teamwork made the launch a success.", "出色的團隊合作讓上線圓滿成功。"], ["work-office", "take a break", "phrase", "休息喘口氣", "休息|喝咖啡|放鬆|工作", "Let's take a ten-minute coffee break.", "我們休息十分鐘喝杯咖啡吧。"], ["tech-gadget", "unboxing", "noun", "開箱體驗", "開箱|評測|包裝|新品|3C", "Let's start with a quick unboxing of the phone.", "我們先來快速開箱這支手機。"], ["tech-gadget", "battery life", "noun", "電池續航力", "續航|電池|電量|持久|手機", "The battery life easily lasts two full days.", "這電池續航力輕鬆撐滿兩整天。"], ["tech-gadget", "fast charging", "noun", "快速充電", "快充|充電|瓦數|電池", "Fast charging reaches fifty percent in twenty minutes.", "快充二十分鐘就能充到百分之五十。"], ["tech-gadget", "noise cancellation", "noun", "主動降噪功能", "降噪|耳機|安靜|藍牙", "The noise cancellation blocks out subway noise.", "主動降噪功能能隔絕地鐵噪音。"], ["tech-gadget", "wireless earbuds", "noun", "無線藍牙耳機", "耳機|無線|藍牙|音質", "These wireless earbuds fit comfortably all day.", "這款無線耳機戴一整天都很舒服。"], ["tech-gadget", "screen brightness", "noun", "螢幕亮度", "螢幕|亮度|戶外|顯示", "The screen brightness stays clear under sunlight.", "螢幕亮度在陽光下依然清晰。"], ["tech-gadget", "lightweight", "adj", "輕巧好攜帶的", "輕量|輕巧|重量|攜帶", "This laptop is surprisingly lightweight for travel.", "這台筆電輕巧到非常適合帶去旅行。"], ["tech-gadget", "waterproof", "adj", "防水防塵的", "防水|防塵|下雨|耐用", "The speaker is waterproof and great for outdoors.", "這顆喇叭防水，很適合戶外使用。"], ["tech-gadget", "storage capacity", "noun", "儲存空間容量", "容量|空間|記憶體|GB", "Choose larger storage capacity if you shoot videos.", "常拍影片的話建議選大一點的容量。"], ["tech-gadget", "user interface", "noun", "操作介面", "介面|UI|操作|順手|APP", "The user interface feels clean and intuitive.", "操作介面感覺非常乾淨直覺。"], ["tech-gadget", "image quality", "noun", "拍照畫質", "畫質|拍照|鏡頭|夜拍|相機", "The low-light image quality improved a lot.", "低光源下的拍照畫質進步很多。"], ["tech-gadget", "wide-angle lens", "noun", "廣角鏡頭", "廣角|鏡頭|拍照|風景|相機", "Use the wide-angle lens for group photos.", "拍大合照時切換到廣角鏡頭。"], ["tech-gadget", "build quality", "noun", "機身做工質感", "質感|做工|外型|手感", "The aluminum frame gives it solid build quality.", "鋁合金邊框讓整體做工質感很紮實。"], ["tech-gadget", "software update", "noun", "系統軟體更新", "更新|系統|版本|修復", "Install the latest software update for security.", "安裝最新的軟體更新以確保安全。"], ["tech-gadget", "Bluetooth pairing", "noun", "藍牙配對連線", "藍牙|配對|連線|耳機", "Bluetooth pairing takes less than three seconds.", "藍牙配對不到三秒就完成。"], ["tech-gadget", "touchscreen", "noun", "觸控螢幕", "觸控|螢幕|靈敏|平板", "The touchscreen responds smoothly without lag.", "觸控螢幕反應滑順完全不卡頓。"], ["tech-gadget", "voice assistant", "noun", "語音助理", "語音|AI|助理|聲控", "Ask the voice assistant to set a timer.", "叫語音助理幫忙設個計時器。"], ["tech-gadget", "cloud backup", "noun", "雲端自動備份", "備份|雲端|照片|資料", "Turn on cloud backup so you never lose photos.", "開啟雲端備份才不會弄丟照片。"], ["tech-gadget", "high value", "noun", "高性價比／CP 值", "CP值|性價比|划算|推薦|評測", "This mid-range tablet offers really high value.", "這台中階平板的性價比非常高。"], ["tech-gadget", "pros and cons", "phrase", "優缺點分析", "優點|缺點|評測|比較", "Let's review the pros and cons honestly.", "我們老實來看看它的優缺點吧。"], ["tech-gadget", "overheating", "noun", "過熱發燙問題", "發燙|過熱|散熱|效能", "I noticed zero overheating while gaming.", "玩遊戲時完全沒有過熱發燙的問題。"], ["tech-gadget", "refresh rate", "noun", "螢幕更新率", "更新率|120Hz|滑順|螢幕", "A 120Hz refresh rate makes scrolling silky smooth.", "120Hz 更新率讓滑動畫面絲滑順暢。"], ["tech-gadget", "USB-C port", "noun", "USB-C 連接埠", "充電孔|Type-C|USB|線材", "One cable works for all USB-C ports now.", "現在一條線就能通用所有 USB-C 裝置。"], ["tech-gadget", "hands-on review", "noun", "實測上手評測", "實測|體驗|評測|心得", "Here is my hands-on review after one month.", "這是我使用一個月後的實測心得。"], ["tech-gadget", "smart home", "noun", "智慧家庭家電", "智慧家電|自動化|控制|居家", "Smart home plugs let you schedule lights easily.", "智慧插座讓你輕鬆排程控制燈光。"], ["tech-gadget", "sound quality", "noun", "音質表現", "音質|重低音|喇叭|耳機", "The bass and vocal sound quality are well balanced.", "低音與人聲的音質表現非常均衡。"], ["tech-gadget", "durability", "noun", "耐用度", "耐用|防摔|品質|測試", "Good durability matters for daily carry gear.", "每天隨身攜帶的裝備耐用度很重要。"], ["tech-gadget", "warranty", "noun", "原廠保固", "保固|維修|售後|購買", "The device comes with a two-year warranty.", "這台裝置附帶兩年原廠保固。"], ["tech-gadget", "ergonomic", "adj", "符合人體工學的", "人體工學|舒適|鍵盤|滑鼠", "An ergonomic mouse saves your wrist from pain.", "符合人體工學的滑鼠能保護手腕不痠痛。"], ["tech-gadget", "wireless charging", "noun", "無線充電", "無線充電|MagSafe|充電盤|手機", "Drop your phone on the pad for wireless charging.", "把手機放上充電盤就能無線充電。"], ["tech-gadget", "privacy setting", "noun", "隱私權設定", "隱私|權限|安全|設定", "Review your privacy settings in every new app.", "裝新 App 時記得檢查隱私權設定。"], ["tech-gadget", "keyboard shortcut", "noun", "鍵盤快捷鍵", "快捷鍵|鍵盤|效率|電腦", "Keyboard shortcuts speed up editing dramatically.", "鍵盤快捷鍵能大幅加快編輯速度。"], ["tech-gadget", "portable monitor", "noun", "可攜式外接螢幕", "螢幕|外接|筆電|辦公", "A portable monitor doubles your workspace anywhere.", "可攜式螢幕讓你隨時擁有雙倍工作畫面。"], ["tech-gadget", "stabilization", "noun", "錄影防手震", "防手震|錄影|穩定|相機", "Built-in stabilization keeps walking vlogs steady.", "內建防手震讓邊走邊拍的影片超穩定。"], ["tech-gadget", "AI feature", "noun", "AI 智慧功能", "AI|智慧|功能|翻譯|修圖", "The new AI feature erases background objects instantly.", "新的 AI 功能能瞬間消除背景路人。"], ["health-life", "stay hydrated", "phrase", "多喝水保持水分", "喝水|水分|補水|健康", "Remember to stay hydrated throughout the day.", "記得一整天都要多喝水補充水分。"], ["health-life", "warm up", "phrase", "運動前暖身", "暖身|熱身|運動|拉筋", "Always warm up for five minutes before running.", "跑步前一定要先暖身五分鐘。"], ["health-life", "stretching", "noun", "伸展拉筋", "伸展|拉筋|放鬆|瑜珈|痠痛", "Ten minutes of stretching relieves stiff shoulders.", "伸展拉筋十分鐘能舒緩僵硬的肩膀。"], ["health-life", "balanced diet", "noun", "均衡飲食", "飲食|均衡|營養|健康|減脂", "A balanced diet gives you steady energy.", "均衡飲食能帶給你穩定的能量。"], ["health-life", "sleep quality", "noun", "睡眠品質", "睡眠|失眠|早睡|休息", "Avoid caffeine late to improve sleep quality.", "太晚別喝咖啡才能提升睡眠品質。"], ["health-life", "deep breath", "noun", "深呼吸放鬆", "深呼吸|放鬆|壓力|冥想", "Take a slow deep breath whenever you feel tense.", "感到緊繃時慢慢做個深呼吸。"], ["health-life", "cardio workout", "noun", "有氧運動", "有氧|跑步|燃脂|運動|健身", "Jogging is a simple and effective cardio workout.", "慢跑是簡單又有效的有氧運動。"], ["health-life", "strength training", "noun", "肌力重量訓練", "重訓|肌力|健身|核心", "Strength training protects your joints as you age.", "肌力訓練能隨著年齡增長保護關節。"], ["health-life", "skincare routine", "noun", "日常保養步驟", "保養|護膚|洗臉|保濕", "Keep your skincare routine simple and consistent.", "讓日常保養步驟保持簡單且持之以恆。"], ["health-life", "sunscreen", "noun", "防曬乳", "防曬|紫外線|夏天|保養", "Apply sunscreen every morning before going out.", "每天早上出門前都要擦防曬乳。"], ["health-life", "moisturizer", "noun", "保濕乳液／面霜", "保濕|乾燥|乳液|護膚", "Use a gentle moisturizer after washing your face.", "洗完臉後擦上溫和的保濕乳液。"], ["health-life", "protein", "noun", "蛋白質", "蛋白質|雞胸肉|增肌|飲食", "Eggs and tofu are great sources of protein.", "雞蛋和豆腐都是很棒的蛋白質來源。"], ["health-life", "dietary fiber", "noun", "膳食纖維", "纖維|蔬菜|腸胃|健康", "Eat more leafy greens for dietary fiber.", "多吃深綠色蔬菜補充膳食纖維。"], ["health-life", "pharmacy", "noun", "藥局", "藥局|買藥|感冒|止痛藥", "Is there a pharmacy open nearby?", "請問附近有開著的藥局嗎？"], ["health-life", "clinic", "noun", "診所", "診所|看醫生|掛號|生病", "Visit a local clinic if the fever continues.", "如果持續發燒請去附近的診所看醫生。"], ["health-life", "pain reliever", "noun", "止痛藥", "止痛藥|頭痛|藥局|發燒", "Ask the pharmacist for a mild pain reliever.", "請藥師推薦溫和的止痛藥。"], ["health-life", "vitamin", "noun", "維他命／保健食品", "維他命|保健|營養|補充", "Many people take vitamin C during winter.", "很多人冬天會補充維他命 C。"], ["health-life", "good posture", "noun", "良好姿勢", "姿勢|駝背|腰痠|久坐", "Check your posture when sitting at a desk.", "坐辦公桌時記得注意自己的姿勢。"], ["health-life", "stress relief", "noun", "紓壓放鬆", "舒壓|壓力|放鬆|心情", "Walking outdoors is great for stress relief.", "到戶外散步是非常好的紓壓方式。"], ["health-life", "mindfulness", "noun", "正念冥想", "冥想|正念|專注|平靜", "Five minutes of mindfulness clears your mind.", "五分鐘的正念冥想能讓思緒清晰。"], ["health-life", "step count", "noun", "每日步數", "走路|步數|運動|萬步", "I try to hit eight thousand steps every day.", "我每天盡量走到八千步。"], ["health-life", "immune system", "noun", "免疫力", "免疫|抵抗力|健康|感冒", "Enough sleep strengthens your immune system.", "充足的睡眠能強化免疫力。"], ["health-life", "allergy", "noun", "過敏症狀", "過敏|打噴嚏|花粉|皮膚", "Spring pollen triggers my seasonal allergy.", "春天的花粉會引發我的季節性過敏。"], ["health-life", "sore throat", "noun", "喉嚨痛", "喉嚨痛|感冒|發炎|溫水", "Drink warm honey water for a sore throat.", "喉嚨痛可以喝溫熱的蜂蜜水。"], ["health-life", "cool down", "phrase", "運動後緩和收操", "收操|緩和|運動|拉筋", "Don't skip your cool down after exercising.", "運動完別忘了做緩和收操。"], ["health-life", "healthy habit", "noun", "健康生活習慣", "習慣|早睡|規律|健康", "Small healthy habits add up over time.", "小小的健康習慣日積月累效果很大。"], ["health-life", "eye strain", "noun", "眼睛疲勞", "眼睛|疲勞|痠澀|螢幕", "Look far away every twenty minutes to prevent eye strain.", "每二十分鐘看遠方一次能預防眼睛疲勞。"], ["health-life", "hydration", "noun", "保濕補水", "補水|保濕|乾燥|皮膚", "Skin hydration is extra important in dry winter air.", "在乾燥的冬天空氣裡皮膚保濕特別重要。"], ["health-life", "low sugar", "adj", "低糖的", "減糖|低糖|飲食|減脂", "Choose low-sugar snacks for steady focus.", "選擇低糖點心能維持穩定的專注力。"], ["health-life", "metabolism", "noun", "新陳代謝", "代謝|燃脂|運動|喝水", "Regular exercise keeps your metabolism active.", "規律運動能讓新陳代謝保持活躍。"], ["health-life", "yoga mat", "noun", "瑜珈墊", "瑜珈|伸展|居家運動|墊子", "Roll out your yoga mat for a quick stretch.", "鋪開瑜珈墊快速伸展一下吧。"], ["health-life", "fresh air", "noun", "新鮮空氣", "空氣|戶外|透氣|散步", "Step outside for ten minutes of fresh air.", "走到外面呼吸十分鐘新鮮空氣。"], ["health-life", "medical checkup", "noun", "健康檢查", "健檢|體檢|醫院|預防", "Schedule an annual medical checkup every year.", "每年定期安排一次健康檢查。"], ["health-life", "mental health", "noun", "心理健康", "心理|情緒|壓力|自我照顧", "Taking rest days supports your mental health.", "適時給自己休息日有助於心理健康。"], ["health-life", "self-care", "noun", "好好照顧自己", "照顧自己|放鬆|療癒|生活", "A warm bath at night is simple self-care.", "晚上泡個熱水澡就是簡單的自我照顧。"]];

  const OFFLINE_TOPIC_LEXICON = OFFLINE_TOPIC_LEXICON_RAW.map(function (r) {
    return {
      topic: r[0],
      word: r[1],
      partOfSpeech: r[2],
      meaningZh: r[3],
      keywords: String(r[4] || "").split("|").filter(Boolean),
      exampleEn: r[5],
      exampleZh: r[6]
    };
  });

  // =========================================================================
  // v017 全來源字卡淨化規則與標題／情境主題高關聯單字篩選引擎
  // =========================================================================
  const BLOCKED_PERSONAL_NAMES = new Set([
    "john", "mary", "david", "ken", "mike", "michael", "tom", "lisa", "amy",
    "peter", "paul", "james", "robert", "william", "richard", "joseph", "thomas",
    "charles", "christopher", "daniel", "matthew", "anthony", "donald", "steven",
    "andrew", "joshua", "kevin", "brian", "george", "edward", "ronald", "timothy",
    "jason", "jeffrey", "ryan", "jacob", "gary", "nicholas", "eric", "stephen",
    "jonathan", "larry", "justin", "scott", "brandon", "benjamin", "samuel",
    "gregory", "raymond", "alexander", "patrick", "jack", "dennis", "jerry",
    "tyler", "aaron", "jose", "henry", "adam", "douglas", "nathan", "zachary",
    "kyle", "walter", "harold", "carl", "arthur", "gerald", "roger", "keith",
    "jeremy", "terry", "lawrence", "sean", "christian", "albert", "joe", "ethan",
    "austin", "jesse", "willie", "billy", "bryan", "bruce", "jordan", "dylan",
    "ralph", "roy", "alan", "wayne", "eugene", "juan", "gabriel", "louis",
    "russell", "vincent", "philip", "logan", "bobby", "harry", "johnny",
    "sarah", "jessica", "jennifer", "emily", "ashley", "samantha", "elizabeth",
    "hannah", "alexis", "rachel", "lauren", "megan", "kayla", "brittany",
    "danielle", "melissa", "stephanie", "nicole", "heather", "michelle",
    "tiffany", "kimberly", "christina", "rebecca", "laura", "katherine",
    "kathryn", "andrea", "kelly", "erin", "shannon", "sara", "victoria",
    "natalie", "chloe", "olivia", "sophia", "emma", "ava", "mia", "isabella",
    "charlotte", "amelia", "evelyn", "abigail", "ella", "scarlett", "madison",
    "zoey", "nora", "riley", "aria", "ellie", "stella", "lucy", "anna",
    "caroline", "claire", "alice", "julia", "sophie", "jenny", "cindy",
    "sandy", "mandy", "candy", "wendy", "vicky", "becky", "peggy", "maggie",
    "judy", "nancy", "betty", "helen", "sandra", "donna", "carol", "ruth",
    "sharon", "shirley", "cynthia", "angela", "brenda", "pamela", "kathy",
    "janet", "catherine", "frances", "ann", "diane", "julie", "martha",
    "cheryl", "mildred", "gloria", "teresa", "doris", "jean", "barbara",
    "patricia", "linda", "susan", "margaret", "dorothy", "karen",
    "elon", "musk", "trump", "biden", "mrbeast", "pewdiepie",
    "alex", "sam", "ben", "dan", "jim", "tim", "max", "leo", "lucas",
    "liam", "noah", "oliver", "elijah", "aiden", "caleb", "owen", "luke",
    "evan", "connor", "blake", "cole", "jake", "zack", "nick", "tony",
    "steve", "chris", "matt", "dave", "jeff", "greg", "ted", "fred", "hank"
  ]);

  const SAFE_EVERYDAY_WORDS = new Set([
    "april", "may", "summer", "grace", "joy", "hope", "faith", "mark", "bill",
    "frank", "bob", "pat", "ray", "art", "gene", "rob", "sue", "will", "grant",
    "dean", "ward", "lane", "park", "brook", "cliff", "glen", "dale", "reed",
    "clay", "stone", "wood", "ford", "chase", "hunter", "cooper", "mason",
    "taylor", "carter", "baker", "cook", "smith", "rose", "lily", "iris",
    "daisy", "violet", "jasmine", "ivy", "hazel", "olive", "pearl", "ruby",
    "jade", "amber", "crystal"
  ]);

  function containsUrlOrDomain(text) {
    const s = String(text || "").trim();
    if (!s) return false;
    if (/https?:\/\//i.test(s) || /\bwww\./i.test(s) || /youtu\.be/i.test(s)) return true;
    if (/\b[a-z0-9-]+\.(com|tw|ai|org|net|io|co|edu|gov|jp|uk|me|tv|app|dev|xyz|info|biz)(\.[a-z]{2,3})?(\/|\b)/i.test(s)) {
      return true;
    }
    if (/(?:^|\s)[a-z0-9-]+\/[a-z0-9_-]{2,}/i.test(s)) return true;
    return false;
  }

  function containsDigits(text) {
    return /[0-9０-９]/.test(String(text || ""));
  }

  function isBlockedPersonalName(cleanedWord, item, rawWord) {
    const raw = String(rawWord || "").trim();
    const cleaned = String(cleanedWord || "").trim().toLowerCase();
    const meaning = String((item && (item.meaningZh || item.zh || item.meaning)) || "").trim();

    if (/^(小明|小華|小美|大明|小強|小王|老王|老李|老張|老高|館長|阿滴|蔡阿嘎|阿[A-Za-z\u4e00-\u9fff]{1,6})$/i.test(raw)) {
      return true;
    }
    if (/(?:\(|（)?(?:人名|男子名|女子名|英文名|姓氏)(?:\)|）)?/.test(meaning) && cleaned.split(" ").length <= 2) {
      return true;
    }
    if (!cleaned) return false;
    if (SAFE_EVERYDAY_WORDS.has(cleaned)) return false;
    if (BLOCKED_PERSONAL_NAMES.has(cleaned)) return true;

    const tokens = cleaned.split(/\s+/).filter(Boolean);
    for (let i = 0; i < tokens.length; i += 1) {
      const tok = tokens[i];
      if (!SAFE_EVERYDAY_WORDS.has(tok) && BLOCKED_PERSONAL_NAMES.has(tok)) {
        return true;
      }
    }
    return false;
  }

  function sanitizeCardWord(rawWord) {
    const raw = String(rawWord || "").trim();
    if (!raw) return "";
    if (containsUrlOrDomain(raw)) return "";
    if (containsDigits(raw)) return "";
    const cleaned = raw
      .replace(/[^A-Za-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned || cleaned.length < 2) return "";
    if (cleaned.split(" ").length > 6) return "";
    return cleaned;
  }

  function sanitizeAndRankScenarioItems(rawItems, context) {
    const list = Array.isArray(rawItems) ? rawItems : [];
    const ctx = context || {};
    const titleStr = String(ctx.title || ctx.topic || "").trim();
    const contextStr = [titleStr, ctx.category, ctx.subtitle, ctx.summary, ctx.contextText]
      .filter(Boolean)
      .join(" ")
      .trim();
    const titleLower = titleStr.toLowerCase();
    const contextLower = contextStr.toLowerCase();

    // Build topic weights from OFFLINE_TOPIC_META
    const topicScores = {};
    if (contextLower) {
      Object.keys(OFFLINE_TOPIC_META).forEach(function (tKey) {
        const triggers = String((OFFLINE_TOPIC_META[tKey] && OFFLINE_TOPIC_META[tKey].triggers) || "")
          .split("|")
          .filter(Boolean);
        let score = 0;
        triggers.forEach(function (kw) {
          const kwL = kw.toLowerCase();
          if (titleLower && titleLower.indexOf(kwL) >= 0) score += 10;
          if (contextLower.indexOf(kwL) >= 0) score += 4;
        });
        topicScores[tKey] = score;
      });
    }

    const lexiconMap = new Map();
    OFFLINE_TOPIC_LEXICON.forEach(function (e) {
      if (e && e.word) lexiconMap.set(e.word.toLowerCase(), e);
    });

    const titleEnTokens = new Set((titleLower.match(/[a-z]{3,}/g) || []));
    const contextEnTokens = new Set((contextLower.match(/[a-z]{3,}/g) || []));
    const dedupMap = new Map();

    list.forEach(function (raw, idx) {
      if (!raw || typeof raw !== "object") return;
      const rawWord = String(raw.word || raw.en || "").trim();
      if (!rawWord) return;
      if (containsUrlOrDomain(rawWord) || containsDigits(rawWord)) return;

      const cleanedWord = sanitizeCardWord(rawWord);
      if (!cleanedWord) return;
      if (isBlockedPersonalName(cleanedWord, raw, rawWord)) return;

      const key = cleanedWord.toLowerCase();
      const rawEx = String(raw.exampleEn || raw.example || "").trim();
      const safeEx = containsUrlOrDomain(rawEx)
        ? "Let us practice using \"" + cleanedWord + "\" in daily life."
        : rawEx;

      const candidate = Object.assign({}, raw, {
        word: cleanedWord,
        exampleEn: safeEx
      });

      // Keep the entry with richer Chinese meaning if duplicate
      if (dedupMap.has(key)) {
        const prev = dedupMap.get(key);
        const prevMissing = !prev.item.meaningZh || prev.item.meaningZh.indexOf("待補") >= 0;
        const currMissing = !candidate.meaningZh || candidate.meaningZh.indexOf("待補") >= 0;
        if (prevMissing && !currMissing) {
          dedupMap.set(key, { item: candidate, origIdx: prev.origIdx });
        }
      } else {
        dedupMap.set(key, { item: candidate, origIdx: idx });
      }
    });

    const scored = Array.from(dedupMap.values()).map(function (entry) {
      const it = entry.item;
      const wLower = it.word.toLowerCase();
      const wTokens = wLower.split(/\s+/);
      let score = 0;

      if (titleLower) {
        if (titleLower.indexOf(wLower) >= 0) score += 20;
        wTokens.forEach(function (t) {
          if (t.length >= 3 && titleEnTokens.has(t)) score += 10;
        });
      }
      if (contextLower) {
        if (contextLower.indexOf(wLower) >= 0) score += 12;
        wTokens.forEach(function (t) {
          if (t.length >= 3 && contextEnTokens.has(t)) score += 4;
        });
      }

      const zhMeaning = String(it.meaningZh || it.zh || it.meaning || "").trim();
      if (zhMeaning && zhMeaning.indexOf("待補") < 0) {
        score += 4;
        const zhChunks = zhMeaning.match(/[\u4e00-\u9fff]{2,4}/g) || [];
        zhChunks.forEach(function (zc) {
          if (titleLower && titleLower.indexOf(zc) >= 0) score += 12;
          else if (contextLower && contextLower.indexOf(zc) >= 0) score += 6;
        });
      }

      const lexHit = lexiconMap.get(wLower);
      if (lexHit) {
        score += 3 + (topicScores[lexHit.topic] || 0) * 0.8;
      }

      if (wTokens.length <= 3) score += 2;
      const exWords = String(it.exampleEn || "").trim().split(/\s+/).filter(Boolean).length;
      if (exWords >= 3 && exWords <= 14) score += 2;

      return {
        item: it,
        score: score,
        origIdx: entry.origIdx
      };
    });

    if (ctx.sortByRelevance !== false) {
      scored.sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.origIdx - b.origIdx;
      });
    }

    let result = scored.map(function (s, idx) {
      return normalizeItem(s.item, idx, ctx.prefix || "item") || s.item;
    }).filter(Boolean);

    if (ctx.maxItems && ctx.maxItems > 0) {
      result = result.slice(0, ctx.maxItems);
    }
    return result;
  }

  global.ScenarioLibrary = {
    OFFLINE_TOPIC_META: OFFLINE_TOPIC_META,
    OFFLINE_TOPIC_LEXICON: OFFLINE_TOPIC_LEXICON,
    SCHEMA_VERSION: SCHEMA_VERSION,
    DEFAULT_SCENARIOS: DEFAULT_SCENARIOS,
    normalizeItem: normalizeItem,
    normalizeScenario: normalizeScenario,
    resolveSourceType: resolveSourceType,
    pickSourceTypeIcon: pickSourceTypeIcon,
    normalizeDialog: normalizeDialog,
    normalizeStoryBrief: normalizeStoryBrief,
    normalizeWeaknessKey: normalizeWeaknessKey,
    normalizeWeaknessItem: normalizeWeaknessItem,
    normalizeWeaknesses: normalizeWeaknesses,
    toGasScenario: toGasScenario,
    containsUrlOrDomain: containsUrlOrDomain,
    containsDigits: containsDigits,
    isBlockedPersonalName: isBlockedPersonalName,
    sanitizeCardWord: sanitizeCardWord,
    sanitizeAndRankScenarioItems: sanitizeAndRankScenarioItems
  };
})(window);
