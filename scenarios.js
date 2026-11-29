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

  global.ScenarioLibrary = {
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
    toGasScenario: toGasScenario
  };
})(window);
