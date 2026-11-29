/**
 * AI 英文生活學習與情境對話助手 — 核心邏輯引擎 (app.js)
 * 核心骨幹寫死（雙語顯示模板、字卡翻轉、TTS onend 輪播序列、對話結構強制器），
 * 情境資料完全由 ScenarioLibrary 與 localStorage 動態驅動。
 */
(function () {
  "use strict";

  const APP_META = {
    version: "第017版",
    updatedAt: "2026/11/29 21:11"
  };

  const SPEAK_PRESET_TOPICS = {
    ordering: {
      label: "🍽️ 餐廳點餐",
      openerEn: "Welcome! Here is our menu. What would you like to order today?",
      openerZh: "歡迎光臨！這是我們的菜單。今天想點些什麼呢？",
      tasks: [
        {
          en: "Ask for a menu or today's special",
          zh: "詢問菜單或今日特餐",
          keywords: ["menu", "special", "look", "see", "菜單", "推薦"],
          hintEn: "Could I see the menu, please?",
          hintZh: "請問我可以看一下菜單嗎？"
        },
        {
          en: "Order a main dish or drink",
          zh: "點一份主餐或飲料",
          keywords: ["have", "want", "order", "get", "chicken", "coffee", "tea", "water", "juice", "點"],
          hintEn: "I would like a chicken salad and iced tea.",
          hintZh: "我想要一份雞肉沙拉和冰紅茶。"
        },
        {
          en: "Ask for the bill politely",
          zh: "禮貌請店員結帳",
          keywords: ["bill", "check", "pay", "card", "cash", "how much", "結帳", "多少錢"],
          hintEn: "Excuse me, could we have the bill, please?",
          hintZh: "不好意思，請問可以幫我們結帳嗎？"
        }
      ],
      hints: [
        { en: "Could I have a cup of water, please?", zh: "請問可以給我一杯水嗎？" },
        { en: "I'd like this one for here, thank you.", zh: "我要點這個在這裡吃，謝謝。" },
        { en: "No ice, please.", zh: "請不要加冰塊。" }
      ]
    },
    shopping: {
      label: "🛍️ 購物結帳",
      openerEn: "Hi there! Let me know if you are looking for anything special today.",
      openerZh: "哈囉！今天想找什麼商品都可以告訴我喔。",
      tasks: [
        {
          en: "Ask how much an item costs",
          zh: "詢問商品的價錢",
          keywords: ["how much", "price", "cost", "dollar", "多少錢", "價格"],
          hintEn: "Excuse me, how much is this one?",
          hintZh: "不好意思，請問這個多少錢？"
        },
        {
          en: "Ask for another size or color",
          zh: "詢問其他尺寸或顏色",
          keywords: ["size", "color", "bigger", "smaller", "medium", "large", "blue", "red", "尺寸", "顏色"],
          hintEn: "Do you have this in a larger size?",
          hintZh: "請問這件有大一點的尺寸嗎？"
        },
        {
          en: "Choose card or cash & ask for a bag",
          zh: "選擇刷卡／付現並詢問提袋",
          keywords: ["card", "cash", "pay", "bag", "receipt", "刷卡", "現金", "袋子"],
          hintEn: "Can I pay by credit card? I also need a bag.",
          hintZh: "請問可以刷卡嗎？另外我需要一個袋子。"
        }
      ],
      hints: [
        { en: "Can I try this on?", zh: "請問這個可以試穿嗎？" },
        { en: "I'll take this one, please.", zh: "我就要買這個，謝謝。" },
        { en: "Do you accept Apple Pay or credit cards?", zh: "請問有收信用卡或行動支付嗎？" }
      ]
    },
    directions: {
      label: "🗺️ 問路交通",
      openerEn: "Sure! Where are you trying to get to right now?",
      openerZh: "沒問題！請問你現在想要前往哪裡呢？",
      tasks: [
        {
          en: "Ask how to get to the station or store",
          zh: "禮貌詢問目的地怎麼走",
          keywords: ["where", "get to", "way", "station", "exit", "bus", "mrt", "train", "怎麼走", "在哪"],
          hintEn: "Excuse me, how do I get to the train station?",
          hintZh: "不好意思，請問去火車站要怎麼走？"
        },
        {
          en: "Ask how long it takes on foot",
          zh: "詢問走路大概需要幾分鐘",
          keywords: ["how long", "minutes", "far", "walk", "take", "多久", "幾分鐘"],
          hintEn: "How long does it take to walk there?",
          hintZh: "請問走路過去大概要多久？"
        },
        {
          en: "Confirm direction & say thank you",
          zh: "確認左轉／右轉並禮貌道謝",
          keywords: ["turn", "left", "right", "straight", "thank", "thanks", "謝謝"],
          hintEn: "Got it, turn left at the corner. Thank you so much!",
          hintZh: "了解，在轉角左轉。太感謝你了！"
        }
      ],
      hints: [
        { en: "Is it near here?", zh: "請問在這附近嗎？" },
        { en: "Should I go straight or turn right?", zh: "我該直走還是右轉呢？" },
        { en: "Thank you for your help!", zh: "謝謝你的幫忙！" }
      ]
    },
    parenting: {
      label: "👨‍👩‍👧 親子日常",
      openerEn: "Hey sweetie! What should we do together right now?",
      openerZh: "寶貝！我們現在要一起做什麼好呢？",
      tasks: [
        {
          en: "Ask your child what they want",
          zh: "溫柔詢問孩子想吃或想玩什麼",
          keywords: ["want", "like", "play", "eat", "snack", "water", "hungry", "想", "吃", "玩"],
          hintEn: "Sweetie, are you hungry? What would you like to eat?",
          hintZh: "寶貝，你餓了嗎？你想吃什麼呢？"
        },
        {
          en: "Remind a daily habit gently",
          zh: "引導日常好習慣（洗手／刷牙／收玩具）",
          keywords: ["wash", "hands", "brush", "teeth", "clean", "toys", "bed", "sleep", "刷牙", "洗手"],
          hintEn: "Time to wash your hands before we eat!",
          hintZh: "吃飯前要先去洗手囉！"
        },
        {
          en: "Praise your child warmly",
          zh: "用溫暖的英文鼓勵稱讚孩子",
          keywords: ["good", "great", "awesome", "proud", "job", "love", "nice", "好棒", "厲害"],
          hintEn: "Great job! I am so proud of you.",
          hintZh: "做得太棒了！我以你為榮。"
        }
      ],
      hints: [
        { en: "Let's put away the toys together.", zh: "我們一起把玩具收好吧。" },
        { en: "Be careful! Hold my hand, please.", zh: "小心喔！請牽好我的手。" },
        { en: "Time to get ready for bed!", zh: "該準備上床睡覺囉！" }
      ]
    }
  };

  const FORCE_UPDATE_CHECK_KEY = "ai_eng_force_update_check_v1";

  const DEFAULT_GAS_URL =
    "https://script.google.com/macros/s/AKfycbw4IRI_oqMIJKa7OL9Xa69S-CvlxqsTolJAVR3DK__gknjyN2tiaruYM0JTAxfAnSKK/exec";

  const STORAGE_KEYS = {
    CUSTOM_SCENARIOS: "ai_eng_custom_scenarios_v1",
    ACTIVE_SCENARIO_ID: "ai_eng_active_scenario_v1",
    FAVORITES: "ai_eng_favorites_v1",
    SETTINGS: "ai_eng_settings_v1",
    CHAT_HISTORY: "ai_eng_chat_history_v1",
    DIALOG_CACHE: "ai_eng_dialog_cache_v1",
    DELETED_SCENARIOS: "ai_eng_deleted_scenarios_v1",
    CLOUD_KNOWN_IDS: "ai_eng_cloud_known_ids_v1",
    BUILTIN_OVERRIDES: "ai_eng_builtin_overrides_v1",
    WEAKNESS_REMOVED: "ai_eng_weakness_removed_v1"
  };

  const DEFAULT_SETTINGS = {
    gasUrl: DEFAULT_GAS_URL,
    geminiApiKey: "",
    geminiModel: "gemini-2.5-flash",
    transcriptAiKey: "",
    enVoiceUri: "",
    zhVoiceUri: "",
    enRate: 0.95,
    zhRate: 1.1,
    speechRate: 0.95,
    pauseMs: 1500
  };

  const state = {
    scenarios: [],
    activeScenarioId: "",
    isRenamingScenario: false,
    activeTab: "chat",
    favorites: [],
    settings: Object.assign({}, DEFAULT_SETTINGS),
    voices: [],
    chatHistory: [],
    recognition: null,
    isListening: false,

    // Flashcard state
    cardFilter: "all", // "all" | "favorites"
    cardIndex: 0,
    isFlipped: false,
    repeatSessionId: 0,
    repeatTimerId: null,
    isRepeating: false,
    isForceUpdating: false,
    playToken: 0,
    activeAudioOwner: null,
    lastAudioProgressAt: 0,
    activeOneShotRec: null,

    // Headphone carousel player state
    player: {
      source: "current", // "current" | "favorites" | "all"
      questionLimit: 10, // 10 | 30 | 50 | "all"
      shuffle: false,
      loop: true,
      queue: [],
      currentIndex: 0,
      stageIndex: -1,
      status: "idle", // "idle" | "playing" | "paused"
      sessionId: 0,
      timerId: null,
      wakeLock: null
    },

    // YouTube parser staging
    ytParsedItems: [],
    ytCloudScenario: null,

    // AI Scenario Co-Creation / Discussion state (v004 scenarioDiscuss)
    discuss: {
      mode: "new", // "new" | "edit"
      messages: [],
      suggestedTitle: "",
      isBusy: false
    },

    // Camera multimodal scene capture state (RAM-only, never persisted to album)
    camera: {
      mode: "photo", // "photo" | "video"
      step: "capture", // "capture" | "story"
      facingMode: "environment", // "environment" | "user"
      devices: [], // enumerated videoinput devices
      selectedDeviceId: "",
      stream: null,
      frames: [], // [{ id, base64, dataUrl, sizeKb }]
      storyDraft: null,
      maxFrames: 10,
      maxVideoSec: 60,
      frameIntervalSec: 5,
      isRecording: false,
      elapsedSec: 0,
      tickTimerId: null,
      snapTimerId: null,
      isAnalyzing: false
    },

    // v005 Dedicated Word + Example Alternating Loop Player
    altLoop: {
      status: "idle", // "idle" | "playing" | "paused"
      sessionId: 0,
      queue: [],
      currentIndex: 0,
      timerId: null,
      scope: "all",
      loopAll: true,
      pauseMs: 1000,
      rate: 0.95,
      wordRepeat: 2,
      meaningRepeat: 1,
      exampleRepeat: 2,
      exampleZhRepeat: 1
    },

    // v006 20-Line A/B Scenario Dialog Paired Player
    dialogPlayer: {
      status: "idle", // "idle" | "playing" | "paused"
      sessionId: 0,
      currentIndex: 0,
      timerId: null,
      mode: "paired", // "paired" | "fast" | "en"
      shortTipEnabled: true,
      phaseText: "待命中",
      loop: true,
      pauseMs: 1000,
      isGenerating: false
    },

    // v013A Speak AI Roleplay, Tasks, Hints, Rescue & Hands-Free Mode
    speak: {
      topicKey: "current", // "current" | "ordering" | "shopping" | "directions" | "parenting"
      tasks: [],
      hintsVisible: false,
      hints: [],
      handsFree: false,
      handsFreeSilenceTimerId: null,
      handsFreeAutoOpenTimerId: null,
      handsFreeSubmittedThisTurn: false
    },

    // v013B Shadow-Reading Word Comparison, Local Recording & Weakness Loop
    shadow: {
      cardTargetMode: "auto", // "auto" | "word" | "example"
      activeContext: "card", // "card" | "modal"
      modalTargetEn: "",
      modalTargetZh: "",
      modalOnPassed: null,
      isCapturing: false,
      isPureRecording: false,
      captureSessionId: 0,
      rec: null,
      mediaRecorder: null,
      mediaStream: null,
      audioChunks: [],
      recordingUrl: "",
      recordingMimeType: "",
      concurrentBlocked: false,
      micGuardTimerId: null,
      captureTimeoutId: null,
      lastResultByCtx: {
        card: null,
        modal: null
      }
    },

    // v014 Pattern Substitution Drill, Word Lookup Popover & Chat Summary
    patternDrill: {
      sets: [],
      setIdx: 0,
      roundIdx: 0,
      revealed: false,
      isListening: false,
      rec: null,
      sessionId: 0
    },
    wordPopover: {
      word: "",
      phonetic: "",
      meaningZh: "",
      exampleEn: "",
      exampleZh: "",
      anchorEl: null
    },
    chatSummaryItems: [],

    // v009 Unified Console Sub-Mode & Native <audio loop> Lock-Screen Player
    consoleMode: "alt", // "alt" | "dialog" | "carousel"
    isFollowFullscreen: false,
    savedFollowScrollY: 0,
    lockscreen: {
      isBuilding: false,
      buildSessionId: 0,
      blobUrl: "",
      loop: true,
      playbackRate: 1.0,
      totalDurationSec: 0,
      chapters: [],
      activeChapterIndex: -1,
      modeLabel: "",
      scenarioTitle: ""
    }
  };

  const $ = function (id) {
    return document.getElementById(id);
  };

  function safeJsonParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function formatNow() {
    const d = new Date();
    const pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return (
      d.getFullYear() +
      "/" +
      pad(d.getMonth() + 1) +
      "/" +
      pad(d.getDate()) +
      " " +
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes())
    );
  }

  function showToast(message, type) {
    const container = $("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast" + (type ? " toast-" + type : "");
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3200);
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined && textContent !== null) {
      el.textContent = String(textContent);
    }
    return el;
  }

  // =========================================================================
  // Persistence & Scenario Store
  // =========================================================================
  function loadState() {
    const savedSettings = safeJsonParse(localStorage.getItem(STORAGE_KEYS.SETTINGS), {});
    state.settings = Object.assign({}, DEFAULT_SETTINGS, savedSettings);

    const savedFavs = safeJsonParse(localStorage.getItem(STORAGE_KEYS.FAVORITES), []);
    state.favorites = Array.isArray(savedFavs) ? savedFavs : [];

    const customRaw = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CUSTOM_SCENARIOS), []);
    const customList = Array.isArray(customRaw)
      ? customRaw
          .map(function (s, idx) {
            return window.ScenarioLibrary.normalizeScenario(s, idx);
          })
          .filter(Boolean)
      : [];

    const builtinsRaw = (window.ScenarioLibrary && window.ScenarioLibrary.DEFAULT_SCENARIOS) || [];
    const builtinOverrides = safeJsonParse(localStorage.getItem(STORAGE_KEYS.BUILTIN_OVERRIDES), {});
    const builtins = builtinsRaw.map(function (b) {
      const ov = builtinOverrides && builtinOverrides[b.id];
      const cloned = Object.assign({}, b, {
        items: (b.items || []).map(function (it) {
          return Object.assign({}, it);
        })
      });
      if (ov && typeof ov === "object") {
        if (typeof ov.title === "string" && ov.title.trim()) {
          cloned.title = ov.title.trim();
        }
        if (Array.isArray(ov.chatHistory) && ov.chatHistory.length > 0) {
          cloned.chatHistory = ov.chatHistory;
        }
        if (ov.storyBrief) {
          cloned.storyBrief = window.ScenarioLibrary.normalizeStoryBrief(ov.storyBrief);
        }
        if (Array.isArray(ov.weaknesses)) {
          cloned.weaknesses = window.ScenarioLibrary.normalizeWeaknesses(ov.weaknesses);
        } else {
          cloned.weaknesses = [];
        }
        if (Array.isArray(ov.addedItems) && ov.addedItems.length > 0) {
          const existingWords = new Set(
            cloned.items.map(function (it) { return String(it.word || "").toLowerCase(); })
          );
          ov.addedItems.forEach(function (rawIt, idx) {
            const normIt = window.ScenarioLibrary.normalizeItem(rawIt, cloned.items.length + idx, cloned.id.slice(0, 8));
            if (normIt && !existingWords.has(normIt.word.toLowerCase())) {
              existingWords.add(normIt.word.toLowerCase());
              cloned.items.push(normIt);
            }
          });
        }
        if (Array.isArray(ov.starredIds)) {
          cloned.items.forEach(function (it) {
            if (ov.starredIds.includes(it.id) || ov.starredIds.includes(it.word.toLowerCase())) {
              it.starred = true;
            }
          });
        }
      } else {
        cloned.weaknesses = [];
      }
      return cloned;
    });

    state.scenarios = builtins.concat(customList);
    applyDialogCache();

    const savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_SCENARIO_ID) || "";
    const exists = state.scenarios.some(function (s) {
      return s.id === savedActiveId;
    });
    state.activeScenarioId = exists
      ? savedActiveId
      : state.scenarios.length > 0
      ? state.scenarios[0].id
      : "";

    const savedChat = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY), []);
    state.chatHistory = Array.isArray(savedChat) ? savedChat : [];
  }

  function saveCustomScenarios() {
    const customOnly = state.scenarios.filter(function (s) {
      return s.source !== "builtin";
    });
    localStorage.setItem(STORAGE_KEYS.CUSTOM_SCENARIOS, JSON.stringify(customOnly));
  }

  function applyDialogCache() {
    const cache = safeJsonParse(localStorage.getItem(STORAGE_KEYS.DIALOG_CACHE), {});
    if (!cache || typeof cache !== "object") return;
    state.scenarios.forEach(function (sc) {
      if (!sc.dialog && cache[sc.id]) {
        const norm = window.ScenarioLibrary.normalizeDialog(cache[sc.id]);
        if (norm) sc.dialog = norm;
      }
    });
  }

  function saveDialogToCache(scenarioId, dialogObj) {
    if (!scenarioId || !dialogObj) return;
    const cache = safeJsonParse(localStorage.getItem(STORAGE_KEYS.DIALOG_CACHE), {});
    cache[scenarioId] = dialogObj;
    localStorage.setItem(STORAGE_KEYS.DIALOG_CACHE, JSON.stringify(cache));
  }

  function saveFavorites(options) {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(state.favorites));
    updateFavBadge();
    if (!options || !options.skipCloud) {
      syncFavoritesToCloud();
    }
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
    updateAiModeBadge();
  }

  function saveChatHistory() {
    const trimmed = state.chatHistory.slice(-40);
    localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(trimmed));
  }

  function getActiveScenario() {
    return (
      state.scenarios.find(function (s) {
        return s.id === state.activeScenarioId;
      }) ||
      state.scenarios[0] ||
      null
    );
  }

  function addOrUpdateScenario(rawScenario, options) {
    const normalized = window.ScenarioLibrary.normalizeScenario(rawScenario, state.scenarios.length);
    if (!normalized) return null;

    if (
      normalized.source !== "builtin" &&
      window.ScenarioLibrary &&
      typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
    ) {
      normalized.items = window.ScenarioLibrary.sanitizeAndRankScenarioItems(normalized.items, {
        title: normalized.title,
        category: normalized.category,
        subtitle: normalized.subtitle,
        sortByRelevance: false,
        prefix: normalized.id.slice(0, 8)
      });
      if (normalized.items.length === 0) return null;
    }

    // Avoid overwriting built-in IDs when importing custom scenarios
    if (normalized.source !== "builtin") {
      const conflictBuiltin = state.scenarios.some(function (s) {
        return s.id === normalized.id && s.source === "builtin";
      });
      if (conflictBuiltin) {
        normalized.id = normalized.id + "-custom-" + Date.now();
      }
    }

    const existingIdx = state.scenarios.findIndex(function (s) {
      return s.id === normalized.id;
    });
    if (existingIdx >= 0) {
      state.scenarios[existingIdx] = normalized;
    } else {
      state.scenarios.push(normalized);
    }

    state.activeScenarioId = normalized.id;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SCENARIO_ID, state.activeScenarioId);
    unmarkScenarioDeleted(normalized.id);
    if (normalized.source === "builtin") {
      saveBuiltinOverrides();
    }
    saveCustomScenarios();

    if (!options || !options.skipCloud) {
      pushScenarioToCloud(normalized);
    } else if (normalized.source !== "builtin") {
      addCloudKnownId(normalized.id);
    }
    return normalized;
  }

  function saveBuiltinOverrides() {
    const map = {};
    state.scenarios.forEach(function (sc) {
      if (sc.source !== "builtin") return;
      const starredIds = (sc.items || [])
        .filter(function (it) {
          return it.starred;
        })
        .map(function (it) {
          return it.id || it.word.toLowerCase();
        });
      const weaknesses = Array.isArray(sc.weaknesses) ? sc.weaknesses : [];
      const defaultDef = ((window.ScenarioLibrary && window.ScenarioLibrary.DEFAULT_SCENARIOS) || []).find(function (d) {
        return d.id === sc.id;
      });
      const defaultWordSet = new Set(
        ((defaultDef && defaultDef.items) || []).map(function (it) {
          return String(it.word || "").toLowerCase();
        })
      );
      const addedItems = (sc.items || []).filter(function (it) {
        return it && it.word && !defaultWordSet.has(String(it.word).toLowerCase());
      });
      const hasCustomTitle = Boolean(defaultDef && sc.title && sc.title !== defaultDef.title);
      if (
        hasCustomTitle ||
        (Array.isArray(sc.chatHistory) && sc.chatHistory.length > 0) ||
        sc.storyBrief ||
        starredIds.length > 0 ||
        weaknesses.length > 0 ||
        addedItems.length > 0
      ) {
        map[sc.id] = {
          title: hasCustomTitle ? sc.title : "",
          chatHistory: sc.chatHistory || [],
          storyBrief: sc.storyBrief || null,
          starredIds: starredIds,
          weaknesses: weaknesses,
          addedItems: addedItems
        };
      }
    });
    localStorage.setItem(STORAGE_KEYS.BUILTIN_OVERRIDES, JSON.stringify(map));
  }

  function getCloudKnownIds() {
    const arr = safeJsonParse(localStorage.getItem(STORAGE_KEYS.CLOUD_KNOWN_IDS), []);
    return Array.isArray(arr) ? arr : [];
  }

  function addCloudKnownId(scenarioId) {
    if (!scenarioId) return;
    const list = getCloudKnownIds();
    if (!list.includes(scenarioId)) {
      list.push(scenarioId);
      localStorage.setItem(STORAGE_KEYS.CLOUD_KNOWN_IDS, JSON.stringify(list));
    }
  }

  function setCloudKnownIds(ids) {
    localStorage.setItem(STORAGE_KEYS.CLOUD_KNOWN_IDS, JSON.stringify(Array.from(new Set(ids))));
  }

  // =========================================================================
  // Google Apps Script (GAS) Cloud Sync & Safe AI Relay
  // =========================================================================
  function getGasUrl() {
    const custom = (state.settings.gasUrl || "").trim();
    return custom || DEFAULT_GAS_URL;
  }

  function setCloudSyncStatus(status, customLabel) {
    const badge = $("cloudSyncBadge");
    if (!badge) return;
    badge.classList.remove("sync-badge-ok", "sync-badge-syncing", "sync-badge-cache");
    if (status === "ok") {
      badge.classList.add("sync-badge-ok");
      badge.textContent = customLabel || "☁️ 雲端已同步";
    } else if (status === "syncing") {
      badge.classList.add("sync-badge-syncing");
      badge.textContent = customLabel || "🔄 同步中...";
    } else {
      badge.classList.add("sync-badge-cache");
      badge.textContent = customLabel || "💾 離線快取";
    }
  }

  async function gasGetAll() {
    const baseUrl = getGasUrl();
    const sep = baseUrl.includes("?") ? "&" : "?";
    const res = await fetch(baseUrl + sep + "action=getAll", {
      method: "GET",
      redirect: "follow"
    });
    if (!res.ok) {
      throw new Error("GAS HTTP " + res.status);
    }
    const text = await res.text();
    return safeJsonParse(text, null);
  }

  async function gasPost(payload, timeoutMs) {
    const baseUrl = getGasUrl();
    const limitMs = timeoutMs || 60000;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, limitMs)
      : null;

    let res;
    try {
      res = await fetch(baseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        redirect: "follow",
        signal: controller ? controller.signal : undefined,
        body: JSON.stringify(payload)
      });
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error("雲端連線逾時（超過 " + Math.round(limitMs / 1000) + " 秒），請確認網路或縮減組數後重試");
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }

    if (!res.ok) {
      throw new Error("GAS POST HTTP " + res.status);
    }
    const text = await res.text();
    const parsed = safeJsonParse(text, null);
    if (!parsed) {
      throw new Error("GAS 回傳非 JSON 格式");
    }
    if (parsed.ok === false || parsed.status === "error") {
      const gasErr = new Error(parsed.message || parsed.error || "GAS 執行失敗");
      gasErr.reason = parsed.reason || "";
      gasErr.payload = parsed;
      throw gasErr;
    }
    return parsed;
  }

  function getDeletedScenarioIds() {
    const arr = safeJsonParse(localStorage.getItem(STORAGE_KEYS.DELETED_SCENARIOS), []);
    return Array.isArray(arr) ? arr : [];
  }

  function markScenarioDeleted(scenarioId) {
    if (!scenarioId) return;
    const list = getDeletedScenarioIds();
    if (!list.includes(scenarioId)) {
      list.push(scenarioId);
      localStorage.setItem(STORAGE_KEYS.DELETED_SCENARIOS, JSON.stringify(list.slice(-100)));
    }
  }

  function unmarkScenarioDeleted(scenarioId) {
    if (!scenarioId) return;
    const next = getDeletedScenarioIds().filter(function (id) {
      return id !== scenarioId;
    });
    localStorage.setItem(STORAGE_KEYS.DELETED_SCENARIOS, JSON.stringify(next));
  }

  function getRemovedWeaknessMap() {
    const map = safeJsonParse(localStorage.getItem(STORAGE_KEYS.WEAKNESS_REMOVED), {});
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  }

  function markWeaknessKeyRemoved(scenarioId, key, isRemoved) {
    if (!scenarioId || !key) return;
    const map = getRemovedWeaknessMap();
    const list = Array.isArray(map[scenarioId]) ? map[scenarioId] : [];
    const next = isRemoved
      ? Array.from(new Set(list.concat([key]))).slice(-120)
      : list.filter(function (k) { return k !== key; });
    if (next.length > 0) {
      map[scenarioId] = next;
    } else {
      delete map[scenarioId];
    }
    localStorage.setItem(STORAGE_KEYS.WEAKNESS_REMOVED, JSON.stringify(map));
  }

  function mergeWeaknessLists(scenarioId, localList, cloudList) {
    const lib = window.ScenarioLibrary;
    const removedMap = getRemovedWeaknessMap();
    const removedSet = new Set(Array.isArray(removedMap[scenarioId]) ? removedMap[scenarioId] : []);
    const combined = (Array.isArray(cloudList) ? cloudList : []).concat(
      Array.isArray(localList) ? localList : []
    );
    const normalized = lib && typeof lib.normalizeWeaknesses === "function"
      ? lib.normalizeWeaknesses(combined)
      : combined;
    return normalized.filter(function (item) {
      const k = lib && typeof lib.normalizeWeaknessKey === "function"
        ? lib.normalizeWeaknessKey(item.en)
        : String(item.en || "").toLowerCase().trim();
      return k && !removedSet.has(k);
    });
  }

  function extractJsonFromRelay(res) {
    if (!res || typeof res !== "object") return null;
    if (res.data && typeof res.data === "object") return res.data;
    if (res.result && typeof res.result === "object") return res.result;
    if (typeof res.text === "string") {
      const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
      return safeJsonParse(cleaned, null);
    }
    return res;
  }

  async function syncFromCloud(manualTrigger) {
    setCloudSyncStatus("syncing");
    try {
      const payload = await gasGetAll();
      if (!payload || typeof payload !== "object") {
        throw new Error("無法解析雲端回傳格式");
      }

      const rawCloudScenarios = Array.isArray(payload.scenarios)
        ? payload.scenarios
        : payload.data && Array.isArray(payload.data.scenarios)
        ? payload.data.scenarios
        : Array.isArray(payload)
        ? payload
        : [];
      const rawCloudDialogs =
        (payload.dialogs && typeof payload.dialogs === "object" && payload.dialogs) ||
        (payload.data && payload.data.dialogs && typeof payload.data.dialogs === "object" && payload.data.dialogs) ||
        {};

      const deletedIds = new Set(getDeletedScenarioIds());
      const prevCloudKnown = new Set(getCloudKnownIds());
      const cloudIdSet = new Set();
      const cloudById = new Map();

      rawCloudScenarios.forEach(function (raw, idx) {
        const norm = window.ScenarioLibrary.normalizeScenario(raw, idx);
        if (!norm) return;
        if (deletedIds.has(norm.id)) {
          // Propagate pending local delete to cloud
          deleteScenarioFromCloud(norm.id);
          return;
        }
        cloudIdSet.add(norm.id);
        cloudById.set(norm.id, norm);
      });

      const builtinsRaw = (window.ScenarioLibrary && window.ScenarioLibrary.DEFAULT_SCENARIOS) || [];
      const builtinIds = new Set(
        builtinsRaw.map(function (b) {
          return b.id;
        })
      );

      // Merge cloud updates (dialog, chatHistory, storyBrief, starred) onto built-in scenarios
      const existingBuiltinsMap = new Map();
      state.scenarios.forEach(function (sc) {
        if (sc.source === "builtin") existingBuiltinsMap.set(sc.id, sc);
      });

      const builtins = builtinsRaw.map(function (b) {
        const base = existingBuiltinsMap.get(b.id) || Object.assign({}, b, {
          items: (b.items || []).map(function (it) {
            return Object.assign({}, it);
          }),
          weaknesses: []
        });
        const cloudMatch = cloudById.get(b.id);
        if (cloudMatch) {
          if (typeof cloudMatch.title === "string" && cloudMatch.title.trim() && cloudMatch.title.trim() !== b.title) {
            base.title = cloudMatch.title.trim();
          }
          if (Array.isArray(cloudMatch.chatHistory) && cloudMatch.chatHistory.length > 0) {
            base.chatHistory = cloudMatch.chatHistory;
          }
          if (cloudMatch.storyBrief) {
            base.storyBrief = cloudMatch.storyBrief;
          }
          base.weaknesses = mergeWeaknessLists(b.id, base.weaknesses || [], cloudMatch.weaknesses || []);
          if (cloudMatch.dialog) {
            base.dialog = cloudMatch.dialog;
            saveDialogToCache(b.id, cloudMatch.dialog);
          }
          const baseWordSet = new Set(
            (base.items || []).map(function (it) { return String(it.word || "").toLowerCase(); })
          );
          (cloudMatch.items || []).forEach(function (cit) {
            const cw = String((cit && cit.word) || "").toLowerCase();
            if (cw && !baseWordSet.has(cw)) {
              baseWordSet.add(cw);
              base.items.push(Object.assign({}, cit));
            }
          });
          const cloudStarWords = new Set(
            (cloudMatch.items || [])
              .filter(function (it) { return it.starred; })
              .map(function (it) { return String(it.word || "").toLowerCase(); })
          );
          (base.items || []).forEach(function (it) {
            if (cloudStarWords.has(String(it.word || "").toLowerCase())) {
              it.starred = true;
            }
          });
        }
        if (rawCloudDialogs[b.id]) {
          const normDlg = window.ScenarioLibrary.normalizeDialog(rawCloudDialogs[b.id]);
          if (normDlg) {
            base.dialog = normDlg;
            saveDialogToCache(b.id, normDlg);
          }
        }
        return base;
      });

      // Align custom scenarios (preserve unsynced offline creations, remove items deleted on other devices)
      const localCustoms = state.scenarios.filter(function (s) {
        return s.source !== "builtin";
      });
      const mergedMap = new Map();
      localCustoms.forEach(function (sc) {
        if (deletedIds.has(sc.id)) return;
        const wasDeletedOnCloud = prevCloudKnown.has(sc.id) && !cloudIdSet.has(sc.id);
        if (!wasDeletedOnCloud) {
          mergedMap.set(sc.id, sc);
        }
      });

      cloudById.forEach(function (norm) {
        if (!builtinIds.has(norm.id) && norm.source !== "builtin") {
          const existingLocal = mergedMap.get(norm.id);
          norm.weaknesses = mergeWeaknessLists(
            norm.id,
            existingLocal ? existingLocal.weaknesses || [] : [],
            norm.weaknesses || []
          );
          if (norm.dialog) {
            saveDialogToCache(norm.id, norm.dialog);
          }
          mergedMap.set(norm.id, norm);
        }
      });

      // Also attach standalone cloud dialogs to custom scenarios
      mergedMap.forEach(function (sc) {
        if (rawCloudDialogs[sc.id]) {
          const normDlg = window.ScenarioLibrary.normalizeDialog(rawCloudDialogs[sc.id]);
          if (normDlg) {
            sc.dialog = normDlg;
            saveDialogToCache(sc.id, normDlg);
          }
        }
      });

      setCloudKnownIds(Array.from(cloudIdSet));
      state.scenarios = builtins.concat(Array.from(mergedMap.values()));
      applyDialogCache();
      saveBuiltinOverrides();
      saveCustomScenarios();

      // Sync cloud-starred cards into favorites
      const favMap = new Map();
      state.favorites.forEach(function (f) {
        if (f && f.word) favMap.set(f.word.toLowerCase(), f);
      });
      state.scenarios.forEach(function (sc) {
        (sc.items || []).forEach(function (it) {
          if (it.starred && it.word) {
            favMap.set(it.word.toLowerCase(), Object.assign({}, it));
          }
        });
      });

      const cloudFavs = Array.isArray(payload.favorites)
        ? payload.favorites
        : payload.data && Array.isArray(payload.data.favorites)
        ? payload.data.favorites
        : null;
      if (cloudFavs) {
        cloudFavs.forEach(function (f) {
          if (f && f.word) favMap.set(f.word.toLowerCase(), f);
        });
      }
      state.favorites = Array.from(favMap.values());
      saveFavorites({ skipCloud: true });

      const activeStillExists = state.scenarios.some(function (s) {
        return s.id === state.activeScenarioId;
      });
      if (!activeStillExists && state.scenarios.length > 0) {
        state.activeScenarioId = state.scenarios[0].id;
      }

      renderAll();
      setCloudSyncStatus("ok");
      if (manualTrigger) {
        showToast("已從 Google Sheets 同步最新雲端題庫 ☁️", "success");
      }
    } catch (err) {
      setCloudSyncStatus("cache");
      if (manualTrigger) {
        showToast("雲端同步暫時無法連線，已使用本機快取 (" + err.message + ")", "warn");
      }
    }
  }

  async function pushScenarioToCloud(scenario) {
    setCloudSyncStatus("syncing", "🔄 上傳雲端中...");
    try {
      const gasPayload = window.ScenarioLibrary.toGasScenario(scenario);
      await gasPost({
        action: "saveScenario",
        scenario: gasPayload
      });
      if (scenario && scenario.id) {
        addCloudKnownId(scenario.id);
        unmarkScenarioDeleted(scenario.id);
      }
      setCloudSyncStatus("ok");
    } catch (_) {
      setCloudSyncStatus("cache");
    }
  }

  async function deleteScenarioFromCloud(scenarioId) {
    setCloudSyncStatus("syncing", "🔄 同步刪除中...");
    try {
      await gasPost({
        action: "deleteScenario",
        scenarioId: scenarioId
      });
      setCloudKnownIds(
        getCloudKnownIds().filter(function (id) {
          return id !== scenarioId;
        })
      );
      setCloudSyncStatus("ok");
    } catch (_) {
      setCloudSyncStatus("cache");
    }
  }

  async function syncStarToCloud(cardId, starred) {
    if (!cardId) return;
    try {
      await gasPost({
        action: "toggleStar",
        cardId: cardId,
        starred: Boolean(starred)
      });
      setCloudSyncStatus("ok");
    } catch (_) {
      setCloudSyncStatus("cache");
    }
  }

  async function syncFavoritesToCloud() {
    try {
      await gasPost({
        action: "saveFavorites",
        favorites: state.favorites
      });
      setCloudSyncStatus("ok");
    } catch (_) {
      // GAS v004 uses toggleStar per card; ignore if saveFavorites is not defined on GAS
    }
  }

  // =========================================================================
  // Speech Synthesis (TTS) Engine
  // =========================================================================
  function loadVoices() {
    if ("speechSynthesis" in window) {
      const list = window.speechSynthesis.getVoices() || [];
      if (list.length > 0) {
        state.voices = list;
      }
    }
    populateVoiceSelects();
  }

  function scoreVoiceQuality(voice, langPrefix) {
    if (!voice) return -1;
    const name = String(voice.name || "");
    const lang = String(voice.lang || "").toLowerCase();
    let score = 0;

    if (/natural/i.test(name)) score += 120;
    if (/online/i.test(name) && /microsoft/i.test(name)) score += 40;
    if (/google/i.test(name)) score += 90;
    if (/neural|enhanced|premium|wavenet|siri/i.test(name)) score += 75;
    if (/aria|jenny|guy|ava|samantha|daniel|hsiaochen|yunxi|yunjhe|hsiaoyu|mei-jia|ting-ting/i.test(name)) {
      score += 45;
    }
    if (langPrefix === "en" && lang === "en-us") score += 30;
    if (langPrefix === "zh" && (lang === "zh-tw" || lang === "cmn-hant-tw")) score += 35;
    if (!voice.localService) score += 10;
    return score;
  }

  function getSortedVoices(langPrefix) {
    return state.voices
      .filter(function (v) {
        return v.lang.toLowerCase().startsWith(langPrefix);
      })
      .slice()
      .sort(function (a, b) {
        return scoreVoiceQuality(b, langPrefix) - scoreVoiceQuality(a, langPrefix);
      });
  }

  function populateVoiceSelects() {
    const enSelects = [$("enVoiceSelect"), $("consoleEnVoiceSelect")].filter(Boolean);
    const zhSelects = [$("zhVoiceSelect"), $("consoleZhVoiceSelect")].filter(Boolean);

    const fillSelect = function (selectEl, langPrefix, currentUri, emptyLabel) {
      const sorted = getSortedVoices(langPrefix);
      selectEl.innerHTML = "";
      const autoOpt = createEl("option", "", emptyLabel);
      autoOpt.value = "";
      selectEl.appendChild(autoOpt);

      sorted.forEach(function (v, idx) {
        const isTopNatural = idx === 0 || /natural|google|neural|enhanced/i.test(v.name);
        const label = (isTopNatural ? "★ " : "") + v.name + " (" + v.lang + ")";
        const opt = createEl("option", "", label);
        opt.value = v.voiceURI;
        if (v.voiceURI === currentUri) opt.selected = true;
        selectEl.appendChild(opt);
      });
    };

    enSelects.forEach(function (sel) {
      fillSelect(sel, "en", state.settings.enVoiceUri, "★ 自動選擇最自然英文聲線 (Natural/Google)");
    });
    zhSelects.forEach(function (sel) {
      fillSelect(sel, "zh", state.settings.zhVoiceUri, "★ 自動選擇最自然中文聲線 (Natural/Google)");
    });
  }

  function pickVoice(lang) {
    if (!state.voices.length && "speechSynthesis" in window) {
      state.voices = window.speechSynthesis.getVoices() || [];
    }
    const targetPrefix = lang.toLowerCase().startsWith("zh") ? "zh" : "en";
    const preferredUri =
      targetPrefix === "zh" ? state.settings.zhVoiceUri : state.settings.enVoiceUri;

    if (preferredUri) {
      const exact = state.voices.find(function (v) {
        return v.voiceURI === preferredUri;
      });
      if (exact) return exact;
    }

    const sorted = getSortedVoices(targetPrefix);
    return sorted[0] || null;
  }

  function stopAllSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function syncMediaPlaybackState(playbackState) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.playbackState = playbackState || "none";
    } catch (_) {}
  }

  function clearHandsFreeTimers() {
    if (state.speak.handsFreeSilenceTimerId) {
      clearTimeout(state.speak.handsFreeSilenceTimerId);
      state.speak.handsFreeSilenceTimerId = null;
    }
    if (state.speak.handsFreeAutoOpenTimerId) {
      clearTimeout(state.speak.handsFreeAutoOpenTimerId);
      state.speak.handsFreeAutoOpenTimerId = null;
    }
  }

  function stopAllAudioLoops(exceptOwner, options) {
    const pauseOthers = Boolean(options && options.pauseOthers);
    state.playToken += 1;
    clearHandsFreeTimers();
    stopAllSpeech();

    if (exceptOwner !== "repeat") {
      stopRepeatPronounce();
    }
    if (exceptOwner !== "shadowMic") {
      stopShadowCapture({ silent: true });
    }
    if (exceptOwner !== "shadowPlayback") {
      stopShadowPlayback();
    }
    if (exceptOwner !== "patternDrill") {
      stopPatternDrillSpeech();
    }
    if (exceptOwner !== "altLoop" && state.altLoop.status !== "idle") {
      if (pauseOthers && state.altLoop.status === "playing") {
        pauseAltLoop();
      } else if (!pauseOthers) {
        stopAltLoop();
      }
    }
    if (exceptOwner !== "dialogPlayer" && state.dialogPlayer.status !== "idle") {
      if (pauseOthers && state.dialogPlayer.status === "playing") {
        pauseDialogPlayer();
      } else if (!pauseOthers) {
        stopDialogPlayer();
      }
    }
    if (exceptOwner !== "player" && state.player.status !== "idle") {
      if (pauseOthers && state.player.status === "playing") {
        pauseCarouselPlayer();
      } else if (!pauseOthers) {
        stopCarouselPlayer();
      }
    }
    if (exceptOwner !== "lockscreen") {
      const lsAudio = $("lockscreenAudioEl");
      if (lsAudio && !lsAudio.paused) {
        try {
          lsAudio.pause();
        } catch (_) {}
      }
    }
    const lsAudioActive = $("lockscreenAudioEl") && !$("lockscreenAudioEl").paused;
    if (
      state.altLoop.status !== "playing" &&
      state.dialogPlayer.status !== "playing" &&
      state.player.status !== "playing" &&
      !lsAudioActive
    ) {
      if (
        state.altLoop.status === "idle" &&
        state.dialogPlayer.status === "idle" &&
        state.player.status === "idle"
      ) {
        state.activeAudioOwner = null;
        syncMediaPlaybackState("none");
      }
    }
  }

  function tokenizeKaraokeContainer(containerEl, text) {
    if (!containerEl) return [];
    const content = String(text || "");
    containerEl.innerHTML = "";
    if (!content) return [];

    // Match English/alphanumeric word cores separately from pure punctuation & whitespace
    const wordCoreRegex = /([A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*)|([^A-Za-z0-9]+)/g;
    const tokens = [];
    let match;

    while ((match = wordCoreRegex.exec(content)) !== null) {
      const wordCore = match[1];
      const nonWord = match[2];
      const start = match.index;
      const end = start + match[0].length;

      if (wordCore) {
        const span = document.createElement("span");
        span.className = "tts-word-token";
        span.dataset.wordIdx = String(tokens.length);
        span.textContent = wordCore;
        containerEl.appendChild(span);
        tokens.push({
          index: tokens.length,
          text: wordCore,
          start: start,
          end: end,
          el: span
        });
      } else if (nonWord) {
        containerEl.appendChild(document.createTextNode(nonWord));
      }
    }
    return tokens;
  }

  function tokenizeChineseSegments(containerEl, text) {
    if (!containerEl) return [];
    const content = String(text || "");
    containerEl.innerHTML = "";
    containerEl._zhSegments = [];
    if (!content) return [];

    // Split by Chinese/English punctuation so punctuation itself is never highlighted
    const punctRegex = /([，、；：。！？～…,.!?;:「」『』（）()—\/／\s]+)/g;
    const parts = content.split(punctRegex);
    const segments = [];
    let charCursor = 0;

    parts.forEach(function (part) {
      if (!part) return;
      const isPunct = /^[，、；：。！？～…,.!?;:「」『』（）()—\/／\s]+$/.test(part);
      if (isPunct) {
        containerEl.appendChild(document.createTextNode(part));
        charCursor += part.length;
        return;
      }

      // Sub-divide long punctuation-free Chinese clauses into natural 4-5 char semantic phrases
      const subChunks = [];
      if (part.length > 6) {
        const numChunks = Math.ceil(part.length / 5);
        const baseLen = Math.ceil(part.length / numChunks);
        for (let i = 0; i < part.length; i += baseLen) {
          subChunks.push(part.slice(i, i + baseLen));
        }
      } else {
        subChunks.push(part);
      }

      subChunks.forEach(function (chunk) {
        const start = charCursor;
        const end = start + chunk.length;
        charCursor = end;
        const span = document.createElement("span");
        span.className = "tts-zh-segment";
        span.dataset.segIdx = String(segments.length);
        span.textContent = chunk;
        containerEl.appendChild(span);
        segments.push({
          index: segments.length,
          text: chunk,
          start: start,
          end: end,
          el: span
        });
      });
    });

    containerEl._zhSegments = segments;
    return segments;
  }

  function getChineseSegmentsFromContainer(containerEl) {
    if (!containerEl) return [];
    if (Array.isArray(containerEl._zhSegments) && containerEl._zhSegments.length > 0) {
      return containerEl._zhSegments;
    }
    return tokenizeChineseSegments(containerEl, containerEl.textContent || "");
  }

  function setZhSegmentActiveIdx(segments, activeIdx, markAllSpoken) {
    if (!Array.isArray(segments) || segments.length === 0) return;
    segments.forEach(function (seg, idx) {
      if (!seg.el) return;
      if (markAllSpoken) {
        seg.el.classList.remove("is-active");
        seg.el.classList.add("is-spoken");
        return;
      }
      seg.el.classList.toggle("is-active", idx === activeIdx);
      seg.el.classList.toggle("is-spoken", idx < activeIdx);
    });
  }

  function buildChineseSegmentSchedule(segments, rate) {
    if (!segments.length) return { totalMs: 0, marks: [] };
    const safeRate = Math.max(0.65, Math.min(1.6, Number(rate) || 1.1));
    const weights = segments.map(function (s) {
      return Math.max(1.5, s.text.length);
    });
    const sumW = weights.reduce(function (acc, w) {
      return acc + w;
    }, 0);
    const totalMs = Math.max(420, (sumW * 215) / safeRate);
    let accMs = 0;
    const marks = weights.map(function (w) {
      const startMs = accMs;
      accMs += (w / sumW) * totalMs;
      return startMs;
    });
    return { totalMs: totalMs, marks: marks };
  }

  function setKaraokeActiveIdx(tokens, activeIdx, markAllSpoken) {
    if (!Array.isArray(tokens) || tokens.length === 0) return;
    tokens.forEach(function (tok, idx) {
      if (!tok.el) return;
      if (markAllSpoken) {
        tok.el.classList.remove("is-active");
        tok.el.classList.add("is-spoken");
        return;
      }
      tok.el.classList.toggle("is-active", idx === activeIdx);
      tok.el.classList.toggle("is-spoken", idx < activeIdx);
    });
  }

  function buildKaraokeSchedule(tokens, rate) {
    if (!tokens.length) return { totalMs: 0, marks: [] };
    const safeRate = Math.max(0.55, Math.min(1.6, Number(rate) || 0.95));
    const weights = tokens.map(function (t) {
      const clean = t.text.replace(/[^a-zA-Z]/g, "");
      const vowelClusters = clean ? (clean.match(/[aeiouyAEIOUY]+/g) || []).length : 1;
      return Math.max(2.2, clean.length * 0.7 + Math.max(1, vowelClusters) * 1.45);
    });
    const sumW = weights.reduce(function (acc, w) {
      return acc + w;
    }, 0);
    const totalMs = Math.max(420, (sumW * 58) / safeRate);
    let accMs = 0;
    const marks = weights.map(function (w) {
      const startMs = accMs;
      accMs += (w / sumW) * totalMs;
      return startMs;
    });
    return { totalMs: totalMs, marks: marks };
  }

  function speakText(text, lang, optionsOrRate) {
    return new Promise(function (resolve) {
      const content = String(text || "").trim();
      if (!content || !("speechSynthesis" in window)) {
        resolve();
        return;
      }

      state.lastAudioProgressAt = Date.now();
      const isZh = String(lang || "").toLowerCase().startsWith("zh");
      const opts =
        typeof optionsOrRate === "number"
          ? { rate: optionsOrRate }
          : optionsOrRate && typeof optionsOrRate === "object"
          ? optionsOrRate
          : {};

      const defaultLangRate = isZh
        ? state.settings.zhRate || 1.1
        : state.settings.enRate || 0.95;

      const karaokeTokens = opts.karaokeTarget
        ? tokenizeKaraokeContainer(opts.karaokeTarget, content)
        : null;
      const zhSyncSegments = opts.zhSyncTarget
        ? getChineseSegmentsFromContainer(opts.zhSyncTarget)
        : null;
      const zhKaraokeSegments = opts.zhKaraokeTarget
        ? tokenizeChineseSegments(opts.zhKaraokeTarget, content)
        : null;
      const highlightEl = opts.highlightEl || null;
      const highlightClass = opts.highlightClass || "is-zh-active";
      if (highlightEl) {
        highlightEl.classList.add(highlightClass);
      }

      const syncZhByEnIdx = function (enIdx) {
        if (!zhSyncSegments || !zhSyncSegments.length || !karaokeTokens || !karaokeTokens.length) return;
        const ratio = (enIdx + 0.5) / karaokeTokens.length;
        const zhIdx = Math.min(zhSyncSegments.length - 1, Math.floor(ratio * zhSyncSegments.length));
        setZhSegmentActiveIdx(zhSyncSegments, zhIdx, false);
      };

      try {
        const utterance = new SpeechSynthesisUtterance(content);
        utterance.lang = lang || "en-US";
        utterance.rate = opts.rate || defaultLangRate;
        if (typeof opts.pitch === "number") {
          utterance.pitch = opts.pitch;
        }
        const voice = pickVoice(utterance.lang);
        if (voice) utterance.voice = voice;

        let settled = false;
        let keepAliveTimer = null;
        let karaokeTimer = null;
        let boundaryFired = false;
        const startTimeMs = Date.now();

        const finish = function (fromWatchdog) {
          if (settled) return;
          settled = true;
          clearTimeout(watchdog);
          if (keepAliveTimer) {
            clearInterval(keepAliveTimer);
            keepAliveTimer = null;
          }
          if (karaokeTimer) {
            clearInterval(karaokeTimer);
            karaokeTimer = null;
          }
          if (karaokeTokens && karaokeTokens.length > 0) {
            setKaraokeActiveIdx(karaokeTokens, karaokeTokens.length, true);
          }
          if (zhSyncSegments && zhSyncSegments.length > 0) {
            setZhSegmentActiveIdx(zhSyncSegments, zhSyncSegments.length, true);
          }
          if (zhKaraokeSegments && zhKaraokeSegments.length > 0) {
            setZhSegmentActiveIdx(zhKaraokeSegments, zhKaraokeSegments.length, true);
          }
          if (highlightEl) {
            highlightEl.classList.remove(highlightClass);
          }
          state.lastAudioProgressAt = Date.now();
          if (fromWatchdog === true) {
            stopAllSpeech();
          }
          resolve();
        };

        if (karaokeTokens && karaokeTokens.length > 0) {
          setKaraokeActiveIdx(karaokeTokens, 0, false);
          syncZhByEnIdx(0);
          const schedule = buildKaraokeSchedule(karaokeTokens, utterance.rate);

          utterance.onboundary = function (ev) {
            if (settled) return;
            if (ev && ev.name && ev.name !== "word") return;
            boundaryFired = true;
            const ci = typeof ev.charIndex === "number" ? ev.charIndex : 0;
            let matchedIdx = 0;
            for (let i = 0; i < karaokeTokens.length; i += 1) {
              if (ci >= karaokeTokens[i].start) {
                matchedIdx = i;
              } else {
                break;
              }
            }
            setKaraokeActiveIdx(karaokeTokens, matchedIdx, false);
            syncZhByEnIdx(matchedIdx);
          };

          // Proportional fallback for mobile WebViews/Safari that omit onboundary
          karaokeTimer = setInterval(function () {
            if (settled || boundaryFired) return;
            try {
              if (window.speechSynthesis.paused) return;
            } catch (_) {}
            const elapsed = Date.now() - startTimeMs;
            let idx = 0;
            for (let i = 0; i < schedule.marks.length; i += 1) {
              if (elapsed >= schedule.marks[i]) {
                idx = i;
              } else {
                break;
              }
            }
            setKaraokeActiveIdx(karaokeTokens, idx, false);
            syncZhByEnIdx(idx);
          }, 45);
        } else if (zhKaraokeSegments && zhKaraokeSegments.length > 0) {
          setZhSegmentActiveIdx(zhKaraokeSegments, 0, false);
          const zhSchedule = buildChineseSegmentSchedule(zhKaraokeSegments, utterance.rate);

          utterance.onboundary = function (ev) {
            if (settled) return;
            boundaryFired = true;
            const ci = typeof ev.charIndex === "number" ? ev.charIndex : 0;
            let matchedIdx = 0;
            for (let i = 0; i < zhKaraokeSegments.length; i += 1) {
              if (ci >= zhKaraokeSegments[i].start) {
                matchedIdx = i;
              } else {
                break;
              }
            }
            setZhSegmentActiveIdx(zhKaraokeSegments, matchedIdx, false);
          };

          karaokeTimer = setInterval(function () {
            if (settled || boundaryFired) return;
            try {
              if (window.speechSynthesis.paused) return;
            } catch (_) {}
            const elapsed = Date.now() - startTimeMs;
            let idx = 0;
            for (let i = 0; i < zhSchedule.marks.length; i += 1) {
              if (elapsed >= zhSchedule.marks[i]) {
                idx = i;
              } else {
                break;
              }
            }
            setZhSegmentActiveIdx(zhKaraokeSegments, idx, false);
          }, 45);
        }

        // Safety watchdog in case mobile WebView/browser drops onend
        const estimatedMs = Math.max(4500, Math.min(22000, content.length * 165));
        const watchdog = setTimeout(function () {
          finish(true);
        }, estimatedMs);

        // Nudge paused TTS engines on mobile background/lock-screen transitions
        keepAliveTimer = setInterval(function () {
          if (settled) return;
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
          } catch (_) {}
        }, 4000);

        utterance.onend = function () {
          finish(false);
        };
        utterance.onerror = function () {
          finish(false);
        };
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.speak(utterance);
      } catch (_) {
        if (highlightEl) highlightEl.classList.remove(highlightClass);
        resolve();
      }
    });
  }

  function speakQuick(text, lang, optionsOrRate) {
    stopAllAudioLoops("quick", { pauseOthers: true });
    speakText(text, lang, optionsOrRate);
  }

  // =========================================================================
  // Scenario Selector UI & Source Classification (v016)
  // =========================================================================
  function getScenarioSourceType(sc) {
    if (window.ScenarioLibrary && typeof window.ScenarioLibrary.resolveSourceType === "function") {
      return window.ScenarioLibrary.resolveSourceType(sc);
    }
    if (!sc || typeof sc !== "object") return "ai";
    if (sc.sourceType === "camera" || sc.sourceType === "youtube" || sc.sourceType === "ai") {
      return sc.sourceType;
    }
    if (sc.source === "camera") return "camera";
    if (sc.source === "youtube" || sc.youtubeUrl) return "youtube";
    return "ai";
  }

  function getScenarioSourceIcon(sc) {
    const st = getScenarioSourceType(sc);
    if (st === "camera") return "📷";
    if (st === "youtube") return "▶️";
    return "🪄";
  }

  function getScenarioSourceLabel(sc) {
    const st = getScenarioSourceType(sc);
    if (st === "camera") return "拍照／場景拍攝";
    if (st === "youtube") return "YouTube 匯入";
    return "情境故事／AI 共創";
  }

  function openScenarioPickerModal() {
    if ($("scenarioSearchInput")) {
      $("scenarioSearchInput").value = "";
    }
    renderScenarioPickerList("");
    openModal("scenarioPickerModal");
    if ($("scenarioSearchInput")) {
      setTimeout(function () {
        $("scenarioSearchInput").focus();
      }, 60);
    }
  }

  function closeScenarioPickerModal() {
    closeModal("scenarioPickerModal");
  }

  function renderScenarioPickerList(filterQuery) {
    const listEl = $("scenarioList");
    if (!listEl) return;

    listEl.innerHTML = "";
    const active = getActiveScenario();
    const q = String(filterQuery || "").trim().toLowerCase();

    const filtered = state.scenarios.filter(function (sc) {
      if (!q) return true;
      const srcLabel = getScenarioSourceLabel(sc).toLowerCase();
      const haystack = [sc.title, sc.subtitle, sc.category, srcLabel].join(" ").toLowerCase();
      return haystack.indexOf(q) >= 0;
    });

    if (filtered.length === 0) {
      listEl.appendChild(createEl("div", "scenario-picker-empty", "找不到符合「" + filterQuery + "」的學習情境"));
      return;
    }

    filtered.forEach(function (scenario) {
      const isActive = Boolean(active && scenario.id === active.id);
      const btn = createEl("button", "scenario-picker-item" + (isActive ? " is-active" : ""));
      btn.type = "button";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", isActive ? "true" : "false");

      const left = createEl("div", "scenario-picker-item-left");
      const srcIcon = getScenarioSourceIcon(scenario);
      const iconBox = createEl("span", "scenario-picker-src-icon", srcIcon);
      iconBox.title = getScenarioSourceLabel(scenario);

      const texts = createEl("div", "scenario-picker-item-texts");
      texts.appendChild(createEl("div", "scenario-picker-item-title", scenario.title));
      texts.appendChild(
        createEl(
          "div",
          "scenario-picker-item-sub",
          getScenarioSourceLabel(scenario) + " · " + (scenario.category || "綜合練習")
        )
      );

      left.appendChild(iconBox);
      left.appendChild(texts);

      const right = createEl("div", "scenario-picker-item-right");
      right.appendChild(createEl("span", "badge badge-cyan", scenario.items.length + " 題"));
      if (isActive) {
        right.appendChild(createEl("span", "badge badge-green", "使用中"));
      }

      btn.appendChild(left);
      btn.appendChild(right);

      btn.addEventListener("click", function () {
        selectScenario(scenario.id);
        closeScenarioPickerModal();
      });

      listEl.appendChild(btn);
    });
  }

  function renderScenarioBar() {
    const summaryEl = $("activeScenarioSummary");
    const titleEl = $("activeScenarioTitle");
    const metaEl = $("activeScenarioMeta");
    const srcIconEl = $("activeScenarioSourceIcon");
    const totalCountEl = $("scenarioTotalCount");
    const deleteBtn = $("deleteCustomScenarioBtn");
    const active = getActiveScenario();

    if (totalCountEl) {
      totalCountEl.textContent = String(state.scenarios.length);
    }

    if (active) {
      const srcIcon = getScenarioSourceIcon(active);
      const srcLabel = getScenarioSourceLabel(active);
      if (summaryEl) {
        summaryEl.textContent = srcIcon + " " + active.title + " — " + active.subtitle;
      }
      if (srcIconEl) {
        srcIconEl.textContent = srcIcon;
        srcIconEl.title = "來源：" + srcLabel;
      }
      if (titleEl) {
        titleEl.textContent = active.title;
      }
      if (metaEl) {
        metaEl.textContent = srcLabel + " · " + active.items.length + " 題 · " + (active.category || "日常英語");
      }
      if (deleteBtn) {
        deleteBtn.hidden = active.source === "builtin";
      }
    } else {
      if (summaryEl) summaryEl.textContent = "尚無情境";
      if (srcIconEl) srcIconEl.textContent = "🪄";
      if (titleEl) titleEl.textContent = "尚無學習情境";
      if (metaEl) metaEl.textContent = "0 題";
      if (deleteBtn) deleteBtn.hidden = true;
    }

    const filterVal = $("scenarioSearchInput") ? $("scenarioSearchInput").value : "";
    renderScenarioPickerList(filterVal);
  }

  function enterScenarioRenameMode() {
    const active = getActiveScenario();
    if (!active) return;
    const titleBtn = $("activeScenarioTitleBtn");
    const box = $("scenarioRenameBox");
    const input = $("scenarioRenameInput");
    if (!titleBtn || !box || !input) return;

    state.isRenamingScenario = true;
    titleBtn.hidden = true;
    box.hidden = false;
    input.value = active.title || "";
    input.focus();
    try {
      input.setSelectionRange(0, input.value.length);
    } catch (_) {
      input.select();
    }
  }

  function cancelScenarioRename(options) {
    state.isRenamingScenario = false;
    const titleBtn = $("activeScenarioTitleBtn");
    const box = $("scenarioRenameBox");
    const input = $("scenarioRenameInput");
    if (box) box.hidden = true;
    if (titleBtn) titleBtn.hidden = false;
    if (input) {
      const active = getActiveScenario();
      input.value = active ? active.title || "" : "";
    }
    if (options && options.restoreNotice) {
      showToast("名稱未變更，已還原原情境名稱", "info");
    }
  }

  function commitScenarioRename() {
    if (!state.isRenamingScenario) return;
    const active = getActiveScenario();
    const input = $("scenarioRenameInput");
    if (!active || !input) {
      cancelScenarioRename({ silent: true });
      return;
    }

    const nextTitle = String(input.value || "").replace(/\s+/g, " ").trim();
    const prevTitle = String(active.title || "").trim();
    if (!nextTitle) {
      cancelScenarioRename({ silent: true });
      showToast("情境名稱不可為空白，已還原原名稱", "warn");
      return;
    }
    if (nextTitle === prevTitle) {
      cancelScenarioRename({ silent: true });
      return;
    }

    active.title = nextTitle;
    if (active.source === "builtin") {
      saveBuiltinOverrides();
    } else {
      saveCustomScenarios();
    }
    pushScenarioToCloud(active);

    cancelScenarioRename({ silent: true });
    renderScenarioBar();

    const badge = $("speakActiveTopicBadge");
    if (badge && state.speak && (state.speak.topicKey || "current") === "current") {
      badge.textContent = "目前情境：" + active.icon + " " + active.title;
    }
    if (state.player.status === "idle") {
      rebuildPlayerQueue();
    }
    if (state.lockscreen && state.lockscreen.status === "idle") {
      state.lockscreen.scenarioTitle = active.title;
    }
    renderFlashcardSection();
    renderDialogSection();
    showToast("已將情境重新命名為「" + nextTitle + "」", "success");
  }

  function selectScenario(scenarioId) {
    cancelScenarioRename({ silent: true });
    state.activeScenarioId = scenarioId;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SCENARIO_ID, scenarioId);
    state.cardIndex = 0;
    state.isFlipped = false;
    state.shadow.cardTargetMode = "auto";
    state.shadow.lastResultByCtx.card = null;
    stopRepeatPronounce();
    stopShadowCapture({ silent: true });
    stopShadowPlayback();
    stopPatternDrillSpeech();
    closeWordPopover();
    state.altLoop.queue = [];
    state.altLoop.currentIndex = 0;
    state.dialogPlayer.currentIndex = 0;
    if (state.altLoop.status !== "idle") stopAltLoop();
    if (state.dialogPlayer.status !== "idle") stopDialogPlayer();

    renderScenarioBar();
    initSpeakRoleplayForTopic(false);
    renderChatPromptChips();
    renderChatMessages();
    renderFlashcardSection();
    initPatternDrillForActiveScenario();
    renderWeaknessPanels();
    renderAltLoopUI();
    renderDialogSection();
    if (state.player.status === "idle") {
      state.player.currentIndex = 0;
      rebuildPlayerQueue();
    }
    // v015C：點擊上方學習情境膠囊時，若目前停留在「YouTube 匯入」分頁則自動切回「雙語字卡練習」
    if (state.activeTab === "youtube") {
      switchTab("cards");
    }
  }

  // =========================================================================
  // Tab Navigation
  // =========================================================================
  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      const isMatch = panel.id === "panel-" + tabName;
      panel.hidden = !isMatch;
      panel.classList.toggle("is-active", isMatch);
    });

    if (tabName !== "chat") {
      clearHandsFreeTimers();
      if (state.isListening && state.recognition) {
        try {
          state.recognition.stop();
        } catch (_) {}
      }
    }
    stopShadowCapture({ silent: true });
    stopShadowPlayback();
    stopPatternDrillSpeech();
    closeWordPopover();

    updateMiniPlayerBar();
  }

  // =========================================================================
  // PANEL 1: Bilingual Interactive Dialogue (Forced 4-Part Structure)
  // =========================================================================
  function updateAiModeBadge() {
    const badge = $("aiModeBadge");
    if (!badge) return;
    if (state.settings.geminiApiKey.trim()) {
      badge.textContent = "✨ GAS 雲端 + 本機 Gemini AI";
      badge.className = "badge badge-amber";
    } else if (getGasUrl()) {
      badge.textContent = "☁️ GAS 雲端 AI 安全中繼";
      badge.className = "badge badge-cyan";
    } else {
      badge.textContent = "⚡ 離線情境智慧引擎";
      badge.className = "badge badge-cyan";
    }
  }

  function renderChatPromptChips() {
    const container = $("chatPromptChips");
    if (!container) return;
    container.innerHTML = "";
    const topicKey = state.speak.topicKey || "current";
    const preset = topicKey !== "current" ? SPEAK_PRESET_TOPICS[topicKey] : null;
    const scenario = getActiveScenario();

    const hints = [];
    if (preset && Array.isArray(preset.hints)) {
      preset.hints.forEach(function (h) {
        if (h && h.en) hints.push(h.en);
      });
    }
    if (hints.length < 3 && scenario) {
      (scenario.dialogues || []).forEach(function (d) {
        if (d.userPromptHint) hints.push(d.userPromptHint);
      });
      if (hints.length < 3 && scenario.items.length > 0) {
        scenario.items.slice(0, 3).forEach(function (it) {
          hints.push("怎麼用「" + it.word + "」造句對話？");
        });
      }
    }

    hints.slice(0, 5).forEach(function (hintText) {
      const chip = createEl("button", "prompt-chip", hintText);
      chip.type = "button";
      chip.addEventListener("click", function () {
        $("chatInput").value = hintText;
        handleChatSubmit();
      });
      container.appendChild(chip);
    });
  }

  function ensureStructuredResponse(raw, fallbackWord) {
    const replyEn = String(
      (raw && (raw.replyEn || raw.enReply)) || "Let us practice this useful expression together!"
    ).trim();
    const replyZh = String(
      (raw && (raw.replyZh || raw.zhReply)) || "我們一起練習這個實用的英文表達吧！"
    ).trim();
    const exampleEn = String(
      (raw && (raw.exampleEn || raw.example)) ||
        "I use \"" + (fallbackWord || "this phrase") + "\" when talking with friends."
    ).trim();
    const exampleZh = String(
      (raw && raw.exampleZh) || "我和朋友聊天時常會用到這個句型。"
    ).trim();

    let vocab = Array.isArray(raw && raw.vocab)
      ? raw.vocab
      : Array.isArray(raw && raw.vocabNotes)
      ? raw.vocabNotes
      : [];
    vocab = vocab
      .filter(function (v) {
        return v && v.word;
      })
      .map(function (v) {
        return {
          word: String(v.word).trim(),
          meaningZh: String(v.meaningZh || v.meaning || "重點詞彙").trim(),
          partOfSpeech: String(v.partOfSpeech || v.tip || "phrase").trim()
        };
      });

    if (vocab.length === 0) {
      vocab.push({
        word: fallbackWord || "practice",
        meaningZh: "練習、應用",
        partOfSpeech: "verb / phrase"
      });
    }

    const res = {
      replyEn: replyEn,
      replyZh: replyZh,
      exampleEn: exampleEn,
      exampleZh: exampleZh,
      vocab: vocab
    };
    if (raw && raw.isZhRescue) {
      res.isZhRescue = true;
    }
    if (raw && raw.gentleCorrection && raw.gentleCorrection.betterEn) {
      res.gentleCorrection = {
        betterEn: String(raw.gentleCorrection.betterEn).trim(),
        reasonZh: String(raw.gentleCorrection.reasonZh || "這樣說更道地自然喔！").trim()
      };
    }
    return res;
  }

  // =========================================================================
  // v013A Speak AI Roleplay Engine (Topics, 3 Tasks, Hints, ZH Rescue, Corrections, Hands-Free)
  // =========================================================================
  function initSpeakRoleplayForTopic(announceOpener) {
    const topicKey = state.speak.topicKey || "current";
    const preset = topicKey !== "current" ? SPEAK_PRESET_TOPICS[topicKey] : null;
    const scenario = getActiveScenario();

    const presetsWrap = $("speakTopicPresets");
    if (presetsWrap) {
      presetsWrap.querySelectorAll("button[data-topic]").forEach(function (btn) {
        const active = btn.dataset.topic === topicKey;
        btn.className = "btn btn-sm speak-topic-btn " + (active ? "btn-cyan" : "btn-outline");
      });
    }

    const badge = $("speakActiveTopicBadge");
    if (badge) {
      badge.textContent = preset
        ? preset.label
        : scenario
        ? "目前情境：" + scenario.icon + " " + scenario.title
        : "日常生活英文";
    }

    let tasks = [];
    if (preset && Array.isArray(preset.tasks)) {
      tasks = preset.tasks.map(function (t, i) {
        return {
          id: "t_" + topicKey + "_" + i,
          en: t.en,
          zh: t.zh,
          keywords: Array.isArray(t.keywords) ? t.keywords.slice() : [],
          hintEn: t.hintEn,
          hintZh: t.hintZh,
          done: false
        };
      });
    } else if (scenario) {
      const items = Array.isArray(scenario.items) ? scenario.items : [];
      const it0 = items[0];
      const it1 = items[1];
      const it2 = items[2];
      tasks = [
        {
          id: "t_cur_0",
          en: it0 ? 'Use "' + it0.word + '" in a greeting or sentence' : "Greet and start the conversation naturally",
          zh: it0 ? "試著開口說「" + it0.word + "」（" + it0.meaningZh + "）" : "用親切的英文打招呼開場",
          keywords: it0 ? [it0.word.toLowerCase(), it0.meaningZh, "hello", "hi", "excuse me"] : ["hello", "hi"],
          hintEn: (it0 && it0.exampleEn) || "Hi! Could you help me with something?",
          hintZh: (it0 && it0.exampleZh) || "嗨！請問可以幫我一下嗎？",
          done: false
        },
        {
          id: "t_cur_1",
          en: it1 ? 'Express or ask about "' + it1.word + '"' : "Respond with what you want or need",
          zh: it1 ? "練習表達「" + it1.meaningZh + "」（" + it1.word + "）" : "回應對方的問題或說出需求",
          keywords: it1 ? [it1.word.toLowerCase(), it1.meaningZh, "want", "like", "need", "please", "can"] : ["want", "like", "please"],
          hintEn: (it1 && it1.exampleEn) || "Yes, please! I would like to try this one.",
          hintZh: (it1 && it1.exampleZh) || "好的麻煩您！我想試試看這個。",
          done: false
        },
        {
          id: "t_cur_2",
          en: it2 ? 'Wrap up using "' + it2.word + '" politely' : "Ask one follow-up question or say thank you",
          zh: it2 ? "禮貌延伸互動：「" + it2.meaningZh + "」" : "多問一個細節或禮貌說謝謝",
          keywords: it2 ? [it2.word.toLowerCase(), it2.meaningZh, "thank", "thanks", "how", "where", "what"] : ["thank", "thanks", "how"],
          hintEn: (it2 && it2.exampleEn) || "Thank you so much! That is really helpful.",
          hintZh: (it2 && it2.exampleZh) || "太謝謝你了！這真的很有幫助。",
          done: false
        }
      ];
    }

    state.speak.tasks = tasks;
    renderSpeakTasks();
    renderChatPromptChips();
    if (state.speak.hintsVisible) {
      buildSpeakHints();
    }

    if (announceOpener) {
      const openerEn = preset
        ? preset.openerEn
        : (scenario && scenario.dialogues && scenario.dialogues[0] && scenario.dialogues[0].replyEn) ||
          "Hi! Let's practice \"" + (scenario ? scenario.title : "daily English") + "\" together. Go ahead!";
      const openerZh = preset
        ? preset.openerZh
        : (scenario && scenario.dialogues && scenario.dialogues[0] && scenario.dialogues[0].replyZh) ||
          "嗨！我們現在就來練習「" + (scenario ? scenario.title : "生活英文") + "」吧！";
      const firstHint = tasks[0] ? tasks[0].hintEn : "Hello! How are you today?";
      const firstHintZh = tasks[0] ? tasks[0].hintZh : "哈囉！你今天好嗎？";

      state.chatHistory.push({
        role: "ai",
        timestamp: formatNow(),
        structured: ensureStructuredResponse({
          replyEn: openerEn,
          replyZh: openerZh,
          exampleEn: firstHint,
          exampleZh: firstHintZh,
          vocab:
            scenario && scenario.items && scenario.items[0]
              ? [
                  {
                    word: scenario.items[0].word,
                    meaningZh: scenario.items[0].meaningZh,
                    partOfSpeech: scenario.items[0].partOfSpeech
                  }
                ]
              : [{ word: "roleplay", meaningZh: "角色扮演", partOfSpeech: "noun" }]
        })
      });
      saveChatHistory();
      renderChatMessages();
      speakQuick(openerEn, "en-US");
    }
  }

  function renderSpeakTasks() {
    const listEl = $("speakTasksList");
    const progEl = $("speakTasksProgress");
    if (!listEl || !progEl) return;

    const tasks = state.speak.tasks || [];
    const doneCount = tasks.filter(function (t) {
      return Boolean(t.done);
    }).length;
    progEl.textContent = "完成 " + doneCount + " / " + tasks.length;
    progEl.className = "badge " + (doneCount === tasks.length && tasks.length > 0 ? "badge-cyan" : "badge-green");

    listEl.innerHTML = "";
    tasks.forEach(function (task) {
      const btn = createEl("button", "speak-task-item" + (task.done ? " is-done" : ""));
      btn.type = "button";
      btn.title = "點擊帶入參考提示句：" + (task.hintEn || "");

      btn.appendChild(createEl("span", "speak-task-icon", task.done ? "✅" : "⬜"));
      const texts = createEl("div", "speak-task-texts");
      texts.appendChild(createEl("div", "speak-task-en", task.en));
      texts.appendChild(createEl("div", "speak-task-zh", task.zh));
      btn.appendChild(texts);

      btn.addEventListener("click", function () {
        if (task.hintEn && $("chatInput")) {
          $("chatInput").value = task.hintEn;
          $("chatInput").focus();
          showToast("已帶入任務參考句，可點擊發送或按麥克風跟著念一次！", "success");
        }
      });
      listEl.appendChild(btn);
    });
  }

  function evaluateSpeakTasks(userText) {
    const tasks = state.speak.tasks || [];
    if (!tasks.length) return;

    const lower = String(userText || "").toLowerCase();
    const isEnglishTurn = /[a-zA-Z]{2,}/.test(lower);
    let newlyCompleted = null;

    // 1. Check keyword match on any unfinished task
    for (let i = 0; i < tasks.length; i += 1) {
      const t = tasks[i];
      if (t.done) continue;
      const hit = (t.keywords || []).some(function (kw) {
        return kw && lower.includes(String(kw).toLowerCase());
      });
      if (hit) {
        t.done = true;
        newlyCompleted = t;
        break;
      }
    }

    // 2. If user spoke a meaningful English sentence (>= 3 words) without hitting exact keyword, credit the next open task
    if (!newlyCompleted && isEnglishTurn && lower.split(/\s+/).filter(Boolean).length >= 3) {
      const nextOpen = tasks.find(function (t) {
        return !t.done;
      });
      if (nextOpen) {
        nextOpen.done = true;
        newlyCompleted = nextOpen;
      }
    }

    if (newlyCompleted) {
      renderSpeakTasks();
      const doneCount = tasks.filter(function (t) {
        return t.done;
      }).length;
      if (doneCount === tasks.length) {
        showToast("🎉 太棒了！本情境 3 個對話小任務已全部達標 ✅", "success");
      } else {
        showToast("✅ 完成小任務 (" + doneCount + "/3)：" + newlyCompleted.zh, "success");
      }
    }
  }

  function detectChineseRescueIntent(userInput) {
    const txt = String(userInput || "").trim();
    if (!txt) return false;
    const zhMatches = txt.match(/[\u4e00-\u9fff]/g) || [];
    if (zhMatches.length === 0) return false;
    if (/怎麼說|怎麼講|英文怎麼|如何表達|翻譯|卡詞|不知道怎麼回/.test(txt)) {
      return true;
    }
    const enLetters = (txt.match(/[a-zA-Z]/g) || []).length;
    return zhMatches.length >= enLetters;
  }

  function buildChineseRescueOffline(userInput) {
    const cleanZh = String(userInput || "")
      .replace(/這句|這句話|請問|用英文|英文|怎麼說|怎麼講|該怎麼回|幫我翻|[？?。！!]/g, "")
      .trim() || userInput;
    const scenario = getActiveScenario();

    // Check active scenario items and preset hints first
    if (scenario) {
      const matchItem = (scenario.items || []).find(function (it) {
        return (
          cleanZh.includes(it.meaningZh) ||
          it.meaningZh.includes(cleanZh) ||
          (it.exampleZh && it.exampleZh.includes(cleanZh))
        );
      });
      if (matchItem) {
        return ensureStructuredResponse({
          isZhRescue: true,
          replyEn: matchItem.exampleEn || matchItem.word,
          replyZh: "「" + cleanZh + "」最自然的英文說法是：「" + (matchItem.exampleEn || matchItem.word) + "」（" + matchItem.meaningZh + "）。",
          exampleEn: "Let's practice saying it once, then keep going!",
          exampleZh: "先跟著念一次這句英文，就能順暢接續對話囉！",
          vocab: [{ word: matchItem.word, meaningZh: matchItem.meaningZh, partOfSpeech: matchItem.partOfSpeech }]
        });
      }
    }

    const phrasebook = [
      { keys: ["多少錢", "價錢", "幾元", "貴"], en: "How much is this, please?", zh: "請問這個多少錢？", w: "How much", pos: "phrase" },
      { keys: ["結帳", "買單", "付錢", "刷卡"], en: "Could we have the bill, please?", zh: "請問可以結帳嗎？", w: "have the bill", pos: "phrase" },
      { keys: ["菜單", "點餐", "吃什麼", "推薦"], en: "Could I look at the menu, please?", zh: "請問我可以看一下菜單嗎？", w: "look at the menu", pos: "phrase" },
      { keys: ["洗手間", "廁所", "在哪"], en: "Excuse me, where is the restroom?", zh: "不好意思，請問洗手間在哪裡？", w: "restroom", pos: "noun" },
      { keys: ["怎麼走", "路線", "車站", "迷路"], en: "Excuse me, how do I get there?", zh: "不好意思，請問那裡怎麼走？", w: "get there", pos: "phrase" },
      { keys: ["洗手", "擦手", "髒"], en: "Time to wash your hands!", zh: "該去洗手囉！", w: "wash your hands", pos: "phrase" },
      { keys: ["刷牙", "睡覺", "晚安"], en: "Time to brush your teeth and go to bed.", zh: "該刷牙準備睡覺囉。", w: "brush your teeth", pos: "phrase" },
      { keys: ["餓", "吃飯", "點心", "喝水"], en: "I am hungry. Could I have a snack?", zh: "我餓了，可以吃點心嗎？", w: "have a snack", pos: "phrase" },
      { keys: ["等一下", "稍等", "慢一點"], en: "Just a moment, please. Could you say that again?", zh: "請稍等一下，可以再說一次嗎？", w: "Just a moment", pos: "phrase" },
      { keys: ["謝謝", "感謝", "太好了"], en: "Thank you so much for your help!", zh: "非常感謝你的幫忙！", w: "for your help", pos: "phrase" }
    ];

    const hit = phrasebook.find(function (entry) {
      return entry.keys.some(function (k) {
        return cleanZh.includes(k);
      });
    });

    if (hit) {
      return ensureStructuredResponse({
        isZhRescue: true,
        replyEn: hit.en,
        replyZh: "想表達「" + cleanZh + "」，可以這樣說：「" + hit.en + "」（" + hit.zh + "）。",
        exampleEn: "Try repeating this line aloud to continue our roleplay!",
        exampleZh: "跟著念一遍後，我們就繼續剛剛的對話喔！",
        vocab: [{ word: hit.w, meaningZh: hit.zh, partOfSpeech: hit.pos }]
      });
    }

    return ensureStructuredResponse({
      isZhRescue: true,
      replyEn: "Could you help me with this? I want to say \"" + cleanZh + "\".",
      replyZh: "想表達「" + cleanZh + "」，你可以先用萬用溝通句：「Could you help me with this?」，或點上方「💡 幫我想一句」看上下文範例！",
      exampleEn: "No worries! Take your time and repeat after me.",
      exampleZh: "別擔心！慢慢來，先跟著念一次就能繼續接下去。",
      vocab: [{ word: "Could you help me", meaningZh: "請問可以幫我嗎", partOfSpeech: "phrase" }]
    });
  }

  function evaluateGentleCorrection(userText) {
    const txt = String(userText || "").trim();
    if (!txt || detectChineseRescueIntent(txt)) return null;

    const rules = [
      {
        test: /\bi\s+want\s+(eat|drink|buy|go|see|order)\b/i,
        build: function (m) {
          const verb = m[1].toLowerCase();
          const map = {
            eat: "I would like to eat something.",
            drink: "I would like something to drink.",
            buy: "I would like to buy this, please.",
            go: "I would like to go there.",
            see: "Could I see it, please?",
            order: "I would like to order, please."
          };
          return {
            betterEn: map[verb] || "I would like to " + verb + " this, please.",
            reasonZh: "想表達「想要做某事」時，用 I would like to ... 或 Could I ... 會比 I want + 動詞更禮貌自然！"
          };
        }
      },
      {
        test: /\bvery\s+like\b/i,
        build: function () {
          return {
            betterEn: txt.replace(/\bvery\s+like\b/gi, "really like"),
            reasonZh: "英文中「非常喜歡」習慣說 really like，不把 very 直接放在 like 前面喔。"
          };
        }
      },
      {
        test: /\bhow\s+much\s+money\b/i,
        build: function () {
          return {
            betterEn: "Excuse me, how much is this?",
            reasonZh: "問價格直接說 How much is this? 或 How much does it cost? 就非常道地囉！"
          };
        }
      },
      {
        test: /^give\s+me\b/i,
        build: function () {
          const rest = txt.replace(/^give\s+me\s+/i, "").replace(/[.!?]+$/, "");
          return {
            betterEn: "Could I have " + (rest || "that") + ", please?",
            reasonZh: "把 Give me ... 換成 Could I have ..., please? 語氣會親切禮貌很多！"
          };
        }
      },
      {
        test: /\bi\s+no\s+(know|want|like|have)\b/i,
        build: function (m) {
          return {
            betterEn: "I don't " + m[1].toLowerCase() + ".",
            reasonZh: "現在簡單式的否定記得用 don't，比直接加 no 更標準自然。"
          };
        }
      },
      {
        test: /^me\s+too\s+want\b/i,
        build: function () {
          return {
            betterEn: "I would like one too, please.",
            reasonZh: "想表達「我也要」時，說 I would like one too 或 Me too! 最自然。"
          };
        }
      },
      {
        test: /\bi\s+very\s+(happy|tired|hungry|good|busy)\b/i,
        build: function (m) {
          return {
            betterEn: "I am very " + m[1].toLowerCase() + ".",
            reasonZh: "形容詞前面別忘了加上 be 動詞 am（I am very " + m[1].toLowerCase() + "）會更完整！"
          };
        }
      }
    ];

    for (let i = 0; i < rules.length; i += 1) {
      const m = txt.match(rules[i].test);
      if (m) return rules[i].build(m);
    }

    // Gentle expansion for very short 1-word noun/fragment answers (excluding simple greetings)
    const words = txt.replace(/[.!?]/g, "").trim().split(/\s+/).filter(Boolean);
    if (words.length === 1 && !/^(hi|hello|hey|yes|no|ok|okay|thanks|bye|good|great|sure)$/i.test(words[0])) {
      return {
        betterEn: "I would like " + words[0] + ", please.",
        reasonZh: "單字完全正確！加上整句開頭（如 I would like ... / Could I have ...），對話會更流暢自然。"
      };
    }

    return null;
  }

  function buildSpeakHints() {
    const listEl = $("speakHintList");
    const drawer = $("speakHintDrawer");
    if (!listEl || !drawer) return;

    const hints = [];
    const tasks = state.speak.tasks || [];
    const nextTask = tasks.find(function (t) {
      return !t.done;
    }) || tasks[0];
    if (nextTask && nextTask.hintEn) {
      hints.push({
        en: nextTask.hintEn,
        zh: nextTask.hintZh || nextTask.zh
      });
    }

    const topicKey = state.speak.topicKey || "current";
    const preset = topicKey !== "current" ? SPEAK_PRESET_TOPICS[topicKey] : null;
    if (preset && Array.isArray(preset.hints)) {
      preset.hints.forEach(function (h) {
        if (hints.length < 3 && h.en && !hints.some(function (x) { return x.en === h.en; })) {
          hints.push(h);
        }
      });
    }

    const scenario = getActiveScenario();
    if (scenario) {
      (scenario.items || []).forEach(function (it) {
        if (hints.length < 3 && it.exampleEn && !hints.some(function (x) { return x.en === it.exampleEn; })) {
          hints.push({
            en: it.exampleEn,
            zh: it.exampleZh || it.meaningZh
          });
        }
      });
    }

    if (hints.length < 2) {
      hints.push({
        en: "Could you say that a little more slowly, please?",
        zh: "請問可以說慢一點嗎？"
      });
    }

    const twoHints = hints.slice(0, 2);
    state.speak.hints = twoHints;
    state.speak.hintsVisible = true;
    drawer.hidden = false;
    listEl.innerHTML = "";

    twoHints.forEach(function (h) {
      const card = createEl("div", "speak-hint-card");
      card.appendChild(createEl("div", "speak-hint-en", h.en));
      card.appendChild(createEl("div", "speak-hint-zh", h.zh));

      const acts = createEl("div", "speak-hint-actions");
      const hearBtn = createEl("button", "btn btn-outline btn-sm", "🔊 聽發音");
      hearBtn.type = "button";
      hearBtn.addEventListener("click", function () {
        speakQuick(h.en, "en-US");
      });

      const fillBtn = createEl("button", "btn btn-outline btn-sm", "📝 帶入練習");
      fillBtn.type = "button";
      fillBtn.addEventListener("click", function () {
        if ($("chatInput")) {
          $("chatInput").value = h.en;
          $("chatInput").focus();
        }
      });

      const sendNowBtn = createEl("button", "btn btn-cyan btn-sm", "🚀 直接送出");
      sendNowBtn.type = "button";
      sendNowBtn.addEventListener("click", function () {
        if ($("chatInput")) {
          $("chatInput").value = h.en;
          drawer.hidden = true;
          state.speak.hintsVisible = false;
          handleChatSubmit();
        }
      });

      acts.appendChild(hearBtn);
      acts.appendChild(fillBtn);
      acts.appendChild(sendNowBtn);
      card.appendChild(acts);
      listEl.appendChild(card);
    });
  }

  function practiceSpeakPhraseOnce(targetEn, triggerBtn, onMatchedCallback) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      speakQuick(targetEn, "en-US");
      showToast("此瀏覽器不支援語音辨識，已為您示範標準發音", "warn");
      return;
    }

    stopAllAudioLoops("mic", { pauseOthers: true });
    if (state.isListening && state.recognition) {
      try {
        state.recognition.stop();
      } catch (_) {}
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    const origText = triggerBtn ? triggerBtn.textContent : "";
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = "🎙️ 請跟著念...";
    }
    const resetBtn = function () {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = origText;
      }
    };

    rec.onresult = function (ev) {
      const spoken = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
      if (!spoken) return;
      const targetWords = String(targetEn || "").toLowerCase().match(/[a-z0-9']+/g) || [];
      const spokenWords = String(spoken || "").toLowerCase().match(/[a-z0-9']+/g) || [];
      const hitCount = targetWords.filter(function (w) {
        return spokenWords.includes(w);
      }).length;
      const ratio = targetWords.length > 0 ? hitCount / targetWords.length : 1;

      if (ratio >= 0.5) {
        showToast("🎉 太棒了！你念出了「" + spoken + "」", "success");
        if (typeof onMatchedCallback === "function") onMatchedCallback(spoken);
      } else {
        showToast("聽到「" + spoken + "」，再靠近麥克風試一次看看！", "warn");
      }
    };
    rec.onerror = function () {
      resetBtn();
      showToast("未偵測到清晰語音，請再試一次", "warn");
    };
    rec.onend = resetBtn;
    try {
      rec.start();
    } catch (_) {
      resetBtn();
    }
  }

  // =========================================================================
  // v013B Shadow-Reading Word Comparison, Local Recording & Weakness Loop
  // =========================================================================
  const SHADOW_NUMBER_WORDS = {
    "0": "zero", "1": "one", "2": "two", "3": "three", "4": "four",
    "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten"
  };

  const SHADOW_CONTRACTIONS = {
    "i'm": ["i", "am"],
    "you're": ["you", "are"],
    "we're": ["we", "are"],
    "they're": ["they", "are"],
    "he's": ["he", "is"],
    "she's": ["she", "is"],
    "it's": ["it", "is"],
    "that's": ["that", "is"],
    "there's": ["there", "is"],
    "what's": ["what", "is"],
    "don't": ["do", "not"],
    "doesn't": ["does", "not"],
    "didn't": ["did", "not"],
    "can't": ["can", "not"],
    "couldn't": ["could", "not"],
    "won't": ["will", "not"],
    "wouldn't": ["would", "not"],
    "isn't": ["is", "not"],
    "aren't": ["are", "not"],
    "i've": ["i", "have"],
    "i'll": ["i", "will"],
    "i'd": ["i", "would"],
    "let's": ["let", "us"]
  };

  function normalizeShadowWordCore(raw) {
    const w = String(raw || "")
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/^'+|'+$/g, "");
    if (SHADOW_NUMBER_WORDS[w]) return SHADOW_NUMBER_WORDS[w];
    return w;
  }

  function expandShadowStream(words) {
    const out = [];
    words.forEach(function (w) {
      const clean = normalizeShadowWordCore(w);
      if (!clean) return;
      if (SHADOW_CONTRACTIONS[clean]) {
        SHADOW_CONTRACTIONS[clean].forEach(function (part) {
          out.push(part);
        });
      } else {
        out.push(clean.replace(/'/g, ""));
      }
    });
    return out;
  }

  function editDistanceAtMostOne(a, b) {
    if (a === b) return true;
    if (!a || !b || Math.abs(a.length - b.length) > 1) return false;
    if (a.length < 5 || b.length < 5) return false;
    let i = 0;
    let j = 0;
    let diffs = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) {
        i += 1;
        j += 1;
      } else {
        diffs += 1;
        if (diffs > 1) return false;
        if (a.length > b.length) i += 1;
        else if (b.length > a.length) j += 1;
        else {
          i += 1;
          j += 1;
        }
      }
    }
    if (i < a.length || j < b.length) diffs += 1;
    return diffs <= 1;
  }

  function isShadowTokenMatch(targetRaw, spokenRaw, spokenExpanded) {
    const tNorm = normalizeShadowWordCore(targetRaw);
    const tPlain = tNorm.replace(/'/g, "");
    if (!tNorm) return false;

    for (let i = 0; i < spokenRaw.length; i += 1) {
      const sNorm = spokenRaw[i];
      if (sNorm === tNorm || sNorm.replace(/'/g, "") === tPlain || editDistanceAtMostOne(tPlain, sNorm.replace(/'/g, ""))) {
        return true;
      }
    }

    if (SHADOW_CONTRACTIONS[tNorm]) {
      const parts = SHADOW_CONTRACTIONS[tNorm];
      const allPartsFound = parts.every(function (p) {
        return spokenExpanded.includes(p);
      });
      if (allPartsFound) return true;
    }

    return spokenExpanded.includes(tPlain);
  }

  function compareShadowWords(targetEn, spokenText) {
    const content = String(targetEn || "").trim();
    const spoken = String(spokenText || "").trim();
    const wordCoreRegex = /([A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*)|([^A-Za-z0-9]+)/g;

    const pieces = [];
    const wordTokens = [];
    let match;
    while ((match = wordCoreRegex.exec(content)) !== null) {
      if (match[1]) {
        const tok = {
          index: wordTokens.length,
          text: match[1],
          status: "pending"
        };
        wordTokens.push(tok);
        pieces.push({ isWord: true, token: tok });
      } else if (match[2]) {
        pieces.push({ isWord: false, text: match[2] });
      }
    }

    const rawSpokenTokens = (spoken.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || []).map(normalizeShadowWordCore);
    const expandedSpoken = expandShadowStream(rawSpokenTokens);

    // Order-preferring forward cursor with fallback bag match for clean user feedback
    let cursor = 0;
    const missedWords = [];
    let hitCount = 0;

    wordTokens.forEach(function (tok) {
      const tNorm = normalizeShadowWordCore(tok.text);
      const tPlain = tNorm.replace(/'/g, "");
      let matched = false;

      for (let i = cursor; i < rawSpokenTokens.length; i += 1) {
        const sNorm = rawSpokenTokens[i];
        const sPlain = sNorm.replace(/'/g, "");
        if (sNorm === tNorm || sPlain === tPlain || editDistanceAtMostOne(tPlain, sPlain)) {
          matched = true;
          cursor = i + 1;
          break;
        }
      }

      if (!matched) {
        matched = isShadowTokenMatch(tok.text, rawSpokenTokens, expandedSpoken);
      }

      if (matched) {
        tok.status = "hit";
        hitCount += 1;
      } else {
        tok.status = "miss";
        missedWords.push(tok.text);
      }
    });

    const totalWords = wordTokens.length;
    const accuracy = totalWords > 0 ? Math.round((hitCount / totalWords) * 100) : 100;
    const passed = totalWords <= 2 ? hitCount === totalWords : accuracy >= 85 && missedWords.length <= 1;

    return {
      targetEn: content,
      spokenText: spoken,
      pieces: pieces,
      wordTokens: wordTokens,
      hitCount: hitCount,
      totalWords: totalWords,
      missedWords: missedWords,
      accuracy: accuracy,
      passed: passed
    };
  }

  function renderShadowTokens(containerEl, targetEn, comparisonResult) {
    if (!containerEl) return;
    const result = comparisonResult || null;
    containerEl.innerHTML = "";
    if (!targetEn) {
      containerEl.textContent = "目前沒有可練習的英文句";
      return;
    }

    if (result && Array.isArray(result.pieces)) {
      result.pieces.forEach(function (piece) {
        if (!piece.isWord) {
          containerEl.appendChild(document.createTextNode(piece.text));
          return;
        }
        const span = document.createElement("span");
        span.className =
          "shadow-word" +
          (piece.token.status === "hit" ? " is-hit" : piece.token.status === "miss" ? " is-miss" : "");
        span.textContent = piece.token.text;
        containerEl.appendChild(span);
      });
      return;
    }

    const wordCoreRegex = /([A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*)|([^A-Za-z0-9]+)/g;
    let m;
    while ((m = wordCoreRegex.exec(String(targetEn))) !== null) {
      if (m[1]) {
        const span = document.createElement("span");
        span.className = "shadow-word";
        span.textContent = m[1];
        containerEl.appendChild(span);
      } else if (m[2]) {
        containerEl.appendChild(document.createTextNode(m[2]));
      }
    }
  }

  function getShadowDomSet(ctx) {
    const p = ctx === "modal" ? "modalShadow" : "cardShadow";
    return {
      ctx: ctx === "modal" ? "modal" : "card",
      tokensEl: $(p + "Tokens"),
      zhEl: $(p + "TargetZh"),
      recordBtn: $(p + "RecordBtn"),
      speakBtn: $(p + "SpeakBtn"),
      slowBtn: $(p + "SlowBtn"),
      retryBtn: $(p + "RetryBtn"),
      pureRecBtn: $(p + "PureRecBtn"),
      playbackBtn: $(p + "PlaybackBtn"),
      resultRow: $(p + "ResultRow"),
      scoreBadge: $(p + "ScoreBadge"),
      statusText: $(p + "StatusText"),
      recognizedText: $(p + "RecognizedText")
    };
  }

  function getCardShadowTarget() {
    const deck = getActiveCardDeck();
    const item = deck[state.cardIndex];
    if (!item) return { en: "", zh: "", label: "無題目" };
    const mode = state.shadow.cardTargetMode || "auto";
    const useExample =
      mode === "example"
        ? Boolean(item.exampleEn)
        : mode === "word"
        ? false
        : Boolean(state.isFlipped && item.exampleEn);
    if (useExample) {
      return {
        en: item.exampleEn || item.word || "",
        zh: item.exampleZh || item.meaningZh || "",
        label: "目前目標：英文例句"
      };
    }
    return {
      en: item.word || "",
      zh: item.meaningZh || "",
      label: "目前目標：單字／句型"
    };
  }

  function getShadowTargetForCtx(ctx) {
    if (ctx === "modal") {
      return {
        en: state.shadow.modalTargetEn || "",
        zh: state.shadow.modalTargetZh || "",
        label: "跟讀挑戰"
      };
    }
    return getCardShadowTarget();
  }

  function syncShadowButtonsUI(ctx) {
    const dom = getShadowDomSet(ctx);
    const activeHere = state.shadow.activeContext === dom.ctx && state.shadow.isCapturing;
    const pureHere = state.shadow.activeContext === dom.ctx && state.shadow.isPureRecording;
    if (dom.recordBtn) {
      dom.recordBtn.classList.toggle("is-recording", activeHere && !pureHere);
      dom.recordBtn.textContent = activeHere && !pureHere ? "⏹ 停止收音" : "🎤 開始跟讀";
    }
    if (dom.retryBtn) {
      dom.retryBtn.disabled = activeHere;
    }
    if (dom.pureRecBtn) {
      const canRec = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
      dom.pureRecBtn.hidden = !canRec || (!state.shadow.concurrentBlocked && !pureHere);
      dom.pureRecBtn.classList.toggle("is-recording", pureHere);
      dom.pureRecBtn.textContent = pureHere ? "⏹ 停止錄音" : "🎙️ 單獨錄音試聽";
    }
    if (dom.playbackBtn) {
      const hasAudio = Boolean(state.shadow.recordingUrl);
      dom.playbackBtn.hidden = !hasAudio;
      const audioEl = $("shadowPlaybackAudio");
      const playing = Boolean(audioEl && !audioEl.paused && hasAudio);
      dom.playbackBtn.textContent = playing ? "⏸ 暫停我剛剛的聲音" : "🎧 聽聽看我剛剛念的聲音";
    }
  }

  function syncCardShadowPanel() {
    const target = getCardShadowTarget();
    const dom = getShadowDomSet("card");
    if ($("cardShadowTargetBadge")) {
      $("cardShadowTargetBadge").textContent = target.label;
    }
    if ($("cardShadowTargetToggleBtn")) {
      const isEx = target.label.indexOf("例句") >= 0;
      $("cardShadowTargetToggleBtn").textContent = isEx ? "🔄 切換跟讀：單字" : "🔄 切換跟讀：例句";
    }
    const lastRes = state.shadow.lastResultByCtx.card;
    const matchLast = lastRes && lastRes.targetEn === target.en ? lastRes : null;
    renderShadowTokens(dom.tokensEl, target.en, matchLast);
    if (dom.zhEl) {
      dom.zhEl.textContent = target.zh || "";
    }
    if (dom.resultRow) {
      if (matchLast) {
        dom.resultRow.hidden = false;
        if (dom.scoreBadge) {
          dom.scoreBadge.textContent =
            (matchLast.passed ? "✅ 通關 " : "⚠️ 加強 ") +
            matchLast.hitCount +
            " / " +
            matchLast.totalWords +
            " (" +
            matchLast.accuracy +
            "%)";
          dom.scoreBadge.className = "badge " + (matchLast.passed ? "badge-green" : "badge-amber");
        }
        if (dom.recognizedText) {
          dom.recognizedText.textContent = matchLast.spokenText || "—";
        }
      } else {
        dom.resultRow.hidden = true;
      }
    }
    syncShadowButtonsUI("card");
  }

  function releaseShadowMediaStreams() {
    if (state.shadow.micGuardTimerId) {
      clearTimeout(state.shadow.micGuardTimerId);
      state.shadow.micGuardTimerId = null;
    }
    if (state.shadow.mediaRecorder) {
      const mr = state.shadow.mediaRecorder;
      state.shadow.mediaRecorder = null;
      try {
        if (mr.state !== "inactive") mr.stop();
      } catch (_) {}
    }
    if (state.shadow.mediaStream) {
      try {
        state.shadow.mediaStream.getTracks().forEach(function (track) {
          try {
            track.stop();
          } catch (_) {}
        });
      } catch (_) {}
      state.shadow.mediaStream = null;
    }
  }

  function revokeShadowRecordingUrl() {
    stopShadowPlayback();
    if (state.shadow.recordingUrl) {
      try {
        URL.revokeObjectURL(state.shadow.recordingUrl);
      } catch (_) {}
      state.shadow.recordingUrl = "";
      state.shadow.recordingMimeType = "";
    }
  }

  function stopShadowPlayback() {
    const audioEl = $("shadowPlaybackAudio");
    if (audioEl) {
      try {
        if (!audioEl.paused) audioEl.pause();
        audioEl.currentTime = 0;
      } catch (_) {}
    }
    syncShadowButtonsUI("card");
    syncShadowButtonsUI("modal");
  }

  function playShadowRecording() {
    const url = state.shadow.recordingUrl;
    const audioEl = $("shadowPlaybackAudio");
    if (!url || !audioEl) {
      showToast("目前尚未有本機錄音檔，請先按「開始跟讀」或「單獨錄音試聽」", "warn");
      return;
    }
    if (!audioEl.paused) {
      stopShadowPlayback();
      return;
    }
    stopAllAudioLoops("shadowPlayback", { pauseOthers: true });
    if (audioEl.src !== url) {
      audioEl.src = url;
    }
    audioEl.play().then(function () {
      syncShadowButtonsUI("card");
      syncShadowButtonsUI("modal");
    }).catch(function () {
      showToast("無法播放本機錄音，請再試一次", "warn");
    });
  }

  function stopShadowCapture(options) {
    const silent = Boolean(options && options.silent);
    state.shadow.captureSessionId += 1;
    state.shadow.isCapturing = false;
    state.shadow.isPureRecording = false;
    if (state.shadow.captureTimeoutId) {
      clearTimeout(state.shadow.captureTimeoutId);
      state.shadow.captureTimeoutId = null;
    }
    if (state.shadow.rec) {
      const r = state.shadow.rec;
      state.shadow.rec = null;
      try {
        r.onresult = null;
        r.onerror = null;
        r.onend = null;
        if (silent) r.abort();
        else r.stop();
      } catch (_) {}
    }
    releaseShadowMediaStreams();
    syncShadowButtonsUI("card");
    syncShadowButtonsUI("modal");
  }

  function pickSupportedRecorderMimeType() {
    if (!window.MediaRecorder || typeof window.MediaRecorder.isTypeSupported !== "function") {
      return "";
    }
    const candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg;codecs=opus"
    ];
    for (let i = 0; i < candidates.length; i += 1) {
      try {
        if (window.MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
      } catch (_) {}
    }
    return "";
  }

  async function tryAttachShadowRecorder(sessionId, ctx) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      return false;
    }
    if (state.shadow.concurrentBlocked) {
      return false;
    }

    const dom = getShadowDomSet(ctx);
    let timedOut = false;
    let guardTimer = null;
    try {
      const stream = await Promise.race([
        navigator.mediaDevices.getUserMedia({ audio: true }),
        new Promise(function (_, reject) {
          guardTimer = setTimeout(function () {
            timedOut = true;
            reject(new Error("mic-timeout"));
          }, 2200);
        })
      ]);
      if (guardTimer) clearTimeout(guardTimer);

      if (sessionId !== state.shadow.captureSessionId || !state.shadow.isCapturing) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return false;
      }

      const mimeType = pickSupportedRecorderMimeType();
      const mr = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
      state.shadow.mediaStream = stream;
      state.shadow.mediaRecorder = mr;
      state.shadow.audioChunks = [];

      mr.ondataavailable = function (ev) {
        if (ev && ev.data && ev.data.size > 0) {
          state.shadow.audioChunks.push(ev.data);
        }
      };
      mr.onstop = function () {
        const chunks = state.shadow.audioChunks.slice();
        state.shadow.audioChunks = [];
        try {
          stream.getTracks().forEach(function (t) { t.stop(); });
        } catch (_) {}
        if (state.shadow.mediaStream === stream) state.shadow.mediaStream = null;
        if (chunks.length > 0) {
          revokeShadowRecordingUrl();
          const finalType = mr.mimeType || mimeType || "audio/webm";
          const blob = new Blob(chunks, { type: finalType });
          state.shadow.recordingUrl = URL.createObjectURL(blob);
          state.shadow.recordingMimeType = finalType;
          syncShadowButtonsUI("card");
          syncShadowButtonsUI("modal");
        }
      };
      mr.onerror = function () {
        state.shadow.concurrentBlocked = true;
        try {
          stream.getTracks().forEach(function (t) { t.stop(); });
        } catch (_) {}
        syncShadowButtonsUI(ctx);
      };

      mr.start();
      return true;
    } catch (err) {
      if (guardTimer) clearTimeout(guardTimer);
      const errName = (err && err.name) || "";
      if (timedOut || errName === "NotReadableError" || errName === "AbortError" || errName === "TrackStartError") {
        state.shadow.concurrentBlocked = true;
        if (dom.statusText && dom.resultRow) {
          dom.resultRow.hidden = false;
          dom.statusText.textContent = "📱 此裝置限制同時錄音，已自動降級為純語音辨識（完成後可按「🎙️ 單獨錄音試聽」）";
        }
      }
      syncShadowButtonsUI(ctx);
      return false;
    }
  }

  async function startPureLocalRecording(ctx) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      showToast("此瀏覽器不支援本機錄音功能", "warn");
      return;
    }
    if (state.shadow.isPureRecording && state.shadow.activeContext === ctx) {
      stopShadowCapture({ silent: false });
      return;
    }

    stopAllAudioLoops("shadowMic", { pauseOthers: true });
    if (state.isListening && state.recognition) {
      try {
        state.recognition.abort();
      } catch (_) {}
    }
    if (state.activeOneShotRec) {
      try {
        state.activeOneShotRec.abort();
      } catch (_) {}
      state.activeOneShotRec = null;
    }

    state.shadow.activeContext = ctx;
    state.shadow.isCapturing = true;
    state.shadow.isPureRecording = true;
    const sessionId = ++state.shadow.captureSessionId;
    syncShadowButtonsUI(ctx);

    const dom = getShadowDomSet(ctx);
    if (dom.resultRow && dom.statusText) {
      dom.resultRow.hidden = false;
      dom.statusText.textContent = "🎙️ 單獨錄音中，請念完後點擊「⏹ 停止錄音」（最多 10 秒）";
    }

    // Small delay allows Android audio HAL to finish releasing SpeechRecognition mic track
    await new Promise(function (resolve) { setTimeout(resolve, 160); });
    if (sessionId !== state.shadow.captureSessionId) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (sessionId !== state.shadow.captureSessionId) {
        stream.getTracks().forEach(function (t) { t.stop(); });
        return;
      }
      const mimeType = pickSupportedRecorderMimeType();
      const mr = mimeType ? new MediaRecorder(stream, { mimeType: mimeType }) : new MediaRecorder(stream);
      state.shadow.mediaStream = stream;
      state.shadow.mediaRecorder = mr;
      state.shadow.audioChunks = [];

      mr.ondataavailable = function (ev) {
        if (ev && ev.data && ev.data.size > 0) state.shadow.audioChunks.push(ev.data);
      };
      mr.onstop = function () {
        const chunks = state.shadow.audioChunks.slice();
        state.shadow.audioChunks = [];
        try {
          stream.getTracks().forEach(function (t) { t.stop(); });
        } catch (_) {}
        if (state.shadow.mediaStream === stream) state.shadow.mediaStream = null;
        state.shadow.isCapturing = false;
        state.shadow.isPureRecording = false;
        if (state.shadow.captureTimeoutId) {
          clearTimeout(state.shadow.captureTimeoutId);
          state.shadow.captureTimeoutId = null;
        }
        if (chunks.length > 0) {
          revokeShadowRecordingUrl();
          const finalType = mr.mimeType || mimeType || "audio/webm";
          const blob = new Blob(chunks, { type: finalType });
          state.shadow.recordingUrl = URL.createObjectURL(blob);
          state.shadow.recordingMimeType = finalType;
          if (dom.statusText) dom.statusText.textContent = "🎧 錄音完成！點擊「聽聽看我剛剛念的聲音」自檢發音";
          showToast("🎧 本機錄音完成，可立即回播聽聽看！", "success");
        }
        syncShadowButtonsUI("card");
        syncShadowButtonsUI("modal");
      };
      mr.onerror = function () {
        stopShadowCapture({ silent: true });
        showToast("麥克風錄音未成功，請確認瀏覽器麥克風權限", "warn");
      };

      mr.start();
      state.shadow.captureTimeoutId = setTimeout(function () {
        if (sessionId === state.shadow.captureSessionId && state.shadow.isPureRecording) {
          stopShadowCapture({ silent: false });
        }
      }, 10000);
    } catch (_) {
      stopShadowCapture({ silent: true });
      showToast("無法存取麥克風進行錄音，請檢查裝置權限", "warn");
    }
  }

  function evaluateShadowAttempt(ctx, targetEn, targetZh, spokenText) {
    const dom = getShadowDomSet(ctx);
    const result = compareShadowWords(targetEn, spokenText);
    state.shadow.lastResultByCtx[ctx] = result;

    renderShadowTokens(dom.tokensEl, targetEn, result);
    if (dom.resultRow) dom.resultRow.hidden = false;
    if (dom.recognizedText) dom.recognizedText.textContent = result.spokenText || "（未辨識到有效單字）";
    if (dom.scoreBadge) {
      dom.scoreBadge.textContent =
        (result.passed ? "✅ 通關 " : "⚠️ 加強 ") +
        result.hitCount +
        " / " +
        result.totalWords +
        " (" +
        result.accuracy +
        "%)";
      dom.scoreBadge.className = "badge " + (result.passed ? "badge-green" : "badge-amber");
    }

    if (result.passed) {
      if (dom.statusText) {
        dom.statusText.textContent = "🎉 發音清晰流暢！可按「🔊 原音」或「🎧 聽聽看我剛剛念的聲音」比較";
      }
      showToast("🎉 跟讀命中率 " + result.accuracy + "%！念得超棒！", "success");
      if (ctx === "modal" && typeof state.shadow.modalOnPassed === "function") {
        state.shadow.modalOnPassed(result);
      }
    } else {
      const missStr = result.missedWords.slice(0, 5).join(", ");
      if (dom.statusText) {
        dom.statusText.textContent =
          "🔥 橘紅字（" + (missStr || "部分單字") + "）未完全對上，已自動收錄進「待加強／弱點複習」";
      }
      recordWeaknessItem(targetEn, {
        zh: targetZh,
        source: "shadow",
        missedWords: result.missedWords,
        lastAccuracy: result.accuracy,
        note: "🎤 跟讀命中 " + result.accuracy + "%" + (missStr ? "（待加強：" + missStr + "）" : "")
      });
      showToast("🔥 已標出漏詞並自動加入「待加強／弱點複習」", "warn");
    }
    syncShadowButtonsUI(ctx);
  }

  function startShadowComparison(ctx) {
    if (state.shadow.isCapturing && state.shadow.activeContext === ctx) {
      stopShadowCapture({ silent: false });
      return;
    }

    const target = getShadowTargetForCtx(ctx);
    if (!target.en) {
      showToast("目前沒有可跟讀的英文內容", "warn");
      return;
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      speakQuick(target.en, "en-US");
      showToast("此瀏覽器不支援語音辨識，已為您示範標準發音", "warn");
      return;
    }

    stopAllAudioLoops("shadowMic", { pauseOthers: true });
    if (state.isListening && state.recognition) {
      try {
        state.recognition.abort();
      } catch (_) {}
    }
    if (state.activeOneShotRec) {
      try {
        state.activeOneShotRec.abort();
      } catch (_) {}
      state.activeOneShotRec = null;
    }

    state.shadow.activeContext = ctx;
    state.shadow.isCapturing = true;
    state.shadow.isPureRecording = false;
    const sessionId = ++state.shadow.captureSessionId;
    const startedAtMs = Date.now();
    let gotFinalResult = false;
    let combinedTranscript = "";

    const dom = getShadowDomSet(ctx);
    renderShadowTokens(dom.tokensEl, target.en, null);
    if (dom.resultRow) dom.resultRow.hidden = false;
    if (dom.scoreBadge) {
      dom.scoreBadge.textContent = "🎙️ 聆聽比對中...";
      dom.scoreBadge.className = "badge badge-cyan";
    }
    if (dom.recognizedText) dom.recognizedText.textContent = "請朗讀上方英文句子...";
    if (dom.statusText) dom.statusText.textContent = "🎤 正在收音與比對發音中...";
    syncShadowButtonsUI(ctx);

    const launchRecognition = function (allowConcurrentRecorder) {
      if (sessionId !== state.shadow.captureSessionId) return;
      const rec = new SpeechRec();
      state.shadow.rec = rec;
      rec.lang = "en-US";
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onresult = function (ev) {
        if (sessionId !== state.shadow.captureSessionId) return;
        let text = "";
        let isFinalAny = false;
        for (let i = 0; i < ev.results.length; i += 1) {
          if (ev.results[i] && ev.results[i][0]) {
            text += ev.results[i][0].transcript + " ";
          }
          if (ev.results[i] && ev.results[i].isFinal) isFinalAny = true;
        }
        combinedTranscript = text.trim();
        if (combinedTranscript && dom.recognizedText) {
          dom.recognizedText.textContent = combinedTranscript;
        }
        if (isFinalAny && combinedTranscript) {
          gotFinalResult = true;
          stopShadowCapture({ silent: false });
          evaluateShadowAttempt(ctx, target.en, target.zh, combinedTranscript);
        }
      };

      rec.onerror = function (ev) {
        if (sessionId !== state.shadow.captureSessionId) return;
        const errCode = ev && ev.error ? ev.error : "";
        const elapsed = Date.now() - startedAtMs;
        // Android microphone contention guard: if MediaRecorder blocked SpeechRecognition, release & degrade gracefully
        if (
          allowConcurrentRecorder &&
          !gotFinalResult &&
          elapsed < 2200 &&
          (errCode === "audio-capture" || errCode === "aborted")
        ) {
          state.shadow.concurrentBlocked = true;
          releaseShadowMediaStreams();
          if (dom.statusText) {
            dom.statusText.textContent = "📱 裝置無法同時錄音與辨識，已自動切換為純語音辨識（麥克風未鎖死）";
          }
          syncShadowButtonsUI(ctx);
          setTimeout(function () {
            if (sessionId === state.shadow.captureSessionId && state.shadow.isCapturing) {
              launchRecognition(false);
            }
          }, 180);
          return;
        }

        if (combinedTranscript && !gotFinalResult) {
          gotFinalResult = true;
          stopShadowCapture({ silent: false });
          evaluateShadowAttempt(ctx, target.en, target.zh, combinedTranscript);
          return;
        }
        stopShadowCapture({ silent: true });
        if (dom.statusText) {
          dom.statusText.textContent = "⚠️ 未偵測到清晰英文語音（" + (errCode || "請再試一次") + "）";
        }
        showToast("未偵測到清晰語音，請再按一次重念", "warn");
      };

      rec.onend = function () {
        if (sessionId !== state.shadow.captureSessionId) return;
        if (state.shadow.rec !== rec) return;
        if (!gotFinalResult && combinedTranscript) {
          gotFinalResult = true;
          stopShadowCapture({ silent: false });
          evaluateShadowAttempt(ctx, target.en, target.zh, combinedTranscript);
        } else if (state.shadow.isCapturing) {
          stopShadowCapture({ silent: false });
        }
      };

      try {
        rec.start();
        if (allowConcurrentRecorder && !state.shadow.concurrentBlocked) {
          tryAttachShadowRecorder(sessionId, ctx);
        }
      } catch (_) {
        stopShadowCapture({ silent: true });
        showToast("麥克風啟動忙碌中，請稍候再試一次", "warn");
      }
    };

    launchRecognition(!state.shadow.concurrentBlocked);
  }

  function openShadowPracticeModal(targetEn, targetZh, options) {
    const cleanEn = String(targetEn || "").trim();
    if (!cleanEn) {
      showToast("目前沒有可挑戰的英文句子", "warn");
      return;
    }
    if (state.isFollowFullscreen) {
      toggleFollowFullscreen(false);
    }
    stopAllAudioLoops("shadowModalOpen", { pauseOthers: true });

    state.shadow.modalTargetEn = cleanEn;
    state.shadow.modalTargetZh = String(targetZh || "").trim();
    state.shadow.modalOnPassed = options && typeof options.onPassed === "function" ? options.onPassed : null;
    state.shadow.lastResultByCtx.modal = null;

    if ($("shadowModalTitle")) {
      $("shadowModalTitle").textContent =
        (options && options.title) || "🎤 逐字比對跟讀與錄音自檢";
    }
    const dom = getShadowDomSet("modal");
    renderShadowTokens(dom.tokensEl, cleanEn, null);
    if (dom.zhEl) dom.zhEl.textContent = state.shadow.modalTargetZh;
    if (dom.resultRow) dom.resultRow.hidden = true;
    syncShadowButtonsUI("modal");

    openModal("shadowPracticeModal");
    if (options && options.autoSpeak) {
      speakQuick(cleanEn, "en-US");
    }
  }

  function closeShadowPracticeModal() {
    stopShadowCapture({ silent: true });
    stopShadowPlayback();
    closeModal("shadowPracticeModal");
  }

  // =========================================================================
  // v013B Auto-Collection & Weakness Review Loop
  // =========================================================================
  function saveScenarioWeaknessesToLocal(scenario) {
    if (!scenario) return;
    if (scenario.source === "builtin") {
      saveBuiltinOverrides();
    } else {
      saveCustomScenarios();
    }
  }

  function recordWeaknessItem(targetEn, info) {
    const scenario = getActiveScenario();
    const lib = window.ScenarioLibrary;
    const cleanEn = String(targetEn || "").trim();
    if (!scenario || !cleanEn) return null;

    if (!Array.isArray(scenario.weaknesses)) {
      scenario.weaknesses = [];
    }

    const key = lib && typeof lib.normalizeWeaknessKey === "function"
      ? lib.normalizeWeaknessKey(cleanEn)
      : cleanEn.toLowerCase().trim();
    if (!key) return null;

    // If user triggers a fresh miss or correction, allow it back into active weaknesses
    markWeaknessKeyRemoved(scenario.id, key, false);

    const now = formatNow();
    const incoming = lib && typeof lib.normalizeWeaknessItem === "function"
      ? lib.normalizeWeaknessItem({
          id: "wk_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          en: cleanEn,
          zh: (info && info.zh) || "",
          note: (info && info.note) || "",
          source: (info && info.source) || "shadow",
          missedWords: (info && info.missedWords) || [],
          failCount: 1,
          lastAccuracy: info && typeof info.lastAccuracy === "number" ? info.lastAccuracy : null,
          addedAt: now
        })
      : null;
    if (!incoming) return null;

    const existingIdx = scenario.weaknesses.findIndex(function (w) {
      const wk = lib && typeof lib.normalizeWeaknessKey === "function"
        ? lib.normalizeWeaknessKey(w.en)
        : String(w.en || "").toLowerCase().trim();
      return wk === key;
    });

    if (existingIdx >= 0) {
      const prev = scenario.weaknesses[existingIdx];
      scenario.weaknesses[existingIdx] = Object.assign({}, prev, {
        zh: incoming.zh || prev.zh,
        note: incoming.note || prev.note,
        source: incoming.source || prev.source,
        missedWords: incoming.missedWords.length ? incoming.missedWords : prev.missedWords,
        failCount: (prev.failCount || 1) + 1,
        lastAccuracy: incoming.lastAccuracy !== null ? incoming.lastAccuracy : prev.lastAccuracy,
        addedAt: now
      });
    } else {
      scenario.weaknesses.unshift(incoming);
      scenario.weaknesses = scenario.weaknesses.slice(0, 80);
    }

    saveScenarioWeaknessesToLocal(scenario);
    renderWeaknessPanels();
    pushScenarioToCloud(scenario);
    return scenario.weaknesses[existingIdx >= 0 ? existingIdx : 0];
  }

  function removeWeaknessItem(weaknessId) {
    const scenario = getActiveScenario();
    const lib = window.ScenarioLibrary;
    if (!scenario || !Array.isArray(scenario.weaknesses)) return;
    const target = scenario.weaknesses.find(function (w) { return w.id === weaknessId; });
    if (!target) return;

    const key = lib && typeof lib.normalizeWeaknessKey === "function"
      ? lib.normalizeWeaknessKey(target.en)
      : String(target.en || "").toLowerCase().trim();
    markWeaknessKeyRemoved(scenario.id, key, true);

    scenario.weaknesses = scenario.weaknesses.filter(function (w) {
      return w.id !== weaknessId;
    });
    saveScenarioWeaknessesToLocal(scenario);
    renderWeaknessPanels();
    pushScenarioToCloud(scenario);
    showToast("✅ 已標記練熟並移出「待加強／弱點複習」", "success");
  }

  function renderWeaknessListInto(containerEl, list) {
    if (!containerEl) return;
    containerEl.innerHTML = "";
    if (!list.length) {
      containerEl.appendChild(
        createEl(
          "div",
          "weakness-empty",
          "目前此情境尚無待加強句子！當對話出現「✨ 更自然說法」或跟讀漏念字詞時，會自動收錄到這裡。"
        )
      );
      return;
    }

    list.forEach(function (item) {
      const card = createEl("div", "weakness-item-card");

      const top = createEl("div", "weakness-item-top");
      const srcText = item.source === "correction" ? "✨ 更自然說法" : "🎤 跟讀漏詞/弱點";
      top.appendChild(createEl("span", "badge badge-amber", srcText));
      const meta = [];
      if (item.failCount > 1) meta.push("累積 " + item.failCount + " 次");
      if (typeof item.lastAccuracy === "number") meta.push("上次 " + item.lastAccuracy + "%");
      if (item.addedAt) meta.push(item.addedAt);
      if (meta.length) {
        top.appendChild(createEl("span", "help-text", meta.join(" · ")));
      }
      card.appendChild(top);

      card.appendChild(createEl("div", "weakness-item-en", item.en));
      if (item.zh) {
        card.appendChild(createEl("div", "weakness-item-zh", item.zh));
      }
      if (item.note) {
        card.appendChild(createEl("div", "weakness-item-note", item.note));
      }

      const acts = createEl("div", "weakness-item-actions");
      const speakBtn = createEl("button", "btn btn-outline btn-sm", "🔊 聽發音");
      speakBtn.type = "button";
      speakBtn.addEventListener("click", function () {
        speakQuick(item.en, "en-US");
      });

      const challengeBtn = createEl("button", "btn btn-cyan btn-sm", "🎤 跟讀挑戰");
      challengeBtn.type = "button";
      challengeBtn.addEventListener("click", function () {
        openShadowPracticeModal(item.en, item.zh || item.note, {
          title: "🔥 弱點複習跟讀挑戰"
        });
      });

      const masteredBtn = createEl("button", "btn btn-green btn-sm", "✅ 已練熟移除");
      masteredBtn.type = "button";
      masteredBtn.addEventListener("click", function () {
        removeWeaknessItem(item.id);
      });

      acts.appendChild(speakBtn);
      acts.appendChild(challengeBtn);
      acts.appendChild(masteredBtn);
      card.appendChild(acts);
      containerEl.appendChild(card);
    });
  }

  function renderWeaknessPanels() {
    const scenario = getActiveScenario();
    const list = scenario && Array.isArray(scenario.weaknesses) ? scenario.weaknesses : [];
    const countText = list.length + " 句";

    if ($("chatWeaknessCountBadge")) {
      $("chatWeaknessCountBadge").textContent = countText;
    }
    if ($("cardWeaknessCountBadge")) {
      $("cardWeaknessCountBadge").textContent = countText;
    }
    renderWeaknessListInto($("chatWeaknessList"), list);
    renderWeaknessListInto($("cardWeaknessList"), list);
  }

  // =========================================================================
  // v014 Shared Scenario Card Appender, Tap-to-Lookup Popover, Chat Summary & Pattern Drill
  // =========================================================================
  function appendItemsToActiveScenario(rawItems) {
    const scenario = getActiveScenario();
    const lib = window.ScenarioLibrary;
    if (!scenario || !Array.isArray(rawItems) || !rawItems.length) {
      return { added: 0, skipped: 0 };
    }
    if (!Array.isArray(scenario.items)) scenario.items = [];

    const existingWords = new Set(
      scenario.items.map(function (it) {
        return String(it.word || "").toLowerCase().trim();
      })
    );

    const cleanInputItems =
      lib && typeof lib.sanitizeAndRankScenarioItems === "function"
        ? lib.sanitizeAndRankScenarioItems(rawItems, {
            title: scenario.title,
            category: scenario.category,
            sortByRelevance: false,
            prefix: scenario.id.slice(0, 8)
          })
        : rawItems;

    let added = 0;
    let skipped = 0;
    cleanInputItems.forEach(function (raw, idx) {
      const candidate =
        lib && typeof lib.normalizeItem === "function"
          ? lib.normalizeItem(raw, scenario.items.length + idx, scenario.id.slice(0, 8))
          : null;
      if (!candidate || !candidate.word) return;
      const key = candidate.word.toLowerCase().trim();
      if (existingWords.has(key)) {
        skipped += 1;
        return;
      }
      existingWords.add(key);
      scenario.items.push(candidate);
      added += 1;
    });

    if (added > 0) {
      if (scenario.source === "builtin") {
        saveBuiltinOverrides();
      } else {
        saveCustomScenarios();
      }
      renderScenarioBar();
      renderFlashcardSection();
      if (state.altLoop.status === "idle") {
        buildAltLoopQueue();
        renderAltLoopUI();
      }
      if (state.player.status === "idle") {
        rebuildPlayerQueue();
      }
      pushScenarioToCloud(scenario);
    }
    return { added: added, skipped: skipped };
  }

  const COMMON_MINI_DICT = {
    menu: { p: "/ˈmɛnjuː/", zh: "菜單" },
    order: { p: "/ˈɔːrdər/", zh: "點餐；訂單" },
    water: { p: "/ˈwɔːtər/", zh: "水" },
    coffee: { p: "/ˈkɔːfi/", zh: "咖啡" },
    tea: { p: "/tiː/", zh: "茶" },
    bill: { p: "/bɪl/", zh: "帳單" },
    check: { p: "/tʃɛk/", zh: "帳單；檢查" },
    please: { p: "/pliːz/", zh: "請；麻煩" },
    thank: { p: "/θæŋk/", zh: "感謝" },
    thanks: { p: "/θæŋks/", zh: "謝謝" },
    excuse: { p: "/ɪkˈskjuːz/", zh: "不好意思；借過" },
    station: { p: "/ˈsteɪʃən/", zh: "車站" },
    turn: { p: "/tɜːrn/", zh: "轉彎；輪到" },
    left: { p: "/lɛft/", zh: "左邊" },
    right: { p: "/raɪt/", zh: "右邊；正確的" },
    straight: { p: "/streɪt/", zh: "直走；筆直地" },
    corner: { p: "/ˈkɔːrnər/", zh: "轉角、街角" },
    minutes: { p: "/ˈmɪnɪts/", zh: "分鐘" },
    walk: { p: "/wɔːk/", zh: "走路" },
    hungry: { p: "/ˈhʌŋɡri/", zh: "肚子餓的" },
    tired: { p: "/ˈtaɪərd/", zh: "疲倦的" },
    happy: { p: "/ˈhæpi/", zh: "開心的" },
    brush: { p: "/brʌʃ/", zh: "刷（牙／頭髮）" },
    teeth: { p: "/tiːθ/", zh: "牙齒" },
    wash: { p: "/wɑːʃ/", zh: "洗" },
    hands: { p: "/hændz/", zh: "雙手" },
    shoes: { p: "/ʃuːz/", zh: "鞋子" },
    toys: { p: "/tɔɪz/", zh: "玩具" },
    sleep: { p: "/sliːp/", zh: "睡覺" },
    bed: { p: "/bɛd/", zh: "床" },
    breakfast: { p: "/ˈbrɛkfəst/", zh: "早餐" },
    lunch: { p: "/lʌntʃ/", zh: "午餐" },
    dinner: { p: "/ˈdɪnər/", zh: "晚餐" },
    salad: { p: "/ˈsæləd/", zh: "沙拉" },
    chicken: { p: "/ˈtʃɪkɪn/", zh: "雞肉" },
    price: { p: "/praɪs/", zh: "價格" },
    size: { p: "/saɪz/", zh: "尺寸" },
    color: { p: "/ˈkʌlər/", zh: "顏色" },
    card: { p: "/kɑːrd/", zh: "卡片；信用卡" },
    cash: { p: "/kæʃ/", zh: "現金" },
    bag: { p: "/bæɡ/", zh: "袋子、提袋" },
    receipt: { p: "/rɪˈsiːt/", zh: "收據、發票" },
    slowly: { p: "/ˈsloʊli/", zh: "慢慢地" },
    again: { p: "/əˈɡɛn/", zh: "再一次" },
    help: { p: "/hɛlp/", zh: "幫忙、協助" },
    need: { p: "/niːd/", zh: "需要" },
    want: { p: "/wɑːnt/", zh: "想要" },
    would: { p: "/wʊd/", zh: "（禮貌語氣）想要／願意" },
    could: { p: "/kʊd/", zh: "（禮貌請求）可以…嗎" },
    where: { p: "/wɛr/", zh: "在哪裡" },
    special: { p: "/ˈspɛʃəl/", zh: "特餐；特別的" },
    delicious: { p: "/dɪˈlɪʃəs/", zh: "美味的、好吃的" },
    careful: { p: "/ˈkɛrfəl/", zh: "小心的" },
    share: { p: "/ʃɛr/", zh: "分享" },
    breath: { p: "/brɛθ/", zh: "呼吸" },
    sweet: { p: "/swiːt/", zh: "甜美的；貼心的" },
    sweetie: { p: "/ˈswiːti/", zh: "寶貝、親愛的" },
    dreams: { p: "/driːmz/", zh: "夢" },
    practice: { p: "/ˈpræktɪs/", zh: "練習" },
    naturally: { p: "/ˈnætʃərəli/", zh: "自然地、道地地" },
    welcome: { p: "/ˈwɛlkəm/", zh: "歡迎" },
    ready: { p: "/ˈrɛdi/", zh: "準備好的" },
    together: { p: "/təˈɡɛðər/", zh: "一起" },
    rinse: { p: "/rɪns/", zh: "漱口；沖洗" },
    mouth: { p: "/maʊθ/", zh: "嘴巴" },
    table: { p: "/ˈteɪbəl/", zh: "餐桌；桌子" },
    backpack: { p: "/ˈbækpæk/", zh: "書包、背包" },
    umbrella: { p: "/ʌmˈbrɛlə/", zh: "雨傘" },
    library: { p: "/ˈlaɪbreri/", zh: "圖書館" },
    weather: { p: "/ˈwɛðər/", zh: "天氣" },
    playground: { p: "/ˈpleɪɡraʊnd/", zh: "操場、遊戲場" },
    favorite: { p: "/ˈfeɪvərɪt/", zh: "最喜歡的" },
    vegetables: { p: "/ˈvɛdʒtəbəlz/", zh: "蔬菜、青菜" },
    fruit: { p: "/fruːt/", zh: "水果" },
    proud: { p: "/praʊd/", zh: "驕傲的、以…為榮" },
    awesome: { p: "/ˈɔːsəm/", zh: "超棒的" },
    napkins: { p: "/ˈnæpkɪnz/", zh: "餐巾紙" },
    change: { p: "/tʃeɪndʒ/", zh: "零錢；改變" },
    ice: { p: "/aɪs/", zh: "冰塊" },
    hot: { p: "/hɑːt/", zh: "熱的" },
    cold: { p: "/koʊld/", zh: "冰的、冷的" },
    big: { p: "/bɪɡ/", zh: "大的" },
    small: { p: "/smɔːl/", zh: "小的" }
  };

  function lookupWordLocal(rawWord, sentenceEn, sentenceZh, bubbleVocab) {
    const clean = String(rawWord || "").trim();
    const lower = clean.toLowerCase().replace(/^'+|'+$/g, "");
    const singular = lower.endsWith("s") && lower.length > 3 ? lower.slice(0, -1) : lower;

    // 1. Check bubble vocab first
    if (Array.isArray(bubbleVocab)) {
      const hitV = bubbleVocab.find(function (v) {
        const vw = String((v && v.word) || "").toLowerCase();
        return vw === lower || vw.split(/\s+/).includes(lower);
      });
      if (hitV) {
        return {
          word: clean,
          phonetic: hitV.phonetic || (COMMON_MINI_DICT[lower] && COMMON_MINI_DICT[lower].p) || "",
          meaningZh: hitV.meaningZh || hitV.meaning || "對話重點詞彙",
          exampleEn: sentenceEn || "",
          exampleZh: sentenceZh || ""
        };
      }
    }

    // 2. Check active scenario & all scenarios items
    const active = getActiveScenario();
    const pool = (active ? active.items || [] : []).concat(
      state.scenarios.reduce(function (acc, sc) {
        return sc && sc !== active ? acc.concat(sc.items || []) : acc;
      }, [])
    );
    const hitItem = pool.find(function (it) {
      const iw = String((it && it.word) || "").toLowerCase();
      return iw === lower || iw === singular || iw.split(/\s+/).includes(lower);
    });
    if (hitItem) {
      return {
        word: clean,
        phonetic: hitItem.phonetic || (COMMON_MINI_DICT[lower] && COMMON_MINI_DICT[lower].p) || "",
        meaningZh:
          hitItem.word.toLowerCase() === lower
            ? hitItem.meaningZh
            : (COMMON_MINI_DICT[lower] && COMMON_MINI_DICT[lower].zh) ||
              (hitItem.meaningZh + "（出自：" + hitItem.word + "）"),
        exampleEn: sentenceEn || hitItem.exampleEn || "",
        exampleZh: sentenceZh || hitItem.exampleZh || ""
      };
    }

    // 3. Built-in high-frequency mini-dictionary
    const dictHit = COMMON_MINI_DICT[lower] || COMMON_MINI_DICT[singular];
    if (dictHit) {
      return {
        word: clean,
        phonetic: dictHit.p || "",
        meaningZh: dictHit.zh,
        exampleEn: sentenceEn || "",
        exampleZh: sentenceZh || ""
      };
    }

    // 4. Context fallback (zero forced API cost)
    return {
      word: clean,
      phonetic: "",
      meaningZh: sentenceZh
        ? "對話實用詞彙｜句意參考：" + sentenceZh
        : "對話實用詞彙（可點下方加入本情境字卡持續練習）",
      exampleEn: sentenceEn || "",
      exampleZh: sentenceZh || ""
    };
  }

  function closeWordPopover() {
    const pop = $("wordLookupPopover");
    if (pop) pop.hidden = true;
    state.wordPopover.anchorEl = null;
  }

  function openWordPopover(anchorEl, rawWord, sentenceEn, sentenceZh, bubbleVocab) {
    const pop = $("wordLookupPopover");
    if (!pop || !anchorEl || !rawWord) return;

    const info = lookupWordLocal(rawWord, sentenceEn, sentenceZh, bubbleVocab);
    state.wordPopover = Object.assign({}, info, { anchorEl: anchorEl });

    if ($("wordPopoverWord")) $("wordPopoverWord").textContent = info.word;
    if ($("wordPopoverPhonetic")) {
      $("wordPopoverPhonetic").textContent = info.phonetic || "";
      $("wordPopoverPhonetic").hidden = !info.phonetic;
    }
    if ($("wordPopoverMeaning")) $("wordPopoverMeaning").textContent = info.meaningZh;

    const active = getActiveScenario();
    const alreadyInScenario = Boolean(
      active &&
        (active.items || []).some(function (it) {
          return String(it.word || "").toLowerCase() === info.word.toLowerCase();
        })
    );
    if ($("wordPopoverAddCardBtn")) {
      $("wordPopoverAddCardBtn").textContent = alreadyInScenario ? "✅ 已在本情境字卡" : "➕ 收入本情境字卡";
      $("wordPopoverAddCardBtn").disabled = alreadyInScenario;
    }

    pop.hidden = false;
    pop.style.left = "12px";
    pop.style.top = "12px";

    const rect = anchorEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const vw = window.innerWidth || 375;
    const vh = window.innerHeight || 812;
    const margin = 12;

    let left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(margin, Math.min(vw - popRect.width - margin, left));

    let top = rect.bottom + 8;
    if (top + popRect.height > vh - margin) {
      top = Math.max(margin, rect.top - popRect.height - 8);
    }

    pop.style.left = Math.round(left) + "px";
    pop.style.top = Math.round(top) + "px";
  }

  function renderTappableEnglishText(containerEl, text, sentenceZh, bubbleVocab) {
    if (!containerEl) return;
    const content = String(text || "");
    containerEl.innerHTML = "";
    const regex = /([A-Za-z]+(?:['’\-][A-Za-z]+)*)|([^A-Za-z]+)/g;
    let m;
    while ((m = regex.exec(content)) !== null) {
      if (m[1]) {
        const wordStr = m[1];
        const span = document.createElement("span");
        span.className = "tap-word";
        span.setAttribute("role", "button");
        span.setAttribute("tabindex", "0");
        span.title = "點擊查單字發音與收入字卡";
        span.textContent = wordStr;
        const handleOpen = function (ev) {
          ev.stopPropagation();
          openWordPopover(span, wordStr, content, sentenceZh, bubbleVocab);
        };
        span.addEventListener("click", handleOpen);
        span.addEventListener("keydown", function (ev) {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            handleOpen(ev);
          }
        });
        containerEl.appendChild(span);
      } else if (m[2]) {
        containerEl.appendChild(document.createTextNode(m[2]));
      }
    }
  }

  // =========================================================================
  // v014 Post-Chat 3-5 Key Sentence Summary Card (Zero Extra API)
  // =========================================================================
  function buildChatSummaryItems() {
    const collected = [];
    const seen = new Set();
    const pushItem = function (en, zh, note) {
      const cleanEn = String(en || "").trim();
      if (!cleanEn || cleanEn.length < 4) return;
      const key = cleanEn.toLowerCase().replace(/[^a-z0-9\s]+/g, "").replace(/\s+/g, " ").trim();
      if (!key || seen.has(key)) return;
      seen.add(key);
      collected.push({
        word: cleanEn,
        meaningZh: String(zh || "本次對話實用句型").trim(),
        exampleEn: cleanEn,
        exampleZh: String(zh || "本次對話實用句型").trim(),
        partOfSpeech: "sentence",
        note: note || "📋 對話小結句型"
      });
    };

    const history = Array.isArray(state.chatHistory) ? state.chatHistory : [];
    // 1. Prioritize gentle corrections (highest learning leverage)
    history.forEach(function (msg) {
      if (msg && msg.role === "user" && msg.correction && msg.correction.betterEn) {
        pushItem(msg.correction.betterEn, msg.correction.reasonZh || "更自然的表達說法", "✨ 更自然說法");
      }
    });

    // 2. Prioritize Chinese rescue replies & recent AI replies / examples
    for (let i = history.length - 1; i >= 0 && collected.length < 5; i -= 1) {
      const msg = history[i];
      if (!msg || msg.role !== "ai" || !msg.structured) continue;
      const d = ensureStructuredResponse(msg.structured);
      if (d.isZhRescue && d.replyEn) {
        pushItem(d.replyEn, d.replyZh, "🇹🇼➔🇺🇸 卡詞救命句");
      }
    }

    for (let i = history.length - 1; i >= 0 && collected.length < 5; i -= 1) {
      const msg = history[i];
      if (!msg || msg.role !== "ai" || !msg.structured) continue;
      const d = ensureStructuredResponse(msg.structured);
      if (d.replyEn && d.replyEn.indexOf("Welcome! Tap the microphone") === -1) {
        pushItem(d.replyEn, d.replyZh, "💬 對話重點回覆");
      }
      if (collected.length < 5 && d.exampleEn) {
        pushItem(d.exampleEn, d.exampleZh, "💬 對話延伸例句");
      }
    }

    // 3. Top up to at least 3 items from active scenario if chat just started
    const active = getActiveScenario();
    if (collected.length < 3 && active && Array.isArray(active.items)) {
      active.items.forEach(function (it) {
        if (collected.length < 5 && it && (it.exampleEn || it.word)) {
          pushItem(it.exampleEn || it.word, it.exampleZh || it.meaningZh, "📌 情境核心句型");
        }
      });
    }

    return collected.slice(0, 5);
  }

  function openChatSummaryCard() {
    const card = $("chatSummaryCard");
    const listEl = $("chatSummaryList");
    if (!card || !listEl) return;

    const items = buildChatSummaryItems();
    state.chatSummaryItems = items;
    listEl.innerHTML = "";

    items.forEach(function (it, idx) {
      const row = createEl("div", "chat-summary-item");
      row.appendChild(createEl("div", "chat-summary-en", (idx + 1) + ". " + it.word));
      row.appendChild(createEl("div", "chat-summary-zh", it.meaningZh));

      const acts = createEl("div", "chat-summary-item-actions");
      const spkBtn = createEl("button", "btn btn-outline btn-sm", "🔊 發音");
      spkBtn.type = "button";
      spkBtn.addEventListener("click", function () {
        speakQuick(it.word, "en-US");
      });
      const shBtn = createEl("button", "btn btn-cyan btn-sm", "🎤 跟讀");
      shBtn.type = "button";
      shBtn.addEventListener("click", function () {
        openShadowPracticeModal(it.word, it.meaningZh, { title: "📋 重點句型跟讀挑戰" });
      });
      acts.appendChild(spkBtn);
      acts.appendChild(shBtn);
      row.appendChild(acts);
      listEl.appendChild(row);
    });

    card.hidden = false;
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function saveChatSummaryToScenario() {
    const items = state.chatSummaryItems || [];
    if (!items.length) {
      showToast("目前沒有可儲存的小結句型", "warn");
      return;
    }
    const res = appendItemsToActiveScenario(items);
    if (res.added > 0) {
      showToast("💾 已將 " + res.added + " 句重點句型存入本情境字卡並同步雲端！", "success");
    } else {
      showToast("這 " + items.length + " 句皆已存在於本情境字卡中囉！", "warn");
    }
  }

  // =========================================================================
  // v014 Core Pattern Substitution Rapid-Fire Drill (Muscle Memory)
  // =========================================================================
  const UNIVERSAL_PATTERN_SETS = [
    {
      name: "點餐萬用句型",
      before: "Can I get ",
      after: ", please?",
      rounds: [
        { slotEn: "a cup of water", promptZh: "一杯水" },
        { slotEn: "an iced coffee", promptZh: "一杯冰咖啡" },
        { slotEn: "the menu", promptZh: "菜單" },
        { slotEn: "some extra napkins", promptZh: "多一點餐巾紙" },
        { slotEn: "the bill", promptZh: "帳單（結帳）" }
      ]
    },
    {
      name: "問路找地點句型",
      before: "Excuse me, where is ",
      after: "?",
      rounds: [
        { slotEn: "the train station", promptZh: "火車站" },
        { slotEn: "the restroom", promptZh: "洗手間" },
        { slotEn: "the bus stop", promptZh: "公車站" },
        { slotEn: "the nearest coffee shop", promptZh: "最近的咖啡店" },
        { slotEn: "the exit", promptZh: "出口" }
      ]
    },
    {
      name: "禮貌請求句型",
      before: "Could you help me ",
      after: ", please?",
      rounds: [
        { slotEn: "find this item", promptZh: "找這個商品" },
        { slotEn: "check the price", promptZh: "確認價格" },
        { slotEn: "take a photo", promptZh: "拍張照" },
        { slotEn: "carry this bag", promptZh: "提這個袋子" }
      ]
    }
  ];

  function buildPatternDrillSetsForScenario(scenario) {
    const sets = [];
    if (scenario && Array.isArray(scenario.items) && scenario.items.length >= 4) {
      const sampleItems = scenario.items.slice(0, 5);
      const isActionList = sampleItems.filter(function (it) {
        return /\s/.test(String(it.word || "").trim());
      }).length >= 3;

      if (isActionList) {
        sets.push({
          name: scenario.title + " · 核心行動句型",
          before: "Remember to ",
          after: " right now.",
          rounds: sampleItems.map(function (it) {
            const cleanWord = String(it.word || "").replace(/^time to\s+/i, "").trim();
            return {
              slotEn: cleanWord,
              promptZh: it.meaningZh || cleanWord
            };
          })
        });
      } else {
        sets.push({
          name: scenario.title + " · 核心生活句型",
          before: "I really need ",
          after: " today.",
          rounds: sampleItems.map(function (it) {
            const w = String(it.word || "").trim();
            const needsArt = /^[a-z]+$/i.test(w) && !/s$/i.test(w);
            return {
              slotEn: needsArt ? "the " + w : w,
              promptZh: it.meaningZh || w
            };
          })
        });
      }
    }

    UNIVERSAL_PATTERN_SETS.forEach(function (u) {
      sets.push(u);
    });
    return sets;
  }

  function getCurrentPatternRound() {
    const sets = state.patternDrill.sets || [];
    if (!sets.length) return null;
    const setObj = sets[state.patternDrill.setIdx % sets.length];
    if (!setObj || !setObj.rounds || !setObj.rounds.length) return null;
    const r = setObj.rounds[state.patternDrill.roundIdx % setObj.rounds.length];
    const fullEn = (setObj.before || "") + r.slotEn + (setObj.after || "");
    return {
      setObj: setObj,
      round: r,
      fullEn: fullEn,
      roundNum: (state.patternDrill.roundIdx % setObj.rounds.length) + 1,
      totalRounds: setObj.rounds.length
    };
  }

  function initPatternDrillForActiveScenario() {
    const active = getActiveScenario();
    state.patternDrill.sets = buildPatternDrillSetsForScenario(active);
    state.patternDrill.setIdx = 0;
    state.patternDrill.roundIdx = 0;
    state.patternDrill.revealed = false;
    renderPatternDrill();
  }

  function renderPatternDrill(comparisonResult) {
    const cur = getCurrentPatternRound();
    if (!cur) return;

    if ($("patternDrillProgressBadge")) {
      $("patternDrillProgressBadge").textContent =
        cur.setObj.name + " · 第 " + cur.roundNum + " / " + cur.totalRounds + " 題";
    }
    if ($("patternDrillTemplate")) {
      const tpl = $("patternDrillTemplate");
      tpl.innerHTML = "";
      tpl.appendChild(document.createTextNode(cur.setObj.before || ""));
      const slot = createEl("span", "pattern-drill-slot", state.patternDrill.revealed ? cur.round.slotEn : "______");
      tpl.appendChild(slot);
      tpl.appendChild(document.createTextNode(cur.setObj.after || ""));
    }
    if ($("patternDrillPromptZh")) {
      $("patternDrillPromptZh").textContent = "💡 請套入中文提示：「" + cur.round.promptZh + "」";
    }
    const tokensEl = $("patternDrillTokens");
    if (tokensEl) {
      if (comparisonResult) {
        tokensEl.hidden = false;
        renderShadowTokens(tokensEl, cur.fullEn, comparisonResult);
      } else if (state.patternDrill.revealed) {
        tokensEl.hidden = false;
        renderShadowTokens(tokensEl, cur.fullEn, null);
      } else {
        tokensEl.hidden = true;
      }
    }
    if ($("patternDrillResultRow") && !comparisonResult) {
      $("patternDrillResultRow").hidden = true;
    }
    if ($("patternDrillMicBtn")) {
      $("patternDrillMicBtn").classList.toggle("is-recording", state.patternDrill.isListening);
      $("patternDrillMicBtn").textContent = state.patternDrill.isListening ? "⏹ 停止收音" : "🎤 開口說整句";
    }
  }

  function stopPatternDrillSpeech() {
    state.patternDrill.sessionId += 1;
    state.patternDrill.isListening = false;
    if (state.patternDrill.rec) {
      const r = state.patternDrill.rec;
      state.patternDrill.rec = null;
      try {
        r.onresult = null;
        r.onerror = null;
        r.onend = null;
        r.abort();
      } catch (_) {}
    }
    if ($("patternDrillMicBtn")) {
      $("patternDrillMicBtn").classList.remove("is-recording");
      $("patternDrillMicBtn").textContent = "🎤 開口說整句";
    }
  }

  function startPatternDrillSpeech() {
    if (state.patternDrill.isListening) {
      stopPatternDrillSpeech();
      return;
    }
    const cur = getCurrentPatternRound();
    if (!cur) return;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      state.patternDrill.revealed = true;
      renderPatternDrill();
      speakQuick(cur.fullEn, "en-US");
      showToast("此瀏覽器不支援語音辨識，已為您示範完整句子發音", "warn");
      return;
    }

    stopAllAudioLoops("patternDrill", { pauseOthers: true });
    const sessionId = ++state.patternDrill.sessionId;
    state.patternDrill.isListening = true;
    const rec = new SpeechRec();
    state.patternDrill.rec = rec;
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalTranscript = "";
    let evaluated = false;

    if ($("patternDrillMicBtn")) {
      $("patternDrillMicBtn").classList.add("is-recording");
      $("patternDrillMicBtn").textContent = "⏹ 停止收音";
    }
    if ($("patternDrillResultRow")) $("patternDrillResultRow").hidden = false;
    if ($("patternDrillScoreBadge")) {
      $("patternDrillScoreBadge").textContent = "🎙️ 請念出完整句子...";
      $("patternDrillScoreBadge").className = "badge badge-cyan";
    }
    if ($("patternDrillRecognizedText")) $("patternDrillRecognizedText").textContent = "聆聽中...";
    if ($("patternDrillStatusText")) $("patternDrillStatusText").textContent = "";

    const finishEval = function (spoken) {
      if (evaluated) return;
      evaluated = true;
      stopPatternDrillSpeech();
      state.patternDrill.revealed = true;
      const result = compareShadowWords(cur.fullEn, spoken);
      renderPatternDrill(result);

      if ($("patternDrillResultRow")) $("patternDrillResultRow").hidden = false;
      if ($("patternDrillRecognizedText")) $("patternDrillRecognizedText").textContent = result.spokenText || "—";
      if ($("patternDrillScoreBadge")) {
        $("patternDrillScoreBadge").textContent =
          (result.passed ? "✅ 過關 " : "⚠️ 再練 ") +
          result.hitCount +
          " / " +
          result.totalWords +
          " (" +
          result.accuracy +
          "%)";
        $("patternDrillScoreBadge").className = "badge " + (result.passed ? "badge-green" : "badge-amber");
      }
      if (result.passed) {
        if ($("patternDrillStatusText")) $("patternDrillStatusText").textContent = "🎉 句型換字流暢過關！點「⏭ 換下一詞」繼續快問快答";
        showToast("⚡ 換字快問快答過關（" + result.accuracy + "%）！", "success");
      } else {
        if ($("patternDrillStatusText")) $("patternDrillStatusText").textContent = "🔥 已標出漏詞，可點「🔊 聽標準句」再說一次";
        recordWeaknessItem(cur.fullEn, {
          zh: cur.round.promptZh,
          source: "shadow",
          missedWords: result.missedWords,
          lastAccuracy: result.accuracy,
          note: "⚡ 句型換字快問快答命中 " + result.accuracy + "%"
        });
      }
    };

    rec.onresult = function (ev) {
      if (sessionId !== state.patternDrill.sessionId) return;
      let text = "";
      let isFinalAny = false;
      for (let i = 0; i < ev.results.length; i += 1) {
        if (ev.results[i] && ev.results[i][0]) text += ev.results[i][0].transcript + " ";
        if (ev.results[i] && ev.results[i].isFinal) isFinalAny = true;
      }
      finalTranscript = text.trim();
      if (finalTranscript && $("patternDrillRecognizedText")) {
        $("patternDrillRecognizedText").textContent = finalTranscript;
      }
      if (isFinalAny && finalTranscript) {
        finishEval(finalTranscript);
      }
    };
    rec.onerror = function () {
      if (sessionId !== state.patternDrill.sessionId) return;
      if (finalTranscript) {
        finishEval(finalTranscript);
      } else {
        stopPatternDrillSpeech();
        showToast("未偵測到清晰英文語音，請再按一次重試", "warn");
      }
    };
    rec.onend = function () {
      if (sessionId !== state.patternDrill.sessionId) return;
      if (!evaluated && finalTranscript) {
        finishEval(finalTranscript);
      } else {
        stopPatternDrillSpeech();
      }
    };
    try {
      rec.start();
    } catch (_) {
      stopPatternDrillSpeech();
      showToast("麥克風忙碌中，請稍候再試", "warn");
    }
  }

  function syncHandsFreeUI() {
    const btn = $("speakHandsFreeBtn");
    const banner = $("speakHandsFreeBanner");
    const on = Boolean(state.speak.handsFree);
    if (btn) {
      btn.textContent = on ? "📞 免持通話模式：開" : "🎙️ 手動說話模式";
      btn.className = "btn btn-sm speak-mode-toggle " + (on ? "btn-green is-handsfree" : "btn-outline");
    }
    if (banner) {
      banner.hidden = !on;
    }
  }

  function toggleHandsFreeMode(forceState) {
    const next = typeof forceState === "boolean" ? forceState : !state.speak.handsFree;
    state.speak.handsFree = next;
    clearHandsFreeTimers();
    syncHandsFreeUI();
    if (next) {
      showToast("📞 已開啟免持連續通話模式：AI 念完後會自動開麥，停頓約 1.5 秒自動送出", "success");
    } else {
      if (state.isListening && state.recognition) {
        try {
          state.recognition.stop();
        } catch (_) {}
      }
      showToast("🎙️ 已切換為手動按麥克風說話模式", "warn");
    }
  }

  function scheduleHandsFreeAutoListen() {
    clearHandsFreeTimers();
    if (!state.speak.handsFree || state.activeTab !== "chat" || !state.recognition) return;
    if (state.isListening) return;

    state.speak.handsFreeAutoOpenTimerId = setTimeout(function () {
      if (!state.speak.handsFree || state.activeTab !== "chat" || state.isListening) return;
      stopAllAudioLoops("mic", { pauseOthers: true });
      state.speak.handsFreeSubmittedThisTurn = false;
      state.recognition.interimResults = true;
      state.recognition.lang = ($("speechLangSelect") && $("speechLangSelect").value) || "en-US";
      try {
        state.recognition.start();
      } catch (_) {}
    }, 450);
  }

  function buildOfflineDialogueReply(userInput) {
    const scenario = getActiveScenario();
    const query = userInput.toLowerCase();

    if (scenario) {
      // 1. Score dialogue templates by keyword matches
      let bestDialogue = null;
      let bestScore = 0;

      (scenario.dialogues || []).forEach(function (dlg) {
        let score = 0;
        (dlg.keywords || []).forEach(function (kw) {
          if (kw && query.includes(String(kw).toLowerCase())) {
            score += 2;
          }
        });
        if (dlg.userPromptHint && userInput.includes(dlg.userPromptHint)) {
          score += 5;
        }
        if (score > bestScore) {
          bestScore = score;
          bestDialogue = dlg;
        }
      });

      if (bestDialogue && bestScore > 0) {
        return ensureStructuredResponse(bestDialogue, scenario.items[0] && scenario.items[0].word);
      }

      // 2. Match any vocabulary item in the active scenario (or all scenarios)
      const allItems = scenario.items.concat(
        state.scenarios.reduce(function (acc, s) {
          return acc.concat(s.items || []);
        }, [])
      );

      const matchedItem = allItems.find(function (it) {
        return (
          query.includes(it.word.toLowerCase()) ||
          it.meaningZh.includes(userInput) ||
          userInput.includes(it.meaningZh)
        );
      });

      if (matchedItem) {
        return ensureStructuredResponse(
          {
            replyEn: "Great question! You can say \"" + matchedItem.word + "\" (" + matchedItem.meaningZh + ").",
            replyZh: "很棒的提問！你可以這樣說：「" + matchedItem.word + "」（意思為：" + matchedItem.meaningZh + "）。",
            exampleEn: matchedItem.exampleEn,
            exampleZh: matchedItem.exampleZh,
            vocab: [
              {
                word: matchedItem.word,
                meaningZh: matchedItem.meaningZh,
                partOfSpeech: matchedItem.partOfSpeech
              }
            ]
          },
          matchedItem.word
        );
      }

      // 3. Fallback: pick an item from the active scenario to keep practice moving
      const pick =
        scenario.items[Math.floor(Math.random() * scenario.items.length)] ||
        (scenario.dialogues && scenario.dialogues[0]);

      if (pick && pick.replyEn) {
        return ensureStructuredResponse(pick);
      }
      if (pick) {
        return ensureStructuredResponse({
          replyEn:
            "In \"" +
            scenario.title +
            "\", a super handy phrase for \"" +
            userInput +
            "\" is: \"" +
            pick.word +
            "\".",
          replyZh:
            "在「" +
            scenario.title +
            "」情境中，回應「" +
            userInput +
            "」時很實用的一句是：「" +
            pick.word +
            "」（" +
            pick.meaningZh +
            "）。",
          exampleEn: pick.exampleEn,
          exampleZh: pick.exampleZh,
          vocab: [
            {
              word: pick.word,
              meaningZh: pick.meaningZh,
              partOfSpeech: pick.partOfSpeech
            }
          ]
        });
      }
    }

    return ensureStructuredResponse(null, "daily English");
  }

  async function callGeminiJson(promptText) {
    const apiKey = state.settings.geminiApiKey.trim();
    const model = state.settings.geminiModel || "gemini-2.5-flash";
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.6
        }
      })
    });

    if (!res.ok) {
      throw new Error("Gemini API HTTP " + res.status);
    }

    const data = await res.json();
    const text =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    if (!text) {
      throw new Error("Empty Gemini response");
    }

    const cleaned = text.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
    return JSON.parse(cleaned);
  }

  async function generateDialogueReply(userInput) {
    const scenario = getActiveScenario();
    const topicKey = state.speak.topicKey || "current";
    const preset = topicKey !== "current" ? SPEAK_PRESET_TOPICS[topicKey] : null;
    const scenarioTitle = preset ? preset.label : scenario ? scenario.title : "日常生活英文";
    const storySummary = scenario && scenario.storyBrief && scenario.storyBrief.summary ? scenario.storyBrief.summary : "";
    const isZhRescue = detectChineseRescueIntent(userInput);

    const prompt = [
      "You are an encouraging bilingual Speak-style English conversation partner for Traditional Chinese (Taiwan) learners.",
      "Active topic/scenario: " + scenarioTitle,
      storySummary ? ("Story context: " + storySummary) : "",
      isZhRescue
        ? "The user spoke/asked in Traditional Chinese because they forgot how to say it in English. Give the most natural spoken English sentence in replyEn, explain concisely in replyZh, and invite them to repeat it once to continue the conversation."
        : "Keep the conversation flowing naturally in 1-2 short spoken English sentences. If the learner's phrasing is slightly awkward, include gentleCorrection { betterEn, reasonZh } without scolding.",
      "User message: " + userInput,
      "Return ONLY valid JSON matching this exact structure:",
      "{",
      '  "replyEn": "natural English reply suitable for speaking aloud",',
      '  "replyZh": "Traditional Chinese translation of replyEn",',
      '  "exampleEn": "one practical extended English example sentence",',
      '  "exampleZh": "Traditional Chinese translation of exampleEn",',
      '  "vocab": [{"word": "key word or phrase", "meaningZh": "中文意思", "partOfSpeech": "noun/verb/phrase"}],',
      '  "gentleCorrection": null',
      "}"
    ]
      .filter(Boolean)
      .join("\n");

    // 1. Prefer GAS Cloud AI Relay (zero client-side API key required)
    if (getGasUrl()) {
      try {
        const gasRes = await gasPost({
          action: "chat",
          message: isZhRescue ? "[中文卡詞請問英文怎麼說] " + userInput : userInput,
          scenario: scenario ? window.ScenarioLibrary.toGasScenario(scenario) : null
        });
        const relayParsed =
          (gasRes && gasRes.reply && typeof gasRes.reply === "object" ? gasRes.reply : null) ||
          extractJsonFromRelay(gasRes);
        if (
          relayParsed &&
          (relayParsed.replyEn || relayParsed.enReply || relayParsed.replyZh || relayParsed.zhReply)
        ) {
          if (isZhRescue) relayParsed.isZhRescue = true;
          return ensureStructuredResponse(relayParsed);
        }
      } catch (_) {
        // Fallback to local API key or offline engine below
      }
    }

    // 2. Fallback to optional local Gemini API key if provided
    const apiKey = state.settings.geminiApiKey.trim();
    if (apiKey) {
      try {
        const parsed = await callGeminiJson(prompt);
        if (isZhRescue) parsed.isZhRescue = true;
        return ensureStructuredResponse(parsed);
      } catch (err) {
        showToast("Gemini 連線失敗，已自動切換為離線情境引擎 (" + err.message + ")", "warn");
      }
    }

    // 3. Offline built-in smart scenario / Chinese rescue engine
    if (isZhRescue) {
      return buildChineseRescueOffline(userInput);
    }
    return buildOfflineDialogueReply(userInput);
  }

  function addVocabToFavorites(vocabItem, exampleEn, exampleZh) {
    const word = String(vocabItem.word || "").trim();
    if (!word) return;

    const already = state.favorites.some(function (f) {
      return f.word.toLowerCase() === word.toLowerCase();
    });
    if (already) {
      showToast("「" + word + "」已經在自訂練習清單中", "warn");
      return;
    }

    state.favorites.push({
      id: "fav-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      word: word,
      phonetic: vocabItem.phonetic || "",
      partOfSpeech: vocabItem.partOfSpeech || "phrase",
      meaningZh: vocabItem.meaningZh || "重點單字",
      exampleEn: exampleEn || "Let us practice \"" + word + "\" today.",
      exampleZh: exampleZh || "我們今天來練習「" + word + "」。",
      tags: ["對話收藏"]
    });
    saveFavorites();
    renderFlashcardSection();
    showToast("已將「" + word + "」加入自訂練習清單 ★", "success");
  }

  function renderChatMessages() {
    const feed = $("chatMessages");
    if (!feed) return;
    feed.innerHTML = "";

    if (state.chatHistory.length === 0) {
      const scenario = getActiveScenario();
      const welcome = ensureStructuredResponse(
        scenario && scenario.dialogues && scenario.dialogues[0]
          ? scenario.dialogues[0]
          : {
              replyEn: "Welcome! Tap the microphone or type anything you want to practice in English.",
              replyZh: "歡迎使用！請點擊麥克風說話或輸入任何想練習的生活情境問題。",
              exampleEn: "Could you show me how to say this naturally in English?",
              exampleZh: "請問這句話用自然的英文怎麼說？",
              vocab: [
                { word: "naturally", meaningZh: "自然地、道地地", partOfSpeech: "adverb" },
                { word: "practice", meaningZh: "練習", partOfSpeech: "verb" }
              ]
            }
      );
      state.chatHistory.push({
        role: "ai",
        timestamp: formatNow(),
        structured: welcome
      });
    }

    state.chatHistory.forEach(function (msg) {
      if (msg.role === "user") {
        const bubble = createEl("div", "chat-bubble chat-bubble-user");
        const roleRow = createEl("div", "chat-role-label");
        roleRow.appendChild(createEl("span", "", "👤 你的提問 · " + (msg.timestamp || "")));
        bubble.appendChild(roleRow);
        bubble.appendChild(createEl("div", "", msg.text));

        if (msg.correction && msg.correction.betterEn) {
          const corrWrap = createEl("div", "speak-correction-wrap");
          const corrToggle = createEl("button", "speak-correction-toggle", "✨ 更自然說法");
          corrToggle.type = "button";

          const detail = createEl("div", "speak-correction-detail");
          detail.hidden = true;
          detail.appendChild(
            createEl("div", "speak-correction-reason", msg.correction.reasonZh || "這樣說會更道地自然喔！")
          );
          detail.appendChild(createEl("div", "speak-correction-better", "💬 " + msg.correction.betterEn));

          const acts = createEl("div", "speak-correction-actions");
          const listenBtn = createEl("button", "btn btn-outline btn-sm", "🔊 聽示範");
          listenBtn.type = "button";
          listenBtn.addEventListener("click", function () {
            speakQuick(msg.correction.betterEn, "en-US");
          });

          const retryBtn = createEl("button", "btn btn-amber btn-sm", "🎤 立即重念一遍");
          retryBtn.type = "button";
          retryBtn.addEventListener("click", function () {
            openShadowPracticeModal(msg.correction.betterEn, msg.correction.reasonZh, {
              title: "✨ 更自然說法跟讀對比",
              onPassed: function () {
                corrToggle.textContent = "✨ 已練習更自然說法 ✅";
              }
            });
          });

          acts.appendChild(listenBtn);
          acts.appendChild(retryBtn);
          detail.appendChild(acts);

          corrToggle.addEventListener("click", function () {
            detail.hidden = !detail.hidden;
          });

          corrWrap.appendChild(corrToggle);
          corrWrap.appendChild(detail);
          bubble.appendChild(corrWrap);
        }

        feed.appendChild(bubble);
        return;
      }

      const data = ensureStructuredResponse(msg.structured);
      const bubble = createEl("div", "chat-bubble chat-bubble-ai");

      const header = createEl("div", "chat-role-label");
      const titleGroup = createEl("span", "");
      titleGroup.textContent = "🤖 AI 雙語導師 · " + (msg.timestamp || "");
      header.appendChild(titleGroup);
      if (data.isZhRescue) {
        header.appendChild(createEl("span", "speak-rescue-badge", "🇹🇼 ➔ 🇺🇸 中文卡詞救命"));
      }
      const speakAllBtn = createEl("button", "mini-icon-btn", "🔊 連播英中回覆");
      speakAllBtn.type = "button";
      speakAllBtn.addEventListener("click", function () {
        stopAllSpeech();
        speakText(data.replyEn, "en-US").then(function () {
          return speakText(data.replyZh, "zh-TW");
        });
      });
      header.appendChild(speakAllBtn);
      bubble.appendChild(header);

      const wrapper = createEl("div", "bilingual-response");

      // 1. 英文回覆
      const enBlock = createEl("div", "resp-block");
      const enHead = createEl("div", "resp-block-head");
      enHead.appendChild(createEl("span", "resp-tag", "1. 英文回覆 (English Reply)"));
      const speakEnBtn = createEl("button", "mini-icon-btn", "🔊 朗讀英文");
      speakEnBtn.type = "button";
      speakEnBtn.addEventListener("click", function () {
        speakQuick(data.replyEn, "en-US");
      });
      enHead.appendChild(speakEnBtn);
      const shadowEnBtn = createEl("button", "mini-icon-btn", "🎤 跟讀");
      shadowEnBtn.type = "button";
      shadowEnBtn.title = "逐字顏色比對跟讀與錄音自檢";
      shadowEnBtn.addEventListener("click", function () {
        openShadowPracticeModal(data.replyEn, data.replyZh, {
          title: "💬 對話回覆跟讀挑戰"
        });
      });
      enHead.appendChild(shadowEnBtn);
      enBlock.appendChild(enHead);
      const replyEnDiv = createEl("div", "resp-en-text");
      renderTappableEnglishText(replyEnDiv, data.replyEn, data.replyZh, data.vocab);
      enBlock.appendChild(replyEnDiv);
      if (data.isZhRescue) {
        const rescueActs = createEl("div", "speak-rescue-actions");
        const repeatRescueBtn = createEl("button", "btn btn-cyan btn-sm", "🎤 跟讀一遍接續對話");
        repeatRescueBtn.type = "button";
        repeatRescueBtn.addEventListener("click", function () {
          practiceSpeakPhraseOnce(data.replyEn, repeatRescueBtn, function () {
            if ($("chatInput")) {
              $("chatInput").value = data.replyEn;
              handleChatSubmit();
            }
          });
        });
        const useRescueBtn = createEl("button", "btn btn-outline btn-sm", "📝 直接帶入繼續");
        useRescueBtn.type = "button";
        useRescueBtn.addEventListener("click", function () {
          if ($("chatInput")) {
            $("chatInput").value = data.replyEn;
            $("chatInput").focus();
          }
        });
        rescueActs.appendChild(repeatRescueBtn);
        rescueActs.appendChild(useRescueBtn);
        enBlock.appendChild(rescueActs);
      }
      wrapper.appendChild(enBlock);

      // 2. 中文翻譯
      const zhBlock = createEl("div", "resp-block resp-block-zh");
      const zhHead = createEl("div", "resp-block-head");
      zhHead.appendChild(createEl("span", "resp-tag", "2. 中文翻譯 (Chinese Translation)"));
      zhBlock.appendChild(zhHead);
      zhBlock.appendChild(createEl("div", "resp-zh-text", data.replyZh));
      wrapper.appendChild(zhBlock);

      // 3. 延伸例句（英／中）
      const exBlock = createEl("div", "resp-block resp-block-example");
      const exHead = createEl("div", "resp-block-head");
      exHead.appendChild(createEl("span", "resp-tag", "3. 延伸例句（英／中）"));
      const speakExBtn = createEl("button", "mini-icon-btn", "🔊 朗讀例句");
      speakExBtn.type = "button";
      speakExBtn.addEventListener("click", function () {
        speakQuick(data.exampleEn, "en-US");
      });
      exHead.appendChild(speakExBtn);
      const shadowExBtn = createEl("button", "mini-icon-btn", "🎤 跟讀");
      shadowExBtn.type = "button";
      shadowExBtn.title = "逐字顏色比對跟讀此例句";
      shadowExBtn.addEventListener("click", function () {
        openShadowPracticeModal(data.exampleEn, data.exampleZh, {
          title: "💬 延伸例句跟讀挑戰"
        });
      });
      exHead.appendChild(shadowExBtn);
      exBlock.appendChild(exHead);
      const exEnDiv = createEl("div", "resp-en-text");
      renderTappableEnglishText(exEnDiv, data.exampleEn, data.exampleZh, data.vocab);
      exBlock.appendChild(exEnDiv);
      exBlock.appendChild(createEl("div", "resp-zh-text", data.exampleZh));
      wrapper.appendChild(exBlock);

      // 4. 重點單字解析
      const vocBlock = createEl("div", "resp-block resp-block-vocab");
      const vocHead = createEl("div", "resp-block-head");
      vocHead.appendChild(createEl("span", "resp-tag", "4. 重點單字解析 (Key Vocabulary)"));
      vocBlock.appendChild(vocHead);

      const vocList = createEl("div", "vocab-list");
      data.vocab.forEach(function (v) {
        const pill = createEl("div", "vocab-pill");
        pill.appendChild(createEl("strong", "", v.word));
        pill.appendChild(createEl("span", "vocab-pill-pos", "(" + v.partOfSpeech + ")"));
        pill.appendChild(createEl("span", "", v.meaningZh));

        const spBtn = createEl("button", "mini-icon-btn", "🔊");
        spBtn.type = "button";
        spBtn.title = "發音";
        spBtn.addEventListener("click", function () {
          speakQuick(v.word, "en-US");
        });
        pill.appendChild(spBtn);

        const addBtn = createEl("button", "mini-icon-btn", "＋字卡");
        addBtn.type = "button";
        addBtn.title = "加入自訂練習清單";
        addBtn.addEventListener("click", function () {
          addVocabToFavorites(v, data.exampleEn, data.exampleZh);
        });
        pill.appendChild(addBtn);

        vocList.appendChild(pill);
      });
      vocBlock.appendChild(vocList);
      wrapper.appendChild(vocBlock);

      bubble.appendChild(wrapper);
      feed.appendChild(bubble);
    });

    feed.scrollTop = feed.scrollHeight;
  }

  async function handleChatSubmit(event) {
    if (event) event.preventDefault();
    clearHandsFreeTimers();
    const inputEl = $("chatInput");
    const sendBtn = $("sendChatBtn");
    const text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = "";
    sendBtn.disabled = true;

    const userMsg = {
      role: "user",
      timestamp: formatNow(),
      text: text
    };
    const localCorrection = evaluateGentleCorrection(text);
    if (localCorrection) {
      userMsg.correction = localCorrection;
      recordWeaknessItem(localCorrection.betterEn, {
        zh: localCorrection.reasonZh || "",
        source: "correction",
        note: "✨ 更自然說法｜原句：" + text
      });
    }

    state.chatHistory.push(userMsg);
    renderChatMessages();

    const structured = await generateDialogueReply(text);
    if (structured && structured.gentleCorrection && !userMsg.correction) {
      userMsg.correction = structured.gentleCorrection;
      recordWeaknessItem(userMsg.correction.betterEn, {
        zh: userMsg.correction.reasonZh || "",
        source: "correction",
        note: "✨ 更自然說法｜原句：" + text
      });
    }
    state.chatHistory.push({
      role: "ai",
      timestamp: formatNow(),
      structured: structured
    });
    saveChatHistory();
    evaluateSpeakTasks(text);
    renderChatMessages();

    sendBtn.disabled = false;
    stopAllAudioLoops("quick", { pauseOthers: true });
    await speakText(structured.replyEn, "en-US");
    if (state.speak.handsFree && state.activeTab === "chat") {
      scheduleHandsFreeAutoListen();
    }
  }

  function setupSpeechRecognition() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = $("micBtn");
    if (!micBtn) return;

    if (!SpeechRec) {
      micBtn.addEventListener("click", function () {
        showToast("此瀏覽器不支援語音辨識，建議使用 Chrome / Edge / Safari 或直接文字輸入", "warn");
      });
      return;
    }

    const recognition = new SpeechRec();
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    state.recognition = recognition;

    recognition.onstart = function () {
      state.isListening = true;
      state.speak.handsFreeSubmittedThisTurn = false;
      micBtn.classList.add("is-listening");
      $("micLabel").textContent = state.speak.handsFree ? "免持聆聽中..." : "聆聽中...";
    };

    recognition.onend = function () {
      state.isListening = false;
      micBtn.classList.remove("is-listening");
      $("micLabel").textContent = "語音輸入";
      if (
        state.speak.handsFree &&
        !state.speak.handsFreeSubmittedThisTurn &&
        $("chatInput") &&
        $("chatInput").value.trim()
      ) {
        state.speak.handsFreeSubmittedThisTurn = true;
        handleChatSubmit();
      }
    };

    recognition.onerror = function (ev) {
      state.isListening = false;
      clearHandsFreeTimers();
      micBtn.classList.remove("is-listening");
      $("micLabel").textContent = "語音輸入";
      if (state.speak.handsFree && ev && ev.error === "no-speech") {
        // Stay gentle in hands-free mode on silence without annoying error
        return;
      }
      showToast("語音辨識未成功：" + (ev.error || "請重試"), "warn");
    };

    recognition.onresult = function (ev) {
      let combined = "";
      for (let i = 0; i < ev.results.length; i += 1) {
        if (ev.results[i] && ev.results[i][0]) {
          combined += ev.results[i][0].transcript;
        }
      }
      const transcript = combined.trim();
      if (!transcript) return;

      $("chatInput").value = transcript;

      if (state.speak.handsFree) {
        if (state.speak.handsFreeSilenceTimerId) {
          clearTimeout(state.speak.handsFreeSilenceTimerId);
        }
        // Auto-submit after ~1.5s pause in hands-free mode
        state.speak.handsFreeSilenceTimerId = setTimeout(function () {
          state.speak.handsFreeSilenceTimerId = null;
          if (!state.speak.handsFreeSubmittedThisTurn && $("chatInput").value.trim()) {
            state.speak.handsFreeSubmittedThisTurn = true;
            try {
              if (state.isListening) recognition.stop();
            } catch (_) {}
            handleChatSubmit();
          }
        }, 1500);
      } else {
        const last = ev.results[ev.results.length - 1];
        if (last && last.isFinal) {
          handleChatSubmit();
        }
      }
    };

    micBtn.addEventListener("click", function () {
      if (state.isListening) {
        clearHandsFreeTimers();
        recognition.stop();
        return;
      }
      stopAllAudioLoops("mic", { pauseOthers: true });
      recognition.interimResults = Boolean(state.speak.handsFree);
      recognition.lang = $("speechLangSelect").value || "en-US";
      try {
        recognition.start();
      } catch (_) {
        showToast("麥克風啟動中，請稍候再試", "warn");
      }
    });
  }

  function startOneShotDictation(targetInputEl, triggerBtn, lang) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast("此瀏覽器不支援語音辨識，請直接輸入文字", "warn");
      return;
    }
    stopAllAudioLoops("mic", { pauseOthers: true });
    if (state.activeOneShotRec) {
      try {
        state.activeOneShotRec.abort();
      } catch (_) {}
      state.activeOneShotRec = null;
    }
    const rec = new SpeechRec();
    state.activeOneShotRec = rec;
    rec.lang = lang || "zh-TW";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    const origLabel = triggerBtn ? triggerBtn.textContent : "";
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.textContent = "🎙️ 聆聽中...";
    }
    const restoreBtn = function () {
      if (state.activeOneShotRec === rec) {
        state.activeOneShotRec = null;
      }
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.textContent = origLabel;
      }
    };
    rec.onresult = function (ev) {
      const txt = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
      if (txt && targetInputEl) {
        targetInputEl.value = targetInputEl.value
          ? targetInputEl.value.trim() + " " + txt
          : txt;
      }
    };
    rec.onerror = function (ev) {
      restoreBtn();
      showToast("語音輸入未成功：" + (ev.error || "請重試"), "warn");
    };
    rec.onend = restoreBtn;
    try {
      rec.start();
    } catch (_) {
      restoreBtn();
      showToast("麥克風忙碌中，請稍候再試", "warn");
    }
  }

  // =========================================================================
  // PANEL 2: Bilingual Flashcards & Repeat Practice
  // =========================================================================
  function getActiveCardDeck() {
    if (state.cardFilter === "favorites") {
      return state.favorites;
    }
    const scenario = getActiveScenario();
    return scenario ? scenario.items : [];
  }

  function isFavoriteItem(item) {
    if (!item) return false;
    return state.favorites.some(function (f) {
      return f.word.toLowerCase() === item.word.toLowerCase();
    });
  }

  function updateFavBadge() {
    const badge = $("favCountBadge");
    if (badge) badge.textContent = String(state.favorites.length);
  }

  function stopRepeatPronounce() {
    state.repeatSessionId += 1;
    state.isRepeating = false;
    if (state.repeatTimerId) {
      clearTimeout(state.repeatTimerId);
      state.repeatTimerId = null;
    }
    const btn = $("repeatPronounceBtn");
    if (btn) {
      btn.textContent = "▶ 開始重複發音";
      btn.classList.remove("btn-danger");
      btn.classList.add("btn-amber");
    }
  }

  function startRepeatPronounce() {
    if (state.isRepeating) {
      stopRepeatPronounce();
      stopAllSpeech();
      return;
    }

    const deck = getActiveCardDeck();
    const item = deck[state.cardIndex];
    if (!item) return;

    stopAllAudioLoops("repeat", { pauseOthers: true });

    const mode = $("repeatModeSelect").value;
    const maxLoops = mode === "loop" ? Infinity : parseInt(mode, 10) || 3;
    const session = ++state.repeatSessionId;
    state.isRepeating = true;

    const btn = $("repeatPronounceBtn");
    btn.textContent = "⏹ 停止重複發音";
    btn.classList.remove("btn-amber");
    btn.classList.add("btn-danger");

    let count = 0;
    const runNext = function () {
      if (session !== state.repeatSessionId) return;
      if (count >= maxLoops) {
        stopRepeatPronounce();
        return;
      }
      count += 1;
      const textToSpeak = state.isFlipped && item.exampleEn ? item.exampleEn : item.word;
      speakText(textToSpeak, "en-US").then(function () {
        if (session !== state.repeatSessionId) return;
        state.repeatTimerId = setTimeout(runNext, 700);
      });
    };

    runNext();
  }

  function renderFlashcardSection() {
    updateFavBadge();
    updateCardMissingZhBar();

    const allBtn = $("filterAllCardsBtn");
    const favBtn = $("filterFavCardsBtn");
    if (allBtn && favBtn) {
      allBtn.className = "btn btn-sm " + (state.cardFilter === "all" ? "btn-cyan" : "btn-outline");
      favBtn.className =
        "btn btn-sm " + (state.cardFilter === "favorites" ? "btn-cyan" : "btn-outline");
    }

    const deck = getActiveCardDeck();
    if (state.cardIndex >= deck.length) {
      state.cardIndex = 0;
    }

    const cardEl = $("flashcard");
    cardEl.classList.toggle("is-flipped", state.isFlipped);

    const item = deck[state.cardIndex];
    if (!item) {
      $("cardIndexBadge").textContent = "0 / 0";
      $("cardPosBadge").textContent = "empty";
      $("cardWord").textContent =
        state.cardFilter === "favorites" ? "尚未收藏任何練習單字" : "此情境目前沒有字卡";
      $("cardPhonetic").textContent = "";
      $("cardMeaning").textContent = "請先加入單字或切換情境";
      $("cardExampleEn").textContent = "";
      $("cardExampleZh").textContent = "";
      $("toggleFavBtn").disabled = true;
      $("cardQuickGrid").innerHTML = "";
      syncCardShadowPanel();
      return;
    }

    $("toggleFavBtn").disabled = false;
    $("cardIndexBadge").textContent = state.cardIndex + 1 + " / " + deck.length;
    $("cardPosBadge").textContent = item.partOfSpeech || "phrase";
    $("cardWord").textContent = item.word;
    $("cardPhonetic").textContent = item.phonetic || "";
    $("cardMeaning").textContent = item.meaningZh;
    $("cardExampleEn").textContent = item.exampleEn;
    $("cardExampleZh").textContent = item.exampleZh;

    const noteEl = $("cardNote");
    if (noteEl) {
      if (item.note) {
        noteEl.hidden = false;
        noteEl.textContent = "💡 提示：" + item.note;
      } else {
        noteEl.hidden = true;
        noteEl.textContent = "";
      }
    }

    const fav = isFavoriteItem(item);
    $("toggleFavBtn").textContent = fav ? "★ 已在練習清單（點擊移除）" : "☆ 加入練習清單";

    const grid = $("cardQuickGrid");
    grid.innerHTML = "";
    const activeAltItem =
      state.altLoop.status !== "idle" ? state.altLoop.queue[state.altLoop.currentIndex] : null;
    deck.forEach(function (entry, idx) {
      const isPlayingMatch =
        activeAltItem && activeAltItem.word === entry.word && state.altLoop.status === "playing";
      const btn = createEl(
        "button",
        "quick-card-item" +
          (idx === state.cardIndex ? " is-current" : "") +
          (isPlayingMatch ? " is-playing" : "")
      );
      btn.type = "button";
      btn.appendChild(createEl("div", "quick-card-en", idx + 1 + ". " + entry.word));
      btn.appendChild(createEl("div", "quick-card-zh", entry.meaningZh));
      btn.addEventListener("click", function () {
        stopRepeatPronounce();
        state.cardIndex = idx;
        state.isFlipped = false;
        renderFlashcardSection();
        speakQuick(entry.word, "en-US");
      });
      grid.appendChild(btn);
    });
    syncCardShadowPanel();
  }

  function toggleCurrentFavorite() {
    const deck = getActiveCardDeck();
    const item = deck[state.cardIndex];
    if (!item) return;

    const idx = state.favorites.findIndex(function (f) {
      return f.word.toLowerCase() === item.word.toLowerCase();
    });
    const isNowStarred = idx < 0;

    if (!isNowStarred) {
      state.favorites.splice(idx, 1);
      item.starred = false;
      showToast("已從自訂練習清單移除「" + item.word + "」", "warn");
    } else {
      item.starred = true;
      state.favorites.push(Object.assign({}, item));
      showToast("已將「" + item.word + "」加入自訂練習清單 ★", "success");
    }

    saveCustomScenarios();
    saveFavorites({ skipCloud: true });
    syncStarToCloud(item.id, isNowStarred);
    renderFlashcardSection();
  }

  // =========================================================================
  // PANEL 3: Headphone Auto-Carousel Audio Player
  // Sequence: 英文單字 -> 停頓 -> 英文單字複誦 -> 中文意思 -> 英文例句 -> 例句中文翻譯 -> 下一題
  // =========================================================================
  function getSourceItems(sourceType) {
    if (sourceType === "favorites") {
      return state.favorites.map(function (it) {
        return Object.assign({ _scenarioTitle: "自訂練習清單" }, it);
      });
    }
    if (sourceType === "all") {
      const merged = [];
      state.scenarios.forEach(function (sc) {
        (sc.items || []).forEach(function (it) {
          merged.push(Object.assign({ _scenarioTitle: sc.title }, it));
        });
      });
      return merged;
    }
    const active = getActiveScenario();
    if (!active) return [];
    return (active.items || []).map(function (it) {
      return Object.assign({ _scenarioTitle: active.title }, it);
    });
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function rebuildPlayerQueue() {
    const pool = getSourceItems(state.player.source);
    const ordered = state.player.shuffle ? shuffleArray(pool) : pool;
    const limit =
      state.player.questionLimit === "all"
        ? ordered.length
        : Math.min(ordered.length, Number(state.player.questionLimit) || 10);

    state.player.queue = ordered.slice(0, limit);
    if (state.player.currentIndex >= state.player.queue.length) {
      state.player.currentIndex = 0;
    }
    renderPlayerUI();
  }

  function updateMediaSession(ownerOrItem, meta) {
    if (!("mediaSession" in navigator)) return;
    let owner = "player";
    let info = meta;
    if (ownerOrItem && typeof ownerOrItem === "object") {
      owner = "player";
      info = {
        title: ownerOrItem.word,
        artist: ownerOrItem.meaningZh,
        album: ownerOrItem._scenarioTitle || "AI 英文學習輪播"
      };
    } else if (typeof ownerOrItem === "string") {
      owner = ownerOrItem;
    }
    if (!info) return;

    const handlerMap = {
      altLoop: {
        play: startAltLoop,
        pause: pauseAltLoop,
        prev: prevAltLoop,
        next: nextAltLoop
      },
      dialogPlayer: {
        play: startDialogPlayer,
        pause: pauseDialogPlayer,
        prev: prevDialogLine,
        next: nextDialogLine
      },
      player: {
        play: startCarouselPlayer,
        pause: pauseCarouselPlayer,
        prev: prevCarouselTrack,
        next: nextCarouselTrack
      }
    };
    const h = handlerMap[owner] || handlerMap.player;
    state.activeAudioOwner = owner;
    state.lastAudioProgressAt = Date.now();

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: info.title || "AI 英文生活學習",
        artist: info.artist || "",
        album: info.album || "AI 英文耳機聽力控制台"
      });
      navigator.mediaSession.setActionHandler("play", h.play);
      navigator.mediaSession.setActionHandler("pause", h.pause);
      navigator.mediaSession.setActionHandler("previoustrack", h.prev);
      navigator.mediaSession.setActionHandler("nexttrack", h.next);
      syncMediaPlaybackState("playing");
    } catch (_) {
      // Ignore on unsupported mobile browsers
    }
  }

  async function acquireWakeLock() {
    if (!("wakeLock" in navigator) || state.player.wakeLock) return;
    try {
      state.player.wakeLock = await navigator.wakeLock.request("screen");
    } catch (_) {
      // WakeLock optional
    }
  }

  function releaseWakeLock() {
    if (state.player.wakeLock) {
      try {
        state.player.wakeLock.release();
      } catch (_) {}
      state.player.wakeLock = null;
    }
  }

  function clearPlayerTimer() {
    if (state.player.timerId) {
      clearTimeout(state.player.timerId);
      state.player.timerId = null;
    }
  }

  function setPipelineStage(stepIdx) {
    state.player.stageIndex = stepIdx;
    document.querySelectorAll("#pipelineSteps .pipeline-step").forEach(function (el) {
      el.classList.toggle("is-active", Number(el.dataset.step) === stepIdx);
    });
    updateMiniPlayerBar();
  }

  function updateMiniPlayerBar() {
    const bar = $("miniPlayerBar");
    if (!bar) return;

    const altActive = state.altLoop.status !== "idle";
    const dlgActive = state.dialogPlayer.status !== "idle";
    const carActive = state.player.status !== "idle";

    let shouldShow = false;
    let title = "";
    let stage = "";
    let isPlaying = false;

    if (carActive && state.activeTab !== "player") {
      shouldShow = true;
      const item = state.player.queue[state.player.currentIndex];
      const stageLabels = [
        "1. 英文單字",
        "2. 停頓思考",
        "3. 英文複誦",
        "4. 中文意思",
        "5. 英文例句",
        "6. 例句翻譯"
      ];
      title = item
        ? item.word + " (" + (state.player.currentIndex + 1) + "/" + state.player.queue.length + ")"
        : "全題庫輪播";
      stage = state.player.status === "paused" ? "已暫停" : stageLabels[state.player.stageIndex] || "輪播中";
      isPlaying = state.player.status === "playing";
    } else if (altActive && state.activeTab !== "player") {
      shouldShow = true;
      const item = state.altLoop.queue[state.altLoop.currentIndex];
      title = item
        ? "📖 " + item.word + " (" + (state.altLoop.currentIndex + 1) + "/" + state.altLoop.queue.length + ")"
        : "單字例句交替迴圈";
      stage = state.altLoop.status === "paused" ? "已暫停" : $("altStageText").textContent || "交替迴圈中";
      isPlaying = state.altLoop.status === "playing";
    } else if (dlgActive && state.activeTab !== "player") {
      shouldShow = true;
      const active = getActiveScenario();
      const lines = active && active.dialog ? active.dialog.lines : [];
      const roundNum = Math.floor(state.dialogPlayer.currentIndex / 2) + 1;
      const totalRounds = Math.ceil(lines.length / 2);
      const line = lines[state.dialogPlayer.currentIndex];
      title = line
        ? "🎭 第 " + roundNum + "/" + totalRounds + " 組 A/B 對話"
        : "20句 A/B 對話";
      stage = state.dialogPlayer.status === "paused" ? "已暫停" : state.dialogPlayer.phaseText || "A/B 配對播報中";
      isPlaying = state.dialogPlayer.status === "playing";
    }

    bar.hidden = !shouldShow;
    if (!shouldShow) return;
    $("miniPlayerTitle").textContent = title;
    $("miniPlayerStage").textContent = stage;
    $("miniToggleBtn").textContent = isPlaying ? "⏸ 暫停" : "▶ 繼續";
  }

  function renderPlayerUI() {
    const q = state.player.queue;
    const idx = state.player.currentIndex;
    const item = q[idx];

    const statusMap = {
      idle: "待機中",
      playing: "🎧 輪播播放中",
      paused: "⏸ 已暫停"
    };
    $("playerStatusBadge").textContent = statusMap[state.player.status] || "待機中";

    const playBtn = $("playerPlayPauseBtn");
    if (state.player.status === "playing") {
      playBtn.textContent = "⏸ 暫停輪播";
      playBtn.className = "btn btn-amber btn-lg";
    } else if (state.player.status === "paused") {
      playBtn.textContent = "▶ 繼續輪播";
      playBtn.className = "btn btn-green btn-lg";
    } else {
      playBtn.textContent = "▶ 開始耳機輪播";
      playBtn.className = "btn btn-green btn-lg";
    }

    if (item) {
      $("playerTrackCounter").textContent = "第 " + (idx + 1) + " / " + q.length + " 題";
      $("playerTrackScenario").textContent = item._scenarioTitle || "學習題庫";
    } else {
      $("playerTrackCounter").textContent = "第 0 / 0 題";
      $("playerTrackScenario").textContent = "題庫為空";
    }

    if (state.consoleMode === "carousel") {
      syncFollowStageForCurrentMode();
    }
    syncFollowTransportUI();

    const queueEl = $("playerQueueList");
    queueEl.innerHTML = "";
    q.forEach(function (entry, entryIdx) {
      const btn = createEl(
        "button",
        "queue-item" + (entryIdx === idx ? " is-active" : "")
      );
      btn.type = "button";
      const left = createEl("div", "queue-item-left");
      left.appendChild(createEl("span", "queue-num", String(entryIdx + 1).padStart(2, "0")));
      left.appendChild(createEl("span", "queue-word", entry.word));
      left.appendChild(createEl("span", "queue-zh", entry.meaningZh));
      btn.appendChild(left);
      btn.appendChild(createEl("span", "badge", entry._scenarioTitle || ""));

      btn.addEventListener("click", function () {
        state.player.currentIndex = entryIdx;
        if (state.player.status === "playing") {
          runCarouselTrack();
        } else {
          renderPlayerUI();
        }
      });
      queueEl.appendChild(btn);
    });

    updateMiniPlayerBar();
  }

  function delayWithSession(ms, session) {
    return new Promise(function (resolve) {
      clearPlayerTimer();
      state.player.timerId = setTimeout(function () {
        resolve(session === state.player.sessionId && state.player.status === "playing");
      }, ms);
    });
  }

  async function runCarouselTrack() {
    stopAllAudioLoops("player");
    clearPlayerTimer();

    if (state.player.queue.length === 0) {
      rebuildPlayerQueue();
    }
    if (state.player.queue.length === 0) {
      showToast("目前所選題庫沒有可播放的題目", "warn");
      stopCarouselPlayer();
      return;
    }

    const session = ++state.player.sessionId;
    const item = state.player.queue[state.player.currentIndex];
    if (!item) return;

    state.player.status = "playing";
    updateMediaSession("player", {
      title: item.word,
      artist: item.meaningZh,
      album: item._scenarioTitle || "全題庫耳機輪播"
    });
    renderPlayerUI();

    const isStillActive = function () {
      return session === state.player.sessionId && state.player.status === "playing";
    };

    // Step 0: 英文單字
    setPipelineStage(0);
    if ($("followPhaseBadge") && state.consoleMode === "carousel") {
      $("followPhaseBadge").textContent = "1. 英文單字";
    }
    await speakText(item.word, "en-US", {
      karaokeTarget: state.consoleMode === "carousel" ? $("followWordTokens") : null,
      zhSyncTarget: state.consoleMode === "carousel" ? $("followWordZh") : null
    });
    if (!isStillActive()) return;

    // Step 1: 停頓
    setPipelineStage(1);
    if ($("followPhaseBadge") && state.consoleMode === "carousel") {
      $("followPhaseBadge").textContent = "2. 思考停頓";
    }
    const okPause = await delayWithSession(state.settings.pauseMs || 1500, session);
    if (!okPause) return;

    // Step 2: 英文單字複誦
    setPipelineStage(2);
    if ($("followPhaseBadge") && state.consoleMode === "carousel") {
      $("followPhaseBadge").textContent = "3. 英文複誦";
    }
    await speakText(item.word, "en-US", {
      karaokeTarget: state.consoleMode === "carousel" ? $("followWordTokens") : null,
      zhSyncTarget: state.consoleMode === "carousel" ? $("followWordZh") : null
    });
    if (!isStillActive()) return;
    if (!(await delayWithSession(450, session))) return;

    // Step 3: 中文意思
    setPipelineStage(3);
    if ($("followPhaseBadge") && state.consoleMode === "carousel") {
      $("followPhaseBadge").textContent = "4. 中文意思";
    }
    await speakText(item.meaningZh, "zh-TW", {
      zhKaraokeTarget: state.consoleMode === "carousel" ? $("followWordZh") : null,
      highlightEl: state.consoleMode === "carousel" ? $("followWordZh") : null,
      highlightClass: "is-zh-active"
    });
    if (!isStillActive()) return;
    if (!(await delayWithSession(500, session))) return;

    // Step 4: 英文例句
    setPipelineStage(4);
    if ($("followPhaseBadge") && state.consoleMode === "carousel") {
      $("followPhaseBadge").textContent = "5. 英文例句";
    }
    await speakText(item.exampleEn, "en-US", {
      karaokeTarget: state.consoleMode === "carousel" ? $("followEnText") : null,
      zhSyncTarget: state.consoleMode === "carousel" ? $("followZhText") : null
    });
    if (!isStillActive()) return;
    if (!(await delayWithSession(450, session))) return;

    // Step 5: 例句中文翻譯
    setPipelineStage(5);
    if ($("followPhaseBadge") && state.consoleMode === "carousel") {
      $("followPhaseBadge").textContent = "6. 例句翻譯";
    }
    await speakText(item.exampleZh, "zh-TW", {
      zhKaraokeTarget: state.consoleMode === "carousel" ? $("followZhText") : null,
      highlightEl: state.consoleMode === "carousel" ? $("followZhBlock") : null,
      highlightClass: "is-zh-active"
    });
    if (!isStillActive()) return;

    // Pause before advancing to next question
    if (!(await delayWithSession(900, session))) return;

    // Advance to next item
    if (state.player.currentIndex + 1 < state.player.queue.length) {
      state.player.currentIndex += 1;
      runCarouselTrack();
    } else if (state.player.loop) {
      state.player.currentIndex = 0;
      showToast("已完成一輪耳機聽力複習，自動重頭循環播放 🔁", "success");
      runCarouselTrack();
    } else {
      stopCarouselPlayer();
      showToast("本輪耳機輪播已全部完成！🎉", "success");
    }
  }

  function startCarouselPlayer() {
    if (state.player.queue.length === 0) {
      rebuildPlayerQueue();
    }
    if (state.player.queue.length === 0) {
      showToast("請先選擇有題目的情境或收藏單字", "warn");
      return;
    }
    acquireWakeLock();
    runCarouselTrack();
  }

  function pauseCarouselPlayer() {
    state.player.sessionId += 1;
    state.player.status = "paused";
    clearPlayerTimer();
    stopAllSpeech();
    releaseWakeLock();
    syncMediaPlaybackState("paused");
    renderPlayerUI();
  }

  function stopCarouselPlayer() {
    state.player.sessionId += 1;
    state.player.status = "idle";
    state.player.currentIndex = 0;
    clearPlayerTimer();
    stopAllSpeech();
    releaseWakeLock();
    if (state.activeAudioOwner === "player") {
      state.activeAudioOwner = null;
      syncMediaPlaybackState("none");
    }
    setPipelineStage(-1);
    renderPlayerUI();
  }

  function nextCarouselTrack() {
    if (state.player.queue.length === 0) return;
    state.player.currentIndex = (state.player.currentIndex + 1) % state.player.queue.length;
    if (state.player.status === "playing") {
      runCarouselTrack();
    } else {
      renderPlayerUI();
    }
  }

  function prevCarouselTrack() {
    if (state.player.queue.length === 0) return;
    state.player.currentIndex =
      (state.player.currentIndex - 1 + state.player.queue.length) % state.player.queue.length;
    if (state.player.status === "playing") {
      runCarouselTrack();
    } else {
      renderPlayerUI();
    }
  }

  // =========================================================================
  // PANEL 4: YouTube Lesson Parser & Importer
  // =========================================================================
  function extractYoutubeId(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    const patterns = [
      /[?&]v=([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/live\/([a-zA-Z0-9_-]{11})/
    ];
    for (let i = 0; i < patterns.length; i += 1) {
      const m = raw.match(patterns[i]);
      if (m && m[1]) return m[1];
    }
    return "";
  }

  function syncTranscriptAiKeyInputs() {
    const key = String((state.settings && state.settings.transcriptAiKey) || "");
    if ($("ytTranscriptAiKeyInput")) {
      $("ytTranscriptAiKeyInput").value = key;
    }
    if ($("transcriptAiKeyInput")) {
      $("transcriptAiKeyInput").value = key;
    }
  }

  function isPromotionalTranscriptLine(line) {
    const t = String(line || "").trim();
    if (!t) return false;
    if (/generated\s+by\s+https?:\/\/(?:www\.)?youtube-transcript\.ai/i.test(t)) return true;
    if (/^generated\s+by\b.*youtube-transcript\.ai/i.test(t)) return true;
    if (/^interactive\s+version\s*\(/i.test(t)) return true;
    if (/youtube-transcript\.ai/i.test(t) && /(?:generated\s+by|interactive\s+version|ask\s+the\s+video)/i.test(t)) return true;
    if (/^https?:\/\/\S+$/i.test(t)) return true;
    if (/^www\.\S+$/i.test(t)) return true;
    return false;
  }

  function stripUrlsFromLine(line) {
    return String(line || "")
      .replace(/https?:\/\/\S+/gi, " ")
      .replace(/\bwww\.\S+/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function cleanFetchedYoutubeCaptions(rawText) {
    const rawLines = String(rawText || "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n");

    const cleanedLines = [];
    for (let i = 0; i < rawLines.length; i += 1) {
      let line = rawLines[i].trim();
      if (!line) continue;
      // 過濾 SRT 序號與時間區段
      if (/^\d+$/.test(line)) continue;
      if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(line)) continue;
      // 過濾 youtube-transcript.ai 常見標題標頭、分隔線與宣傳結尾
      if (/^#{1,6}\s+/.test(line)) continue;
      if (/^(?:Title|Video Title|URL|Video URL|Channel|Language|Transcript|Duration)\s*[:：]/i.test(line)) continue;
      if (/^[-_=]{3,}$/.test(line)) continue;
      if (isPromotionalTranscriptLine(line)) continue;

      // 過濾行首或行內 [0:05] / [00:05] / [01:02:03] / 00:05 時間戳記及網址雜訊
      line = stripUrlsFromLine(
        line
          .replace(/^\s*[\[(]?\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d{1,3})?[\])]?\s*[-–—:]?\s*/g, "")
          .replace(/\s*[\[(]\d{1,2}:\d{2}(?::\d{2})?[\])]\s*/g, " ")
          .replace(/\[(?:Music|Applause|Laughter|音樂|掌聲|笑聲)\]/gi, "")
      );

      if (!line || /^\d+$/.test(line) || isPromotionalTranscriptLine(line)) continue;
      cleanedLines.push(line);
    }

    return cleanedLines.join("\n");
  }

  async function copyTextToClipboard(text) {
    const str = String(text || "");
    if (!str) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(str);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  async function openTranscriptAiWebsite() {
    const urlInput = $("ytUrlInput");
    const url = urlInput ? urlInput.value.trim() : "";
    let copied = false;
    if (url) {
      copied = await copyTextToClipboard(url);
    }
    window.open("https://youtube-transcript.ai/", "_blank", "noopener,noreferrer");
    if (copied) {
      const msg = "🌐 已自動複製影片網址並開啟 Transcript AI，貼上網址取得字幕後，直接複製貼回下方字幕框（將自動清理 [0:05] 時間軸）！";
      setYtCcStatus(msg, "success");
      showToast("🌐 已複製網址並開啟 Transcript AI！", "success");
    } else {
      const msg = "🌐 已在新分頁開啟 Transcript AI，取得字幕後直接複製貼回下方字幕框即可自動清理時間軸。";
      setYtCcStatus(msg, "loading");
      showToast("🌐 已開啟 youtube-transcript.ai", "success");
    }
  }

  async function fetchYoutubeTranscriptAi(videoId, apiKey) {
    const cleanKey = String(apiKey || "").trim();
    if (!cleanKey) {
      const err = new Error("尚未設定 Transcript AI Key");
      err.reason = "TRANSCRIPT_AI_NO_KEY";
      throw err;
    }

    const baseUrl = "https://youtube-transcript.ai/transcript/" + encodeURIComponent(videoId) + ".txt";
    const attemptFetch = async function (url, useAuthHeader) {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller
        ? setTimeout(function () {
            controller.abort();
          }, 25000)
        : null;
      try {
        const opts = {
          method: "GET",
          signal: controller ? controller.signal : undefined
        };
        if (useAuthHeader) {
          opts.headers = {
            Authorization: "Bearer " + cleanKey
          };
        }
        return await fetch(url, opts);
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    let res;
    try {
      res = await attemptFetch(baseUrl, true);
      if (res.status === 401 || res.status === 403) {
        // 兼容查詢參數認證形式，若仍失敗則回報金鑰無效
        const altRes = await attemptFetch(baseUrl + "?api_key=" + encodeURIComponent(cleanKey), false);
        if (altRes.ok || altRes.status === 429) {
          res = altRes;
        }
      }
    } catch (err) {
      const netErr = new Error(
        err && err.name === "AbortError"
          ? "Transcript AI 連線逾時，請點右側按鈕開啟網頁免費複製"
          : "無法直接連線至 Transcript AI API（可能受網路或跨網域限制），請點右側「🌐 前往 Transcript AI 複製」按鈕開啟網頁免費複製"
      );
      netErr.reason = "TRANSCRIPT_AI_NETWORK";
      throw netErr;
    }

    if (res.status === 429) {
      const quotaErr = new Error(
        "Transcript AI 今日 10 次免費額度已用完，請點右側「🌐 前往 Transcript AI 複製」按鈕開啟網頁免費複製"
      );
      quotaErr.reason = "TRANSCRIPT_AI_QUOTA";
      throw quotaErr;
    }
    if (res.status === 401 || res.status === 403) {
      const authErr = new Error(
        "Transcript AI API Key 無效或未授權，請檢查金鑰設定，或點右側「🌐 前往 Transcript AI 複製」按鈕開啟網頁免費複製"
      );
      authErr.reason = "TRANSCRIPT_AI_INVALID_KEY";
      throw authErr;
    }
    if (!res.ok) {
      const httpErr = new Error(
        "Transcript AI 回傳錯誤（HTTP " + res.status + "），請點右側「🌐 前往 Transcript AI 複製」按鈕開啟網頁免費複製"
      );
      httpErr.reason = "TRANSCRIPT_AI_HTTP";
      throw httpErr;
    }

    const rawText = await res.text();
    const cleaned = cleanFetchedYoutubeCaptions(rawText);
    if (!cleaned) {
      const emptyErr = new Error(
        "Transcript AI 未回傳有效字幕內容，請點右側「🌐 前往 Transcript AI 複製」按鈕確認或手動貼上"
      );
      emptyErr.reason = "TRANSCRIPT_AI_EMPTY";
      throw emptyErr;
    }
    return cleaned;
  }

  function setYtCcStatus(message, tone) {
    const el = $("ytCcStatusBanner");
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      el.className = "yt-cc-status";
      return;
    }
    el.hidden = false;
    el.textContent = message;
    el.className = "yt-cc-status" + (tone ? " is-" + tone : "");
  }

  function formatYoutubeCcSourceLabel(source) {
    const map = {
      "youtubei-android": "YouTube 行動端播放器",
      "watch-page": "YouTube 影片頁面",
      "youtubei-web": "YouTube 網頁播放器",
      "timedtext-fallback": "公開 timedtext 端點",
      "caption-tracks": "公開字幕軌"
    };
    return map[source] || "公開字幕軌";
  }

  function resolveYoutubeCcErrorMessage(err) {
    const rawMsg = (err && err.message) ? String(err.message) : "";
    const reason = (err && err.reason) ? String(err.reason) : "";

    if (/Unknown POST action:\s*fetchYoutubeCaptions/i.test(rawMsg)) {
      return "⚠️ 雲端 GAS 尚未部署最新版（缺少 fetchYoutubeCaptions 路由），請將最新 GAS.txt 重新部署為網頁應用程式；您也可先改用 YouTube 影片下方的「顯示文字記錄」複製貼上。";
    }
    if (reason === "YOUTUBE_BLOCKED") {
      return "⚠️ " + (rawMsg || "YouTube 暫時阻擋伺服器端請求或需要驗證，請改用 YouTube 影片下方的「顯示文字記錄」複製貼上。");
    }
    if (reason === "NO_CAPTIONS") {
      return "ℹ️ " + (rawMsg || "此影片未提供公開 CC 字幕（含自動字幕），請改用 YouTube「顯示文字記錄」或手動貼上文字。");
    }
    if (reason === "CAPTION_FETCH_EMPTY" || reason === "VIDEO_UNAVAILABLE" || reason === "INVALID_VIDEO_ID") {
      return "⚠️ " + rawMsg;
    }
    if (/GAS 回傳非 JSON 格式|GAS POST HTTP/i.test(rawMsg)) {
      return "⚠️ 雲端 GAS 回傳非預期格式（" + rawMsg + "），請確認 GAS 網址與權限設定，或改用 YouTube「顯示文字記錄」複製貼上。";
    }
    if (/逾時|Failed to fetch|NetworkError/i.test(rawMsg)) {
      return "⚠️ 連線至雲端 GAS 失敗或逾時（" + rawMsg + "），請稍後重試，或改用 YouTube「顯示文字記錄」複製貼上。";
    }
    if (rawMsg) {
      return "⚠️ 無法取得 CC 字幕：" + rawMsg + "（建議改用 YouTube「顯示文字記錄」複製貼上）";
    }
    return "ℹ️ 目前無法取得公開 CC 字幕，請改用 YouTube 影片下方的「顯示文字記錄」複製貼上。";
  }

  async function fetchYoutubeCcCaptions() {
    const urlInput = $("ytUrlInput");
    const fetchBtn = $("ytFetchCcBtn");
    const url = urlInput ? urlInput.value.trim() : "";
    const videoId = extractYoutubeId(url);
    if (!videoId) {
      const invalidMsg = "請先貼上有效的 YouTube 影片連結（支援 watch?v= / youtu.be/ / shorts/）";
      setYtCcStatus("⚠️ " + invalidMsg, "warn");
      showToast(invalidMsg, "warn");
      return;
    }

    updateYoutubePreviewBanner();
    const origText = fetchBtn ? fetchBtn.textContent : "📥 抓 CC 字幕";
    if (fetchBtn) {
      fetchBtn.disabled = true;
      fetchBtn.textContent = "⏳ 檢查 CC 字幕中...";
    }
    setYtCcStatus("🔄 第一層：正在透過免費 GAS 檢查公開 CC 字幕軌（不扣額度）...", "loading");

    let layer1Err = null;
    const hasGasUrl = Boolean(getGasUrl());
    const transcriptAiKey = String((state.settings && state.settings.transcriptAiKey) || "").trim();

    try {
      // 第一層（免費不扣額度）：先嘗試 GAS 後端 fetchYoutubeCaptions
      if (hasGasUrl) {
        try {
          const res = await gasPost(
            {
              action: "fetchYoutubeCaptions",
              videoId: videoId,
              url: url
            },
            35000
          );
          const captions = cleanFetchedYoutubeCaptions(
            (res && (res.captions || res.transcript || res.text)) || ""
          );
          if (captions) {
            if ($("ytTranscriptInput")) {
              $("ytTranscriptInput").value = captions;
            }
            if ($("ytTitleInput") && !$("ytTitleInput").value.trim() && res && res.title) {
              $("ytTitleInput").value = res.title;
            }
            const langLabel = (res && (res.langName || res.lang)) ? String(res.langName || res.lang) : "CC";
            const autoTag = res && res.isAuto ? "・自動字幕" : "";
            const sourceLabel = formatYoutubeCcSourceLabel(res && res.source ? res.source : "");
            const okMsg =
              "✅ 已抓到公開 CC 字幕（語系：" +
              langLabel +
              autoTag +
              "｜來源：" +
              sourceLabel +
              "）並自動清除時間軸，請點下方解析按鈕生成字卡！";
            setYtCcStatus(okMsg, "success");
            showToast("📥 已抓到公開 CC 字幕（" + langLabel + autoTag + "）！", "success");
            return;
          }
        } catch (err) {
          layer1Err = err;
        }
      }

      // 第二層（自動無縫備援）：若第一層未抓到且已設定 Transcript AI Key，直接自動改用 Transcript AI
      if (transcriptAiKey) {
        if (fetchBtn) {
          fetchBtn.textContent = "⏳ Transcript AI 備援中...";
        }
        setYtCcStatus("🔄 第一層未取得公開字幕，正自動改用 Transcript AI 備援抓取...", "loading");
        try {
          const aiCaptions = await fetchYoutubeTranscriptAi(videoId, transcriptAiKey);
          if ($("ytTranscriptInput")) {
            $("ytTranscriptInput").value = aiCaptions;
          }
          const okAiMsg = "✅ 已透過 Transcript AI 自動抓回字幕（已清理時間軸），請點下方解析按鈕生成字卡！";
          setYtCcStatus(okAiMsg, "success");
          showToast("✅ 已透過 Transcript AI 自動抓回字幕！", "success");
          return;
        } catch (aiErr) {
          const aiMsg = "⚠️ " + (aiErr && aiErr.message ? aiErr.message : "Transcript AI 備援失敗，請點右側按鈕開啟網頁免費複製");
          setYtCcStatus(aiMsg, "warn");
          showToast(aiMsg, "warn");
          return;
        }
      }

      // 若未設定 Transcript AI Key 且第一層未成功，顯示清楚原因並引導填入 Key 或一鍵前往網頁免費複製
      const friendlyMsg = layer1Err
        ? resolveYoutubeCcErrorMessage(layer1Err)
        : "ℹ️ 此影片未抓到有效公開 CC 字幕；您可在下方展開填入 Transcript AI Key（每日免費 10 次自動備援），或點右側「🌐 前往 Transcript AI 複製」免費貼回。";
      setYtCcStatus(friendlyMsg, "warn");
      showToast(friendlyMsg, "warn");
    } finally {
      if (fetchBtn) {
        fetchBtn.disabled = false;
        fetchBtn.textContent = origText;
      }
    }
  }

  function updateYoutubePreviewBanner() {
    const url = $("ytUrlInput").value.trim();
    const videoId = extractYoutubeId(url);
    const banner = $("ytVideoBanner");
    if (!videoId) {
      banner.hidden = true;
      return;
    }
    banner.hidden = false;
    $("ytThumbImg").src = "https://img.youtube.com/vi/" + videoId + "/hqdefault.jpg";
    $("ytVideoIdLabel").textContent = "Video ID: " + videoId;
    $("ytOpenLink").href = "https://www.youtube.com/watch?v=" + videoId;
  }

  function hasChineseChars(str) {
    return /[\u4e00-\u9fff]/.test(str);
  }

  const TRANSCRIPT_STOP_WORDS = new Set([
    "about", "above", "after", "again", "against", "almost", "alone", "along", "already", "also",
    "although", "always", "among", "another", "anyone", "anything", "anywhere", "around", "away",
    "back", "because", "been", "before", "being", "below", "between", "both", "but", "came",
    "cannot", "could", "couldn", "didn", "does", "doesn", "doing", "done", "down", "during",
    "each", "either", "else", "enough", "even", "ever", "every", "everyone", "everything",
    "few", "first", "for", "from", "further", "gave", "get", "gets", "getting", "give", "given",
    "goes", "going", "gone", "good", "got", "great", "had", "has", "have", "having", "here",
    "hers", "herself", "him", "himself", "his", "how", "however", "into", "isn", "its", "itself",
    "just", "keep", "kind", "know", "known", "last", "least", "less", "let", "like", "likely",
    "little", "look", "looking", "looks", "made", "make", "making", "many", "may", "maybe", "mean",
    "might", "more", "most", "much", "must", "myself", "near", "need", "never", "new", "next",
    "nice", "none", "nothing", "now", "often", "okay", "once", "one", "only", "onto", "other",
    "others", "our", "ours", "ourselves", "out", "over", "own", "part", "people", "perhaps",
    "please", "put", "quite", "rather", "really", "right", "said", "same", "say", "saying", "says",
    "see", "seem", "seems", "seen", "several", "shall", "she", "should", "shouldn", "show", "since",
    "some", "somebody", "someone", "something", "sometimes", "somewhere", "soon", "still", "such",
    "sure", "take", "taken", "takes", "taking", "talk", "talking", "tell", "than", "thank",
    "thanks", "that", "their", "theirs", "them", "themselves", "then", "there", "these", "they",
    "thing", "things", "think", "thinking", "this", "those", "though", "thought", "through", "thus",
    "time", "times", "today", "together", "told", "too", "took", "toward", "towards", "tried",
    "try", "trying", "under", "until", "upon", "use", "used", "using", "very", "want", "wanted",
    "wants", "was", "wasn", "way", "ways", "week", "well", "went", "were", "weren", "what",
    "whatever", "when", "where", "whereas", "wherever", "whether", "which", "while", "who",
    "whoever", "whom", "whose", "why", "will", "with", "within", "without", "won", "would",
    "wouldn", "yeah", "year", "years", "yes", "yet", "you", "your", "yours", "yourself", "yourselves"
  ]);

  function trimConciseEnglishClause(sentence, targetWord, maxWords) {
    const limit = maxWords || 14;
    const cleaned = stripUrlsFromLine(sentence || "").replace(/\s+/g, " ").trim();
    if (!cleaned) return "";

    const words = cleaned.split(/\s+/);
    if (words.length <= limit) {
      const cap = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      return /[.!?]$/.test(cap) ? cap : cap + ".";
    }

    const targetLower = String(targetWord || "").toLowerCase().split(/\s+/)[0] || "";
    // 優先從子句切分（逗號、分號、連接詞）找出包含目標單字的最精簡子句
    const clauses = cleaned
      .split(/(?:[,;—–]|\s-\s|\s+(?:because|which|while|although|however|before|after)\s+)/i)
      .map(function (c) {
        return c.trim();
      })
      .filter(function (c) {
        return c.split(/\s+/).length >= 4;
      });

    for (let i = 0; i < clauses.length; i += 1) {
      const cWords = clauses[i].split(/\s+/);
      if (targetLower && clauses[i].toLowerCase().indexOf(targetLower) >= 0 && cWords.length <= limit) {
        const cap = clauses[i].charAt(0).toUpperCase() + clauses[i].slice(1);
        return /[.!?]$/.test(cap) ? cap : cap + ".";
      }
    }

    // 否則圍繞目標單字擷取最多 14 字的精簡視窗
    let hitIdx = 0;
    if (targetLower) {
      for (let i = 0; i < words.length; i += 1) {
        if (words[i].toLowerCase().indexOf(targetLower) >= 0) {
          hitIdx = i;
          break;
        }
      }
    }
    const half = Math.floor(limit / 2);
    let start = Math.max(0, hitIdx - half);
    let end = Math.min(words.length, start + limit);
    if (end - start < limit) {
      start = Math.max(0, end - limit);
    }
    let slice = words.slice(start, end).join(" ").replace(/^[,;:\-–\s]+|[,;:\-–\s]+$/g, "");
    if (!slice) slice = words.slice(0, limit).join(" ");
    slice = slice.charAt(0).toUpperCase() + slice.slice(1);
    return /[.!?]$/.test(slice) ? slice : slice + ".";
  }

  function extractChineseTopicVocabOffline(rawText, titleText) {
    const lexicon =
      (window.ScenarioLibrary && Array.isArray(window.ScenarioLibrary.OFFLINE_TOPIC_LEXICON))
        ? window.ScenarioLibrary.OFFLINE_TOPIC_LEXICON
        : [];
    const topicMeta =
      (window.ScenarioLibrary && window.ScenarioLibrary.OFFLINE_TOPIC_META) || {};
    if (lexicon.length === 0) return [];

    const cleanBody = cleanFetchedYoutubeCaptions(rawText);
    const titleStr = String(titleText || "").trim();
    const titleLower = titleStr.toLowerCase();
    const bodyLower = cleanBody.toLowerCase();
    const combinedLen = (titleStr + cleanBody).replace(/\s+/g, "").length;

    const countOccurrences = function (haystack, needle, maxCap) {
      if (!haystack || !needle) return 0;
      let count = 0;
      let pos = 0;
      while (count < maxCap) {
        const idx = haystack.indexOf(needle, pos);
        if (idx < 0) break;
        count += 1;
        pos = idx + needle.length;
      }
      return count;
    };

    // 1. 計算各生活主題權重
    const topicScores = {};
    Object.keys(topicMeta).forEach(function (tKey) {
      const triggers = String((topicMeta[tKey] && topicMeta[tKey].triggers) || "")
        .split("|")
        .filter(Boolean);
      let score = 0;
      triggers.forEach(function (kw) {
        const kwL = kw.toLowerCase();
        if (titleLower.indexOf(kwL) >= 0) score += 10;
        const bodyHits = countOccurrences(bodyLower, kwL, 5);
        if (bodyHits > 0) score += 2.5 + bodyHits * 1.2;
      });
      topicScores[tKey] = score;
    });

    // 2. 計算每筆離線雙語詞庫條目的關聯分數
    const scored = lexicon.map(function (entry, idx) {
      let directScore = 0;
      const wordLower = String(entry.word || "").toLowerCase();
      if (wordLower.length >= 3) {
        if (titleLower.indexOf(wordLower) >= 0) directScore += 14;
        if (bodyLower.indexOf(wordLower) >= 0) directScore += 9;
      }
      const kws = Array.isArray(entry.keywords) ? entry.keywords : [];
      for (let i = 0; i < kws.length; i += 1) {
        const kwL = String(kws[i] || "").toLowerCase();
        if (!kwL) continue;
        if (titleLower.indexOf(kwL) >= 0) directScore += 12;
        const hits = countOccurrences(bodyLower, kwL, 4);
        if (hits > 0) directScore += 4 + hits * 1.5;
      }
      const topicScore = topicScores[entry.topic] || 0;
      const totalScore = directScore + topicScore * 0.45;
      return {
        entry: entry,
        directScore: directScore,
        topicScore: topicScore,
        totalScore: totalScore,
        origIdx: idx
      };
    });

    scored.sort(function (a, b) {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.directScore !== a.directScore) return b.directScore - a.directScore;
      return a.origIdx - b.origIdx;
    });

    // 決定目標題數：內容豐富時穩定產出 55～60 題；極短文字只擷取有效相關詞彙不硬湊雜訊
    const directMatched = scored.filter(function (s) {
      return s.directScore > 0;
    });
    const hasTopicMatch = Object.keys(topicScores).some(function (k) {
      return topicScores[k] > 0;
    });

    let targetCount = 58;
    if (combinedLen < 24) {
      targetCount = Math.min(20, Math.max(directMatched.length, hasTopicMatch ? 12 : 8));
    } else if (combinedLen < 50) {
      targetCount = Math.min(40, Math.max(directMatched.length, 25));
    } else {
      targetCount = 58;
    }

    const picked = [];
    const seenWords = new Set();

    // 先放入直接命中的詞彙
    for (let i = 0; i < scored.length && picked.length < targetCount; i += 1) {
      const s = scored[i];
      if (s.directScore <= 0) continue;
      const key = s.entry.word.toLowerCase();
      if (seenWords.has(key)) continue;
      seenWords.add(key);
      picked.push(s.entry);
    }

    // 若不足目標題數，從高相關主題依權重遞補至 50～60 張（若完全無命中主題則取旅遊／生活高頻詞）
    for (let i = 0; i < scored.length && picked.length < targetCount; i += 1) {
      const s = scored[i];
      if (combinedLen < 24 && s.topicScore <= 0) break;
      const key = s.entry.word.toLowerCase();
      if (seenWords.has(key)) continue;
      seenWords.add(key);
      picked.push(s.entry);
    }

    return picked.slice(0, 60).map(function (e) {
      return {
        word: e.word,
        partOfSpeech: e.partOfSpeech || (e.word.includes(" ") ? "phrase" : "word"),
        meaningZh: e.meaningZh,
        exampleEn: e.exampleEn,
        exampleZh: e.exampleZh
      };
    });
  }

  function extractTopicVocabFromTranscript(sentences, titleText) {
    const cleanSentences = (sentences || [])
      .map(function (s) {
        return stripUrlsFromLine(s).replace(/\s+/g, " ").trim();
      })
      .filter(function (s) {
        return s.length >= 6 && s.split(/\s+/).length >= 3 && !isPromotionalTranscriptLine(s);
      });

    if (cleanSentences.length === 0) return [];

    // 建立內建詞庫快速查詢表，若英文生詞剛好在詞庫中可直接帶出繁體中文釋義
    const lexiconMap = new Map();
    const lexicon =
      (window.ScenarioLibrary && Array.isArray(window.ScenarioLibrary.OFFLINE_TOPIC_LEXICON))
        ? window.ScenarioLibrary.OFFLINE_TOPIC_LEXICON
        : [];
    lexicon.forEach(function (e) {
      if (e && e.word) lexiconMap.set(e.word.toLowerCase(), e);
    });

    const candidates = new Map();
    const recordCandidate = function (term, pos, sentence, bonusScore) {
      const key = term.toLowerCase();
      if (candidates.has(key)) {
        const entry = candidates.get(key);
        entry.score += 1 + (bonusScore || 0);
        if (sentence.length < entry.exampleEn.length && sentence.length >= 16) {
          entry.exampleEn = sentence;
        }
      } else {
        candidates.set(key, {
          word: term,
          partOfSpeech: pos,
          score: 1 + (bonusScore || 0),
          exampleEn: sentence
        });
      }
    };

    cleanSentences.forEach(function (sent) {
      const tokens = sent.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
      const cleanedTokens = tokens.map(function (t) {
        return t.replace(/'s$|n't$|'re$|'ve$|'ll$|'d$|'m$/i, "");
      });

      // Extract 2-word topic collocations (both non-stop-words, length >= 4)
      for (let i = 0; i < cleanedTokens.length - 1; i += 1) {
        const l1 = cleanedTokens[i].toLowerCase();
        const l2 = cleanedTokens[i + 1].toLowerCase();
        if (
          l1.length >= 4 &&
          l2.length >= 4 &&
          !TRANSCRIPT_STOP_WORDS.has(l1) &&
          !TRANSCRIPT_STOP_WORDS.has(l2) &&
          l1 !== l2
        ) {
          const phrase = l1 + " " + l2;
          const lexBonus = lexiconMap.has(phrase) ? 2.0 : 0.7;
          recordCandidate(phrase, "phrase", sent, lexBonus);
        }
      }

      // Extract single core content words
      cleanedTokens.forEach(function (tok) {
        const lw = tok.toLowerCase();
        if (lw.length < 4 || TRANSCRIPT_STOP_WORDS.has(lw)) return;
        const lexBonus = lexiconMap.has(lw) ? 1.5 : lw.length >= 6 ? 0.35 : 0.1;
        recordCandidate(lw, "word", sent, lexBonus);
      });
    });

    const sorted = Array.from(candidates.values()).sort(function (a, b) {
      return b.score - a.score;
    });

    const picked = [];
    const seenExact = new Set();
    const usedSingleWords = new Set();

    const pushCandidate = function (cand) {
      const key = cand.word.toLowerCase();
      if (seenExact.has(key)) return;
      seenExact.add(key);
      const lexHit = lexiconMap.get(key);
      const conciseEx = trimConciseEnglishClause(cand.exampleEn, cand.word, 14);
      picked.push({
        word: cand.word,
        meaningZh: lexHit ? lexHit.meaningZh : "（待補中文）",
        exampleEn: conciseEx || (lexHit ? lexHit.exampleEn : cand.exampleEn),
        exampleZh: lexHit && !conciseEx ? lexHit.exampleZh : "（待補例句翻譯）",
        partOfSpeech: lexHit ? lexHit.partOfSpeech : cand.partOfSpeech
      });
    };

    // Pass 1：優先不重複的片語與核心單詞
    for (let i = 0; i < sorted.length && picked.length < 60; i += 1) {
      const cand = sorted[i];
      if (cand.partOfSpeech === "phrase") {
        const parts = cand.word.split(" ");
        if (usedSingleWords.has(parts[0]) && usedSingleWords.has(parts[1])) continue;
        usedSingleWords.add(parts[0]);
        usedSingleWords.add(parts[1]);
      } else {
        if (usedSingleWords.has(cand.word.toLowerCase())) continue;
        usedSingleWords.add(cand.word.toLowerCase());
      }
      pushCandidate(cand);
    }

    // Pass 2：若影片內容豐富且尚未滿 55 題，從剩餘獨特單詞／片語遞補至 60 題
    if (picked.length < 55) {
      for (let i = 0; i < sorted.length && picked.length < 60; i += 1) {
        pushCandidate(sorted[i]);
      }
    }

    if (
      window.ScenarioLibrary &&
      typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
    ) {
      return window.ScenarioLibrary.sanitizeAndRankScenarioItems(picked, {
        title: titleText || "",
        contextText: cleanSentences.join(" "),
        sortByRelevance: true,
        maxItems: 60
      });
    }
    return picked.slice(0, 60);
  }

  function parseTextToItems(rawText, options) {
    const opts = options || {};
    const titleText = String(opts.title || "").trim();
    const lines = String(rawText || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map(function (line) {
        return line.trim();
      })
      .filter(function (line) {
        if (!line) return false;
        if (/^\d+$/.test(line)) return false;
        if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(line)) return false;
        if (isPromotionalTranscriptLine(line)) return false;
        return true;
      })
      .map(function (line) {
        return stripUrlsFromLine(
          line.replace(/^\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–]?\s*/, "")
        );
      })
      .filter(Boolean);

    const items = [];
    const freeEnglishSentences = [];
    const freeChineseChunks = [];

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];

      // Case 1: Pipe-delimited format: word | meaningZh | exampleEn | exampleZh
      if (line.includes("|")) {
        const parts = line.split("|").map(function (p) {
          return p.trim();
        });
        if (parts[0]) {
          items.push({
            word: parts[0],
            meaningZh: parts[1] || "（影片重點句型）",
            exampleEn: parts[2] || parts[0],
            exampleZh: parts[3] || parts[1] || "（來自教學影片）",
            partOfSpeech: parts[0].includes(" ") ? "phrase" : "word"
          });
        }
        continue;
      }

      // Case 2: "english - chinese" or "english : chinese"
      const sepMatch = line.match(/^([A-Za-z0-9\s,'".!?/-]+?)\s*[-–:：]\s*(.+)$/);
      if (sepMatch && hasChineseChars(sepMatch[2])) {
        const enPart = sepMatch[1].trim();
        const zhPart = sepMatch[2].trim();
        items.push({
          word: enPart,
          meaningZh: zhPart,
          exampleEn: enPart,
          exampleZh: zhPart,
          partOfSpeech: enPart.includes(" ") ? "phrase" : "word"
        });
        continue;
      }

      // Case 3: Alternating English line followed by Chinese line
      const nextLine = lines[i + 1] || "";
      if (
        !hasChineseChars(line) &&
        line.length <= 160 &&
        nextLine &&
        hasChineseChars(nextLine) &&
        nextLine.length <= 160 &&
        !nextLine.includes("|")
      ) {
        items.push({
          word: line,
          meaningZh: nextLine,
          exampleEn: line,
          exampleZh: nextLine,
          partOfSpeech: line.includes(" ") ? "sentence" : "word"
        });
        i += 1;
        continue;
      }

      // Case 4: Unstructured transcript text (Chinese-dominant or English-dominant)
      if (hasChineseChars(line)) {
        freeChineseChunks.push(line);
      } else {
        const sentences = line
          .split(/(?<=[.!?])\s+/)
          .map(function (s) {
            return s.trim();
          })
          .filter(function (s) {
            return s.length >= 4 && !hasChineseChars(s) && !isPromotionalTranscriptLine(s);
          });

        sentences.forEach(function (sent) {
          // 若為無標點超長英文自動字幕，每 16 字切一段以利子句萃取
          const wArr = sent.split(/\s+/);
          if (wArr.length > 26 && !/[.!?]/.test(sent)) {
            for (let k = 0; k < wArr.length; k += 16) {
              freeEnglishSentences.push(wArr.slice(k, k + 16).join(" "));
            }
          } else {
            freeEnglishSentences.push(sent);
          }
        });
      }
    }

    const zhTextAll = freeChineseChunks.join("\n");
    const enTextAll = freeEnglishSentences.join(" ");
    const zhCharCount = (zhTextAll.match(/[\u4e00-\u9fff]/g) || []).length;
    const enWordCount = (enTextAll.match(/[A-Za-z]{3,}/g) || []).length;

    // 情境 A：以中文為主的字幕（含無標點長文）➔ 透過離線雙語主題詞庫精準產出 50～60 張中英關鍵字單詞卡
    if (zhCharCount >= 10 && zhCharCount >= enWordCount) {
      const zhVocabItems = extractChineseTopicVocabOffline(zhTextAll + "\n" + enTextAll, titleText);
      zhVocabItems.forEach(function (vi) {
        items.push(vi);
      });
    } else if (freeEnglishSentences.length > 0) {
      // 情境 B：以英文為主的字幕 ➔ 精選 50～60 個核心實詞／短片語＋精簡 14 字內延伸短例句
      const enVocabItems = extractTopicVocabFromTranscript(freeEnglishSentences, titleText);
      enVocabItems.forEach(function (vi) {
        items.push(vi);
      });
    } else if (zhCharCount > 0) {
      const fallbackZh = extractChineseTopicVocabOffline(zhTextAll, titleText);
      fallbackZh.forEach(function (vi) {
        items.push(vi);
      });
    }

    if (
      window.ScenarioLibrary &&
      typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
    ) {
      return window.ScenarioLibrary.sanitizeAndRankScenarioItems(items, {
        title: titleText,
        contextText: rawText,
        sortByRelevance: true,
        maxItems: 60
      });
    }
    return items.slice(0, 60);
  }

  function isPlaceholderChinese(zhText) {
    const t = String(zhText || "").trim();
    if (!t) return true;
    if (!hasChineseChars(t)) return true;
    if (
      /^[（(]?(?:影片原句跟讀|可點擊編輯或搭配字幕學習|影片重點句型|來自教學影片|請補上中文翻譯|英文原句|待補中文|待補例句翻譯)[)）]?$/.test(
        t
      )
    ) {
      return true;
    }
    return false;
  }

  function itemNeedsChineseTranslation(item) {
    if (!item) return false;
    const enSource = String(item.word || item.exampleEn || "").trim();
    if (!enSource || !/[A-Za-z]/.test(enSource)) return false;
    if (isPlaceholderChinese(item.meaningZh)) return true;
    if (item.exampleEn && isPlaceholderChinese(item.exampleZh)) return true;
    return false;
  }

  async function translateBatchViaGemini(batchEntries) {
    const lines = batchEntries.map(function (entry, i) {
      const w = String(entry.item.word || "").trim();
      const ex = String(entry.item.exampleEn || "").trim();
      if (ex && ex !== w) {
        return i + ". WORD: " + w + " || EXAMPLE: " + ex;
      }
      return i + ". SENTENCE: " + w;
    });

    const prompt = [
      "你是台灣母語英文老師。請將以下英文單字或句子翻譯成自然道地的「繁體中文（台灣用語）」。",
      "嚴格只回傳純 JSON，格式如下：",
      '{"translations":[{"idx":0,"meaningZh":"繁體中文意思或整句翻譯","exampleZh":"例句繁體中文翻譯"}]}',
      "規則：",
      "1. idx 必須與輸入編號完全對應，不可遺漏。",
      "2. 若輸入為整句（SENTENCE），meaningZh 與 exampleZh 皆填該句道地繁體中文翻譯。",
      "3. 嚴禁輸出任何解釋文字或 Markdown 標記。",
      "",
      lines.join("\n")
    ].join("\n");

    let parsed = null;
    let proxyErr = null;

    // 1. 優先透過 GAS geminiProxy 安全中繼
    if (getGasUrl()) {
      try {
        const gasRes = await gasPost(
          {
            action: "geminiProxy",
            prompt: prompt,
            expectJson: true
          },
          45000
        );
        parsed = (gasRes && gasRes.json) || extractJsonFromRelay(gasRes);
      } catch (err) {
        proxyErr = err;
      }
    }

    // 2. 若本機有設定 Gemini API Key，於 GAS 未部署 geminiProxy 或離線時自動備援
    if ((!parsed || !Array.isArray(parsed.translations)) && state.settings.geminiApiKey.trim()) {
      try {
        parsed = await callGeminiJson(prompt);
      } catch (localErr) {
        if (!proxyErr) proxyErr = localErr;
      }
    }

    if (!parsed || !Array.isArray(parsed.translations)) {
      if (proxyErr && /Unknown POST action:\s*geminiProxy/i.test(String(proxyErr.message || ""))) {
        throw new Error(
          "雲端 GAS 尚未部署 v012（缺少 geminiProxy 路由），請重新部署最新 GAS.txt，或於「⚙️ 設定」填入個人 Gemini API Key"
        );
      }
      throw proxyErr || new Error("AI 翻譯未回傳有效格式");
    }

    return parsed.translations;
  }

  async function batchTranslateItems(items, options) {
    const opts = options || {};
    const batchSize = opts.batchSize || 15;
    const targets = [];
    for (let i = 0; i < items.length; i += 1) {
      if (itemNeedsChineseTranslation(items[i])) {
        targets.push({ origIndex: i, item: items[i] });
      }
    }
    if (targets.length === 0) {
      return { translatedCount: 0, totalTargets: 0 };
    }

    let translatedCount = 0;
    for (let start = 0; start < targets.length; start += batchSize) {
      const slice = targets.slice(start, start + batchSize);
      if (typeof opts.onProgress === "function") {
        opts.onProgress(Math.min(start + slice.length, targets.length), targets.length);
      }
      const results = await translateBatchViaGemini(slice);
      results.forEach(function (tr, arrIdx) {
        const idx = typeof tr.idx === "number" ? tr.idx : arrIdx;
        const target = slice[idx];
        if (!target) return;
        const mZh = String(tr.meaningZh || tr.zh || "").trim();
        const eZh = String(tr.exampleZh || mZh || "").trim();
        if (mZh && hasChineseChars(mZh)) {
          target.item.meaningZh = mZh;
          target.item.exampleZh = eZh || mZh;
          translatedCount += 1;
        }
      });
      if (typeof opts.onBatchDone === "function") {
        opts.onBatchDone(translatedCount, targets.length);
      }
    }

    return { translatedCount: translatedCount, totalTargets: targets.length };
  }

  function updateCardMissingZhBar() {
    const bar = $("cardTranslateMissingBar");
    const label = $("cardMissingZhLabel");
    const btn = $("cardTranslateMissingBtn");
    if (!bar || !label || !btn) return;
    const scenario = getActiveScenario();
    if (!scenario || !Array.isArray(scenario.items)) {
      bar.hidden = true;
      return;
    }
    const missingCount = scenario.items.filter(itemNeedsChineseTranslation).length;
    if (missingCount === 0) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    label.textContent = "偵測到本情境有 " + missingCount + " 張純英文字卡尚未補齊中文翻譯";
    if (!btn.disabled) {
      btn.textContent = "🇹🇼 一鍵補齊本包中文翻譯 (" + missingCount + ")";
    }
  }

  async function translateActiveScenarioMissingChinese() {
    const scenario = getActiveScenario();
    if (!scenario || !Array.isArray(scenario.items)) return;
    const missingCount = scenario.items.filter(itemNeedsChineseTranslation).length;
    if (missingCount === 0) {
      showToast("本情境所有字卡皆已有中文翻譯！", "success");
      updateCardMissingZhBar();
      return;
    }
    if (!getGasUrl() && !state.settings.geminiApiKey.trim()) {
      showToast("請先確認 GAS 雲端網址或於「⚙️ 設定」填入 Gemini API Key", "warn");
      return;
    }

    const btn = $("cardTranslateMissingBtn");
    const origText = btn ? btn.textContent : "🇹🇼 一鍵補齊本包中文翻譯";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "⏳ 補齊翻譯中 (0 / " + missingCount + ")...";
    }

    try {
      const res = await batchTranslateItems(scenario.items, {
        batchSize: 15,
        onProgress: function (done, total) {
          if (btn) btn.textContent = "⏳ 補齊翻譯中 (" + done + " / " + total + ")...";
        },
        onBatchDone: function () {
          renderFlashcardSection();
        }
      });

      if (res.translatedCount > 0) {
        if (scenario.source === "builtin") {
          const overrides = safeJsonParse(localStorage.getItem(STORAGE_KEYS.BUILTIN_OVERRIDES), {});
          overrides[scenario.id] = Object.assign({}, overrides[scenario.id] || {}, {
            items: scenario.items
          });
          localStorage.setItem(STORAGE_KEYS.BUILTIN_OVERRIDES, JSON.stringify(overrides));
          saveScenarioToCloud(scenario);
        } else {
          addOrUpdateScenario(scenario);
        }
        renderFlashcardSection();
        renderAltLoopUI();
        rebuildPlayerQueue();
        showToast("🇹🇼 已自動補齊 " + res.translatedCount + " 張字卡中文翻譯並同步儲存！", "success");
      } else {
        showToast("未能取得新的中文翻譯，請稍後再試", "warn");
      }
    } catch (err) {
      showToast("補齊翻譯失敗：" + (err && err.message ? err.message : "請稍後重試"), "warn");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText;
      }
      updateCardMissingZhBar();
    }
  }

  async function translateYoutubeParsedItems(options) {
    const opts = options || {};
    if (!Array.isArray(state.ytParsedItems) || state.ytParsedItems.length === 0) return;
    const missingCount = state.ytParsedItems.filter(itemNeedsChineseTranslation).length;
    if (missingCount === 0) {
      if (!opts.auto) showToast("預覽中的所有字卡皆已包含中文翻譯！", "success");
      return;
    }
    if (!getGasUrl() && !state.settings.geminiApiKey.trim()) {
      if (!opts.auto) {
        showToast("請先確認 GAS 雲端網址或於「⚙️ 設定」填入 Gemini API Key", "warn");
      }
      return;
    }

    const btn = $("ytTranslateMissingBtn");
    if (btn) {
      btn.hidden = false;
      btn.disabled = true;
      btn.textContent = "⏳ 自動補齊中文翻譯中 (0 / " + missingCount + ")...";
    }
    setYtCcStatus("🔄 偵測到 " + missingCount + " 句純英文字卡，正分段批次補齊繁體中文翻譯...", "loading");

    try {
      const res = await batchTranslateItems(state.ytParsedItems, {
        batchSize: 15,
        onProgress: function (done, total) {
          if (btn) btn.textContent = "⏳ 補齊中文翻譯中 (" + done + " / " + total + ")...";
          setYtCcStatus("🔄 正在分段補齊繁體中文翻譯（" + done + " / " + total + " 句）...", "loading");
        },
        onBatchDone: function () {
          renderYoutubeParsedPreview(state.ytParsedItems);
        }
      });

      renderYoutubeParsedPreview(state.ytParsedItems);
      if (res.translatedCount > 0) {
        const okMsg = "✅ 已自動補齊 " + res.translatedCount + " 句道地繁體中文翻譯！確認後請點「💾 打包存入情境庫」。";
        setYtCcStatus(okMsg, "success");
        showToast("🇹🇼 已補齊 " + res.translatedCount + " 句繁體中文翻譯！", "success");
      }
    } catch (err) {
      const errMsg = "⚠️ 自動補齊中文翻譯未完成：" + (err && err.message ? err.message : "請稍後重試");
      setYtCcStatus(errMsg, "warn");
      if (!opts.auto) {
        showToast(errMsg, "warn");
      }
    } finally {
      if (btn) {
        btn.disabled = false;
      }
      renderYoutubeParsedPreview(state.ytParsedItems);
    }
  }

  function renderYoutubeParsedPreview(items) {
    state.ytParsedItems = items;
    const box = $("ytParsedResults");
    const list = $("ytParsedList");
    const saveBtn = $("ytSavePackBtn");
    const transBtn = $("ytTranslateMissingBtn");

    if (!items || items.length === 0) {
      box.hidden = true;
      saveBtn.disabled = true;
      if (transBtn) transBtn.hidden = true;
      return;
    }

    box.hidden = false;
    saveBtn.disabled = false;
    $("ytParsedCount").textContent = String(items.length);

    const missingCount = items.filter(itemNeedsChineseTranslation).length;
    if (transBtn) {
      if (missingCount > 0) {
        transBtn.hidden = false;
        if (!transBtn.disabled) {
          transBtn.textContent = "🇹🇼 一鍵補齊全部中文翻譯 (" + missingCount + ")";
        }
      } else {
        transBtn.hidden = true;
      }
    }

    list.innerHTML = "";

    items.forEach(function (it, idx) {
      const card = createEl("div", "yt-parsed-card");
      const head = createEl("div", "yt-parsed-word-row");
      head.appendChild(createEl("div", "yt-parsed-word", idx + 1 + ". " + it.word));
      if (it.partOfSpeech) {
        head.appendChild(createEl("span", "yt-parsed-pos", it.partOfSpeech));
      }
      card.appendChild(head);
      card.appendChild(createEl("div", "yt-parsed-meaning", it.meaningZh));
      if (it.exampleEn && it.exampleEn !== it.word) {
        card.appendChild(createEl("div", "yt-parsed-example", it.exampleEn));
      }
      if (it.exampleZh && !isPlaceholderChinese(it.exampleZh) && it.exampleZh !== it.meaningZh) {
        card.appendChild(createEl("div", "yt-parsed-example-zh", it.exampleZh));
      }
      list.appendChild(card);
    });
  }

  function handleYoutubeOfflineParse() {
    state.ytCloudScenario = null;
    const raw = $("ytTranscriptInput").value.trim();
    const ytTitle = $("ytTitleInput") ? $("ytTitleInput").value.trim() : "";
    if (!raw) {
      showToast("請先貼上 YouTube 字幕、逐字稿或單字清單", "warn");
      return;
    }
    const items = parseTextToItems(raw, { title: ytTitle });
    if (items.length === 0) {
      showToast("未能萃取有效關鍵字卡，請確認字幕內容", "warn");
      return;
    }
    renderYoutubeParsedPreview(items);
    const missingCount = items.filter(itemNeedsChineseTranslation).length;
    if (missingCount > 0 && (getGasUrl() || state.settings.geminiApiKey.trim())) {
      showToast("離線解析完成（" + items.length + " 張關鍵字卡），正自動補齊中文翻譯...", "success");
      translateYoutubeParsedItems({ auto: true });
    } else {
      showToast("離線智慧解析完成！共產出 " + items.length + " 張雙語關鍵字單詞卡", "success");
    }
  }

  async function handleYoutubeAiParse() {
    const raw = $("ytTranscriptInput").value.trim();
    const ytUrl = $("ytUrlInput").value.trim();
    const ytTitle = $("ytTitleInput").value.trim();

    if (!raw && !ytUrl) {
      showToast("請先貼上 YouTube 連結或字幕／逐字稿", "warn");
      return;
    }

    state.ytCloudScenario = null;
    const btn = $("ytParseAiBtn");
    btn.disabled = true;
    btn.textContent = "⏳ AI 萃取中...";

    const cleanTranscript = cleanFetchedYoutubeCaptions(raw).slice(0, 8000);
    const prompt = [
      "你是台灣母語英文老師。請先辨識這段 YouTube 影片標題與字幕的核心主題，再挑出與該主題高度相關、實用的英文生詞或短片語（目標產出 50～60 個；若為極短影片則擷取所有有效相關詞彙，並將主題關聯度最高的詞彙排在最前面）。",
      "嚴格淨化規則（務必遵守）：(1) word 不可含人名（如 John/Mary/David/Ken/Mike/Tom/Lisa/Amy/小明/阿Ken 等，保留 April/May/Summer/Grace 等一般生活詞義）；(2) word 不可含任何數字或英數混搭（如 00:12/1080p/5G/No.1）；(3) 不可含網址或網域（如 http/www/.com/.tw/.ai/youtu.be）；(4) word 不可含任何標點符號與特殊字元（僅保留純英文字母與空白）；(5) word 只能放 1～4 字英文生詞或短片語，exampleEn 放 14 字以內簡短延伸例句，生詞與例句嚴格分開。",
      "Return ONLY valid JSON: {\"topic\":\"影片主題\",\"items\":[{\"word\":\"...\",\"partOfSpeech\":\"phrase|noun|verb|adj\",\"meaningZh\":\"繁體中文意思\",\"exampleEn\":\"Short natural example sentence.\",\"exampleZh\":\"延伸例句繁體中文翻譯\"}]}",
      ytTitle ? "Video Title: " + ytTitle : "",
      "Transcript:",
      cleanTranscript
    ].filter(Boolean).join("\n");

    try {
      let extracted = [];

      // 1. 優先透過 GAS geminiProxy 安全中繼以主題生詞＋短例句模式萃取（上限 60 個）
      if (getGasUrl() && cleanTranscript) {
        try {
          const proxyRes = await gasPost(
            {
              action: "geminiProxy",
              prompt: prompt,
              expectJson: true
            },
            50000
          );
          const proxyJson = (proxyRes && proxyRes.json) || extractJsonFromRelay(proxyRes);
          if (proxyJson && Array.isArray(proxyJson.items) && proxyJson.items.length > 0) {
            extracted = proxyJson.items.slice(0, 60);
          }
        } catch (_) {
          // Fallback to analyzeYoutube or local key
        }
      }

      // 2. Fallback to GAS Cloud AI Relay (v004 action: 'analyzeYoutube')
      if (extracted.length === 0 && getGasUrl()) {
        try {
          const gasRes = await gasPost({
            action: "analyzeYoutube",
            url: ytUrl,
            transcript: cleanTranscript.slice(0, 6000),
            sceneTitle: ytTitle
          });
          if (gasRes && gasRes.scenario) {
            state.ytCloudScenario = gasRes.scenario;
            const scCards = gasRes.scenario.cards || gasRes.scenario.items || [];
            if (Array.isArray(scCards) && scCards.length > 0) {
              extracted = scCards.slice(0, 60).map(function (c, idx) {
                return window.ScenarioLibrary.normalizeItem(c, idx, "yt");
              }).filter(Boolean);
            }
          } else {
            const relayData = extractJsonFromRelay(gasRes);
            if (relayData && Array.isArray(relayData.items)) {
              extracted = relayData.items.slice(0, 60);
            }
          }
        } catch (_) {
          // Continue to local key fallback or offline parser
        }
      }

      // 3. Fallback to optional local Gemini API key
      if (extracted.length === 0 && state.settings.geminiApiKey.trim() && cleanTranscript) {
        const res = await callGeminiJson(prompt);
        extracted = Array.isArray(res && res.items) ? res.items.slice(0, 60) : [];
      }

      if (
        extracted.length > 0 &&
        window.ScenarioLibrary &&
        typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
      ) {
        extracted = window.ScenarioLibrary.sanitizeAndRankScenarioItems(extracted, {
          title: ytTitle,
          contextText: cleanTranscript,
          sortByRelevance: true,
          maxItems: 60
        });
      }

      if (extracted.length === 0) {
        throw new Error("未取得雲端 AI 萃取結果，改用離線主題生詞解析");
      }
      renderYoutubeParsedPreview(extracted);
      showToast("AI 主題生詞解析完成！共產生 " + extracted.length + " 張字卡", "success");
    } catch (err) {
      showToast(err.message + "，自動使用離線智慧解析", "warn");
      if (raw) {
        handleYoutubeOfflineParse();
      }
    } finally {
      btn.disabled = false;
      btn.textContent = "✨ Gemini AI 深度萃取（需設定 Key）";
    }
  }

  function saveYoutubePack() {
    if (state.ytParsedItems.length === 0) {
      showToast("請先執行解析預覽", "warn");
      return;
    }

    if (state.ytCloudScenario) {
      const cloudSaved = addOrUpdateScenario(state.ytCloudScenario, { skipCloud: true });
      state.ytCloudScenario = null;
      if (cloudSaved) {
        selectScenario(cloudSaved.id);
        switchTab("cards");
        showToast("已載入並切換至雲端 YouTube 情境包「" + cloudSaved.title + "」！🎉", "success");
        return;
      }
    }

    const title = $("ytTitleInput").value.trim() || "YouTube 影片精選學習包";
    const category = $("ytCategoryInput").value.trim() || "YouTube 精選";
    const ytUrl = $("ytUrlInput").value.trim();

    const cleanItems =
      window.ScenarioLibrary &&
      typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
        ? window.ScenarioLibrary.sanitizeAndRankScenarioItems(state.ytParsedItems, {
            title: title,
            category: category,
            sortByRelevance: true,
            maxItems: 60
          })
        : state.ytParsedItems;

    if (cleanItems.length === 0) {
      showToast("淨化過濾後無有效字卡，請檢查解析內容", "warn");
      return;
    }

    const created = addOrUpdateScenario({
      id: "yt_" + Date.now(),
      title: title,
      subtitle: "匯入自 YouTube 教學解析（" + cleanItems.length + " 題）",
      category: category,
      icon: "▶️",
      source: "youtube",
      sourceType: "youtube",
      youtubeUrl: ytUrl,
      createdAt: formatNow(),
      items: cleanItems,
      dialogues: []
    });

    if (!created) {
      showToast("打包情境失敗，請檢查解析內容", "error");
      return;
    }

    selectScenario(created.id);
    switchTab("cards");
    showToast("已建立「" + created.title + "」情境包並切換至此情境！🎉", "success");
  }

  // =========================================================================
  // Modals: Custom Scenario Import & Settings
  // =========================================================================
  function openModal(modalId) {
    $(modalId).hidden = false;
  }

  function closeModal(modalId) {
    $(modalId).hidden = true;
  }

  function switchCustomModalTab(tab) {
    const isText = tab === "text";
    $("customTextPane").hidden = !isText;
    $("customJsonPane").hidden = isText;
    $("customTabTextBtn").className = "btn btn-sm " + (isText ? "btn-cyan" : "btn-outline");
    $("customTabJsonBtn").className = "btn btn-sm " + (!isText ? "btn-cyan" : "btn-outline");
  }

  function saveCustomTextScenario() {
    const title = $("customTitleInput").value.trim();
    const category = $("customCategoryInput").value.trim() || "自訂情境";
    const rawLines = $("customLinesInput").value.trim();

    if (!title) {
      showToast("請輸入自訂情境名稱", "warn");
      return;
    }
    const items = parseTextToItems(rawLines, { title: title });
    if (items.length === 0) {
      showToast("請輸入至少一組有效單字或句子", "warn");
      return;
    }

    const created = addOrUpdateScenario({
      id: "custom-" + Date.now(),
      title: title,
      subtitle: category + "（共 " + items.length + " 題）",
      category: category,
      icon: "📝",
      source: "custom",
      createdAt: formatNow(),
      items: items,
      dialogues: []
    });

    if (created) {
      selectScenario(created.id);
      closeModal("customScenarioModal");
      $("customTitleInput").value = "";
      $("customLinesInput").value = "";
      showToast("已建立自訂情境「" + created.title + "」！", "success");
    }
  }

  function importCustomJsonScenario() {
    const raw = $("customJsonInput").value.trim();
    if (!raw) {
      showToast("請貼上 JSON 內容或選擇 .json 檔案", "warn");
      return;
    }
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      showToast("JSON 格式錯誤：" + err.message, "error");
      return;
    }

    const list = Array.isArray(parsed) ? parsed : [parsed];
    let importedCount = 0;
    let lastCreated = null;

    list.forEach(function (entry) {
      const normalized = addOrUpdateScenario(
        Object.assign({ source: "custom", createdAt: formatNow() }, entry)
      );
      if (normalized) {
        importedCount += 1;
        lastCreated = normalized;
      }
    });

    if (importedCount === 0) {
      showToast("未找到符合規範的 items 欄位", "warn");
      return;
    }

    if (lastCreated) {
      selectScenario(lastCreated.id);
    }
    closeModal("customScenarioModal");
    $("customJsonInput").value = "";
    showToast("成功匯入 " + importedCount + " 個學習情境！", "success");
  }

  function exportAllScenariosJson() {
    const payload = JSON.stringify(state.scenarios, null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ai-english-scenarios.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("已匯出全情境題庫 JSON 檔", "success");
  }

  function deleteActiveCustomScenario() {
    const active = getActiveScenario();
    if (!active || active.source === "builtin") return;

    const deletedId = active.id;
    markScenarioDeleted(deletedId);
    state.scenarios = state.scenarios.filter(function (s) {
      return s.id !== deletedId;
    });
    saveCustomScenarios();
    deleteScenarioFromCloud(deletedId);
    const fallback = state.scenarios[0];
    if (fallback) {
      selectScenario(fallback.id);
    }
    showToast("已刪除自訂情境「" + active.title + "」", "warn");
  }

  // =========================================================================
  // Multimodal Camera Scene Capture Engine (RAM-only, max 10 frames / 60s)
  // =========================================================================
  function stopCameraStream() {
    if (state.camera.stream) {
      try {
        state.camera.stream.getTracks().forEach(function (track) {
          track.stop();
        });
      } catch (_) {}
      state.camera.stream = null;
    }
    const videoEl = $("cameraVideo");
    if (videoEl) {
      if (videoEl.srcObject && typeof videoEl.srcObject.getTracks === "function") {
        try {
          videoEl.srcObject.getTracks().forEach(function (track) {
            track.stop();
          });
        } catch (_) {}
      }
      videoEl.srcObject = null;
    }
  }

  function clearCameraTimers() {
    if (state.camera.tickTimerId) {
      clearInterval(state.camera.tickTimerId);
      state.camera.tickTimerId = null;
    }
    if (state.camera.snapTimerId) {
      clearTimeout(state.camera.snapTimerId);
      state.camera.snapTimerId = null;
    }
  }

  function isFrontCameraLabel(label) {
    return /front|user|facetime|selfie|前/i.test(label || "");
  }

  function isUltraWideLabel(label) {
    return /ultra|0\.5|wide|廣角|超廣角/i.test(label || "");
  }

  function renderCameraLensButtons() {
    const container = $("cameraLensButtons");
    if (!container) return;
    container.innerHTML = "";

    const list = state.camera.devices || [];
    if (list.length === 0) {
      container.appendChild(createEl("span", "help-text", "使用系統預設相機"));
      return;
    }

    list.forEach(function (dev, idx) {
      const label = dev.label || "";
      let tag = "鏡頭 " + (idx + 1);
      if (isUltraWideLabel(label)) {
        tag += " (廣角)";
      } else if (isFrontCameraLabel(label)) {
        tag += " (前)";
      }
      const isActive = dev.deviceId === state.camera.selectedDeviceId;
      const btn = createEl("button", "btn btn-sm " + (isActive ? "btn-cyan" : "btn-outline"), tag);
      btn.type = "button";
      btn.title = label || tag;
      btn.disabled = state.camera.isRecording || state.camera.isAnalyzing;
      btn.addEventListener("click", function () {
        if (state.camera.isRecording || state.camera.isAnalyzing) return;
        state.camera.selectedDeviceId = dev.deviceId;
        state.camera.facingMode = isFrontCameraLabel(label) ? "user" : "environment";
        startCameraStream(dev.deviceId);
      });
      container.appendChild(btn);
    });
  }

  async function enumerateCameraDevices(preferWideInitial) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      const videos = all.filter(function (d) {
        return d.kind === "videoinput";
      });
      // Sort rear/wide lenses before front lenses for easier Lens 1 / 2 / 3 switching
      videos.sort(function (a, b) {
        const aFront = isFrontCameraLabel(a.label) ? 1 : 0;
        const bFront = isFrontCameraLabel(b.label) ? 1 : 0;
        if (aFront !== bFront) return aFront - bFront;
        const aWide = isUltraWideLabel(a.label) ? 0 : 1;
        const bWide = isUltraWideLabel(b.label) ? 0 : 1;
        return aWide - bWide;
      });
      state.camera.devices = videos;

      if (preferWideInitial && !state.camera.selectedDeviceId && videos.length > 0) {
        const wideDev = videos.find(function (d) {
          return !isFrontCameraLabel(d.label) && isUltraWideLabel(d.label);
        });
        if (wideDev) {
          state.camera.selectedDeviceId = wideDev.deviceId;
        }
      }
      renderCameraLensButtons();
    } catch (_) {
      renderCameraLensButtons();
    }
  }

  function showSnapConfirmation(dataUrl) {
    const overlay = $("cameraSnapOverlay");
    const img = $("cameraSnapImg");
    if (!overlay || !img) return;
    if (state.camera.snapTimerId) {
      clearTimeout(state.camera.snapTimerId);
    }
    img.src = dataUrl;
    overlay.hidden = false;
    state.camera.snapTimerId = setTimeout(function () {
      overlay.hidden = true;
      img.src = "";
      state.camera.snapTimerId = null;
    }, 1200);
  }

  function formatMmSs(totalSec) {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
  }

  function updateCameraControlsUI() {
    const cam = state.camera;
    const count = cam.frames.length;
    const isPhoto = cam.mode === "photo";

    $("camModePhotoBtn").className = "btn btn-sm " + (isPhoto ? "btn-cyan" : "btn-outline");
    $("camModeVideoBtn").className = "btn btn-sm " + (!isPhoto ? "btn-cyan" : "btn-outline");

    $("cameraCounter").textContent = count + " / " + cam.maxFrames + " 張";
    $("cameraProgressFill").style.width = Math.min(100, (count / cam.maxFrames) * 100) + "%";

    $("cameraRecBadge").hidden = !cam.isRecording;
    $("cameraTimer").hidden = isPhoto && !cam.isRecording;
    $("cameraTimer").textContent = formatMmSs(cam.elapsedSec) + " / " + formatMmSs(cam.maxVideoSec);

    const captureBtn = $("cameraCaptureBtn");
    if (isPhoto) {
      captureBtn.textContent = count >= cam.maxFrames ? "已達上限 (10張)" : "📸 拍攝照片";
      captureBtn.className = "btn btn-amber btn-lg";
      captureBtn.disabled = count >= cam.maxFrames || cam.isAnalyzing || !cam.stream;
    } else if (cam.isRecording) {
      captureBtn.textContent = "⏹ 停止錄影抽幀";
      captureBtn.className = "btn btn-danger btn-lg";
      captureBtn.disabled = cam.isAnalyzing;
    } else {
      captureBtn.textContent = count >= cam.maxFrames ? "已達上限 (10張)" : "🎥 開始 1 分鐘錄影抽幀";
      captureBtn.className = "btn btn-amber btn-lg";
      captureBtn.disabled = count >= cam.maxFrames || cam.isAnalyzing;
    }

    $("cameraClearBtn").disabled = count === 0 || cam.isRecording || cam.isAnalyzing;
    $("cameraAnalyzeBtn").disabled = count === 0 || cam.isAnalyzing;
    if ($("cameraAnalyzeStoryBtn")) {
      $("cameraAnalyzeStoryBtn").disabled = count === 0 || cam.isAnalyzing;
    }
    $("camSwitchBtn").disabled = cam.isRecording || cam.isAnalyzing;
  }

  function renderCameraThumbs() {
    const strip = $("cameraThumbStrip");
    if (!strip) return;
    strip.innerHTML = "";

    if (state.camera.frames.length === 0) {
      strip.appendChild(
        createEl("div", "camera-thumb-empty", "尚未拍攝畫面，請點擊下方快門或開始錄影抽幀")
      );
      updateCameraControlsUI();
      return;
    }

    state.camera.frames.forEach(function (frame, idx) {
      const box = createEl("div", "camera-thumb-item");
      const img = document.createElement("img");
      img.src = frame.dataUrl;
      img.alt = "場景擷取畫面 " + (idx + 1);
      box.appendChild(img);

      box.appendChild(createEl("span", "camera-thumb-size", frame.sizeKb + "KB"));

      const delBtn = createEl("button", "camera-thumb-del", "×");
      delBtn.type = "button";
      delBtn.title = "刪除此張重拍";
      delBtn.addEventListener("click", function () {
        if (state.camera.isAnalyzing) return;
        state.camera.frames.splice(idx, 1);
        renderCameraThumbs();
      });
      box.appendChild(delBtn);
      strip.appendChild(box);
    });

    updateCameraControlsUI();
  }

  async function startCameraStream(deviceIdOverride) {
    stopCameraStream();
    const errorBox = $("cameraErrorBox");
    errorBox.hidden = true;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      errorBox.hidden = false;
      $("cameraErrorMsg").textContent = "此瀏覽器環境不支援即時相機串流（需 HTTPS 或 localhost）。";
      updateCameraControlsUI();
      return;
    }

    try {
      const targetDeviceId = deviceIdOverride || state.camera.selectedDeviceId;
      const videoConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            aspectRatio: { ideal: 4 / 3 },
            width: { ideal: 1280 }
          }
        : {
            facingMode: { ideal: state.camera.facingMode },
            aspectRatio: { ideal: 4 / 3 },
            width: { ideal: 1280 }
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false
      });
      if ($("cameraModal").hidden) {
        try {
          stream.getTracks().forEach(function (t) {
            t.stop();
          });
        } catch (_) {}
        stopCameraStream();
        return;
      }
      state.camera.stream = stream;

      const track = stream.getVideoTracks()[0];
      if (track) {
        const settings = track.getSettings ? track.getSettings() : {};
        if (settings.deviceId) {
          state.camera.selectedDeviceId = settings.deviceId;
        }
        // Apply widest zoom supported by hardware (min zoom or 1.0)
        const zoomBadge = $("cameraZoomBadge");
        try {
          const caps = track.getCapabilities ? track.getCapabilities() : {};
          if (caps && caps.zoom) {
            const minZoom = typeof caps.zoom.min === "number" ? caps.zoom.min : 1.0;
            const targetZoom = Math.min(minZoom, 1.0);
            await track.applyConstraints({ advanced: [{ zoom: targetZoom }] });
            if ($("cameraModal").hidden) {
              stopCameraStream();
              return;
            }
            if (zoomBadge) zoomBadge.textContent = "廣角倍率 " + targetZoom.toFixed(1) + "x";
          } else if (zoomBadge) {
            zoomBadge.textContent = "原生比例 1.0x";
          }
        } catch (_) {
          if (zoomBadge) zoomBadge.textContent = "原生視野";
        }
      }

      const videoEl = $("cameraVideo");
      videoEl.srcObject = stream;
      await videoEl.play();
      if ($("cameraModal").hidden) {
        stopCameraStream();
        return;
      }

      const prevWideChoice = state.camera.selectedDeviceId;
      await enumerateCameraDevices(!targetDeviceId);
      if ($("cameraModal").hidden) {
        stopCameraStream();
        return;
      }
      if (
        !targetDeviceId &&
        state.camera.selectedDeviceId &&
        state.camera.selectedDeviceId !== prevWideChoice
      ) {
        // Automatically switch to detected ultra-wide lens on initial launch
        await startCameraStream(state.camera.selectedDeviceId);
        return;
      }

      updateCameraControlsUI();
    } catch (err) {
      if (deviceIdOverride) {
        // Retry without exact deviceId constraint if hardware rejected specific lens
        state.camera.selectedDeviceId = "";
        return startCameraStream("");
      }
      errorBox.hidden = false;
      $("cameraErrorMsg").textContent =
        "無法開啟相機鏡頭，請允許相機權限或切換裝置 (" + (err.message || err.name) + ")";
      updateCameraControlsUI();
    }
  }

  function compressVideoFrame() {
    const videoEl = $("cameraVideo");
    if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return null;

    const maxLongSide = 1024;
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const scale = Math.min(1, maxLongSide / Math.max(vw, vh));
    const targetW = Math.max(1, Math.round(vw * scale));
    const targetH = Math.max(1, Math.round(vh * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoEl, 0, 0, targetW, targetH);

    // Encode JPEG at 0.75 quality and clamp <= 150KB
    const qualities = [0.75, 0.62, 0.5];
    let dataUrl = "";
    let base64 = "";
    let byteSize = 0;

    for (let i = 0; i < qualities.length; i += 1) {
      dataUrl = canvas.toDataURL("image/jpeg", qualities[i]);
      base64 = dataUrl.split(",")[1] || "";
      byteSize = Math.round((base64.length * 3) / 4);
      if (byteSize <= 150 * 1024) break;
    }

    return {
      id: "frame-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      dataUrl: dataUrl,
      base64: base64,
      sizeKb: Math.max(1, Math.round(byteSize / 1024))
    };
  }

  function captureCompressedFrame() {
    if (state.camera.frames.length >= state.camera.maxFrames) {
      showToast("已達最多 10 張畫面上限", "warn");
      return false;
    }
    if (!state.camera.stream) {
      showToast("相機尚未啟動，請先開啟鏡頭", "warn");
      return false;
    }
    const frame = compressVideoFrame();
    if (!frame) {
      showToast("影像尚未就緒，請稍候再拍", "warn");
      return false;
    }
    state.camera.frames.push(frame);
    renderCameraThumbs();
    showSnapConfirmation(frame.dataUrl);
    return true;
  }

  function stopVideoRecording(releaseCamera) {
    clearCameraTimers();
    state.camera.isRecording = false;
    if (releaseCamera) {
      stopCameraStream();
    }
    updateCameraControlsUI();
  }

  async function toggleVideoRecording() {
    if (state.camera.isRecording) {
      stopVideoRecording(false);
      showToast("已停止錄影抽幀，共擷取 " + state.camera.frames.length + " 張代表畫面", "success");
      return;
    }

    if (state.camera.frames.length >= state.camera.maxFrames) {
      showToast("目前已滿 10 張，請先清空重拍或直接分析", "warn");
      return;
    }

    if (!state.camera.stream) {
      await startCameraStream();
      if (!state.camera.stream) return;
    }

    state.camera.isRecording = true;
    state.camera.elapsedSec = 0;
    captureCompressedFrame();
    updateCameraControlsUI();

    state.camera.tickTimerId = setInterval(function () {
      if (!state.camera.isRecording) return;
      state.camera.elapsedSec += 1;

      if (
        state.camera.elapsedSec > 0 &&
        state.camera.elapsedSec % state.camera.frameIntervalSec === 0 &&
        state.camera.frames.length < state.camera.maxFrames
      ) {
        captureCompressedFrame();
      }

      if (
        state.camera.elapsedSec >= state.camera.maxVideoSec ||
        state.camera.frames.length >= state.camera.maxFrames
      ) {
        // Reached 1 minute or 10 frames -> stop and release camera hardware automatically
        stopVideoRecording(true);
        showToast(
          "已完成最長 1 分鐘輕量抽幀（共 " + state.camera.frames.length + " 張），鏡頭已自動釋放",
          "success"
        );
        return;
      }

      updateCameraControlsUI();
    }, 1000);
  }

  function setCameraMode(mode) {
    if (state.camera.isRecording) {
      stopVideoRecording(false);
    }
    state.camera.mode = mode;
    state.camera.elapsedSec = 0;
    updateCameraControlsUI();
  }

  async function switchCameraFacing() {
    if (state.camera.isRecording || state.camera.isAnalyzing) return;
    state.camera.selectedDeviceId = "";
    state.camera.facingMode = state.camera.facingMode === "environment" ? "user" : "environment";
    await startCameraStream("");
  }

  function clearCameraFrames() {
    state.camera.frames = [];
    state.camera.elapsedSec = 0;
    renderCameraThumbs();
    if (!state.camera.stream && !$("cameraModal").hidden) {
      startCameraStream();
    }
  }

  function setCameraStep(step) {
    state.camera.step = step === "story" ? "story" : "capture";
    const isStory = state.camera.step === "story";
    if ($("cameraStepCapture")) $("cameraStepCapture").hidden = isStory;
    if ($("cameraStepStory")) $("cameraStepStory").hidden = !isStory;
    if ($("camSwitchBtn")) $("camSwitchBtn").hidden = isStory;
  }

  function openCameraModal() {
    state.camera.elapsedSec = 0;
    state.camera.isAnalyzing = false;
    state.camera.storyDraft = null;
    $("cameraLoadingOverlay").hidden = true;
    $("cameraSnapOverlay").hidden = true;
    if ($("storyLoadingBox")) $("storyLoadingBox").hidden = true;
    setCameraStep("capture");
    openModal("cameraModal");
    renderCameraThumbs();
    startCameraStream();
  }

  function closeCameraModal() {
    stopVideoRecording(true);
    stopCameraStream();
    if (state.activeOneShotRec) {
      try {
        state.activeOneShotRec.abort();
      } catch (_) {}
      state.activeOneShotRec = null;
    }
    if (state.isListening && state.recognition) {
      try {
        state.recognition.stop();
      } catch (_) {}
    }
    state.camera.frames = [];
    state.camera.storyDraft = null;
    state.camera.isAnalyzing = false;
    state.camera.elapsedSec = 0;
    if ($("cameraLoadingOverlay")) $("cameraLoadingOverlay").hidden = true;
    if ($("cameraSnapOverlay")) $("cameraSnapOverlay").hidden = true;
    if ($("storyLoadingBox")) $("storyLoadingBox").hidden = true;
    setCameraStep("capture");
    closeModal("cameraModal");
  }

  async function callGeminiVisionFallback(frames, note, targetCount) {
    const apiKey = state.settings.geminiApiKey.trim();
    if (!apiKey) return null;

    const model = state.settings.geminiModel || "gemini-2.5-flash";
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    const countTarget = targetCount || 20;
    const promptText = [
      "Analyze these real-world photos/frames and create a practical English learning scenario pack for Traditional Chinese (Taiwan) learners.",
      "Generate " + countTarget + " layered items (visual objects -> scene extensions -> practical daily phrases) that are highly relevant to the scene title and theme, placing the most relevant items first.",
      "Strict word sanitization rules: (1) NO personal names (e.g., John, Mary, David, Ken, Mike, Tom, Lisa, Amy; keep ordinary words like April/May/Summer/Grace); (2) NO digits or alphanumeric codes in word (e.g., 1080p, 5G, V70, 00:12); (3) NO URLs or domains; (4) NO punctuation or symbols in word (letters and spaces only).",
      note ? "User context note: " + note : "",
      "Return ONLY valid JSON:",
      '{ "title": "簡短中文情境名稱", "subtitle": "一句話情境說明", "category": "場景拍攝", "items": [{ "word": "...", "partOfSpeech": "noun/phrase/verb", "meaningZh": "繁體中文意思", "exampleEn": "natural English sentence", "exampleZh": "繁體中文翻譯" }] }'
    ]
      .filter(Boolean)
      .join("\n");

    const parts = [{ text: promptText }].concat(
      frames.map(function (f) {
        return {
          inlineData: {
            mimeType: "image/jpeg",
            data: f.base64
          }
        };
      })
    );

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: parts }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.5
        }
      })
    });
    if (!res.ok) throw new Error("Gemini Vision HTTP " + res.status);
    const data = await res.json();
    const text =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;
    return safeJsonParse(
      String(text || "").replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim(),
      null
    );
  }

  function renderStoryDraftUI(storyObj) {
    state.camera.storyDraft = storyObj || null;
    const countEl = $("storyShotCountBadge");
    if (countEl) countEl.textContent = "已納入 " + state.camera.frames.length + " 張照片";

    const chipsWrap = $("storyDetectedChips");
    if (chipsWrap) {
      chipsWrap.innerHTML = "";
      const objs = storyObj && Array.isArray(storyObj.detectedObjects) ? storyObj.detectedObjects : [];
      objs.forEach(function (label) {
        chipsWrap.appendChild(createEl("span", "story-detected-chip", "🔍 " + label));
      });
    }

    if ($("storyTitleInput")) {
      $("storyTitleInput").value =
        (storyObj && storyObj.suggestedTitle) ||
        ($("cameraTitleInput") ? $("cameraTitleInput").value.trim() : "") ||
        "";
    }
    if ($("storyFocusSelect")) {
      $("storyFocusSelect").value =
        (storyObj && storyObj.keywordsFocus) ||
        ($("cameraFocusTagSelect") ? $("cameraFocusTagSelect").value : "") ||
        "";
    }
    if ($("storyTargetCountSelect") && $("cameraTargetCountSelect")) {
      $("storyTargetCountSelect").value = $("cameraTargetCountSelect").value;
    }

    const summaryLines = [];
    if (storyObj && storyObj.sceneSummary) summaryLines.push(storyObj.sceneSummary);
    if (storyObj && storyObj.whoAndRelationship) summaryLines.push("【角色互動】" + storyObj.whoAndRelationship);
    if (storyObj && storyObj.coreNeeds) summaryLines.push("【核心學習需求】" + storyObj.coreNeeds);
    if ($("storySummaryInput")) {
      $("storySummaryInput").value = summaryLines.join("\n");
    }
  }

  async function callGeminiStoryFallback(frames, note, sceneTitle, focusTag, existingStory, refinement) {
    const apiKey = state.settings.geminiApiKey.trim();
    if (!apiKey) return null;
    const model = state.settings.geminiModel || "gemini-2.5-flash";
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) +
      ":generateContent?key=" +
      encodeURIComponent(apiKey);

    const promptText = [
      "Observe these photos and summarize the real-world English learning scenario story and needs in Traditional Chinese (Taiwan). Do NOT generate vocabulary cards yet.",
      sceneTitle ? "Title hint: " + sceneTitle : "",
      focusTag ? "Focus tag: " + focusTag : "",
      note ? "User note: " + note : "",
      existingStory ? "Previous story draft: " + JSON.stringify(existingStory) : "",
      refinement ? "User refinement: " + refinement : "",
      'Return ONLY valid JSON: {"suggestedTitle":"...","sceneSummary":"...","detectedObjects":["..."],"whoAndRelationship":"...","coreNeeds":"...","keywordsFocus":"..."}'
    ]
      .filter(Boolean)
      .join("\n");

    const parts = [{ text: promptText }].concat(
      frames.slice(0, 10).map(function (f) {
        return { inlineData: { mimeType: "image/jpeg", data: f.base64 } };
      })
    );

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: parts }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 }
      })
    });
    if (!res.ok) throw new Error("Gemini Story HTTP " + res.status);
    const data = await res.json();
    const text =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;
    return safeJsonParse(
      String(text || "").replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim(),
      null
    );
  }

  async function analyzeCapturedSceneStory(refinementText) {
    if (state.camera.frames.length === 0 || state.camera.isAnalyzing) return;

    const isRefine = Boolean(refinementText);
    if (!isRefine) {
      stopVideoRecording(true);
    }
    state.camera.isAnalyzing = true;
    updateCameraControlsUI();

    const loadingOverlay = $("cameraLoadingOverlay");
    const loadingText = $("cameraLoadingText");
    const storyLoading = $("storyLoadingBox");
    if (state.camera.step === "story" && storyLoading) {
      storyLoading.hidden = false;
      $("storyLoadingText").textContent = "AI 正在依你的補充細節重新調整情境故事...";
    } else if (loadingOverlay) {
      loadingOverlay.hidden = false;
      loadingText.textContent = "AI 正在先看懂畫面、整理情境故事與學習需求...";
    }

    const note = $("cameraNoteInput") ? $("cameraNoteInput").value.trim() : "";
    const customTitle = $("cameraTitleInput") ? $("cameraTitleInput").value.trim() : "";
    const focusTag = $("cameraFocusTagSelect") ? $("cameraFocusTagSelect").value : "";
    const framesCopy = state.camera.frames.slice();

    try {
      let storyRes = null;
      if (getGasUrl()) {
        try {
          const gasRes = await gasPost({
            action: "analyzeSceneStory",
            images: framesCopy.map(function (f) {
              return f.dataUrl;
            }),
            sceneNote: note,
            sceneTitle: isRefine && $("storyTitleInput") ? $("storyTitleInput").value.trim() : customTitle,
            focusTag: isRefine && $("storyFocusSelect") ? $("storyFocusSelect").value : focusTag,
            existingStory: isRefine ? state.camera.storyDraft : null,
            refinement: refinementText || ""
          });
          storyRes = (gasRes && gasRes.story) || extractJsonFromRelay(gasRes);
        } catch (gasErr) {
          if (!state.settings.geminiApiKey.trim()) throw gasErr;
        }
      }

      if (!storyRes && state.settings.geminiApiKey.trim()) {
        storyRes = await callGeminiStoryFallback(
          framesCopy,
          note,
          customTitle,
          focusTag,
          isRefine ? state.camera.storyDraft : null,
          refinementText || ""
        );
      }

      if (!storyRes || (!storyRes.sceneSummary && !storyRes.suggestedTitle)) {
        throw new Error("AI 未能整理出情境故事內容，請再試一次");
      }

      renderStoryDraftUI(storyRes);
      if ($("storyRefineInput")) $("storyRefineInput").value = "";
      setCameraStep("story");
      showToast(isRefine ? "已依你的補充調整情境故事！" : "已看懂畫面並整理故事，請確認後再生成字卡！", "success");
    } catch (err) {
      showToast("故事分析失敗：" + err.message, "error");
    } finally {
      state.camera.isAnalyzing = false;
      if (loadingOverlay) loadingOverlay.hidden = true;
      if (storyLoading) storyLoading.hidden = true;
      updateCameraControlsUI();
    }
  }

  async function confirmStoryAndGenerateCards() {
    if (state.camera.frames.length === 0 || state.camera.isAnalyzing) return;
    state.camera.isAnalyzing = true;
    updateCameraControlsUI();

    const storyLoading = $("storyLoadingBox");
    if (storyLoading) {
      storyLoading.hidden = false;
      $("storyLoadingText").textContent = "正在依確認後的故事生成雙語字卡並同步雲端...";
    }

    const finalTitle = $("storyTitleInput") ? $("storyTitleInput").value.trim() : "";
    const finalSummary = $("storySummaryInput") ? $("storySummaryInput").value.trim() : "";
    const focusTag = $("storyFocusSelect") ? $("storyFocusSelect").value : "";
    const targetCount = $("storyTargetCountSelect")
      ? Number($("storyTargetCountSelect").value) || 20
      : 20;
    const alsoDialog = Boolean($("storyAlsoDialogCheck") && $("storyAlsoDialogCheck").checked);
    const note = $("cameraNoteInput") ? $("cameraNoteInput").value.trim() : "";

    const confirmedStory = Object.assign({}, state.camera.storyDraft || {}, {
      suggestedTitle: finalTitle || (state.camera.storyDraft && state.camera.storyDraft.suggestedTitle) || "",
      summary: finalSummary || (state.camera.storyDraft && state.camera.storyDraft.sceneSummary) || "",
      keywordsFocus: focusTag
    });

    const framesCopy = state.camera.frames.slice();
    try {
      let analyzed = null;
      let savedInGasAlready = false;

      if (getGasUrl()) {
        try {
          const gasRes = await gasPost(
            {
              action: "analyzeScene",
              images: framesCopy.map(function (f) {
                return f.dataUrl;
              }),
              sceneNote: [note, finalSummary].filter(Boolean).join("｜"),
              sceneTitle: finalTitle,
              focusTag: focusTag,
              targetCount: targetCount,
              storyBrief: confirmedStory,
              alsoGenerateDialog: alsoDialog
            },
            75000
          );
          const candidate = (gasRes && gasRes.scenario) || extractJsonFromRelay(gasRes);
          const candidateCards =
            candidate && (Array.isArray(candidate.cards) ? candidate.cards : candidate.items);
          if (candidate && Array.isArray(candidateCards) && candidateCards.length > 0) {
            analyzed = candidate;
            savedInGasAlready = Boolean(gasRes && gasRes.scenario);
          }
        } catch (gasErr) {
          if (!state.settings.geminiApiKey.trim()) throw gasErr;
        }
      }

      if (!analyzed && state.settings.geminiApiKey.trim()) {
        analyzed = await callGeminiVisionFallback(
          framesCopy,
          [focusTag, finalSummary, note].filter(Boolean).join(" / "),
          targetCount
        );
      }

      const rawFinalCards =
        analyzed && (Array.isArray(analyzed.cards) ? analyzed.cards : analyzed.items);
      const finalCards =
        Array.isArray(rawFinalCards) &&
        window.ScenarioLibrary &&
        typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
          ? window.ScenarioLibrary.sanitizeAndRankScenarioItems(rawFinalCards, {
              title: finalTitle || (analyzed && analyzed.title) || "",
              category: focusTag || "場景拍攝",
              summary: [finalSummary, note].filter(Boolean).join(" "),
              sortByRelevance: true
            })
          : rawFinalCards;
      if (!analyzed || !Array.isArray(finalCards) || finalCards.length === 0) {
        throw new Error("未能依據故事生成足夠字卡，請調整描述後重試");
      }

      const created = addOrUpdateScenario(
        {
          id: analyzed.id || "scene_" + Date.now(),
          title: finalTitle || analyzed.title || "📷 場景故事學習包",
          subtitle: analyzed.subtitle || "依確認情境故事生成（" + finalCards.length + " 題）",
          category: analyzed.category || focusTag || "場景拍攝",
          icon: "📷",
          source: "camera",
          sourceType: "camera",
          createdAt: analyzed.createdAt || formatNow(),
          items: finalCards,
          storyBrief: analyzed.storyBrief || confirmedStory,
          chatHistory: Array.isArray(analyzed.chatHistory) ? analyzed.chatHistory : [],
          dialog: analyzed.dialog || null,
          dialogues: Array.isArray(analyzed.dialogues) ? analyzed.dialogues : []
        },
        { skipCloud: savedInGasAlready }
      );

      if (!created) throw new Error("字卡格式化失敗");

      state.camera.frames = [];
      state.camera.storyDraft = null;
      if ($("cameraNoteInput")) $("cameraNoteInput").value = "";
      if ($("cameraTitleInput")) $("cameraTitleInput").value = "";
      closeCameraModal();
      selectScenario(created.id);
      switchTab("cards");
      showToast("故事定案完成！已建立「" + created.title + "」（" + created.items.length + "張字卡）🎉", "success");

      if (alsoDialog && !created.dialog) {
        generateScenarioDialog();
      }
    } catch (err) {
      showToast("生成字卡失敗：" + err.message, "error");
    } finally {
      state.camera.isAnalyzing = false;
      if (storyLoading) storyLoading.hidden = true;
      updateCameraControlsUI();
    }
  }

  async function analyzeCapturedScene() {
    if (state.camera.frames.length === 0 || state.camera.isAnalyzing) return;

    // Immediately stop recording and release camera hardware before network upload
    stopVideoRecording(true);
    state.camera.isAnalyzing = true;
    updateCameraControlsUI();

    const loadingOverlay = $("cameraLoadingOverlay");
    const loadingText = $("cameraLoadingText");
    loadingOverlay.hidden = false;
    loadingText.textContent = "正在壓縮並上傳 " + state.camera.frames.length + " 張畫面進行 AI 雙語分析...";

    const note = $("cameraNoteInput").value.trim();
    const customTitle = $("cameraTitleInput") ? $("cameraTitleInput").value.trim() : "";
    const focusTag = $("cameraFocusTagSelect") ? $("cameraFocusTagSelect").value : "";
    const targetCount = $("cameraTargetCountSelect")
      ? Number($("cameraTargetCountSelect").value) || 20
      : 20;
    loadingText.textContent =
      "正在上傳 " + state.camera.frames.length + " 張畫面，生成 " + targetCount + " 組單字＋例句...";
    const framesCopy = state.camera.frames.slice();

    try {
      let analyzed = null;
      let savedInGasAlready = false;

      // 1. Primary path: GAS Cloud Vision Relay (v005 supports targetCount 10-50)
      if (getGasUrl()) {
        try {
          const gasRes = await gasPost({
            action: "analyzeScene",
            images: framesCopy.map(function (f) {
              return f.dataUrl;
            }),
            sceneNote: note,
            sceneTitle: customTitle,
            focusTag: focusTag,
            targetCount: targetCount
          });
          const candidate =
            (gasRes && gasRes.scenario) || extractJsonFromRelay(gasRes);
          const candidateCards =
            candidate && (Array.isArray(candidate.cards) ? candidate.cards : candidate.items);
          if (candidate && Array.isArray(candidateCards) && candidateCards.length > 0) {
            analyzed = candidate;
            savedInGasAlready = Boolean(gasRes && gasRes.scenario);
          }
        } catch (gasErr) {
          if (!state.settings.geminiApiKey.trim()) {
            throw gasErr;
          }
        }
      }

      // 2. Fallback path: optional local Gemini API key
      if (!analyzed && state.settings.geminiApiKey.trim()) {
        analyzed = await callGeminiVisionFallback(
          framesCopy,
          [focusTag, note].filter(Boolean).join(" / "),
          targetCount
        );
      }

      const rawFinalCards =
        analyzed && (Array.isArray(analyzed.cards) ? analyzed.cards : analyzed.items);
      const finalCards =
        Array.isArray(rawFinalCards) &&
        window.ScenarioLibrary &&
        typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
          ? window.ScenarioLibrary.sanitizeAndRankScenarioItems(rawFinalCards, {
              title: customTitle || (analyzed && analyzed.title) || "",
              category: focusTag || "場景拍攝",
              summary: note || "",
              sortByRelevance: true
            })
          : rawFinalCards;
      if (!analyzed || !Array.isArray(finalCards) || finalCards.length === 0) {
        throw new Error("AI 未能辨識出足夠單字內容，請補拍更清晰的畫面或加上備註");
      }

      const created = addOrUpdateScenario(
        {
          id: analyzed.id || "scene_" + Date.now(),
          title: customTitle || analyzed.title || (note ? "📷 " + note : "📷 場景拍攝學習包"),
          subtitle:
            analyzed.subtitle ||
            "由相機拍攝 AI 分析生成（" + finalCards.length + " 題）",
          category: analyzed.category || focusTag || "場景拍攝",
          icon: "📷",
          source: "camera",
          sourceType: "camera",
          createdAt: analyzed.createdAt || formatNow(),
          items: finalCards,
          storyBrief: analyzed.storyBrief || (note ? { summary: note } : null),
          chatHistory: Array.isArray(analyzed.chatHistory) ? analyzed.chatHistory : [],
          dialogues: Array.isArray(analyzed.dialogues) ? analyzed.dialogues : []
        },
        { skipCloud: savedInGasAlready }
      );

      if (!created) {
        throw new Error("字卡格式化失敗");
      }

      // Release all image buffers from RAM immediately after success
      state.camera.frames = [];
      $("cameraNoteInput").value = "";
      if ($("cameraTitleInput")) $("cameraTitleInput").value = "";
      closeCameraModal();

      selectScenario(created.id);
      switchTab("cards");
      showToast("場景分析完成！已建立「" + created.title + "」並同步至雲端 🎉", "success");
    } catch (err) {
      showToast("場景分析失敗：" + err.message, "error");
    } finally {
      state.camera.isAnalyzing = false;
      loadingOverlay.hidden = true;
      updateCameraControlsUI();
    }
  }

  // =========================================================================
  // AI Scenario Co-Creation & Discussion Engine (v004 scenarioDiscuss)
  // =========================================================================
  function renderDiscussStoryCard(active) {
    const cardEl = $("discussStoryCard");
    if (!cardEl) return;
    if (state.discuss.mode !== "edit" || !active) {
      cardEl.hidden = true;
      return;
    }
    cardEl.hidden = false;
    if ($("discussCardCountBadge")) {
      $("discussCardCountBadge").textContent = (active.items ? active.items.length : 0) + " 張字卡";
    }
    const sb = active.storyBrief;
    const summaryText =
      (sb && sb.summary) ||
      active.subtitle ||
      "尚未記錄情境故事摘要，歡迎直接在下方補充你的實際經歷！";
    const metaParts = [summaryText];
    if (sb && sb.whoAndRelationship) metaParts.push("角色：" + sb.whoAndRelationship);
    if (sb && sb.coreNeeds) metaParts.push("需求：" + sb.coreNeeds);
    $("discussStoryBody").textContent = metaParts.join(" ｜ ");

    const addWrap = $("discussStoryAdditions");
    if (addWrap) {
      addWrap.innerHTML = "";
      const additions = sb && Array.isArray(sb.additions) ? sb.additions : [];
      additions.slice(-6).forEach(function (ad) {
        const prefix = ad.time ? "[" + ad.time + "] " : "➕ ";
        addWrap.appendChild(createEl("div", "discuss-story-addition-item", prefix + ad.text));
      });
    }
  }

  function setDiscussMode(mode) {
    const active = getActiveScenario();
    if (mode === "edit" && !active) {
      mode = "new";
    }
    state.discuss.mode = mode;

    $("discussNewModeBtn").className = "btn btn-sm " + (mode === "new" ? "btn-cyan" : "btn-outline");
    $("discussEditModeBtn").className = "btn btn-sm " + (mode === "edit" ? "btn-cyan" : "btn-outline");
    if ($("discussExpandActions")) {
      $("discussExpandActions").hidden = mode !== "edit";
    }

    if (mode === "edit" && active) {
      $("discussTargetBadge").textContent = "擴充情境：" + active.title;
      const existingHistory = Array.isArray(active.chatHistory) ? active.chatHistory : [];
      state.discuss.messages =
        existingHistory.length > 0
          ? existingHistory.slice()
          : [
              {
                role: "ai",
                text:
                  "目前已載入情境「" +
                  active.title +
                  "」（共 " +
                  active.items.length +
                  " 張字卡）。你可以直接在下方輸入或語音補充新故事，點擊「➕ 依新敘述追加新字卡」保留現有字卡並只新增不重複字卡，或點擊「🎭 依最新故事重寫 20 句對話」！"
              }
            ];
      state.discuss.suggestedTitle = active.title;
    } else {
      $("discussTargetBadge").textContent = "全新情境共創中";
      state.discuss.messages = [
        {
          role: "ai",
          text:
            "嗨！我是你的 AI 英語情境規劃顧問。告訴我你想學習的主題、對象年齡或生活場合（例如：「帶 5 歲小孩去超商買東西的 10 個生活英文」），我們可以先來回討論調整，滿意後再點擊「✨ 重新定案覆寫字卡」生成全新情境！",
        }
      ];
      state.discuss.suggestedTitle = "";
    }
    renderDiscussStoryCard(active);
    renderDiscussMessages();
  }

  function openDiscussModal() {
    const active = getActiveScenario();
    setDiscussMode(active ? "edit" : "new");
    openModal("discussModal");
  }

  function renderDiscussMessages() {
    const feed = $("discussMessages");
    if (!feed) return;
    feed.innerHTML = "";
    state.discuss.messages.forEach(function (msg) {
      const box = createEl(
        "div",
        "discuss-msg " + (msg.role === "user" ? "discuss-msg-user" : "discuss-msg-ai")
      );
      box.appendChild(
        createEl("div", "discuss-msg-role", msg.role === "user" ? "👤 你" : "✨ AI 英語顧問")
      );
      box.appendChild(createEl("div", "", msg.text));
      feed.appendChild(box);
    });
    feed.scrollTop = feed.scrollHeight;
  }

  async function expandActiveScenarioStory(expandMode) {
    if (state.discuss.isBusy) return;
    const active = getActiveScenario();
    if (!active) {
      showToast("請先選擇一個學習情境", "warn");
      return;
    }

    const inputEl = $("discussInput");
    let narrative = inputEl.value.trim();
    if (expandMode === "cards" && !narrative) {
      showToast("請先輸入或語音口述要補充的新故事敘述", "warn");
      return;
    }
    if (expandMode === "dialog" && !narrative) {
      narrative =
        (active.storyBrief && active.storyBrief.summary) ||
        "依據目前最新情境故事與現有字卡重新編寫 20 句生活對話";
    }

    state.discuss.isBusy = true;
    const addBtn = $("discussExpandCardsBtn");
    const dlgBtn = $("discussRewriteDialogBtn");
    const sendBtn = $("discussSendBtn");
    const finBtn = $("discussFinalizeBtn");
    [addBtn, dlgBtn, sendBtn, finBtn].forEach(function (b) {
      if (b) b.disabled = true;
    });
    if (expandMode === "cards" && addBtn) addBtn.textContent = "⏳ 正在生成不重複新字卡...";
    if (expandMode === "dialog" && dlgBtn) dlgBtn.textContent = "⏳ 正在依最新故事重寫對話...";

    try {
      let result = null;
      let savedInGas = false;

      if (getGasUrl()) {
        const gasRes = await gasPost(
          {
            action: "expandScenarioStory",
            scenario: window.ScenarioLibrary.toGasScenario(active),
            newNarrative: narrative,
            mode: expandMode,
            targetCount: 12
          },
          75000
        );
        result = (gasRes && gasRes.result) || gasRes;
        savedInGas = Boolean(result && result.scenario);
      } else if (state.settings.geminiApiKey.trim()) {
        if (expandMode === "dialog") {
          active.storyBrief = window.ScenarioLibrary.normalizeStoryBrief(
            Object.assign({}, active.storyBrief || { summary: active.title }, {
              additions: ((active.storyBrief && active.storyBrief.additions) || []).concat([
                { time: formatNow(), text: narrative }
              ])
            })
          );
          await generateScenarioDialog();
          renderDiscussStoryCard(active);
          if (inputEl) inputEl.value = "";
          return;
        }
        const existingWords = (active.items || []).map(function (c) { return c.word; }).join(", ");
        const prompt = [
          "Expand existing English scenario '" + active.title + "' with 10 NEW non-duplicate cards based on new narrative: " + narrative,
          "Avoid existing words: " + existingWords,
          "Strict rules: NO personal names (e.g., John/Mary/David/Ken/Tom/Lisa/Amy), NO digits or alphanumeric codes, NO URLs/domains, NO punctuation/symbols in word (letters and spaces only), and prioritize high relevance to the scenario title/topic.",
          'Return JSON: {"reply":"...","cards":[{"word":"...","phonetic":"...","meaning":"...","example":"...","exampleZh":"...","note":"..."}]}'
        ].join("\n");
        const aiRes = await callGeminiJson(prompt);
        const existingSet = new Set((active.items || []).map(function (c) { return c.word.toLowerCase(); }));
        const rawNewCards = ((aiRes && aiRes.cards) || []).filter(function (c) {
          return c && c.word && !existingSet.has(String(c.word).trim().toLowerCase());
        });
        const newNormCards =
          window.ScenarioLibrary &&
          typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
            ? window.ScenarioLibrary.sanitizeAndRankScenarioItems(rawNewCards, {
                title: active.title,
                summary: narrative,
                sortByRelevance: true
              }).filter(function (c) {
                return !existingSet.has(String(c.word).toLowerCase());
              })
            : rawNewCards
                .map(function (c, i) {
                  return window.ScenarioLibrary.normalizeItem(c, (active.items || []).length + i);
                })
                .filter(Boolean);
        const updatedBrief = window.ScenarioLibrary.normalizeStoryBrief(
          Object.assign({}, active.storyBrief || { summary: active.title }, {
            additions: ((active.storyBrief && active.storyBrief.additions) || []).concat([
              { time: formatNow(), text: narrative }
            ])
          })
        );
        result = {
          addedCardsCount: newNormCards.length,
          message: (aiRes && aiRes.reply) || "已追加 " + newNormCards.length + " 張新字卡！",
          scenario: Object.assign({}, active, {
            items: (active.items || []).concat(newNormCards),
            storyBrief: updatedBrief,
            chatHistory: (active.chatHistory || []).concat([
              { role: "user", text: "➕ [情境故事補充] " + narrative },
              { role: "ai", text: (aiRes && aiRes.reply) || "已追加 " + newNormCards.length + " 張新字卡！" }
            ])
          })
        };
      } else {
        throw new Error("目前為離線狀態且未設定 API Key，無法擴充情境");
      }

      if (result && result.scenario) {
        const updated = addOrUpdateScenario(result.scenario, { skipCloud: savedInGas });
        if (updated) {
          if (updated.dialog) {
            saveDialogToCache(updated.id, updated.dialog);
          }
          if (inputEl) inputEl.value = "";
          state.discuss.messages = Array.isArray(updated.chatHistory) ? updated.chatHistory.slice() : state.discuss.messages;
          renderDiscussStoryCard(updated);
          renderDiscussMessages();
          renderAll();
          showToast(result.message || "已完成情境故事擴充！🎉", "success");
          if (expandMode === "dialog") {
            closeModal("discussModal");
            switchTab("player");
            switchHearingConsoleTab("dialog");
          }
        }
      } else {
        throw new Error("未收到有效擴充結果");
      }
    } catch (err) {
      showToast("故事擴充失敗：" + err.message, "error");
    } finally {
      state.discuss.isBusy = false;
      [addBtn, dlgBtn, sendBtn, finBtn].forEach(function (b) {
        if (b) b.disabled = false;
      });
      if (addBtn) addBtn.textContent = "➕ 依新敘述追加新字卡";
      if (dlgBtn) dlgBtn.textContent = "🎭 依最新故事重寫 20 句對話";
    }
  }

  async function runScenarioDiscuss(finalize) {
    if (state.discuss.isBusy) return;
    const inputEl = $("discussInput");
    const userText = inputEl.value.trim();

    if (!finalize && !userText) {
      showToast("請輸入想討論的情境需求或修改意見", "warn");
      return;
    }

    if (userText) {
      state.discuss.messages.push({ role: "user", text: userText });
      inputEl.value = "";
      renderDiscussMessages();
    } else if (finalize) {
      state.discuss.messages.push({
        role: "user",
        text: "請根據以上討論共識，定案生成完整雙語字卡並同步至雲端。"
      });
      renderDiscussMessages();
    }

    state.discuss.isBusy = true;
    const sendBtn = $("discussSendBtn");
    const finBtn = $("discussFinalizeBtn");
    const addBtn = $("discussExpandCardsBtn");
    const dlgBtn = $("discussRewriteDialogBtn");
    [sendBtn, finBtn, addBtn, dlgBtn].forEach(function (b) {
      if (b) b.disabled = true;
    });
    finBtn.textContent = finalize ? "⏳ 正在定案生成並同步..." : "✨ 重新定案覆寫字卡";

    const active = getActiveScenario();
    const existingPayload =
      state.discuss.mode === "edit" && active
        ? window.ScenarioLibrary.toGasScenario(active)
        : null;

    try {
      let discussResult = null;
      let savedInGas = false;

      if (getGasUrl()) {
        const gasRes = await gasPost({
          action: "scenarioDiscuss",
          messages: state.discuss.messages,
          existingScenario: existingPayload,
          finalize: Boolean(finalize)
        });
        discussResult = (gasRes && gasRes.result) || gasRes;
        savedInGas = Boolean(discussResult && discussResult.scenario);
      } else if (state.settings.geminiApiKey.trim()) {
        const prompt = [
          "Co-create an English learning scenario for elementary/parent-child learners in Traditional Chinese.",
          "Strict rules: NO personal names (e.g., John/Mary/David/Ken/Tom/Lisa/Amy), NO digits or alphanumeric codes, NO URLs/domains, NO punctuation/symbols in word (letters and spaces only), and prioritize vocabulary highly relevant to the scenario title and theme.",
          "Finalize=" + String(Boolean(finalize)),
          JSON.stringify(state.discuss.messages),
          'Return ONLY valid JSON: {"reply":"...","suggestedTitle":"...","cards":' +
            (finalize
              ? '[{"word":"...","phonetic":"...","meaning":"...","example":"...","exampleZh":"...","note":"..."}]'
              : "[]") +
            "}"
        ].join("\n");
        discussResult = await callGeminiJson(prompt);
        if (finalize && discussResult && Array.isArray(discussResult.cards) && discussResult.cards.length > 0) {
          const sid = (existingPayload && existingPayload.id) || "ai_" + Date.now();
          const discussTitle =
            discussResult.suggestedTitle || (existingPayload && existingPayload.title) || "💬 AI 共創學習情境";
          const cleanDiscussCards =
            window.ScenarioLibrary &&
            typeof window.ScenarioLibrary.sanitizeAndRankScenarioItems === "function"
              ? window.ScenarioLibrary.sanitizeAndRankScenarioItems(discussResult.cards, {
                  title: discussTitle,
                  sortByRelevance: true
                })
              : discussResult.cards;
          discussResult.scenario = {
            id: sid,
            title: discussTitle,
            source: (existingPayload && existingPayload.source) || "ai_chat",
            createdAt: (existingPayload && existingPayload.createdAt) || formatNow(),
            chatHistory: state.discuss.messages.concat([
              { role: "ai", text: discussResult.reply || "已完成字卡定案！" }
            ]),
            cards: cleanDiscussCards
          };
        }
      } else {
        throw new Error("目前為離線狀態且未連線 GAS，無法進行即時 AI 討論");
      }

      if (finalize) {
        const newScenario = discussResult && discussResult.scenario;
        if (newScenario) {
          const saved = addOrUpdateScenario(newScenario, { skipCloud: savedInGas });
          if (saved) {
            closeModal("discussModal");
            selectScenario(saved.id);
            switchTab("cards");
            showToast("已完成定案生成「" + saved.title + "」並同步雲端！🎉", "success");
            return;
          }
        }
        throw new Error("AI 未回傳有效定案字卡");
      }

      const replyText =
        (discussResult && discussResult.reply) ||
        "收到！還有需要補充的條件嗎？若已確認可點擊「✨ 重新定案覆寫字卡」。";
      if (discussResult && discussResult.suggestedTitle) {
        state.discuss.suggestedTitle = discussResult.suggestedTitle;
      }
      state.discuss.messages.push({ role: "ai", text: replyText });
      renderDiscussMessages();
    } catch (err) {
      showToast("討論連線失敗：" + err.message, "error");
    } finally {
      state.discuss.isBusy = false;
      [sendBtn, finBtn, addBtn, dlgBtn].forEach(function (b) {
        if (b) b.disabled = false;
      });
      finBtn.textContent = "✨ 重新定案覆寫字卡";
    }
  }

  // =========================================================================
  // Dedicated Headphone Hearing Loop Console (v005)
  // 1. Word + Example Alternating Loop (4 independent repeat counts + loopAll)
  // 2. 20-Line A/B Scenario Dialog Generator & Deep Q&A Player
  // =========================================================================
  function switchHearingConsoleTab(tabName) {
    const mode = tabName === "dialog" || tabName === "carousel" ? tabName : "alt";
    state.consoleMode = mode;
    $("consolePaneAlt").hidden = mode !== "alt";
    $("consolePaneDialog").hidden = mode !== "dialog";
    if ($("consolePaneCarousel")) {
      $("consolePaneCarousel").hidden = mode !== "carousel";
    }
    $("consoleTabAltBtn").className = "btn btn-sm " + (mode === "alt" ? "btn-cyan" : "btn-outline");
    $("consoleTabDialogBtn").className = "btn btn-sm " + (mode === "dialog" ? "btn-cyan" : "btn-outline");
    if ($("consoleTabCarouselBtn")) {
      $("consoleTabCarouselBtn").className = "btn btn-sm " + (mode === "carousel" ? "btn-cyan" : "btn-outline");
    }
    syncFollowStageForCurrentMode();
    syncFollowTransportUI();
  }

  function renderLiveFollowStage(opts) {
    const box = $("liveFollowBox");
    if (!box || !opts) return;

    const modeLabels = {
      alt: "📖 單字＋例句交替",
      dialog: "🎭 20句 A/B 配對",
      carousel: "♾️ 全題庫混排"
    };
    if ($("followModeBadge")) {
      $("followModeBadge").textContent = modeLabels[opts.mode] || "🎧 同步跟讀";
    }
    if ($("followProgressBadge") && opts.progressText) {
      $("followProgressBadge").textContent = opts.progressText;
    }
    if ($("followPhaseBadge") && opts.phaseText) {
      $("followPhaseBadge").textContent = opts.phaseText;
    }

    const ctxRow = $("followContextRow");
    const speakerTag = $("followSpeakerTag");
    const enEl = $("followEnText");
    const zhEl = $("followZhText");
    const tipBlock = $("followTipBlock");
    const tipText = $("followTipText");

    if (opts.type === "dialog" && opts.line) {
      if (ctxRow) ctxRow.hidden = true;
      if (speakerTag) {
        speakerTag.hidden = false;
        speakerTag.textContent = "角色 " + opts.line.speaker;
        speakerTag.className = "follow-speaker-tag" + (opts.line.speaker === "B" ? " is-b" : "");
      }
      if (enEl) {
        tokenizeKaraokeContainer(enEl, opts.line.en || "");
      }
      if (zhEl) {
        tokenizeChineseSegments(zhEl, opts.line.zh || "");
      }
      const tipStr = opts.shortTip || opts.line.shortTip || "";
      if (tipBlock && tipText) {
        tipBlock.hidden = !tipStr;
        tipText.textContent = tipStr;
      }
    } else if (opts.type === "card" && opts.item) {
      if (speakerTag) speakerTag.hidden = true;
      if (ctxRow) ctxRow.hidden = false;
      if ($("followWordTokens")) {
        tokenizeKaraokeContainer($("followWordTokens"), opts.item.word || "");
      }
      if ($("followPhonetic")) {
        $("followPhonetic").textContent = opts.item.phonetic || "";
      }
      if ($("followWordZh")) {
        tokenizeChineseSegments($("followWordZh"), opts.item.meaningZh || "");
      }
      if (enEl) {
        tokenizeKaraokeContainer(enEl, opts.item.exampleEn || opts.item.word || "");
      }
      if (zhEl) {
        tokenizeChineseSegments(zhEl, opts.item.exampleZh || opts.item.meaningZh || "");
      }
      const noteStr = opts.item.note || "";
      if (tipBlock && tipText) {
        tipBlock.hidden = !noteStr;
        tipText.textContent = noteStr;
      }
    } else {
      if (ctxRow) ctxRow.hidden = true;
      if (speakerTag) speakerTag.hidden = true;
      if (enEl) enEl.textContent = opts.emptyTitle || "目前範圍沒有題目";
      if (zhEl) zhEl.textContent = opts.emptySub || "請先選擇其他情境或生成 20 句對話";
      if (tipBlock) tipBlock.hidden = true;
    }
  }

  function syncFollowStageForCurrentMode() {
    const mode = state.consoleMode || "alt";
    if (mode === "dialog") {
      const active = getActiveScenario();
      const lines = active && active.dialog && Array.isArray(active.dialog.lines) ? active.dialog.lines : [];
      if (!lines.length) {
        renderLiveFollowStage({
          mode: "dialog",
          type: "empty",
          progressText: "0 / 0 句",
          phaseText: "尚未生成對話",
          emptyTitle: "尚未建立 20 句 A/B 對話",
          emptySub: "請點擊下方「✨ 一鍵生成 20 句 A/B 對話」即可開始雙語跟讀"
        });
        return;
      }
      const lineIdx = Math.min(Math.max(0, state.dialogPlayer.currentIndex), lines.length - 1);
      const line = lines[lineIdx];
      renderLiveFollowStage({
        mode: "dialog",
        type: "dialog",
        line: line,
        progressText: "第 " + (lineIdx + 1) + " / " + lines.length + " 句",
        phaseText: state.dialogPlayer.status === "playing" ? state.dialogPlayer.phaseText : "準備就緒"
      });
      return;
    }

    if (mode === "carousel") {
      const q = state.player.queue;
      const idx = Math.min(Math.max(0, state.player.currentIndex), Math.max(0, q.length - 1));
      const item = q[idx];
      if (!item) {
        renderLiveFollowStage({
          mode: "carousel",
          type: "empty",
          progressText: "第 0 / 0 題",
          phaseText: "題庫為空"
        });
        return;
      }
      renderLiveFollowStage({
        mode: "carousel",
        type: "card",
        item: item,
        progressText: "第 " + (idx + 1) + " / " + q.length + " 題",
        phaseText: state.player.status === "playing" ? "耳機輪播中" : "準備就緒"
      });
      return;
    }

    const q = state.altLoop.queue.length ? state.altLoop.queue : buildAltLoopQueue();
    const idx = Math.min(Math.max(0, state.altLoop.currentIndex), Math.max(0, q.length - 1));
    const item = q[idx];
    if (!item) {
      renderLiveFollowStage({
        mode: "alt",
        type: "empty",
        progressText: "第 0 / 0 題",
        phaseText: "待機中"
      });
      return;
    }
    renderLiveFollowStage({
      mode: "alt",
      type: "card",
      item: item,
      progressText: "第 " + (idx + 1) + " / " + q.length + " 題",
      phaseText: state.altLoop.status === "playing" ? ($("altStageText") ? $("altStageText").textContent : "播放中") : "準備就緒"
    });
  }

  function syncFollowTransportUI() {
    const btn = $("followPlayPauseBtn");
    if (!btn) return;
    const mode = state.consoleMode || "alt";
    const status =
      mode === "dialog"
        ? state.dialogPlayer.status
        : mode === "carousel"
        ? state.player.status
        : state.altLoop.status;
    if (status === "playing") {
      btn.textContent = "⏸ 暫停";
      btn.className = "btn btn-amber btn-sm";
    } else if (status === "paused") {
      btn.textContent = "▶ 繼續";
      btn.className = "btn btn-green btn-sm";
    } else {
      btn.textContent = "▶ 開始播放";
      btn.className = "btn btn-green btn-sm";
    }
  }

  function syncFollowSpeedUI() {
    const group = $("followFsSpeedGroup");
    if (!group) return;
    const curRate = Number(state.settings.enRate || state.settings.speechRate || 1.0);
    group.querySelectorAll("button[data-speed]").forEach(function (btn) {
      const target = Number(btn.dataset.speed);
      const isMatch = Math.abs(target - curRate) < 0.04;
      btn.className = "btn btn-sm " + (isMatch ? "btn-cyan" : "btn-outline");
    });
  }

  function applyFollowSpeed(speed) {
    const rate = Math.max(0.7, Math.min(1.3, Number(speed) || 1.0));
    const zhRate = Math.min(1.5, Math.max(0.8, Number((rate * 1.08).toFixed(2))));

    state.settings.enRate = rate;
    state.settings.speechRate = rate;
    state.settings.zhRate = zhRate;

    if ($("enRateRange")) $("enRateRange").value = String(rate);
    if ($("enRateValue")) $("enRateValue").textContent = rate.toFixed(2) + "x";
    if ($("speechRateRange")) $("speechRateRange").value = String(rate);
    if ($("speechRateValue")) $("speechRateValue").textContent = rate.toFixed(2) + "x";
    if ($("zhRateRange")) $("zhRateRange").value = String(zhRate);
    if ($("zhRateValue")) $("zhRateValue").textContent = zhRate.toFixed(2) + "x";

    saveSettings();
    syncFollowSpeedUI();
    showToast("⚡ 已套用跟讀倍速：" + rate.toFixed(2).replace(/0$/, "") + "x", "success");
  }

  function toggleFollowFullscreen(forceState) {
    const box = $("liveFollowBox");
    const btn = $("followFullscreenBtn");
    if (!box || !btn) return;

    const next = typeof forceState === "boolean" ? forceState : !state.isFollowFullscreen;
    if (next === state.isFollowFullscreen) return;

    if (next) {
      state.savedFollowScrollY = window.scrollY || window.pageYOffset || 0;
      state.isFollowFullscreen = true;
      box.classList.add("is-fullscreen");
      document.body.style.overflow = "hidden";
      btn.textContent = "🗕 縮小回復";
      btn.title = "退出全螢幕並返回原位置 (Esc)";
    } else {
      state.isFollowFullscreen = false;
      box.classList.remove("is-fullscreen");
      document.body.style.overflow = "";
      btn.textContent = "⛶ 全螢幕練習";
      btn.title = "展開全螢幕大字跟讀（手機與桌面皆適用）";
      try {
        window.scrollTo(0, state.savedFollowScrollY || 0);
      } catch (_) {}
    }
    syncFollowTransportUI();
    syncFollowSpeedUI();
  }

  function buildAltLoopQueue() {
    let pool = [];
    if (state.altLoop.scope === "favorites") {
      pool = state.favorites.slice();
    } else {
      const active = getActiveScenario();
      pool = active ? active.items.slice() : [];
      if (state.altLoop.scope !== "all") {
        const limit = parseInt(state.altLoop.scope, 10);
        if (limit > 0) pool = pool.slice(0, limit);
      }
    }
    state.altLoop.queue = pool;
    if (state.altLoop.currentIndex >= pool.length) {
      state.altLoop.currentIndex = 0;
    }
    return pool;
  }

  function clearAltLoopTimer() {
    if (state.altLoop.timerId) {
      clearTimeout(state.altLoop.timerId);
      state.altLoop.timerId = null;
    }
  }

  function delayAltWithSession(ms, session) {
    return new Promise(function (resolve) {
      clearAltLoopTimer();
      state.altLoop.timerId = setTimeout(function () {
        resolve(session === state.altLoop.sessionId && state.altLoop.status === "playing");
      }, ms);
    });
  }

  function renderAltLoopUI() {
    const badge = $("altStatusBadge");
    const btn = $("altPlayPauseBtn");
    if (!badge || !btn) return;

    const statusMap = {
      idle: "待機中",
      playing: "🎧 交替迴圈播報中",
      paused: "⏸ 已暫停"
    };
    badge.textContent = statusMap[state.altLoop.status] || "待機中";
    if (state.altLoop.status === "playing") {
      btn.textContent = "⏸ 暫停迴圈";
      btn.className = "btn btn-amber";
    } else if (state.altLoop.status === "paused") {
      btn.textContent = "▶ 繼續迴圈";
      btn.className = "btn btn-green";
    } else {
      btn.textContent = "▶ 開始交替迴圈";
      btn.className = "btn btn-green";
    }

    const q =
      state.altLoop.status === "idle"
        ? buildAltLoopQueue()
        : state.altLoop.queue.length
        ? state.altLoop.queue
        : buildAltLoopQueue();
    const item = q[state.altLoop.currentIndex];
    if (state.altLoop.status === "idle") {
      $("altNowText").textContent = item
        ? "共 " + q.length + " 題待播（目前第 " + (state.altLoop.currentIndex + 1) + " 題）"
        : "目前範圍沒有題目";
      $("altStageText").textContent = "準備就緒";
    } else if (item) {
      $("altNowText").textContent =
        "第 " + (state.altLoop.currentIndex + 1) + " / " + q.length + " 題播放中";
    }

    if (state.consoleMode === "alt") {
      syncFollowStageForCurrentMode();
    }
    syncFollowTransportUI();
    renderFlashcardSection();
    updateMiniPlayerBar();
  }

  async function runAltLoopTrack() {
    stopAllAudioLoops("altLoop");
    clearAltLoopTimer();

    const queue = buildAltLoopQueue();
    if (queue.length === 0) {
      showToast("目前所選輪播範圍沒有單字", "warn");
      stopAltLoop();
      return;
    }

    const session = ++state.altLoop.sessionId;
    const item = queue[state.altLoop.currentIndex];
    if (!item) return;

    const active = getActiveScenario();
    state.altLoop.status = "playing";
    updateMediaSession("altLoop", {
      title: item.word,
      artist: item.meaningZh,
      album: (active ? active.title : "情境") + " · 單字例句交替"
    });
    renderAltLoopUI();

    const isAlive = function () {
      return session === state.altLoop.sessionId && state.altLoop.status === "playing";
    };

    const stages = [
      {
        label: "1. 英文單字",
        text: item.word,
        lang: "en-US",
        times: state.altLoop.wordRepeat,
        karaokeId: "followWordTokens",
        zhSyncId: "followWordZh"
      },
      {
        label: "2. 單字中文",
        text: item.meaningZh,
        lang: "zh-TW",
        times: state.altLoop.meaningRepeat,
        zhKaraokeId: "followWordZh",
        highlightId: "followWordZh",
        highlightClass: "is-zh-active"
      },
      {
        label: "3. 英文例句",
        text: item.exampleEn,
        lang: "en-US",
        times: state.altLoop.exampleRepeat,
        karaokeId: "followEnText",
        zhSyncId: "followZhText"
      },
      {
        label: "4. 例句中文",
        text: item.exampleZh,
        lang: "zh-TW",
        times: state.altLoop.exampleZhRepeat,
        zhKaraokeId: "followZhText",
        highlightId: "followZhBlock",
        highlightClass: "is-zh-active"
      }
    ];

    for (let s = 0; s < stages.length; s += 1) {
      const st = stages[s];
      if (!st.text || st.times <= 0) continue;

      for (let r = 1; r <= st.times; r += 1) {
        if (!isAlive()) return;
        const stageText = st.label + " (" + r + "/" + st.times + ")";
        $("altStageText").textContent = stageText;
        if ($("followPhaseBadge") && state.consoleMode === "alt") {
          $("followPhaseBadge").textContent = stageText;
        }
        updateMiniPlayerBar();
        const speakOpts = {};
        if (state.consoleMode === "alt") {
          if (st.karaokeId && $(st.karaokeId)) speakOpts.karaokeTarget = $(st.karaokeId);
          if (st.zhSyncId && $(st.zhSyncId)) speakOpts.zhSyncTarget = $(st.zhSyncId);
          if (st.zhKaraokeId && $(st.zhKaraokeId)) speakOpts.zhKaraokeTarget = $(st.zhKaraokeId);
          if (st.highlightId && $(st.highlightId)) {
            speakOpts.highlightEl = $(st.highlightId);
            speakOpts.highlightClass = st.highlightClass;
          }
        }
        await speakText(st.text, st.lang, speakOpts);
        if (!isAlive()) return;
        if (r < st.times) {
          if (!(await delayAltWithSession(450, session))) return;
        }
      }

      if (!(await delayAltWithSession(state.altLoop.pauseMs, session))) return;
    }

    if (state.altLoop.currentIndex + 1 < queue.length) {
      state.altLoop.currentIndex += 1;
      runAltLoopTrack();
    } else if (state.altLoop.loopAll) {
      state.altLoop.currentIndex = 0;
      showToast("交替迴圈已播完最後一題，自動回到第 1 題循環 🔁", "success");
      runAltLoopTrack();
    } else {
      stopAltLoop();
      showToast("單字＋例句交替迴圈已全部播放完畢！🎉", "success");
    }
  }

  function startAltLoop() {
    acquireWakeLock();
    runAltLoopTrack();
  }

  function pauseAltLoop() {
    state.altLoop.sessionId += 1;
    state.altLoop.status = "paused";
    clearAltLoopTimer();
    stopAllSpeech();
    releaseWakeLock();
    syncMediaPlaybackState("paused");
    renderAltLoopUI();
  }

  function stopAltLoop() {
    state.altLoop.sessionId += 1;
    state.altLoop.status = "idle";
    state.altLoop.currentIndex = 0;
    clearAltLoopTimer();
    stopAllSpeech();
    releaseWakeLock();
    if (state.activeAudioOwner === "altLoop") {
      state.activeAudioOwner = null;
      syncMediaPlaybackState("none");
    }
    renderAltLoopUI();
  }

  function prevAltLoop() {
    const q = buildAltLoopQueue();
    if (!q.length) return;
    state.altLoop.currentIndex = (state.altLoop.currentIndex - 1 + q.length) % q.length;
    if (state.altLoop.status === "playing") {
      runAltLoopTrack();
    } else {
      renderAltLoopUI();
    }
  }

  function nextAltLoop() {
    const q = buildAltLoopQueue();
    if (!q.length) return;
    state.altLoop.currentIndex = (state.altLoop.currentIndex + 1) % q.length;
    if (state.altLoop.status === "playing") {
      runAltLoopTrack();
    } else {
      renderAltLoopUI();
    }
  }

  // --- 20-Line A/B Scenario Dialog & Deep Q&A Player ---
  function clearDialogTimer() {
    if (state.dialogPlayer.timerId) {
      clearTimeout(state.dialogPlayer.timerId);
      state.dialogPlayer.timerId = null;
    }
  }

  function delayDialogWithSession(ms, session) {
    return new Promise(function (resolve) {
      clearDialogTimer();
      state.dialogPlayer.timerId = setTimeout(function () {
        resolve(session === state.dialogPlayer.sessionId && state.dialogPlayer.status === "playing");
      }, ms);
    });
  }

  function renderDialogSection() {
    const active = getActiveScenario();
    const dialog = active && active.dialog;
    const lines = dialog && Array.isArray(dialog.lines) ? dialog.lines : [];

    const badge = $("dialogStatusBadge");
    const progBadge = $("dialogProgressBadge");
    const phaseBadge = $("dialogPhaseBadge");
    const nowText = $("dialogNowText");
    const playBtn = $("dialogPlayPauseBtn");
    const listEl = $("dialogLinesList");
    if (!listEl) return;

    if (lines.length === 0) {
      badge.textContent = "尚未生成 20 句對話";
      badge.className = "badge badge-amber";
      progBadge.textContent = "0 / 0 組";
      if (phaseBadge) phaseBadge.textContent = "待命中";
      nowText.textContent = "點擊上方「✨ 一鍵生成 20 句 A/B 對話與逐句解析」建立專屬雙人深度對話";
      playBtn.disabled = true;
      listEl.innerHTML = "";
      listEl.appendChild(
        createEl(
          "div",
          "dialog-empty-box",
          "目前情境尚無 20 句 A/B 情境對話，點擊上方按鈕即可由 GAS 雲端生成並同步至 Google Sheets Dialogs 分頁。"
        )
      );
      updateMiniPlayerBar();
      return;
    }

    playBtn.disabled = false;
    const totalRounds = Math.ceil(lines.length / 2);
    badge.textContent = "已載入 " + lines.length + " 句（" + totalRounds + " 組 A/B 問答）";
    badge.className = "badge badge-green";

    if (state.dialogPlayer.status === "playing") {
      playBtn.textContent = "⏸ 暫停配對播報";
      playBtn.className = "btn btn-amber";
    } else if (state.dialogPlayer.status === "paused") {
      playBtn.textContent = "▶ 繼續配對播報";
      playBtn.className = "btn btn-green";
    } else {
      playBtn.textContent = "▶ 開始 A/B 配對播報";
      playBtn.className = "btn btn-green";
    }

    const activeRound = Math.min(
      Math.floor(state.dialogPlayer.currentIndex / 2),
      Math.max(0, totalRounds - 1)
    );
    const lineA = lines[activeRound * 2];
    progBadge.textContent = "第 " + (activeRound + 1) + " / " + totalRounds + " 組";
    if (phaseBadge) {
      phaseBadge.textContent = state.dialogPlayer.status === "playing" ? state.dialogPlayer.phaseText : "待機中";
    }
    nowText.textContent = lineA
      ? "第 " + (activeRound + 1) + " 組 A/B 一問一答（共 " + lines.length + " 句）"
      : "";

    if (state.consoleMode === "dialog") {
      syncFollowStageForCurrentMode();
    }
    syncFollowTransportUI();

    listEl.innerHTML = "";
    lines.forEach(function (line, lineIdx) {
      const lineRound = Math.floor(lineIdx / 2);
      const isPlayingPair = state.dialogPlayer.status !== "idle" && lineRound === activeRound;
      const card = createEl("div", "dialog-line-card" + (isPlayingPair ? " is-playing" : ""));

      const head = createEl("div", "dialog-line-head");
      const spBadge = createEl(
        "span",
        "badge " + (line.speaker === "B" ? "dialog-speaker-b" : "dialog-speaker-a"),
        "第 " + (lineRound + 1) + " 組 · 第 " + (lineIdx + 1) + " 句 · 角色 " + line.speaker
      );
      head.appendChild(spBadge);
      head.appendChild(createEl("span", "help-text", isPlayingPair ? "🔊 本組播報中" : "點擊從此組播報"));
      card.appendChild(head);

      card.appendChild(createEl("div", "dialog-line-en", line.en));
      card.appendChild(createEl("div", "dialog-line-zh", line.zh));
      if (line.shortTip) {
        card.appendChild(createEl("div", "dialog-line-shorttip", "🎧 語音精簡重點：" + line.shortTip));
      }
      card.appendChild(createEl("div", "dialog-line-analysis", "📖 完整閱讀解析：" + line.analysis));

      card.addEventListener("click", function () {
        state.dialogPlayer.currentIndex = lineRound * 2;
        startDialogPlayer();
      });

      listEl.appendChild(card);
    });

    updateMiniPlayerBar();
  }

  async function generateScenarioDialog() {
    const active = getActiveScenario();
    if (!active || state.dialogPlayer.isGenerating) return;

    state.dialogPlayer.isGenerating = true;
    const btn = $("generateDialogBtn");
    btn.disabled = true;
    btn.textContent = "⏳ AI 正在生成 20 句 A/B 對話與極簡解析...";

    try {
      let rawDialog = null;

      if (getGasUrl()) {
        const gasRes = await gasPost({
          action: "generateDialog",
          scenario: window.ScenarioLibrary.toGasScenario(active)
        });
        rawDialog =
          (gasRes && (gasRes.dialog || (gasRes.scenario && gasRes.scenario.dialog) || gasRes.lines)) ||
          extractJsonFromRelay(gasRes);
      } else if (state.settings.geminiApiKey.trim()) {
        const wordsPreview = (active.items || [])
          .slice(0, 15)
          .map(function (it) {
            return it.word + " (" + it.meaningZh + ")";
          })
          .join(", ");
        const prompt = [
          "Create a 20-line A/B English conversation (10 turns, Speaker A asks/starts, Speaker B replies) for scenario: " + active.title,
          "Vocabulary reference: " + wordsPreview,
          "For EVERY line include: speaker ('A'|'B'), en, zh, shortTip (25-35 Traditional Chinese chars concise voice tip), and analysis (detailed reading explanation).",
          'Return ONLY valid JSON: {"title":"...","lines":[{"speaker":"A","en":"...","zh":"...","shortTip":"...","analysis":"..."}]}'
        ].join("\n");
        rawDialog = await callGeminiJson(prompt);
      } else {
        throw new Error("需要連線 GAS 或填入 Gemini API Key 才能生成 20 句對話");
      }

      const normDialog = window.ScenarioLibrary.normalizeDialog(rawDialog);
      if (!normDialog || normDialog.lines.length === 0) {
        throw new Error("未取得有效對話內容");
      }

      active.dialog = normDialog;
      saveDialogToCache(active.id, normDialog);
      if (active.source !== "builtin") {
        saveCustomScenarios();
        pushScenarioToCloud(active);
      }
      state.dialogPlayer.currentIndex = 0;
      renderDialogSection();
      showToast("已成功生成 " + normDialog.lines.length + " 句 A/B 情境對話與極簡解析！🎉", "success");
    } catch (err) {
      showToast("生成 20 句對話失敗：" + err.message, "error");
    } finally {
      state.dialogPlayer.isGenerating = false;
      btn.disabled = false;
      btn.textContent = "✨ 一鍵生成 20 句 A/B 對話與逐句解析";
    }
  }

  function updateDialogPhase(text) {
    state.dialogPlayer.phaseText = text;
    const phaseBadge = $("dialogPhaseBadge");
    if (phaseBadge) phaseBadge.textContent = text;
    updateMiniPlayerBar();
  }

  function buildPairShortTip(lineA, lineB) {
    const rawA = String((lineA && lineA.shortTip) || "").trim();
    const rawB = String((lineB && lineB.shortTip) || "").trim();
    const combined = rawA && rawB && rawA.length + rawB.length <= 34
      ? rawA.replace(/[。；，]+$/, "") + "；" + rawB
      : rawA || rawB;
    if (!combined) return "";
    if (combined.length <= 35) return combined;
    const cut = combined.slice(0, 35);
    const pIdx = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("；"), cut.lastIndexOf("，"));
    return (pIdx >= 14 ? cut.slice(0, pIdx) : cut) + "。";
  }

  async function runDialogTrack() {
    stopAllAudioLoops("dialogPlayer");
    clearDialogTimer();

    const active = getActiveScenario();
    const lines = active && active.dialog ? active.dialog.lines : [];
    if (lines.length === 0) {
      showToast("請先生成 20 句 A/B 對話", "warn");
      stopDialogPlayer();
      return;
    }

    const totalRounds = Math.ceil(lines.length / 2);
    const roundIdx = Math.min(Math.floor(state.dialogPlayer.currentIndex / 2), totalRounds - 1);
    state.dialogPlayer.currentIndex = roundIdx * 2;

    const lineA = lines[roundIdx * 2];
    const lineB = lines[roundIdx * 2 + 1];
    if (!lineA) return;

    const session = ++state.dialogPlayer.sessionId;
    state.dialogPlayer.status = "playing";
    updateMediaSession("dialogPlayer", {
      title: "第 " + (roundIdx + 1) + "/" + totalRounds + " 組：" + lineA.en,
      artist: lineB ? lineB.en : lineA.zh,
      album: (active ? active.title : "情境") + " · 20句 A/B 配對對話"
    });
    renderDialogSection();

    const isAlive = function () {
      return session === state.dialogPlayer.sessionId && state.dialogPlayer.status === "playing";
    };

    const mode = state.dialogPlayer.mode;
    const enRate = state.settings.enRate || 0.95;
    const zhRate = state.settings.zhRate || 1.1;
    const pairTip = state.dialogPlayer.shortTipEnabled ? buildPairShortTip(lineA, lineB) : "";

    const showDialogLineOnStage = function (targetLine, lineOffset, phaseLabel) {
      if (state.consoleMode !== "dialog" || !targetLine) return;
      renderLiveFollowStage({
        mode: "dialog",
        type: "dialog",
        line: targetLine,
        shortTip: pairTip || targetLine.shortTip || "",
        progressText: "第 " + (roundIdx * 2 + lineOffset + 1) + " / " + lines.length + " 句（第 " + (roundIdx + 1) + "/" + totalRounds + " 組）",
        phaseText: phaseLabel
      });
    };

    const speakPairEnglish = async function (passNum) {
      const pLabel = "英文對話第 " + passNum + " 遍";
      updateDialogPhase(pLabel);
      showDialogLineOnStage(lineA, 0, pLabel);
      await speakText(lineA.en, "en-US", {
        rate: enRate,
        pitch: 1.06,
        karaokeTarget: state.consoleMode === "dialog" ? $("followEnText") : null,
        zhSyncTarget: state.consoleMode === "dialog" ? $("followZhText") : null
      });
      if (!isAlive()) return false;
      if (lineB) {
        if (!(await delayDialogWithSession(320, session))) return false;
        showDialogLineOnStage(lineB, 1, pLabel);
        await speakText(lineB.en, "en-US", {
          rate: Math.max(0.7, enRate * 0.98),
          pitch: 0.94,
          karaokeTarget: state.consoleMode === "dialog" ? $("followEnText") : null,
          zhSyncTarget: state.consoleMode === "dialog" ? $("followZhText") : null
        });
        if (!isAlive()) return false;
      }
      return true;
    };

    // 1. 英文對話第 1 遍 (A問 -> B答)
    if (!(await speakPairEnglish(1))) return;

    // 2. 英文對話第 2 遍 (除快速連貫模式外，皆完整對話英文兩次)
    if (mode !== "fast") {
      if (!(await delayDialogWithSession(680, session))) return;
      if (!(await speakPairEnglish(2))) return;
    }

    // 3. 中文意思翻譯 (A中文 -> B中文)
    if (mode !== "en") {
      if (!(await delayDialogWithSession(480, session))) return;
      updateDialogPhase("中文意思翻譯");
      showDialogLineOnStage(lineA, 0, "中文意思翻譯");
      await speakText(lineA.zh, "zh-TW", {
        rate: zhRate,
        pitch: 1.04,
        zhKaraokeTarget: state.consoleMode === "dialog" ? $("followZhText") : null,
        highlightEl: state.consoleMode === "dialog" ? $("followZhBlock") : null,
        highlightClass: "is-zh-active"
      });
      if (!isAlive()) return;
      if (lineB) {
        if (!(await delayDialogWithSession(300, session))) return;
        showDialogLineOnStage(lineB, 1, "中文意思翻譯");
        await speakText(lineB.zh, "zh-TW", {
          rate: zhRate,
          pitch: 0.96,
          zhKaraokeTarget: state.consoleMode === "dialog" ? $("followZhText") : null,
          highlightEl: state.consoleMode === "dialog" ? $("followZhBlock") : null,
          highlightClass: "is-zh-active"
        });
        if (!isAlive()) return;
      }

      // 4. 極簡解析語音（25~35字精煉重點）
      if (state.dialogPlayer.shortTipEnabled && pairTip) {
        if (!(await delayDialogWithSession(420, session))) return;
        updateDialogPhase("極簡重點解析");
        if ($("followPhaseBadge") && state.consoleMode === "dialog") {
          $("followPhaseBadge").textContent = "💡 極簡重點解析";
        }
        await speakText(pairTip, "zh-TW", {
          rate: zhRate,
          pitch: 1.0,
          highlightEl: state.consoleMode === "dialog" ? $("followTipBlock") : null,
          highlightClass: "is-tip-active"
        });
        if (!isAlive()) return;
      }
    }

    if (!(await delayDialogWithSession(state.dialogPlayer.pauseMs, session))) return;

    if (roundIdx + 1 < totalRounds) {
      state.dialogPlayer.currentIndex = (roundIdx + 1) * 2;
      runDialogTrack();
    } else if (state.dialogPlayer.loop) {
      state.dialogPlayer.currentIndex = 0;
      showToast("全部 " + totalRounds + " 組對話播報完畢，自動回到第 1 句循環 🔁", "success");
      runDialogTrack();
    } else {
      stopDialogPlayer();
      showToast("20 句 A/B 配對對話已全部播放完畢！🎉", "success");
    }
  }

  function startDialogPlayer() {
    acquireWakeLock();
    runDialogTrack();
  }

  function pauseDialogPlayer() {
    state.dialogPlayer.sessionId += 1;
    state.dialogPlayer.status = "paused";
    clearDialogTimer();
    stopAllSpeech();
    releaseWakeLock();
    syncMediaPlaybackState("paused");
    renderDialogSection();
  }

  function stopDialogPlayer() {
    state.dialogPlayer.sessionId += 1;
    state.dialogPlayer.status = "idle";
    state.dialogPlayer.currentIndex = 0;
    state.dialogPlayer.phaseText = "待命中";
    clearDialogTimer();
    stopAllSpeech();
    releaseWakeLock();
    if (state.activeAudioOwner === "dialogPlayer") {
      state.activeAudioOwner = null;
      syncMediaPlaybackState("none");
    }
    renderDialogSection();
  }

  function prevDialogLine() {
    const active = getActiveScenario();
    const lines = active && active.dialog ? active.dialog.lines : [];
    if (!lines.length) return;
    const totalRounds = Math.ceil(lines.length / 2);
    const curRound = Math.floor(state.dialogPlayer.currentIndex / 2);
    const prevRound = (curRound - 1 + totalRounds) % totalRounds;
    state.dialogPlayer.currentIndex = prevRound * 2;
    if (state.dialogPlayer.status === "playing") {
      runDialogTrack();
    } else {
      renderDialogSection();
    }
  }

  function nextDialogLine() {
    const active = getActiveScenario();
    const lines = active && active.dialog ? active.dialog.lines : [];
    if (!lines.length) return;
    const totalRounds = Math.ceil(lines.length / 2);
    const curRound = Math.floor(state.dialogPlayer.currentIndex / 2);
    const nextRound = (curRound + 1) % totalRounds;
    state.dialogPlayer.currentIndex = nextRound * 2;
    if (state.dialogPlayer.status === "playing") {
      runDialogTrack();
    } else {
      renderDialogSection();
    }
  }

  // =========================================================================
  // v009 Lock-Screen Native <audio loop> Track Synthesizer & Player
  // =========================================================================
  function splitTtsChunks(text, maxLen) {
    const cleaned = String(text || "").replace(/\s+/g, " ").trim();
    if (!cleaned) return [];
    const limit = maxLen || 180;
    if (cleaned.length <= limit) return [cleaned];

    const parts = [];
    let rest = cleaned;
    while (rest.length > limit) {
      const slice = rest.slice(0, limit);
      let cut = Math.max(
        slice.lastIndexOf("。"),
        slice.lastIndexOf(". "),
        slice.lastIndexOf("！"),
        slice.lastIndexOf("？"),
        slice.lastIndexOf("；"),
        slice.lastIndexOf(", "),
        slice.lastIndexOf("，"),
        slice.lastIndexOf(" ")
      );
      if (cut < Math.floor(limit * 0.4)) cut = limit;
      parts.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) parts.push(rest);
    return parts.filter(Boolean);
  }

  function buildLockscreenSequencePlan() {
    const active = getActiveScenario();
    const scenarioTitle = active ? active.title : "AI 英文生活學習";
    const mode = state.consoleMode || "alt";
    const chaptersInput = [];
    let modeLabel = "";

    const pushStepChunks = function (steps, text, lang, pauseMs) {
      const chunks = splitTtsChunks(text, 180);
      chunks.forEach(function (chunk, idx) {
        const isLast = idx === chunks.length - 1;
        steps.push({
          text: chunk,
          lang: lang,
          pauseMs: isLast ? pauseMs : 120
        });
      });
    };

    if (mode === "dialog") {
      modeLabel = "20句 A/B 配對對話";
      const lines = active && active.dialog ? active.dialog.lines : [];
      if (lines.length === 0) {
        throw new Error("目前情境尚未生成 20 句 A/B 對話，請先點擊「一鍵生成 20 句 A/B 對話」");
      }
      const totalRounds = Math.ceil(lines.length / 2);
      const dMode = state.dialogPlayer.mode || "paired";
      const dPause = state.dialogPlayer.pauseMs || 1000;
      const tipOn = Boolean(state.dialogPlayer.shortTipEnabled);

      for (let r = 0; r < totalRounds; r += 1) {
        const lineA = lines[r * 2];
        const lineB = lines[r * 2 + 1];
        if (!lineA) continue;
        const steps = [];
        // Pass 1 English
        pushStepChunks(steps, lineA.en, "en-US", lineB ? 320 : (dMode === "fast" ? 480 : 680));
        if (lineB) {
          pushStepChunks(steps, lineB.en, "en-US", dMode === "fast" ? 480 : 680);
        }
        // Pass 2 English
        if (dMode !== "fast") {
          pushStepChunks(steps, lineA.en, "en-US", lineB ? 320 : 480);
          if (lineB) {
            pushStepChunks(steps, lineB.en, "en-US", dMode === "en" ? dPause : 480);
          }
        }
        // Chinese translations & shortTip
        if (dMode !== "en") {
          const tip = tipOn ? buildPairShortTip(lineA, lineB) : "";
          pushStepChunks(steps, lineA.zh, "zh-TW", lineB ? 300 : (tip ? 420 : dPause));
          if (lineB) {
            pushStepChunks(steps, lineB.zh, "zh-TW", tip ? 420 : dPause);
          }
          if (tip) {
            pushStepChunks(steps, tip, "zh-TW", dPause);
          }
        }
        if (steps.length > 0) {
          chaptersInput.push({
            title: "第 " + (r + 1) + " 組 · " + lineA.en,
            subtitle: [lineA.zh, lineB ? lineB.zh : ""].filter(Boolean).join(" / "),
            steps: steps
          });
        }
      }
    } else if (mode === "carousel") {
      modeLabel = "全題庫混排輪播";
      if (state.player.queue.length === 0) {
        rebuildPlayerQueue();
      }
      const queue = state.player.queue.slice();
      if (queue.length === 0) {
        throw new Error("目前所選輪播題庫沒有題目");
      }
      const pauseMs = state.settings.pauseMs || 1500;
      queue.forEach(function (item) {
        const steps = [];
        pushStepChunks(steps, item.word, "en-US", pauseMs);
        pushStepChunks(steps, item.word, "en-US", 350);
        if (item.meaningZh) pushStepChunks(steps, item.meaningZh, "zh-TW", 450);
        if (item.exampleEn) pushStepChunks(steps, item.exampleEn, "en-US", 450);
        if (item.exampleZh) pushStepChunks(steps, item.exampleZh, "zh-TW", 900);
        if (steps.length > 0) {
          const zhSummary = [item.meaningZh, item.exampleZh].filter(Boolean).join(" · ");
          chaptersInput.push({
            title: item.word,
            subtitle: zhSummary,
            steps: steps
          });
        }
      });
    } else {
      modeLabel = "單字＋例句交替";
      const queue = buildAltLoopQueue();
      if (queue.length === 0) {
        throw new Error("目前所選範圍沒有單字題目");
      }
      const pauseMs = state.altLoop.pauseMs || 1000;
      queue.forEach(function (item) {
        const steps = [];
        const stages = [
          { text: item.word, lang: "en-US", times: state.altLoop.wordRepeat },
          { text: item.meaningZh, lang: "zh-TW", times: state.altLoop.meaningRepeat },
          { text: item.exampleEn, lang: "en-US", times: state.altLoop.exampleRepeat },
          { text: item.exampleZh, lang: "zh-TW", times: state.altLoop.exampleZhRepeat }
        ];
        stages.forEach(function (st) {
          if (!st.text || st.times <= 0) return;
          for (let i = 0; i < st.times; i += 1) {
            pushStepChunks(steps, st.text, st.lang, i + 1 < st.times ? 450 : pauseMs);
          }
        });
        if (steps.length > 0) {
          const zhSummary = [item.meaningZh, item.exampleZh].filter(Boolean).join(" · ");
          chaptersInput.push({
            title: item.word,
            subtitle: zhSummary,
            steps: steps
          });
        }
      });
    }

    if (chaptersInput.length === 0) {
      throw new Error("目前設定沒有任何可朗讀的語音片段（請檢查念幾次是否皆為 0 次）");
    }

    return {
      modeLabel: modeLabel,
      scenarioTitle: scenarioTitle,
      chaptersInput: chaptersInput
    };
  }

  function base64ToArrayBuffer(b64) {
    const binStr = window.atob(b64);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function audioBufferToMonoResampled(audioBuf, targetRate) {
    const channels = audioBuf.numberOfChannels || 1;
    const srcLen = audioBuf.length;
    const srcRate = audioBuf.sampleRate || targetRate;

    // Mix down to mono
    const mono = new Float32Array(srcLen);
    for (let ch = 0; ch < channels; ch += 1) {
      const chData = audioBuf.getChannelData(ch);
      for (let i = 0; i < srcLen; i += 1) {
        mono[i] += chData[i] / channels;
      }
    }

    if (srcRate === targetRate) {
      return mono;
    }

    const outLen = Math.max(1, Math.round((srcLen * targetRate) / srcRate));
    const out = new Float32Array(outLen);
    const ratio = (srcLen - 1) / Math.max(1, outLen - 1);
    for (let i = 0; i < outLen; i += 1) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = mono[idx] || 0;
      const s1 = mono[Math.min(idx + 1, srcLen - 1)] || s0;
      out[i] = s0 + (s1 - s0) * frac;
    }
    return out;
  }

  function encodeMonoWavBuffer(samples, sampleRate) {
    const numSamples = samples.length;
    const dataSize = numSamples * 2;
    const buf = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buf);

    const writeAscii = function (offset, str) {
      for (let i = 0; i < str.length; i += 1) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeAscii(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, "WAVE");
    writeAscii(12, "fmt ");
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true); // ByteRate
    view.setUint16(32, 2, true); // BlockAlign
    view.setUint16(34, 16, true); // BitsPerSample
    writeAscii(36, "data");
    view.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < numSamples; i += 1) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
      offset += 2;
    }
    return buf;
  }

  function syncLockscreenMediaSession(chapter) {
    if (!("mediaSession" in navigator)) return;
    const audioEl = $("lockscreenAudioEl");
    if (!audioEl) return;

    state.activeAudioOwner = "lockscreen";
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: chapter ? chapter.title : state.lockscreen.scenarioTitle || "鎖屏英語聽力循環",
        artist: chapter ? chapter.subtitle : state.lockscreen.modeLabel || "AI 英文生活學習",
        album: (state.lockscreen.scenarioTitle || "情境") + " · 鎖屏背景音軌"
      });
      navigator.mediaSession.setActionHandler("play", function () {
        audioEl.play().catch(function () {});
      });
      navigator.mediaSession.setActionHandler("pause", function () {
        audioEl.pause();
      });
      navigator.mediaSession.setActionHandler("previoustrack", function () {
        jumpLockscreenChapter(-1);
      });
      navigator.mediaSession.setActionHandler("nexttrack", function () {
        jumpLockscreenChapter(1);
      });
      syncMediaPlaybackState(audioEl.paused ? "paused" : "playing");
      if (
        typeof navigator.mediaSession.setPositionState === "function" &&
        Number.isFinite(audioEl.duration) &&
        audioEl.duration > 0
      ) {
        navigator.mediaSession.setPositionState({
          duration: audioEl.duration,
          playbackRate: audioEl.playbackRate || 1.0,
          position: Math.min(audioEl.duration, Math.max(0, audioEl.currentTime || 0))
        });
      }
    } catch (_) {}
  }

  function renderLockscreenChapters() {
    const listEl = $("lockscreenChaptersList");
    if (!listEl) return;
    listEl.innerHTML = "";

    state.lockscreen.chapters.forEach(function (ch, idx) {
      const btn = createEl(
        "button",
        "lockscreen-chapter-item" + (idx === state.lockscreen.activeChapterIndex ? " is-active" : "")
      );
      btn.type = "button";
      btn.dataset.chapterIdx = String(idx);

      const main = createEl("div", "lockscreen-chapter-main");
      main.appendChild(createEl("div", "lockscreen-chapter-title", (idx + 1) + ". " + ch.title));
      if (ch.subtitle) {
        main.appendChild(createEl("div", "lockscreen-chapter-sub", ch.subtitle));
      }
      btn.appendChild(main);
      btn.appendChild(createEl("span", "lockscreen-chapter-time", formatMmSs(Math.floor(ch.startSec))));

      btn.addEventListener("click", function () {
        seekLockscreenToChapter(idx);
      });
      listEl.appendChild(btn);
    });
  }

  function updateLockscreenHighlight(currentSec, forceRender) {
    const chapters = state.lockscreen.chapters;
    if (!chapters.length) return;
    let foundIdx = 0;
    for (let i = 0; i < chapters.length; i += 1) {
      if (currentSec >= chapters[i].startSec && currentSec < chapters[i].endSec) {
        foundIdx = i;
        break;
      }
      if (currentSec >= chapters[i].startSec) {
        foundIdx = i;
      }
    }

    const ch = chapters[foundIdx];
    const changed = foundIdx !== state.lockscreen.activeChapterIndex;
    state.lockscreen.activeChapterIndex = foundIdx;

    if (changed || forceRender) {
      if ($("lockscreenNowBadge")) {
        $("lockscreenNowBadge").textContent = "第 " + (foundIdx + 1) + " / " + chapters.length + " 段";
      }
      const listEl = $("lockscreenChaptersList");
      if (listEl) {
        const items = listEl.querySelectorAll(".lockscreen-chapter-item");
        items.forEach(function (el, idx) {
          el.classList.toggle("is-active", idx === foundIdx);
          if (idx === foundIdx && changed) {
            try {
              el.scrollIntoView({ block: "nearest", behavior: "smooth" });
            } catch (_) {}
          }
        });
      }
    }

    const audioEl = $("lockscreenAudioEl");
    if (audioEl && !audioEl.paused) {
      syncLockscreenMediaSession(ch);
    }
  }

  function seekLockscreenToChapter(idx) {
    const chapters = state.lockscreen.chapters;
    const audioEl = $("lockscreenAudioEl");
    if (!chapters.length || !audioEl) return;
    const safeIdx = Math.max(0, Math.min(chapters.length - 1, idx));
    const ch = chapters[safeIdx];
    audioEl.currentTime = Math.min(ch.startSec + 0.02, Math.max(0, (audioEl.duration || ch.endSec) - 0.1));
    updateLockscreenHighlight(audioEl.currentTime, true);
    if (audioEl.paused) {
      audioEl.play().catch(function () {});
    } else {
      syncLockscreenMediaSession(ch);
    }
  }

  function jumpLockscreenChapter(delta) {
    const chapters = state.lockscreen.chapters;
    if (!chapters.length) return;
    const cur = state.lockscreen.activeChapterIndex >= 0 ? state.lockscreen.activeChapterIndex : 0;
    const nextIdx = (cur + delta + chapters.length) % chapters.length;
    seekLockscreenToChapter(nextIdx);
  }

  function setLockscreenPlaybackRate(rate) {
    const r = Number(rate) || 1.0;
    state.lockscreen.playbackRate = r;
    const audioEl = $("lockscreenAudioEl");
    if (audioEl) {
      audioEl.playbackRate = r;
      if ("preservesPitch" in audioEl) audioEl.preservesPitch = true;
      if ("webkitPreservesPitch" in audioEl) audioEl.webkitPreservesPitch = true;
      if ("mozPreservesPitch" in audioEl) audioEl.mozPreservesPitch = true;
    }
    const group = $("lockscreenSpeedGroup");
    if (group) {
      group.querySelectorAll("button[data-speed]").forEach(function (btn) {
        const active = Math.abs(Number(btn.dataset.speed) - r) < 0.01;
        btn.className = "btn btn-sm " + (active ? "btn-cyan" : "btn-outline");
      });
    }
    const ch = state.lockscreen.chapters[state.lockscreen.activeChapterIndex];
    if (audioEl && !audioEl.paused) {
      syncLockscreenMediaSession(ch);
    }
  }

  function releaseLockscreenPlayer() {
    state.lockscreen.buildSessionId += 1;
    state.lockscreen.isBuilding = false;
    const audioEl = $("lockscreenAudioEl");
    if (audioEl) {
      try {
        audioEl.pause();
        audioEl.removeAttribute("src");
        audioEl.load();
      } catch (_) {}
    }
    if (state.lockscreen.blobUrl) {
      try {
        URL.revokeObjectURL(state.lockscreen.blobUrl);
      } catch (_) {}
      state.lockscreen.blobUrl = "";
    }
    state.lockscreen.chapters = [];
    state.lockscreen.activeChapterIndex = -1;
    state.lockscreen.totalDurationSec = 0;

    if (state.activeAudioOwner === "lockscreen") {
      state.activeAudioOwner = null;
      syncMediaPlaybackState("none");
    }
    if ($("lockscreenChaptersList")) $("lockscreenChaptersList").innerHTML = "";
    if ($("lockscreenProgressWrap")) $("lockscreenProgressWrap").hidden = true;
    if ($("lockscreenReadyBody")) $("lockscreenReadyBody").hidden = true;
    if ($("lockscreenPlayerCard")) $("lockscreenPlayerCard").hidden = true;
    if ($("prepareLockscreenBtn")) {
      $("prepareLockscreenBtn").disabled = false;
      $("prepareLockscreenBtn").textContent = "🔒 準備鎖屏播放";
    }
  }

  async function prepareLockscreenAudioTrack() {
    if (state.lockscreen.isBuilding) return;
    if (!getGasUrl()) {
      showToast("需要連線 GAS 雲端語音中繼才能合成鎖屏音軌", "warn");
      return;
    }

    let plan;
    try {
      plan = buildLockscreenSequencePlan();
    } catch (err) {
      showToast(err.message || "無法建立播放清單", "warn");
      return;
    }

    // Release any previous blob URL without hiding the card
    const oldAudio = $("lockscreenAudioEl");
    if (oldAudio) {
      try {
        oldAudio.pause();
        oldAudio.removeAttribute("src");
        oldAudio.load();
      } catch (_) {}
    }
    if (state.lockscreen.blobUrl) {
      try {
        URL.revokeObjectURL(state.lockscreen.blobUrl);
      } catch (_) {}
      state.lockscreen.blobUrl = "";
    }

    const buildSession = ++state.lockscreen.buildSessionId;
    state.lockscreen.isBuilding = true;
    state.lockscreen.modeLabel = plan.modeLabel;
    state.lockscreen.scenarioTitle = plan.scenarioTitle;

    const prepBtn = $("prepareLockscreenBtn");
    if (prepBtn) {
      prepBtn.disabled = true;
      prepBtn.textContent = "⏳ 正在合成鎖屏音軌...";
    }
    if ($("lockscreenPlayerCard")) $("lockscreenPlayerCard").hidden = false;
    if ($("lockscreenModeBadge")) {
      $("lockscreenModeBadge").textContent = plan.modeLabel + " · " + plan.chaptersInput.length + " 段";
    }
    if ($("lockscreenProgressWrap")) $("lockscreenProgressWrap").hidden = false;
    if ($("lockscreenReadyBody")) $("lockscreenReadyBody").hidden = true;
    if ($("lockscreenProgressFill")) $("lockscreenProgressFill").style.width = "5%";

    // Deduplicate unique text+lang segments across entire playlist
    const uniqueMap = new Map();
    plan.chaptersInput.forEach(function (ch) {
      ch.steps.forEach(function (st) {
        const segKey = st.lang + "::" + st.text;
        st.segKey = segKey;
        if (!uniqueMap.has(segKey)) {
          uniqueMap.set(segKey, { key: segKey, text: st.text, lang: st.lang });
        }
      });
    });

    const uniqueSegments = Array.from(uniqueMap.values());
    const BATCH_SIZE = 6;
    const totalBatches = Math.ceil(uniqueSegments.length / BATCH_SIZE);
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      state.lockscreen.isBuilding = false;
      if (prepBtn) {
        prepBtn.disabled = false;
        prepBtn.textContent = "🔒 準備鎖屏播放";
      }
      showToast("此瀏覽器不支援 Web Audio 音軌合成", "error");
      return;
    }

    const audioCtx = new AudioCtx();
    const TARGET_RATE = 24000;
    const decodedMap = new Map();

    try {
      for (let b = 0; b < totalBatches; b += 1) {
        if (buildSession !== state.lockscreen.buildSessionId) {
          try { audioCtx.close(); } catch (_) {}
          return;
        }
        const slice = uniqueSegments.slice(b * BATCH_SIZE, (b + 1) * BATCH_SIZE);
        if ($("lockscreenProgressText")) {
          $("lockscreenProgressText").textContent =
            "⏳ 正在準備鎖屏音軌 (" + (b + 1) + "/" + totalBatches + ")...";
        }
        if ($("lockscreenProgressFill")) {
          $("lockscreenProgressFill").style.width =
            Math.round(((b + 0.5) / totalBatches) * 82) + "%";
        }

        const res = await gasPost({ action: "ttsBatch", segments: slice }, 60000);
        if (buildSession !== state.lockscreen.buildSessionId) {
          try { audioCtx.close(); } catch (_) {}
          return;
        }

        const items = Array.isArray(res && res.items) ? res.items : [];
        for (let k = 0; k < items.length; k += 1) {
          const it = items[k];
          if (!it || !it.base64) continue;
          const arrBuf = base64ToArrayBuffer(it.base64);
          const decoded = await audioCtx.decodeAudioData(arrBuf);
          const pcmMono = audioBufferToMonoResampled(decoded, TARGET_RATE);
          decodedMap.set(it.key, pcmMono);
        }
      }

      if (buildSession !== state.lockscreen.buildSessionId) {
        try { audioCtx.close(); } catch (_) {}
        return;
      }

      if ($("lockscreenProgressText")) {
        $("lockscreenProgressText").textContent = "🎛️ 正在記憶體組裝連續 WAV 循環音軌...";
      }
      if ($("lockscreenProgressFill")) {
        $("lockscreenProgressFill").style.width = "92%";
      }

      // Calculate total samples and chapter boundaries
      let totalSamples = 0;
      const builtChapters = [];
      plan.chaptersInput.forEach(function (ch, idx) {
        const chStartSample = totalSamples;
        let hasAudio = false;
        ch.steps.forEach(function (st) {
          const pcm = decodedMap.get(st.segKey);
          if (pcm && pcm.length > 0) {
            hasAudio = true;
            totalSamples += pcm.length;
            totalSamples += Math.round(((st.pauseMs || 400) / 1000) * TARGET_RATE);
          }
        });
        if (hasAudio) {
          builtChapters.push({
            index: idx,
            title: ch.title,
            subtitle: ch.subtitle,
            startSample: chStartSample,
            endSample: totalSamples,
            startSec: chStartSample / TARGET_RATE,
            endSec: totalSamples / TARGET_RATE,
            steps: ch.steps
          });
        }
      });

      if (totalSamples === 0 || builtChapters.length === 0) {
        throw new Error("未能成功取得語音音訊片段，請稍後重試");
      }

      const masterSamples = new Float32Array(totalSamples);
      let cursor = 0;
      builtChapters.forEach(function (ch) {
        ch.steps.forEach(function (st) {
          const pcm = decodedMap.get(st.segKey);
          if (pcm && pcm.length > 0) {
            masterSamples.set(pcm, cursor);
            cursor += pcm.length;
            cursor += Math.round(((st.pauseMs || 400) / 1000) * TARGET_RATE);
          }
        });
        delete ch.steps;
      });

      const wavBuf = encodeMonoWavBuffer(masterSamples, TARGET_RATE);
      const blob = new Blob([wavBuf], { type: "audio/wav" });
      const blobUrl = URL.createObjectURL(blob);

      state.lockscreen.blobUrl = blobUrl;
      state.lockscreen.chapters = builtChapters;
      state.lockscreen.activeChapterIndex = 0;
      state.lockscreen.totalDurationSec = totalSamples / TARGET_RATE;

      const audioEl = $("lockscreenAudioEl");
      if (audioEl) {
        audioEl.loop = Boolean(state.lockscreen.loop);
        if ($("lockscreenLoopCheck")) $("lockscreenLoopCheck").checked = Boolean(state.lockscreen.loop);
        audioEl.src = blobUrl;
        setLockscreenPlaybackRate(state.lockscreen.playbackRate || 1.0);
      }

      if ($("lockscreenProgressFill")) $("lockscreenProgressFill").style.width = "100%";
      if ($("lockscreenProgressWrap")) $("lockscreenProgressWrap").hidden = true;
      if ($("lockscreenReadyBody")) $("lockscreenReadyBody").hidden = false;
      renderLockscreenChapters();
      updateLockscreenHighlight(0, true);
      showToast(
        "🔒 鎖屏音軌準備完成（總長 " + formatMmSs(Math.ceil(state.lockscreen.totalDurationSec)) + "），請按播放鍵開始！",
        "success"
      );
    } catch (err) {
      if (buildSession === state.lockscreen.buildSessionId) {
        showToast("鎖屏音軌合成失敗：" + err.message, "error");
        releaseLockscreenPlayer();
      }
    } finally {
      try { audioCtx.close(); } catch (_) {}
      if (buildSession === state.lockscreen.buildSessionId) {
        state.lockscreen.isBuilding = false;
        if (prepBtn) {
          prepBtn.disabled = false;
          prepBtn.textContent = "🔒 準備鎖屏播放";
        }
      }
    }
  }

  // =========================================================================
  // Event Wiring & Bootstrap
  // =========================================================================
  function bindEvents() {
    // Tabs
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.tab);
      });
    });

    // Scenario actions & v007 manage menu auto-close
    const closeManageMenu = function () {
      const menu = $("scenarioManageMenu");
      if (menu) menu.open = false;
    };
    document.addEventListener("click", function (ev) {
      const menu = $("scenarioManageMenu");
      if (menu && menu.open && !menu.contains(ev.target)) {
        menu.open = false;
      }
    });
    $("openCustomScenarioBtn").addEventListener("click", function () {
      closeManageMenu();
      openModal("customScenarioModal");
    });
    $("closeCustomModalBtn").addEventListener("click", function () {
      closeModal("customScenarioModal");
    });
    $("customTabTextBtn").addEventListener("click", function () {
      switchCustomModalTab("text");
    });
    $("customTabJsonBtn").addEventListener("click", function () {
      switchCustomModalTab("json");
    });
    $("fillCustomSampleBtn").addEventListener("click", function () {
      $("customTitleInput").value = "親子睡前繪本單字";
      $("customLinesInput").value = [
        "moonlight | 月光 | The silver moonlight shines through the window. | 銀色的月光從窗戶照進來。",
        "blanket | 毛毯 | Pull up your warm blanket before sleeping. | 睡覺前把溫暖的毛毯蓋好。",
        "whisper | 輕聲細語 | Let us whisper so we do not wake the baby. | 我們小聲說話，才不會吵醒寶寶。"
      ].join("\n");
    });
    $("saveCustomTextBtn").addEventListener("click", saveCustomTextScenario);
    $("saveCustomJsonBtn").addEventListener("click", importCustomJsonScenario);
    $("customJsonFileInput").addEventListener("change", function (ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        $("customJsonInput").value = String(reader.result || "");
      };
      reader.readAsText(file, "UTF-8");
    });
    $("exportScenariosBtn").addEventListener("click", function () {
      closeManageMenu();
      exportAllScenariosJson();
    });
    $("deleteCustomScenarioBtn").addEventListener("click", function () {
      closeManageMenu();
      deleteActiveCustomScenario();
    });

    // Chat & v013A Speak AI Roleplay Events
    $("chatForm").addEventListener("submit", handleChatSubmit);
    $("clearChatBtn").addEventListener("click", function () {
      clearHandsFreeTimers();
      state.chatHistory = [];
      saveChatHistory();
      initSpeakRoleplayForTopic(false);
      renderChatMessages();
      showToast("已重置對話紀錄與小任務進度", "success");
    });
    if ($("speakTopicPresets")) {
      $("speakTopicPresets").addEventListener("click", function (ev) {
        const btn = ev.target.closest("button[data-topic]");
        if (!btn) return;
        state.speak.topicKey = btn.dataset.topic || "current";
        initSpeakRoleplayForTopic(true);
      });
    }
    if ($("speakHintBtn")) {
      $("speakHintBtn").addEventListener("click", function () {
        if (state.speak.hintsVisible && $("speakHintDrawer") && !$("speakHintDrawer").hidden) {
          $("speakHintDrawer").hidden = true;
          state.speak.hintsVisible = false;
        } else {
          buildSpeakHints();
        }
      });
    }
    if ($("closeSpeakHintBtn")) {
      $("closeSpeakHintBtn").addEventListener("click", function () {
        if ($("speakHintDrawer")) $("speakHintDrawer").hidden = true;
        state.speak.hintsVisible = false;
      });
    }
    if ($("speakHandsFreeBtn")) {
      $("speakHandsFreeBtn").addEventListener("click", function () {
        toggleHandsFreeMode();
      });
    }
    // v014 Post-Chat Summary & Tap-to-Lookup Popover Events
    if ($("chatSummaryBtn")) {
      $("chatSummaryBtn").addEventListener("click", openChatSummaryCard);
    }
    if ($("closeChatSummaryBtn")) {
      $("closeChatSummaryBtn").addEventListener("click", function () {
        if ($("chatSummaryCard")) $("chatSummaryCard").hidden = true;
      });
    }
    if ($("refreshChatSummaryBtn")) {
      $("refreshChatSummaryBtn").addEventListener("click", openChatSummaryCard);
    }
    if ($("saveChatSummaryCardsBtn")) {
      $("saveChatSummaryCardsBtn").addEventListener("click", saveChatSummaryToScenario);
    }
    if ($("closeWordPopoverBtn")) {
      $("closeWordPopoverBtn").addEventListener("click", closeWordPopover);
    }
    if ($("wordPopoverSpeakBtn")) {
      $("wordPopoverSpeakBtn").addEventListener("click", function () {
        if (state.wordPopover.word) {
          speakQuick(state.wordPopover.word, "en-US");
        }
      });
    }
    if ($("wordPopoverAddCardBtn")) {
      $("wordPopoverAddCardBtn").addEventListener("click", function () {
        const wp = state.wordPopover;
        if (!wp || !wp.word) return;
        const res = appendItemsToActiveScenario([
          {
            word: wp.word,
            phonetic: wp.phonetic || "",
            meaningZh: wp.meaningZh || "對話重點詞彙",
            exampleEn: wp.exampleEn || wp.word,
            exampleZh: wp.exampleZh || wp.meaningZh || "",
            partOfSpeech: "word",
            note: "👆 對話點字即時收藏"
          }
        ]);
        if (res.added > 0) {
          showToast("➕ 已將「" + wp.word + "」收入本情境字卡並同步雲端！", "success");
        } else {
          showToast("「" + wp.word + "」已經在本情境字卡中囉！", "warn");
        }
        closeWordPopover();
      });
    }
    document.addEventListener("click", function (ev) {
      const pop = $("wordLookupPopover");
      if (!pop || pop.hidden) return;
      if (pop.contains(ev.target)) return;
      if (ev.target && ev.target.closest && ev.target.closest(".tap-word")) return;
      closeWordPopover();
    });
    if ($("chatMessages")) {
      $("chatMessages").addEventListener("scroll", closeWordPopover, { passive: true });
    }
    setupSpeechRecognition();

    // Flashcards
    $("filterAllCardsBtn").addEventListener("click", function () {
      stopRepeatPronounce();
      state.cardFilter = "all";
      state.cardIndex = 0;
      state.isFlipped = false;
      renderFlashcardSection();
    });
    $("filterFavCardsBtn").addEventListener("click", function () {
      stopRepeatPronounce();
      state.cardFilter = "favorites";
      state.cardIndex = 0;
      state.isFlipped = false;
      renderFlashcardSection();
    });

    const toggleFlip = function () {
      state.isFlipped = !state.isFlipped;
      $("flashcard").classList.toggle("is-flipped", state.isFlipped);
      if (state.shadow.cardTargetMode === "auto") {
        syncCardShadowPanel();
      }
    };

    $("flashcard").addEventListener("click", function (ev) {
      if (ev.target.closest("button")) return;
      toggleFlip();
    });
    $("flashcard").addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        toggleFlip();
      }
    });
    $("flipCardBtn").addEventListener("click", toggleFlip);

    $("cardSpeakWordBtn").addEventListener("click", function (ev) {
      ev.stopPropagation();
      const item = getActiveCardDeck()[state.cardIndex];
      if (item) speakQuick(item.word, "en-US");
    });
    $("cardSpeakExampleBtn").addEventListener("click", function (ev) {
      ev.stopPropagation();
      const item = getActiveCardDeck()[state.cardIndex];
      if (item) speakQuick(item.exampleEn, "en-US");
    });

    $("prevCardBtn").addEventListener("click", function () {
      const deck = getActiveCardDeck();
      if (!deck.length) return;
      stopRepeatPronounce();
      state.cardIndex = (state.cardIndex - 1 + deck.length) % deck.length;
      state.isFlipped = false;
      renderFlashcardSection();
    });
    $("nextCardBtn").addEventListener("click", function () {
      const deck = getActiveCardDeck();
      if (!deck.length) return;
      stopRepeatPronounce();
      state.cardIndex = (state.cardIndex + 1) % deck.length;
      state.isFlipped = false;
      renderFlashcardSection();
    });
    $("shuffleCardBtn").addEventListener("click", function () {
      const deck = getActiveCardDeck();
      if (deck.length <= 1) return;
      stopRepeatPronounce();
      state.cardIndex = Math.floor(Math.random() * deck.length);
      state.isFlipped = false;
      renderFlashcardSection();
    });
    $("toggleFavBtn").addEventListener("click", toggleCurrentFavorite);
    $("repeatPronounceBtn").addEventListener("click", startRepeatPronounce);

    // v013B Shadow-Reading Word Comparison & Local Recording Controls (Card & Modal)
    const bindShadowCtxEvents = function (ctx) {
      const dom = getShadowDomSet(ctx);
      if (dom.recordBtn) {
        dom.recordBtn.addEventListener("click", function () {
          startShadowComparison(ctx);
        });
      }
      if (dom.retryBtn) {
        dom.retryBtn.addEventListener("click", function () {
          stopShadowCapture({ silent: true });
          startShadowComparison(ctx);
        });
      }
      if (dom.speakBtn) {
        dom.speakBtn.addEventListener("click", function () {
          const target = getShadowTargetForCtx(ctx);
          if (target.en) speakQuick(target.en, "en-US");
        });
      }
      if (dom.slowBtn) {
        dom.slowBtn.addEventListener("click", function () {
          const target = getShadowTargetForCtx(ctx);
          if (target.en) speakQuick(target.en, "en-US", { rate: 0.7 });
        });
      }
      if (dom.pureRecBtn) {
        dom.pureRecBtn.addEventListener("click", function () {
          startPureLocalRecording(ctx);
        });
      }
      if (dom.playbackBtn) {
        dom.playbackBtn.addEventListener("click", playShadowRecording);
      }
    };
    bindShadowCtxEvents("card");
    bindShadowCtxEvents("modal");

    if ($("cardShadowTargetToggleBtn")) {
      $("cardShadowTargetToggleBtn").addEventListener("click", function () {
        const cur = getCardShadowTarget();
        state.shadow.cardTargetMode = cur.label.indexOf("例句") >= 0 ? "word" : "example";
        syncCardShadowPanel();
      });
    }
    if ($("closeShadowModalBtn")) {
      $("closeShadowModalBtn").addEventListener("click", closeShadowPracticeModal);
    }
    if ($("shadowPlaybackAudio")) {
      $("shadowPlaybackAudio").addEventListener("ended", function () {
        syncShadowButtonsUI("card");
        syncShadowButtonsUI("modal");
      });
      $("shadowPlaybackAudio").addEventListener("pause", function () {
        syncShadowButtonsUI("card");
        syncShadowButtonsUI("modal");
      });
    }

    // v014 Core Pattern Substitution Rapid-Fire Drill Events
    if ($("patternDrillSwitchBtn")) {
      $("patternDrillSwitchBtn").addEventListener("click", function () {
        stopPatternDrillSpeech();
        if (state.patternDrill.sets.length > 0) {
          state.patternDrill.setIdx = (state.patternDrill.setIdx + 1) % state.patternDrill.sets.length;
          state.patternDrill.roundIdx = 0;
          state.patternDrill.revealed = false;
          renderPatternDrill();
        }
      });
    }
    if ($("patternDrillMicBtn")) {
      $("patternDrillMicBtn").addEventListener("click", startPatternDrillSpeech);
    }
    if ($("patternDrillListenBtn")) {
      $("patternDrillListenBtn").addEventListener("click", function () {
        const cur = getCurrentPatternRound();
        if (cur) speakQuick(cur.fullEn, "en-US");
      });
    }
    if ($("patternDrillRevealBtn")) {
      $("patternDrillRevealBtn").addEventListener("click", function () {
        state.patternDrill.revealed = !state.patternDrill.revealed;
        renderPatternDrill();
      });
    }
    if ($("patternDrillNextBtn")) {
      $("patternDrillNextBtn").addEventListener("click", function () {
        stopPatternDrillSpeech();
        const cur = getCurrentPatternRound();
        if (cur) {
          state.patternDrill.roundIdx = (state.patternDrill.roundIdx + 1) % cur.totalRounds;
          state.patternDrill.revealed = false;
          renderPatternDrill();
        }
      });
    }

    // Headphone Carousel Player
    $("playerSourceSelect").addEventListener("change", function (ev) {
      state.player.source = ev.target.value;
      state.player.currentIndex = 0;
      rebuildPlayerQueue();
    });

    document.querySelectorAll("#questionCountGroup button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("#questionCountGroup button").forEach(function (b) {
          b.className = "btn btn-sm " + (b === btn ? "btn-cyan" : "btn-outline");
        });
        state.player.questionLimit = btn.dataset.count === "all" ? "all" : Number(btn.dataset.count);
        state.player.currentIndex = 0;
        rebuildPlayerQueue();
      });
    });

    $("speechRateRange").value = String(state.settings.speechRate);
    $("speechRateValue").textContent = state.settings.speechRate.toFixed(2) + "x";
    $("speechRateRange").addEventListener("input", function (ev) {
      const val = parseFloat(ev.target.value);
      state.settings.speechRate = val;
      $("speechRateValue").textContent = val.toFixed(2) + "x";
      saveSettings();
    });

    $("pauseDurationSelect").value = String(state.settings.pauseMs);
    $("pauseDurationSelect").addEventListener("change", function (ev) {
      state.settings.pauseMs = parseInt(ev.target.value, 10) || 1500;
      saveSettings();
    });

    $("playerShuffleCheck").addEventListener("change", function (ev) {
      state.player.shuffle = ev.target.checked;
      rebuildPlayerQueue();
    });

    $("playerLoopCheck").addEventListener("change", function (ev) {
      state.player.loop = ev.target.checked;
    });

    $("playerPlayPauseBtn").addEventListener("click", function () {
      if (state.player.status === "playing") {
        pauseCarouselPlayer();
      } else {
        startCarouselPlayer();
      }
    });
    $("playerStopBtn").addEventListener("click", stopCarouselPlayer);
    $("playerNextBtn").addEventListener("click", nextCarouselTrack);
    $("playerPrevBtn").addEventListener("click", prevCarouselTrack);

    $("miniToggleBtn").addEventListener("click", function () {
      if (state.altLoop.status === "playing") {
        pauseAltLoop();
      } else if (state.altLoop.status === "paused") {
        startAltLoop();
      } else if (state.dialogPlayer.status === "playing") {
        pauseDialogPlayer();
      } else if (state.dialogPlayer.status === "paused") {
        startDialogPlayer();
      } else if (state.player.status === "playing") {
        pauseCarouselPlayer();
      } else {
        startCarouselPlayer();
      }
    });
    $("miniStopBtn").addEventListener("click", function () {
      if (state.altLoop.status !== "idle") stopAltLoop();
      if (state.dialogPlayer.status !== "idle") stopDialogPlayer();
      if (state.player.status !== "idle") stopCarouselPlayer();
    });

    // v007 Unified Headphone Hearing Console Sub-Tabs (Alt / Dialog / Carousel)
    $("consoleTabAltBtn").addEventListener("click", function () {
      switchHearingConsoleTab("alt");
    });
    $("consoleTabDialogBtn").addEventListener("click", function () {
      switchHearingConsoleTab("dialog");
    });
    if ($("consoleTabCarouselBtn")) {
      $("consoleTabCarouselBtn").addEventListener("click", function () {
        switchHearingConsoleTab("carousel");
      });
    }

    // v011 Unified Bilingual Follow Stage & Fullscreen Toggle Events
    if ($("followShadowChallengeBtn")) {
      $("followShadowChallengeBtn").addEventListener("click", function () {
        const mode = state.consoleMode || "alt";
        let targetEn = "";
        let targetZh = "";
        if (mode === "dialog") {
          const active = getActiveScenario();
          const lines = active && active.dialog && Array.isArray(active.dialog.lines) ? active.dialog.lines : [];
          const line = lines[Math.min(Math.max(0, state.dialogPlayer.currentIndex), Math.max(0, lines.length - 1))];
          if (line) {
            targetEn = line.en || "";
            targetZh = line.zh || "";
          }
        } else if (mode === "carousel") {
          const q = state.player.queue || [];
          const item = q[Math.min(Math.max(0, state.player.currentIndex), Math.max(0, q.length - 1))];
          if (item) {
            targetEn = item.exampleEn || item.word || "";
            targetZh = item.exampleZh || item.meaningZh || "";
          }
        } else {
          const q = state.altLoop.queue.length ? state.altLoop.queue : buildAltLoopQueue();
          const item = q[Math.min(Math.max(0, state.altLoop.currentIndex), Math.max(0, q.length - 1))];
          if (item) {
            targetEn = item.exampleEn || item.word || "";
            targetZh = item.exampleZh || item.meaningZh || "";
          }
        }
        if (!targetEn) {
          showToast("目前沒有可跟讀的英文句子", "warn");
          return;
        }
        openShadowPracticeModal(targetEn, targetZh, {
          title: "🎧 聽力跟讀挑戰"
        });
      });
    }
    if ($("followFullscreenBtn")) {
      $("followFullscreenBtn").addEventListener("click", function () {
        toggleFollowFullscreen();
      });
    }
    if ($("followFsSpeedGroup")) {
      $("followFsSpeedGroup").addEventListener("click", function (ev) {
        const btn = ev.target.closest("button[data-speed]");
        if (!btn) return;
        applyFollowSpeed(parseFloat(btn.dataset.speed) || 1.0);
      });
    }
    if ($("followPlayPauseBtn")) {
      $("followPlayPauseBtn").addEventListener("click", function () {
        const mode = state.consoleMode || "alt";
        if (mode === "dialog") {
          if (state.dialogPlayer.status === "playing") pauseDialogPlayer();
          else startDialogPlayer();
        } else if (mode === "carousel") {
          if (state.player.status === "playing") pauseCarouselPlayer();
          else startCarouselPlayer();
        } else {
          if (state.altLoop.status === "playing") pauseAltLoop();
          else startAltLoop();
        }
      });
    }
    if ($("followPrevBtn")) {
      $("followPrevBtn").addEventListener("click", function () {
        const mode = state.consoleMode || "alt";
        if (mode === "dialog") prevDialogLine();
        else if (mode === "carousel") prevCarouselTrack();
        else prevAltLoop();
      });
    }
    if ($("followNextBtn")) {
      $("followNextBtn").addEventListener("click", function () {
        const mode = state.consoleMode || "alt";
        if (mode === "dialog") nextDialogLine();
        else if (mode === "carousel") nextCarouselTrack();
        else nextAltLoop();
      });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        if ($("wordLookupPopover") && !$("wordLookupPopover").hidden) {
          closeWordPopover();
        } else if ($("scenarioPickerModal") && !$("scenarioPickerModal").hidden) {
          closeScenarioPickerModal();
        } else if ($("changelogModal") && !$("changelogModal").hidden) {
          closeChangelogModal();
        } else if ($("shadowPracticeModal") && !$("shadowPracticeModal").hidden) {
          closeShadowPracticeModal();
        } else if (state.isFollowFullscreen) {
          toggleFollowFullscreen(false);
        }
      }
    });

    // v009 Lock-Screen Background Native <audio loop> Player Events
    if ($("prepareLockscreenBtn")) {
      $("prepareLockscreenBtn").addEventListener("click", prepareLockscreenAudioTrack);
    }
    if ($("lockscreenCloseBtn")) {
      $("lockscreenCloseBtn").addEventListener("click", releaseLockscreenPlayer);
    }
    if ($("lockscreenLoopCheck")) {
      $("lockscreenLoopCheck").addEventListener("change", function (ev) {
        state.lockscreen.loop = ev.target.checked;
        const audioEl = $("lockscreenAudioEl");
        if (audioEl) audioEl.loop = Boolean(ev.target.checked);
      });
    }
    if ($("lockscreenSpeedGroup")) {
      $("lockscreenSpeedGroup").addEventListener("click", function (ev) {
        const btn = ev.target.closest("button[data-speed]");
        if (!btn) return;
        setLockscreenPlaybackRate(parseFloat(btn.dataset.speed) || 1.0);
      });
    }
    if ($("lockscreenPrevBtn")) {
      $("lockscreenPrevBtn").addEventListener("click", function () {
        jumpLockscreenChapter(-1);
      });
    }
    if ($("lockscreenNextBtn")) {
      $("lockscreenNextBtn").addEventListener("click", function () {
        jumpLockscreenChapter(1);
      });
    }
    if ($("lockscreenAudioEl")) {
      const lsAudio = $("lockscreenAudioEl");
      lsAudio.addEventListener("play", function () {
        stopAllAudioLoops("lockscreen", { pauseOthers: true });
        acquireWakeLock();
        const ch = state.lockscreen.chapters[Math.max(0, state.lockscreen.activeChapterIndex)];
        syncLockscreenMediaSession(ch);
      });
      lsAudio.addEventListener("pause", function () {
        if (state.activeAudioOwner === "lockscreen") {
          syncMediaPlaybackState("paused");
        }
        releaseWakeLock();
      });
      lsAudio.addEventListener("ended", function () {
        if (!lsAudio.loop && state.activeAudioOwner === "lockscreen") {
          syncMediaPlaybackState("none");
          releaseWakeLock();
        }
      });
      lsAudio.addEventListener("timeupdate", function () {
        updateLockscreenHighlight(lsAudio.currentTime || 0, false);
      });
      lsAudio.addEventListener("ratechange", function () {
        const ch = state.lockscreen.chapters[Math.max(0, state.lockscreen.activeChapterIndex)];
        if (!lsAudio.paused) syncLockscreenMediaSession(ch);
      });
    }

    // v006 High-Naturalness Voice Engine & Independent EN/ZH Rate Controls
    $("consoleEnVoiceSelect").addEventListener("change", function (ev) {
      state.settings.enVoiceUri = ev.target.value;
      if ($("enVoiceSelect")) $("enVoiceSelect").value = ev.target.value;
      saveSettings();
    });
    $("consoleZhVoiceSelect").addEventListener("change", function (ev) {
      state.settings.zhVoiceUri = ev.target.value;
      if ($("zhVoiceSelect")) $("zhVoiceSelect").value = ev.target.value;
      saveSettings();
    });
    $("testEnVoiceBtn").addEventListener("click", function () {
      speakQuick("Hi there! Let's practice natural English conversation together.", "en-US");
    });
    $("testZhVoiceBtn").addEventListener("click", function () {
      speakQuick("你好！我們一起用最自然的語調練習日常英語對話吧。", "zh-TW");
    });

    $("enRateRange").value = String(state.settings.enRate || 0.95);
    $("enRateValue").textContent = (state.settings.enRate || 0.95).toFixed(2) + "x";
    $("enRateRange").addEventListener("input", function (ev) {
      const val = parseFloat(ev.target.value);
      state.settings.enRate = val;
      $("enRateValue").textContent = val.toFixed(2) + "x";
      syncFollowSpeedUI();
      saveSettings();
    });

    $("zhRateRange").value = String(state.settings.zhRate || 1.1);
    $("zhRateValue").textContent = (state.settings.zhRate || 1.1).toFixed(2) + "x";
    $("zhRateRange").addEventListener("input", function (ev) {
      const val = parseFloat(ev.target.value);
      state.settings.zhRate = val;
      $("zhRateValue").textContent = val.toFixed(2) + "x";
      saveSettings();
    });

    $("altWordRepeat").addEventListener("change", function (ev) {
      state.altLoop.wordRepeat = parseInt(ev.target.value, 10);
    });
    $("altMeaningRepeat").addEventListener("change", function (ev) {
      state.altLoop.meaningRepeat = parseInt(ev.target.value, 10);
    });
    $("altExampleRepeat").addEventListener("change", function (ev) {
      state.altLoop.exampleRepeat = parseInt(ev.target.value, 10);
    });
    $("altExampleZhRepeat").addEventListener("change", function (ev) {
      state.altLoop.exampleZhRepeat = parseInt(ev.target.value, 10);
    });
    $("altScopeSelect").addEventListener("change", function (ev) {
      state.altLoop.scope = ev.target.value;
      state.altLoop.currentIndex = 0;
      buildAltLoopQueue();
      renderAltLoopUI();
    });
    $("altPauseSelect").addEventListener("change", function (ev) {
      state.altLoop.pauseMs = parseInt(ev.target.value, 10) || 1000;
    });
    $("altLoopAllCheck").addEventListener("change", function (ev) {
      state.altLoop.loopAll = ev.target.checked;
    });
    $("altPlayPauseBtn").addEventListener("click", function () {
      if (state.altLoop.status === "playing") {
        pauseAltLoop();
      } else {
        startAltLoop();
      }
    });
    $("altStopBtn").addEventListener("click", stopAltLoop);
    $("altPrevBtn").addEventListener("click", prevAltLoop);
    $("altNextBtn").addEventListener("click", nextAltLoop);

    // 20-Line A/B Dialog Player Events
    $("generateDialogBtn").addEventListener("click", generateScenarioDialog);
    $("dialogPlayModeSelect").addEventListener("change", function (ev) {
      state.dialogPlayer.mode = ev.target.value;
    });
    $("dialogPauseSelect").addEventListener("change", function (ev) {
      state.dialogPlayer.pauseMs = parseInt(ev.target.value, 10) || 1000;
    });
    $("dialogShortTipCheck").addEventListener("change", function (ev) {
      state.dialogPlayer.shortTipEnabled = ev.target.checked;
    });
    $("dialogLoopCheck").addEventListener("change", function (ev) {
      state.dialogPlayer.loop = ev.target.checked;
    });
    $("dialogPlayPauseBtn").addEventListener("click", function () {
      if (state.dialogPlayer.status === "playing") {
        pauseDialogPlayer();
      } else {
        startDialogPlayer();
      }
    });
    $("dialogStopBtn").addEventListener("click", stopDialogPlayer);
    $("dialogPrevBtn").addEventListener("click", prevDialogLine);
    $("dialogNextBtn").addEventListener("click", nextDialogLine);

    // YouTube Parser
    $("ytUrlInput").addEventListener("input", updateYoutubePreviewBanner);
    if ($("ytFetchCcBtn")) {
      $("ytFetchCcBtn").addEventListener("click", fetchYoutubeCcCaptions);
    }
    if ($("ytOpenTranscriptAiBtn")) {
      $("ytOpenTranscriptAiBtn").addEventListener("click", openTranscriptAiWebsite);
    }
    if ($("ytTranslateMissingBtn")) {
      $("ytTranslateMissingBtn").addEventListener("click", function () {
        translateYoutubeParsedItems({ auto: false });
      });
    }
    if ($("cardTranslateMissingBtn")) {
      $("cardTranslateMissingBtn").addEventListener("click", translateActiveScenarioMissingChinese);
    }
    if ($("saveYtTranscriptAiKeyBtn")) {
      $("saveYtTranscriptAiKeyBtn").addEventListener("click", function () {
        const keyVal = $("ytTranscriptAiKeyInput") ? $("ytTranscriptAiKeyInput").value.trim() : "";
        state.settings.transcriptAiKey = keyVal;
        saveSettings();
        syncTranscriptAiKeyInputs();
        showToast(
          keyVal ? "💾 已安全儲存 Transcript AI Key（僅存於本機）" : "🗑️ 已清除本機 Transcript AI Key",
          "success"
        );
      });
    }
    if ($("ytTranscriptInput")) {
      $("ytTranscriptInput").addEventListener("paste", function (ev) {
        const pasted = (ev.clipboardData && ev.clipboardData.getData("text")) || "";
        // 偵測來自 youtube-transcript.ai 的 [0:05] 時間軸或宣傳結尾（不含 | 管線自訂格式時自動清理）
        if (
          pasted &&
          !pasted.includes("|") &&
          (/\[\d{1,2}:\d{2}(?::\d{2})?\]/.test(pasted) ||
            /generated\s+by\s+https?:\/\/(?:www\.)?youtube-transcript\.ai|interactive\s+version\s*\(/i.test(pasted))
        ) {
          ev.preventDefault();
          const cleaned = cleanFetchedYoutubeCaptions(pasted);
          const inputEl = $("ytTranscriptInput");
          const start = inputEl.selectionStart || 0;
          const end = inputEl.selectionEnd || 0;
          const current = inputEl.value || "";
          inputEl.value = current.slice(0, start) + cleaned + current.slice(end);
          setYtCcStatus("✨ 已自動清理貼上字幕中的 [0:05] 時間軸與標頭格式，可直接點擊下方解析按鈕！", "success");
          showToast("✨ 已自動清理貼上的 [0:05] 時間軸格式", "success");
        }
      });
    }
    $("ytSampleBtn").addEventListener("click", function () {
      $("ytUrlInput").value = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
      $("ytTitleInput").value = "YouTube 美式餐廳實戰對話 6 句";
      $("ytCategoryInput").value = "YouTube 精選";
      $("ytTranscriptInput").value = [
        "00:08 Could I have a look at the menu, please? | 請問我可以看一下菜單嗎？ | Could I have a look at the lunch menu? | 我可以看一下午餐菜單嗎？",
        "00:22 What is today's special? | 今天的特餐是什麼？ | Ask the server what today's special is. | 問問服務生今天的特餐是什麼。",
        "00:45 I will have the grilled chicken salad. | 我要點烤雞肉沙拉。 | I will have the grilled chicken salad with dressing on the side. | 我要烤雞肉沙拉，醬料請分開放。",
        "01:10 Could we get some extra napkins? | 可以給我們多一點餐巾紙嗎？",
        "01:30 Keep the change, thank you! | 不用找零了，謝謝！",
        "01:55 Everything was delicious! | 每道菜都很好吃！"
      ].join("\n");
      updateYoutubePreviewBanner();
      handleYoutubeOfflineParse();
    });
    $("ytParseOfflineBtn").addEventListener("click", handleYoutubeOfflineParse);
    $("ytParseAiBtn").addEventListener("click", handleYoutubeAiParse);
    $("ytSavePackBtn").addEventListener("click", saveYoutubePack);

    // Cloud Sync Badge
    $("cloudSyncBadge").addEventListener("click", function () {
      syncFromCloud(true);
    });

    // Camera Scene Capture Modal
    $("openCameraBtn").addEventListener("click", openCameraModal);
    $("closeCameraModalBtn").addEventListener("click", closeCameraModal);

    // AI Scenario Co-Creation & Discussion Modal
    $("openDiscussBtn").addEventListener("click", openDiscussModal);
    $("closeDiscussModalBtn").addEventListener("click", function () {
      closeModal("discussModal");
    });
    $("discussNewModeBtn").addEventListener("click", function () {
      setDiscussMode("new");
    });
    $("discussEditModeBtn").addEventListener("click", function () {
      setDiscussMode("edit");
    });
    if ($("discussVoiceBtn")) {
      $("discussVoiceBtn").addEventListener("click", function () {
        startOneShotDictation($("discussInput"), $("discussVoiceBtn"), "zh-TW");
      });
    }
    if ($("discussExpandCardsBtn")) {
      $("discussExpandCardsBtn").addEventListener("click", function () {
        expandActiveScenarioStory("cards");
      });
    }
    if ($("discussRewriteDialogBtn")) {
      $("discussRewriteDialogBtn").addEventListener("click", function () {
        expandActiveScenarioStory("dialog");
      });
    }
    $("discussForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      runScenarioDiscuss(false);
    });
    $("discussFinalizeBtn").addEventListener("click", function () {
      runScenarioDiscuss(true);
    });
    $("camSwitchBtn").addEventListener("click", switchCameraFacing);
    $("camModePhotoBtn").addEventListener("click", function () {
      setCameraMode("photo");
    });
    $("camModeVideoBtn").addEventListener("click", function () {
      setCameraMode("video");
    });
    $("cameraRetryBtn").addEventListener("click", startCameraStream);
    $("cameraClearBtn").addEventListener("click", clearCameraFrames);
    $("cameraCaptureBtn").addEventListener("click", function () {
      if (state.camera.mode === "photo") {
        captureCompressedFrame();
      } else {
        toggleVideoRecording();
      }
    });
    $("cameraAnalyzeBtn").addEventListener("click", analyzeCapturedScene);
    if ($("cameraAnalyzeStoryBtn")) {
      $("cameraAnalyzeStoryBtn").addEventListener("click", function () {
        analyzeCapturedSceneStory("");
      });
    }
    if ($("storyBackToCamBtn")) {
      $("storyBackToCamBtn").addEventListener("click", function () {
        setCameraStep("capture");
        if (!state.camera.stream && !$("cameraModal").hidden) {
          startCameraStream();
        }
      });
    }
    if ($("storyRefineMicBtn")) {
      $("storyRefineMicBtn").addEventListener("click", function () {
        startOneShotDictation($("storyRefineInput"), $("storyRefineMicBtn"), "zh-TW");
      });
    }
    if ($("storyRefineBtn")) {
      $("storyRefineBtn").addEventListener("click", function () {
        const refText = $("storyRefineInput") ? $("storyRefineInput").value.trim() : "";
        if (!refText) {
          showToast("請先輸入或口述補充想調整的細節", "warn");
          return;
        }
        analyzeCapturedSceneStory(refText);
      });
    }
    if ($("storyConfirmGenerateBtn")) {
      $("storyConfirmGenerateBtn").addEventListener("click", confirmStoryAndGenerateCards);
    }
    if ($("cameraTargetCountSelect") && $("storyTargetCountSelect")) {
      $("cameraTargetCountSelect").addEventListener("change", function (ev) {
        $("storyTargetCountSelect").value = ev.target.value;
      });
      $("storyTargetCountSelect").addEventListener("change", function (ev) {
        $("cameraTargetCountSelect").value = ev.target.value;
      });
    }

    // Settings Modal
    $("openSettingsBtn").addEventListener("click", function () {
      $("gasUrlInput").value = getGasUrl();
      $("geminiApiKeyInput").value = state.settings.geminiApiKey;
      $("geminiModelSelect").value = state.settings.geminiModel;
      syncTranscriptAiKeyInputs();
      populateVoiceSelects();
      openModal("settingsModal");
    });
    $("closeSettingsModalBtn").addEventListener("click", function () {
      closeModal("settingsModal");
    });
    $("resetGasUrlBtn").addEventListener("click", function () {
      $("gasUrlInput").value = DEFAULT_GAS_URL;
      state.settings.gasUrl = DEFAULT_GAS_URL;
      saveSettings();
      showToast("已恢復預設 GAS 雲端網址", "success");
    });
    $("manualSyncNowBtn").addEventListener("click", function () {
      state.settings.gasUrl = $("gasUrlInput").value.trim() || DEFAULT_GAS_URL;
      saveSettings();
      syncFromCloud(true);
    });
    $("saveSettingsBtn").addEventListener("click", function () {
      state.settings.gasUrl = $("gasUrlInput").value.trim() || DEFAULT_GAS_URL;
      state.settings.geminiApiKey = $("geminiApiKeyInput").value.trim();
      state.settings.geminiModel = $("geminiModelSelect").value;
      if ($("transcriptAiKeyInput")) {
        state.settings.transcriptAiKey = $("transcriptAiKeyInput").value.trim();
      }
      state.settings.enVoiceUri = $("enVoiceSelect").value;
      state.settings.zhVoiceUri = $("zhVoiceSelect").value;
      syncTranscriptAiKeyInputs();
      populateVoiceSelects();
      saveSettings();
      closeModal("settingsModal");
      showToast("語音、雲端同步與 API 設定已儲存", "success");
    });
    $("resetAllDataBtn").addEventListener("click", function () {
      if (!window.confirm("確定要清除所有自訂情境、收藏清單與設定，恢復為出廠預設狀態嗎？")) {
        return;
      }
      stopCarouselPlayer();
      stopAltLoop();
      stopDialogPlayer();
      stopRepeatPronounce();
      Object.values(STORAGE_KEYS).forEach(function (k) {
        localStorage.removeItem(k);
      });
      loadState();
      renderAll();
      closeModal("settingsModal");
      showToast("已恢復為出廠預設資料", "success");
    });

    const watermark = $("versionWatermark");
    if (watermark) {
      watermark.addEventListener("click", triggerDeepForceUpdate);
    }

    const brandRefreshBtn = $("brandRefreshBtn");
    if (brandRefreshBtn) {
      brandRefreshBtn.addEventListener("click", triggerDeepForceUpdate);
    }

    if ($("openScenarioPickerBtn")) {
      $("openScenarioPickerBtn").addEventListener("click", openScenarioPickerModal);
    }
    if ($("activeScenarioTitleBtn")) {
      $("activeScenarioTitleBtn").addEventListener("click", enterScenarioRenameMode);
    }
    if ($("saveScenarioRenameBtn")) {
      $("saveScenarioRenameBtn").addEventListener("mousedown", function (ev) {
        ev.preventDefault();
      });
      $("saveScenarioRenameBtn").addEventListener("click", commitScenarioRename);
    }
    if ($("cancelScenarioRenameBtn")) {
      $("cancelScenarioRenameBtn").addEventListener("mousedown", function (ev) {
        ev.preventDefault();
      });
      $("cancelScenarioRenameBtn").addEventListener("click", function () {
        cancelScenarioRename({ silent: true });
      });
    }
    if ($("scenarioRenameInput")) {
      $("scenarioRenameInput").addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !ev.isComposing) {
          ev.preventDefault();
          commitScenarioRename();
        } else if (ev.key === "Escape") {
          ev.preventDefault();
          ev.stopPropagation();
          cancelScenarioRename({ silent: true });
        }
      });
      $("scenarioRenameInput").addEventListener("blur", function () {
        setTimeout(function () {
          if (!state.isRenamingScenario) return;
          const ae = document.activeElement;
          if (
            ae &&
            (ae.id === "saveScenarioRenameBtn" ||
              ae.id === "cancelScenarioRenameBtn" ||
              ae.id === "scenarioRenameInput")
          ) {
            return;
          }
          const active = getActiveScenario();
          const inputEl = $("scenarioRenameInput");
          const val = String(inputEl ? inputEl.value : "").replace(/\s+/g, " ").trim();
          if (active && val && val !== String(active.title || "").trim()) {
            commitScenarioRename();
          } else {
            cancelScenarioRename({ silent: true });
          }
        }, 160);
      });
    }
    if ($("closeScenarioPickerBtn")) {
      $("closeScenarioPickerBtn").addEventListener("click", closeScenarioPickerModal);
    }
    if ($("scenarioSearchInput")) {
      $("scenarioSearchInput").addEventListener("input", function (ev) {
        renderScenarioPickerList(ev.target.value);
      });
    }

    const openChangelogBtn = $("openChangelogBtn");
    if (openChangelogBtn) {
      openChangelogBtn.addEventListener("click", openChangelogModal);
    }
    const closeChangelogModalBtn = $("closeChangelogModalBtn");
    if (closeChangelogModalBtn) {
      closeChangelogModalBtn.addEventListener("click", closeChangelogModal);
    }
    const footerCloseChangelogBtn = $("footerCloseChangelogBtn");
    if (footerCloseChangelogBtn) {
      footerCloseChangelogBtn.addEventListener("click", closeChangelogModal);
    }

    // Close modals when clicking backdrop (camera modal & shadow modal must stop tracks!)
    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (ev) {
        if (ev.target === backdrop) {
          if (backdrop.id === "cameraModal") {
            closeCameraModal();
          } else if (backdrop.id === "shadowPracticeModal") {
            closeShadowPracticeModal();
          } else {
            backdrop.hidden = true;
          }
        }
      });
    });
  }

  function renderAll() {
    updateAiModeBadge();
    syncTranscriptAiKeyInputs();
    populateVoiceSelects();
    if ($("enRateRange")) {
      const er = state.settings.enRate || 0.95;
      $("enRateRange").value = String(er);
      $("enRateValue").textContent = er.toFixed(2) + "x";
    }
    if ($("zhRateRange")) {
      const zr = state.settings.zhRate || 1.1;
      $("zhRateRange").value = String(zr);
      $("zhRateValue").textContent = zr.toFixed(2) + "x";
    }
    renderScenarioBar();
    initSpeakRoleplayForTopic(false);
    syncHandsFreeUI();
    renderChatPromptChips();
    renderChatMessages();
    renderFlashcardSection();
    initPatternDrillForActiveScenario();
    renderWeaknessPanels();
    renderAltLoopUI();
    renderDialogSection();
    rebuildPlayerQueue();
    syncFollowSpeedUI();
  }

  function renderVersionWatermark() {
    const watermark = $("versionWatermark");
    if (watermark) {
      watermark.textContent = APP_META.version;
      watermark.title = APP_META.version + " " + APP_META.updatedAt + " · 點擊執行深層強制更新（清除快取並重新載入最新版）";
    }
  }

  function openChangelogModal() {
    openModal("changelogModal");
    const body = document.querySelector(".changelog-modal-body");
    if (body) body.scrollTop = 0;
  }

  function closeChangelogModal() {
    closeModal("changelogModal");
  }

  function checkForceUpdateResult() {
    let raw = "";
    try {
      raw = window.sessionStorage ? window.sessionStorage.getItem(FORCE_UPDATE_CHECK_KEY) || "" : "";
      if (window.sessionStorage) window.sessionStorage.removeItem(FORCE_UPDATE_CHECK_KEY);
    } catch (_) {}
    if (!raw) {
      try {
        raw = window.localStorage ? window.localStorage.getItem(FORCE_UPDATE_CHECK_KEY) || "" : "";
        if (window.localStorage) window.localStorage.removeItem(FORCE_UPDATE_CHECK_KEY);
      } catch (_) {}
    } else {
      try {
        if (window.localStorage) window.localStorage.removeItem(FORCE_UPDATE_CHECK_KEY);
      } catch (_) {}
    }

    // Remove cache-busting _v and ver parameters cleanly from address bar when supported
    try {
      const curUrl = new URL(window.location.href);
      if (curUrl.searchParams.has("_v") || curUrl.searchParams.has("ver")) {
        curUrl.searchParams.delete("_v");
        curUrl.searchParams.delete("ver");
        window.history.replaceState(null, "", curUrl.toString());
      }
    } catch (_) {}

    if (!raw) return;
    const record = safeJsonParse(raw, null);
    if (!record || !record.prevVersion) return;

    const isSameVersion =
      record.prevVersion === APP_META.version && record.prevUpdatedAt === APP_META.updatedAt;
    if (isSameVersion) {
      showToast(
        "目前已是最新版本（" + APP_META.version + "），或雲端建置中，稍後可再點一次",
        "success"
      );
    } else {
      showToast(
        "🎉 已深層更新至最新版本：" + APP_META.version + "（" + APP_META.updatedAt + "）",
        "success"
      );
    }
  }

  async function triggerDeepForceUpdate() {
    if (state.isForceUpdating) return;
    state.isForceUpdating = true;

    const watermark = $("versionWatermark");
    if (watermark) {
      watermark.disabled = true;
      watermark.classList.add("is-updating");
      watermark.textContent = "🔄 正在清除快取並檢查新版本...";
    }
    showToast("🔄 正在向伺服器比對版本並清除快取...", "warn");

    try {
      // 1. Fetch remote index.html directly bypassing HTTP cache to check latest version & timestamp
      let remoteVersion = "";
      let remoteUpdatedAt = "";
      let remoteChecked = false;
      try {
        const resp = await fetch("./index.html?nocache=" + Date.now(), {
          cache: "no-store"
        });
        if (resp && resp.ok) {
          const htmlText = await resp.text();
          const fullMatch = htmlText.match(/(第\d{3}[A-Za-z]?版)\s+(\d{4}\/\d{2}\/\d{2}\s+\d{2}:\d{2})/);
          const verOnlyMatch = htmlText.match(/(第\d{3}[A-Za-z]?版)/);
          if (fullMatch) {
            remoteVersion = fullMatch[1];
            remoteUpdatedAt = fullMatch[2];
            remoteChecked = true;
          } else if (verOnlyMatch) {
            remoteVersion = verOnlyMatch[1];
            remoteChecked = true;
          }
        }
      } catch (_) {}

      // 2. Clear all Cache Storage entries on this origin (preserving localStorage data!)
      if ("caches" in window && window.caches && typeof window.caches.keys === "function") {
        try {
          const cacheKeys = await window.caches.keys();
          await Promise.all(
            cacheKeys.map(function (key) {
              return window.caches.delete(key);
            })
          );
        } catch (_) {}
      }

      // 3. Unregister / refresh Service Workers if present
      if (
        "serviceWorker" in navigator &&
        navigator.serviceWorker &&
        typeof navigator.serviceWorker.getRegistrations === "function"
      ) {
        try {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(
            regs.map(function (reg) {
              return reg.unregister();
            })
          );
        } catch (_) {}
      }

      const targetVer = remoteVersion || APP_META.version;
      const remoteSame =
        remoteChecked &&
        remoteVersion === APP_META.version &&
        (!remoteUpdatedAt || remoteUpdatedAt === APP_META.updatedAt);

      if (remoteChecked && !remoteSame) {
        showToast("🆕 偵測到新版本 " + remoteVersion + "，正強制載入中...", "success");
      } else if (remoteSame) {
        showToast("目前已是最新版本（" + APP_META.version + "），或雲端建置中，正重新整理資源...", "warn");
      }

      // 4. Persist pre-reload version marker so post-reload check can inform the user
      const checkPayload = JSON.stringify({
        prevVersion: APP_META.version,
        prevUpdatedAt: APP_META.updatedAt,
        remoteVersion: remoteVersion,
        at: Date.now()
      });
      try {
        if (window.sessionStorage) window.sessionStorage.setItem(FORCE_UPDATE_CHECK_KEY, checkPayload);
      } catch (_) {}
      try {
        if (window.localStorage) window.localStorage.setItem(FORCE_UPDATE_CHECK_KEY, checkPayload);
      } catch (_) {}

      // 5. Force reload bypassing browser cache with timestamp & version query parameters
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("_v", String(Date.now()));
      nextUrl.searchParams.set("ver", targetVer);
      setTimeout(function () {
        window.location.replace(nextUrl.toString());
      }, 180);
    } catch (err) {
      state.isForceUpdating = false;
      if (watermark) {
        watermark.disabled = false;
        watermark.classList.remove("is-updating");
        renderVersionWatermark();
      }
      showToast("強制更新失敗：" + (err && err.message ? err.message : "請手動重新整理"), "error");
    }
  }

  function setupZoomLock() {
    // 1. iOS Safari pinch-to-zoom gesture lock
    ["gesturestart", "gesturechange", "gestureend"].forEach(function (evtName) {
      document.addEventListener(
        evtName,
        function (ev) {
          ev.preventDefault();
        },
        { passive: false }
      );
    });

    // 2. Multi-finger pinch zoom lock
    ["touchstart", "touchmove"].forEach(function (evtName) {
      document.addEventListener(
        evtName,
        function (ev) {
          if (ev.touches && ev.touches.length > 1) {
            ev.preventDefault();
          }
        },
        { passive: false }
      );
    });

    // 3. Double-tap zoom lock on non-interactive background areas (controls use CSS touch-action: manipulation)
    let lastTouchEnd = 0;
    document.addEventListener(
      "touchend",
      function (ev) {
        if (ev.touches && ev.touches.length > 0) return;
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
          const interactive = ev.target && ev.target.closest
            ? ev.target.closest("button, a, input, select, textarea, label, .flashcard")
            : null;
          if (!interactive) {
            ev.preventDefault();
          }
        }
        lastTouchEnd = now;
      },
      { passive: false }
    );
  }

  function getPlayingAudioOwner() {
    if (state.altLoop.status === "playing") return "altLoop";
    if (state.dialogPlayer.status === "playing") return "dialogPlayer";
    if (state.player.status === "playing") return "player";
    return null;
  }

  function setupVisibilityAudioRecovery() {
    document.addEventListener("visibilitychange", function () {
      const owner = getPlayingAudioOwner();
      if (!owner) return;

      if (document.visibilityState === "hidden") {
        syncMediaPlaybackState("playing");
        if ("speechSynthesis" in window) {
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
          } catch (_) {}
        }
        return;
      }

      if (document.visibilityState === "visible") {
        acquireWakeLock();
        syncMediaPlaybackState("playing");

        if ("speechSynthesis" in window) {
          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }
          } catch (_) {}
        }

        const stalledMs = Date.now() - (state.lastAudioProgressAt || 0);
        const synthIdle =
          !("speechSynthesis" in window) ||
          (!window.speechSynthesis.speaking && !window.speechSynthesis.pending);

        if (synthIdle && stalledMs > 3500) {
          // Safely re-kick current item/round without duplicate overlapping timers
          state.lastAudioProgressAt = Date.now();
          if (owner === "altLoop") {
            runAltLoopTrack();
          } else if (owner === "dialogPlayer") {
            runDialogTrack();
          } else if (owner === "player") {
            runCarouselTrack();
          }
        }
      }
    });
  }

  function init() {
    renderVersionWatermark();
    setupZoomLock();
    setupVisibilityAudioRecovery();
    loadState();
    loadVoices();
    if ("speechSynthesis" in window && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    bindEvents();
    renderAll();
    checkForceUpdateResult();
    syncFromCloud(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
