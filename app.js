/**
 * AI 英文生活學習與情境對話助手 — 核心邏輯引擎 (app.js)
 * 核心骨幹寫死（雙語顯示模板、字卡翻轉、TTS onend 輪播序列、對話結構強制器），
 * 情境資料完全由 ScenarioLibrary 與 localStorage 動態驅動。
 */
(function () {
  "use strict";

  const APP_META = {
    version: "第002版",
    updatedAt: "2026/11/29 14:46"
  };

  const STORAGE_KEYS = {
    CUSTOM_SCENARIOS: "ai_eng_custom_scenarios_v1",
    ACTIVE_SCENARIO_ID: "ai_eng_active_scenario_v1",
    FAVORITES: "ai_eng_favorites_v1",
    SETTINGS: "ai_eng_settings_v1",
    CHAT_HISTORY: "ai_eng_chat_history_v1"
  };

  const DEFAULT_SETTINGS = {
    geminiApiKey: "",
    geminiModel: "gemini-2.5-flash",
    enVoiceUri: "",
    zhVoiceUri: "",
    speechRate: 0.95,
    pauseMs: 1500
  };

  const state = {
    scenarios: [],
    activeScenarioId: "",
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
    isRepeating: false,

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
    ytParsedItems: []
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

    const builtins = (window.ScenarioLibrary && window.ScenarioLibrary.DEFAULT_SCENARIOS) || [];
    state.scenarios = builtins.concat(customList);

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

  function saveFavorites() {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(state.favorites));
    updateFavBadge();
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

  function addOrUpdateScenario(rawScenario) {
    const normalized = window.ScenarioLibrary.normalizeScenario(rawScenario, state.scenarios.length);
    if (!normalized) return null;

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
    saveCustomScenarios();
    return normalized;
  }

  // =========================================================================
  // Speech Synthesis (TTS) Engine
  // =========================================================================
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length > 0) {
      state.voices = list;
      populateVoiceSelects();
    }
  }

  function populateVoiceSelects() {
    const enSelect = $("enVoiceSelect");
    const zhSelect = $("zhVoiceSelect");
    if (!enSelect || !zhSelect) return;

    const fillSelect = function (selectEl, langPrefix, currentUri, emptyLabel) {
      selectEl.innerHTML = "";
      const autoOpt = createEl("option", "", emptyLabel);
      autoOpt.value = "";
      selectEl.appendChild(autoOpt);

      state.voices
        .filter(function (v) {
          return v.lang.toLowerCase().startsWith(langPrefix);
        })
        .forEach(function (v) {
          const opt = createEl("option", "", v.name + " (" + v.lang + ")");
          opt.value = v.voiceURI;
          if (v.voiceURI === currentUri) opt.selected = true;
          selectEl.appendChild(opt);
        });
    };

    fillSelect(enSelect, "en", state.settings.enVoiceUri, "自動選擇最佳英文聲線 (en-US)");
    fillSelect(zhSelect, "zh", state.settings.zhVoiceUri, "自動選擇最佳中文聲線 (zh-TW)");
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

    const exactLang = state.voices.find(function (v) {
      return v.lang.toLowerCase() === lang.toLowerCase();
    });
    if (exactLang) return exactLang;

    return (
      state.voices.find(function (v) {
        return v.lang.toLowerCase().startsWith(targetPrefix);
      }) || null
    );
  }

  function stopAllSpeech() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakText(text, lang, rateOverride) {
    return new Promise(function (resolve) {
      const content = String(text || "").trim();
      if (!content || !("speechSynthesis" in window)) {
        resolve();
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(content);
        utterance.lang = lang || "en-US";
        utterance.rate = rateOverride || state.settings.speechRate || 0.95;
        const voice = pickVoice(utterance.lang);
        if (voice) utterance.voice = voice;

        let settled = false;
        const finish = function () {
          if (settled) return;
          settled = true;
          clearTimeout(watchdog);
          resolve();
        };

        // Safety watchdog in case mobile WebView/browser drops onend
        const estimatedMs = Math.max(4500, Math.min(20000, content.length * 160));
        const watchdog = setTimeout(finish, estimatedMs);

        utterance.onend = finish;
        utterance.onerror = finish;
        window.speechSynthesis.speak(utterance);
      } catch (_) {
        resolve();
      }
    });
  }

  function speakQuick(text, lang) {
    stopRepeatPronounce();
    if (state.player.status === "playing") {
      pauseCarouselPlayer();
    }
    stopAllSpeech();
    speakText(text, lang);
  }

  // =========================================================================
  // Scenario Selector UI
  // =========================================================================
  function renderScenarioBar() {
    const listEl = $("scenarioList");
    const summaryEl = $("activeScenarioSummary");
    const deleteBtn = $("deleteCustomScenarioBtn");
    if (!listEl) return;

    listEl.innerHTML = "";
    const active = getActiveScenario();

    state.scenarios.forEach(function (scenario) {
      const btn = createEl("button", "scenario-chip" + (active && scenario.id === active.id ? " is-active" : ""));
      btn.type = "button";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", active && scenario.id === active.id ? "true" : "false");

      const iconSpan = createEl("span", "", scenario.icon || "📘");
      const titleSpan = createEl("span", "", scenario.title);
      const countSpan = createEl("span", "scenario-chip-count", scenario.items.length + "題");

      btn.appendChild(iconSpan);
      btn.appendChild(titleSpan);
      btn.appendChild(countSpan);

      btn.addEventListener("click", function () {
        selectScenario(scenario.id);
      });

      listEl.appendChild(btn);
    });

    if (active) {
      summaryEl.textContent = active.icon + " " + active.title + " — " + active.subtitle;
      deleteBtn.hidden = active.source === "builtin";
    } else {
      summaryEl.textContent = "尚無情境";
      deleteBtn.hidden = true;
    }
  }

  function selectScenario(scenarioId) {
    state.activeScenarioId = scenarioId;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_SCENARIO_ID, scenarioId);
    state.cardIndex = 0;
    state.isFlipped = false;
    stopRepeatPronounce();

    renderScenarioBar();
    renderChatPromptChips();
    renderFlashcardSection();
    if (state.player.status === "idle") {
      rebuildPlayerQueue();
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

    updateMiniPlayerBar();
  }

  // =========================================================================
  // PANEL 1: Bilingual Interactive Dialogue (Forced 4-Part Structure)
  // =========================================================================
  function updateAiModeBadge() {
    const badge = $("aiModeBadge");
    if (!badge) return;
    if (state.settings.geminiApiKey.trim()) {
      badge.textContent = "✨ Gemini AI 即時對話模式";
      badge.className = "badge badge-amber";
    } else {
      badge.textContent = "⚡ 離線情境智慧引擎";
      badge.className = "badge badge-cyan";
    }
  }

  function renderChatPromptChips() {
    const container = $("chatPromptChips");
    if (!container) return;
    container.innerHTML = "";
    const scenario = getActiveScenario();
    if (!scenario) return;

    const hints = [];
    (scenario.dialogues || []).forEach(function (d) {
      if (d.userPromptHint) hints.push(d.userPromptHint);
    });
    if (hints.length < 3 && scenario.items.length > 0) {
      scenario.items.slice(0, 3).forEach(function (it) {
        hints.push("怎麼用「" + it.word + "」造句對話？");
      });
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
    const replyEn = String((raw && raw.replyEn) || "Let us practice this useful expression together!").trim();
    const replyZh = String((raw && raw.replyZh) || "我們一起練習這個實用的英文表達吧！").trim();
    const exampleEn = String(
      (raw && raw.exampleEn) || "I use \"" + (fallbackWord || "this phrase") + "\" when talking with friends."
    ).trim();
    const exampleZh = String(
      (raw && raw.exampleZh) || "我和朋友聊天時常會用到這個句型。"
    ).trim();

    let vocab = Array.isArray(raw && raw.vocab) ? raw.vocab : [];
    vocab = vocab
      .filter(function (v) {
        return v && v.word;
      })
      .map(function (v) {
        return {
          word: String(v.word).trim(),
          meaningZh: String(v.meaningZh || "重點詞彙").trim(),
          partOfSpeech: String(v.partOfSpeech || "phrase").trim()
        };
      });

    if (vocab.length === 0) {
      vocab.push({
        word: fallbackWord || "practice",
        meaningZh: "練習、應用",
        partOfSpeech: "verb / phrase"
      });
    }

    return {
      replyEn: replyEn,
      replyZh: replyZh,
      exampleEn: exampleEn,
      exampleZh: exampleZh,
      vocab: vocab
    };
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
    const apiKey = state.settings.geminiApiKey.trim();

    if (!apiKey) {
      return buildOfflineDialogueReply(userInput);
    }

    const scenarioTitle = scenario ? scenario.title : "日常生活英文";
    const prompt = [
      "You are an encouraging bilingual English coach for Traditional Chinese (Taiwan) learners.",
      "Active scenario: " + scenarioTitle,
      "User message: " + userInput,
      "Return ONLY valid JSON matching this exact structure:",
      "{",
      '  "replyEn": "natural English reply suitable for speaking aloud",',
      '  "replyZh": "Traditional Chinese translation of replyEn",',
      '  "exampleEn": "one practical extended English example sentence",',
      '  "exampleZh": "Traditional Chinese translation of exampleEn",',
      '  "vocab": [',
      '    {"word": "key word or phrase", "meaningZh": "中文意思", "partOfSpeech": "noun/verb/phrase"}',
      "  ]",
      "}"
    ].join("\n");

    try {
      const parsed = await callGeminiJson(prompt);
      return ensureStructuredResponse(parsed);
    } catch (err) {
      showToast("Gemini 連線失敗，已自動切換為離線情境引擎 (" + err.message + ")", "warn");
      return buildOfflineDialogueReply(userInput);
    }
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
        feed.appendChild(bubble);
        return;
      }

      const data = ensureStructuredResponse(msg.structured);
      const bubble = createEl("div", "chat-bubble chat-bubble-ai");

      const header = createEl("div", "chat-role-label");
      header.appendChild(createEl("span", "", "🤖 AI 雙語導師（標準四段式結構）· " + (msg.timestamp || "")));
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
      enBlock.appendChild(enHead);
      enBlock.appendChild(createEl("div", "resp-en-text", data.replyEn));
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
      exBlock.appendChild(exHead);
      exBlock.appendChild(createEl("div", "resp-en-text", data.exampleEn));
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
    const inputEl = $("chatInput");
    const sendBtn = $("sendChatBtn");
    const text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = "";
    sendBtn.disabled = true;

    state.chatHistory.push({
      role: "user",
      timestamp: formatNow(),
      text: text
    });
    renderChatMessages();

    const structured = await generateDialogueReply(text);
    state.chatHistory.push({
      role: "ai",
      timestamp: formatNow(),
      structured: structured
    });
    saveChatHistory();
    renderChatMessages();

    sendBtn.disabled = false;
    speakQuick(structured.replyEn, "en-US");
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
      micBtn.classList.add("is-listening");
      $("micLabel").textContent = "聆聽中...";
    };

    recognition.onend = function () {
      state.isListening = false;
      micBtn.classList.remove("is-listening");
      $("micLabel").textContent = "語音輸入";
    };

    recognition.onerror = function (ev) {
      state.isListening = false;
      micBtn.classList.remove("is-listening");
      $("micLabel").textContent = "語音輸入";
      showToast("語音辨識未成功：" + (ev.error || "請重試"), "warn");
    };

    recognition.onresult = function (ev) {
      const transcript =
        ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
      if (transcript) {
        $("chatInput").value = transcript;
        handleChatSubmit();
      }
    };

    micBtn.addEventListener("click", function () {
      if (state.isListening) {
        recognition.stop();
        return;
      }
      stopAllSpeech();
      recognition.lang = $("speechLangSelect").value || "en-US";
      try {
        recognition.start();
      } catch (_) {
        showToast("麥克風啟動中，請稍候再試", "warn");
      }
    });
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

    if (state.player.status === "playing") {
      pauseCarouselPlayer();
    }
    stopAllSpeech();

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
        setTimeout(runNext, 700);
      });
    };

    runNext();
  }

  function renderFlashcardSection() {
    updateFavBadge();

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

    const fav = isFavoriteItem(item);
    $("toggleFavBtn").textContent = fav ? "★ 已在練習清單（點擊移除）" : "☆ 加入練習清單";

    const grid = $("cardQuickGrid");
    grid.innerHTML = "";
    deck.forEach(function (entry, idx) {
      const btn = createEl(
        "button",
        "quick-card-item" + (idx === state.cardIndex ? " is-current" : "")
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
  }

  function toggleCurrentFavorite() {
    const deck = getActiveCardDeck();
    const item = deck[state.cardIndex];
    if (!item) return;

    const idx = state.favorites.findIndex(function (f) {
      return f.word.toLowerCase() === item.word.toLowerCase();
    });
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast("已從自訂練習清單移除「" + item.word + "」", "warn");
    } else {
      state.favorites.push(Object.assign({}, item));
      showToast("已將「" + item.word + "」加入自訂練習清單 ★", "success");
    }
    saveFavorites();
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

  function updateMediaSession(item) {
    if (!("mediaSession" in navigator) || !item) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: item.word,
        artist: item.meaningZh,
        album: item._scenarioTitle || "AI 英文學習輪播"
      });
      navigator.mediaSession.setActionHandler("play", startCarouselPlayer);
      navigator.mediaSession.setActionHandler("pause", pauseCarouselPlayer);
      navigator.mediaSession.setActionHandler("previoustrack", prevCarouselTrack);
      navigator.mediaSession.setActionHandler("nexttrack", nextCarouselTrack);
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
    const shouldShow = state.player.status !== "idle" && state.activeTab !== "player";
    bar.hidden = !shouldShow;
    if (!shouldShow) return;

    const item = state.player.queue[state.player.currentIndex];
    const stageLabels = [
      "1. 英文單字",
      "2. 停頓思考",
      "3. 英文複誦",
      "4. 中文意思",
      "5. 英文例句",
      "6. 例句翻譯"
    ];
    $("miniPlayerTitle").textContent = item
      ? item.word + " (" + (state.player.currentIndex + 1) + "/" + state.player.queue.length + ")"
      : "耳機輪播";
    $("miniPlayerStage").textContent =
      state.player.status === "paused"
        ? "已暫停"
        : stageLabels[state.player.stageIndex] || "輪播中";
    $("miniToggleBtn").textContent = state.player.status === "playing" ? "⏸ 暫停" : "▶ 繼續";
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
      $("playerNowWord").textContent = item.word;
      $("playerNowMeaning").textContent = item.meaningZh;
      $("playerNowExample").textContent = item.exampleEn + " — " + item.exampleZh;
    } else {
      $("playerTrackCounter").textContent = "第 0 / 0 題";
      $("playerTrackScenario").textContent = "題庫為空";
      $("playerNowWord").textContent = "目前所選題庫沒有題目";
      $("playerNowMeaning").textContent = "請切換題庫來源或先收藏單字";
      $("playerNowExample").textContent = "";
    }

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
    stopRepeatPronounce();
    clearPlayerTimer();
    stopAllSpeech();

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
    updateMediaSession(item);
    renderPlayerUI();

    const isStillActive = function () {
      return session === state.player.sessionId && state.player.status === "playing";
    };

    // Step 0: 英文單字
    setPipelineStage(0);
    await speakText(item.word, "en-US");
    if (!isStillActive()) return;

    // Step 1: 停頓
    setPipelineStage(1);
    const okPause = await delayWithSession(state.settings.pauseMs || 1500, session);
    if (!okPause) return;

    // Step 2: 英文單字複誦
    setPipelineStage(2);
    await speakText(item.word, "en-US");
    if (!isStillActive()) return;
    if (!(await delayWithSession(450, session))) return;

    // Step 3: 中文意思
    setPipelineStage(3);
    await speakText(item.meaningZh, "zh-TW");
    if (!isStillActive()) return;
    if (!(await delayWithSession(500, session))) return;

    // Step 4: 英文例句
    setPipelineStage(4);
    await speakText(item.exampleEn, "en-US");
    if (!isStillActive()) return;
    if (!(await delayWithSession(450, session))) return;

    // Step 5: 例句中文翻譯
    setPipelineStage(5);
    await speakText(item.exampleZh, "zh-TW");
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
    renderPlayerUI();
  }

  function stopCarouselPlayer() {
    state.player.sessionId += 1;
    state.player.status = "idle";
    state.player.currentIndex = 0;
    clearPlayerTimer();
    stopAllSpeech();
    releaseWakeLock();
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
    const patterns = [
      /[?&]v=([a-zA-Z0-9_-]{11})/,
      /youtu\.be\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/
    ];
    for (let i = 0; i < patterns.length; i += 1) {
      const m = raw.match(patterns[i]);
      if (m && m[1]) return m[1];
    }
    return "";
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

  function parseTextToItems(rawText) {
    const lines = String(rawText || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map(function (line) {
        return line.trim();
      })
      .filter(function (line) {
        // Skip empty lines, pure SRT sequence numbers, and pure SRT timestamp spans
        if (!line) return false;
        if (/^\d+$/.test(line)) return false;
        if (/^\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/.test(line)) return false;
        return true;
      })
      .map(function (line) {
        // Strip leading timestamps like [00:12] or 00:12 or 01:02:03
        return line.replace(/^\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–]?\s*/, "").trim();
      })
      .filter(Boolean);

    const items = [];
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
      if (!hasChineseChars(line) && nextLine && hasChineseChars(nextLine) && !nextLine.includes("|")) {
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

      // Case 4: Pure English transcript paragraph -> split by sentence
      const sentences = line
        .split(/(?<=[.!?])\s+/)
        .map(function (s) {
          return s.trim();
        })
        .filter(function (s) {
          return s.length >= 3 && !hasChineseChars(s);
        });

      if (sentences.length > 0) {
        sentences.forEach(function (sent) {
          items.push({
            word: sent,
            meaningZh: "（影片原句跟讀）",
            exampleEn: sent,
            exampleZh: "（可點擊編輯或搭配字幕學習）",
            partOfSpeech: "sentence"
          });
        });
      }
    }

    return items.slice(0, 60);
  }

  function renderYoutubeParsedPreview(items) {
    state.ytParsedItems = items;
    const box = $("ytParsedResults");
    const list = $("ytParsedList");
    const saveBtn = $("ytSavePackBtn");

    if (!items || items.length === 0) {
      box.hidden = true;
      saveBtn.disabled = true;
      return;
    }

    box.hidden = false;
    saveBtn.disabled = false;
    $("ytParsedCount").textContent = String(items.length);
    list.innerHTML = "";

    items.forEach(function (it, idx) {
      const card = createEl("div", "yt-parsed-card");
      card.appendChild(createEl("div", "yt-parsed-word", idx + 1 + ". " + it.word));
      card.appendChild(createEl("div", "yt-parsed-meaning", it.meaningZh));
      if (it.exampleEn && it.exampleEn !== it.word) {
        card.appendChild(createEl("div", "yt-parsed-example", it.exampleEn));
      }
      list.appendChild(card);
    });
  }

  function handleYoutubeOfflineParse() {
    const raw = $("ytTranscriptInput").value.trim();
    if (!raw) {
      showToast("請先貼上 YouTube 字幕、逐字稿或單字清單", "warn");
      return;
    }
    const items = parseTextToItems(raw);
    if (items.length === 0) {
      showToast("未能切分出有效英文句子，請確認內容包含英文文字", "warn");
      return;
    }
    renderYoutubeParsedPreview(items);
    showToast("離線解析完成！共萃取 " + items.length + " 張字卡", "success");
  }

  async function handleYoutubeAiParse() {
    const raw = $("ytTranscriptInput").value.trim();
    if (!raw) {
      showToast("請先貼上 YouTube 字幕或逐字稿", "warn");
      return;
    }
    if (!state.settings.geminiApiKey.trim()) {
      showToast("尚未填入 Gemini API Key，改用離線智慧解析", "warn");
      handleYoutubeOfflineParse();
      return;
    }

    const btn = $("ytParseAiBtn");
    btn.disabled = true;
    btn.textContent = "⏳ AI 萃取中...";

    const prompt = [
      "Extract 8 to 20 practical English learning flashcards from this YouTube transcript.",
      "Return ONLY valid JSON: {\"items\": [{\"word\":\"...\",\"partOfSpeech\":\"phrase|noun|verb\",\"meaningZh\":\"繁體中文意思\",\"exampleEn\":\"...\",\"exampleZh\":\"...\"}]}",
      "Transcript:",
      raw.slice(0, 6000)
    ].join("\n");

    try {
      const res = await callGeminiJson(prompt);
      const extracted = Array.isArray(res && res.items) ? res.items : [];
      if (extracted.length === 0) {
        throw new Error("AI 未回傳有效字卡");
      }
      renderYoutubeParsedPreview(extracted);
      showToast("Gemini AI 解析完成！共產生 " + extracted.length + " 張字卡", "success");
    } catch (err) {
      showToast("AI 解析失敗 (" + err.message + ")，自動改用離線解析", "warn");
      handleYoutubeOfflineParse();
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
    const title = $("ytTitleInput").value.trim() || "YouTube 影片精選學習包";
    const category = $("ytCategoryInput").value.trim() || "YouTube 精選";
    const ytUrl = $("ytUrlInput").value.trim();

    const created = addOrUpdateScenario({
      id: "yt-" + Date.now(),
      title: title,
      subtitle: "匯入自 YouTube 教學解析（" + state.ytParsedItems.length + " 題）",
      category: category,
      icon: "📺",
      source: "youtube",
      youtubeUrl: ytUrl,
      createdAt: formatNow(),
      items: state.ytParsedItems,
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
    const items = parseTextToItems(rawLines);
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

    state.scenarios = state.scenarios.filter(function (s) {
      return s.id !== active.id;
    });
    saveCustomScenarios();
    const fallback = state.scenarios[0];
    if (fallback) {
      selectScenario(fallback.id);
    }
    showToast("已刪除自訂情境「" + active.title + "」", "warn");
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

    // Scenario actions
    $("openCustomScenarioBtn").addEventListener("click", function () {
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
    $("exportScenariosBtn").addEventListener("click", exportAllScenariosJson);
    $("deleteCustomScenarioBtn").addEventListener("click", deleteActiveCustomScenario);

    // Chat
    $("chatForm").addEventListener("submit", handleChatSubmit);
    $("clearChatBtn").addEventListener("click", function () {
      state.chatHistory = [];
      saveChatHistory();
      renderChatMessages();
      showToast("已重置對話紀錄", "success");
    });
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
      if (state.player.status === "playing") {
        pauseCarouselPlayer();
      } else {
        startCarouselPlayer();
      }
    });
    $("miniStopBtn").addEventListener("click", stopCarouselPlayer);

    // YouTube Parser
    $("ytUrlInput").addEventListener("input", updateYoutubePreviewBanner);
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

    // Settings Modal
    $("openSettingsBtn").addEventListener("click", function () {
      $("geminiApiKeyInput").value = state.settings.geminiApiKey;
      $("geminiModelSelect").value = state.settings.geminiModel;
      populateVoiceSelects();
      openModal("settingsModal");
    });
    $("closeSettingsModalBtn").addEventListener("click", function () {
      closeModal("settingsModal");
    });
    $("saveSettingsBtn").addEventListener("click", function () {
      state.settings.geminiApiKey = $("geminiApiKeyInput").value.trim();
      state.settings.geminiModel = $("geminiModelSelect").value;
      state.settings.enVoiceUri = $("enVoiceSelect").value;
      state.settings.zhVoiceUri = $("zhVoiceSelect").value;
      saveSettings();
      closeModal("settingsModal");
      showToast("語音與 API 設定已儲存", "success");
    });
    $("resetAllDataBtn").addEventListener("click", function () {
      if (!window.confirm("確定要清除所有自訂情境、收藏清單與設定，恢復為出廠預設狀態嗎？")) {
        return;
      }
      stopCarouselPlayer();
      stopRepeatPronounce();
      Object.values(STORAGE_KEYS).forEach(function (k) {
        localStorage.removeItem(k);
      });
      loadState();
      renderAll();
      closeModal("settingsModal");
      showToast("已恢復為出廠預設資料", "success");
    });

    // Close modals when clicking backdrop
    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (ev) {
        if (ev.target === backdrop) {
          backdrop.hidden = true;
        }
      });
    });
  }

  function renderAll() {
    updateAiModeBadge();
    renderScenarioBar();
    renderChatPromptChips();
    renderChatMessages();
    renderFlashcardSection();
    rebuildPlayerQueue();
  }

  function renderVersionWatermark() {
    const watermark = $("versionWatermark");
    if (watermark) {
      watermark.textContent = APP_META.version + " " + APP_META.updatedAt;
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

  function init() {
    renderVersionWatermark();
    setupZoomLock();
    loadState();
    loadVoices();
    if ("speechSynthesis" in window && "onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    bindEvents();
    renderAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
