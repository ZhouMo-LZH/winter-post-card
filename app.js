(() => {
  "use strict";

  const PRODUCTION_API_BASE_URL = "https://zmyydshd.cc.cd";

  function resolveApiBaseUrl() {
    const configured = document
      .querySelector('meta[name="winter-post-api-base"]')
      ?.getAttribute("content")
      ?.trim();
    if (configured) return configured.replace(/\/+$/, "");

    if (["127.0.0.1", "localhost", "::1", "[::1]"].includes(window.location.hostname)) {
      return window.location.origin;
    }
    return PRODUCTION_API_BASE_URL;
  }

  const API_BASE_URL = resolveApiBaseUrl();

  function apiUrl(path) {
    return new URL(path, `${API_BASE_URL}/`).toString();
  }

  const TEMPLATES = [
    {
      id: "evergreen",
      name: "冬青金夜",
      note: "松风与金色星芒",
      image: "/assets/card-evergreen.png",
      color: "#17392d",
      coverKicker: "WINTER POST · 2026",
      coverTitle: "A WISH\nFOR WINTER",
      coverSubtitle: "松风与星光的来信",
      position: "center 43%",
    },
    {
      id: "crimson",
      name: "橱窗暖光",
      note: "雪夜里的玩具橱窗",
      image: "/assets/card-crimson.png",
      color: "#6f2427",
      coverKicker: "A LITTLE JOY · 2026",
      coverTitle: "MERRY\n& BRIGHT",
      coverSubtitle: "愿灯火照亮归途",
      position: "center 42%",
    },
    {
      id: "glacier",
      name: "霜蓝星愿",
      note: "蓝紫雪山与冬星",
      image: "/assets/card-blue.png",
      color: "#324772",
      coverKicker: "STARS ABOVE · 2026",
      coverTitle: "SNOW\n& STARS",
      coverSubtitle: "把星光寄给远方",
      position: "center",
    },
    {
      id: "heritage",
      name: "古典花笺",
      note: "一支花与旧时祝愿",
      image: "/assets/card-vintage.jpg",
      color: "#343a1f",
      coverKicker: "BEST WISHES · 1900",
      coverTitle: "BEST\nWISHES",
      coverSubtitle: "穿过旧时光的祝福",
      position: "center",
    },
  ];

  const PAPER_COLORS = {
    ivory: "#f1e8d6",
    snow: "#e9e8df",
    sage: "#dce1d2",
    blush: "#ead7cf",
  };

  const INK_COLORS = {
    forest: "#253c31",
    ink: "#1c1c19",
    wine: "#6e292b",
    sepia: "#654d36",
  };

  const STICKER_META = {
    snowflake: { name: "雪花", color: "#a98547" },
    star: { name: "星芒", color: "#b48736" },
    gift: { name: "礼物", color: "#8d3b39" },
    heart: { name: "爱心", color: "#9a3d40" },
    "tree-pine": { name: "松树", color: "#315c45" },
    bell: { name: "铃铛", color: "#aa7832" },
    sparkles: { name: "闪光", color: "#b18a45" },
    feather: { name: "羽毛", color: "#5f725f" },
  };

  const PANEL_META = {
    templates: ["01 · COVER", "选择封面"],
    text: ["02 · WORDS", "写下想说的话"],
    stickers: ["03 · DETAILS", "添一点装饰"],
    paper: ["04 · PAPER", "挑选纸张"],
  };

  const DEFAULT_STATE = {
    template: "evergreen",
    recipient: "小满",
    message:
      "见字如面。\n愿今年的雪落在你的窗前时，也顺便带去一点好消息。谢谢你在寻常日子里，替我留住许多温柔。",
    signature: "念你的 阿雪",
    font: "serif",
    paper: "ivory",
    ink: "forest",
    stickers: [],
    delivery: "xmas",
    customDate: "",
  };

  const views = {
    opening: document.querySelector("#openingView"),
    studio: document.querySelector("#studioView"),
    share: document.querySelector("#shareView"),
  };

  const els = {
    openingScene: document.querySelector("#openingView"),
    cardObject: document.querySelector("#cardObject"),
    cardPerspective: document.querySelector("#cardPerspective"),
    coverArt: document.querySelector("#coverArt"),
    closedCoverArt: document.querySelector("#closedCoverArt"),
    coverKicker: document.querySelector("#coverKicker"),
    coverTitle: document.querySelector("#coverTitle"),
    coverSubtitle: document.querySelector("#coverSubtitle"),
    stageTemplateName: document.querySelector("#stageTemplateName"),
    cardStage: document.querySelector(".card-stage"),
    stageViewLabel: document.querySelector("#stageViewLabel"),
    stagePageCount: document.querySelector("#stagePageCount"),
    recipientInput: document.querySelector("#recipientInput"),
    messageInput: document.querySelector("#messageInput"),
    signatureInput: document.querySelector("#signatureInput"),
    recipientDisplay: document.querySelector("#recipientDisplay"),
    messageDisplay: document.querySelector("#messageDisplay"),
    signatureDisplay: document.querySelector("#signatureDisplay"),
    messageCount: document.querySelector("#messageCount"),
    templateGrid: document.querySelector("#templateGrid"),
    stickerPalette: document.querySelector("#stickerPalette"),
    cardStickers: document.querySelector("#cardStickers"),
    stickerControls: document.querySelector("#stickerControls"),
    selectedStickerName: document.querySelector("#selectedStickerName"),
    stickerSize: document.querySelector("#stickerSize"),
    layerBack: document.querySelector("#layerBack"),
    layerFront: document.querySelector("#layerFront"),
    deleteSticker: document.querySelector("#deleteSticker"),
    inspector: document.querySelector(".inspector"),
    inspectorToggle: document.querySelector("#inspectorToggle"),
    panelEyebrow: document.querySelector("#panelEyebrow"),
    panelTitle: document.querySelector("#panelTitle"),
    soundToggle: document.querySelector("#soundToggle"),
    flipToggle: document.querySelector("#flipToggle"),
    sealButton: document.querySelector("#sealButton"),
    packingOverlay: document.querySelector("#packingOverlay"),
    packingCardArt: document.querySelector("#packingCardArt"),
    deliveryModal: document.querySelector("#deliveryModal"),
    deliveryForm: document.querySelector("#deliveryForm"),
    deliveryResult: document.querySelector("#deliveryResult"),
    deliveryRecipient: document.querySelector("#deliveryRecipient"),
    deliveryDateSummary: document.querySelector("#deliveryDateSummary"),
    customDateField: document.querySelector("#customDateField"),
    customDateInput: document.querySelector("#customDateInput"),
    recipientEmailInput: document.querySelector("#recipientEmailInput"),
    christmasEveLabel: document.querySelector("#christmasEveLabel"),
    christmasDayLabel: document.querySelector("#christmasDayLabel"),
    generateShareButton: document.querySelector("#generateShareButton"),
    shareLinkInput: document.querySelector("#shareLinkInput"),
    resultCopy: document.querySelector("#resultCopy"),
    openSharePreviewButton: document.querySelector("#openSharePreviewButton"),
    shareView: document.querySelector("#shareView"),
    sealedShare: document.querySelector("#sealedShare"),
    revealedShare: document.querySelector("#revealedShare"),
    shareEnvelopeButton: document.querySelector("#shareEnvelopeButton"),
    shareSender: document.querySelector("#shareSender"),
    shareRecipient: document.querySelector("#shareRecipient"),
    envelopeRecipient: document.querySelector("#envelopeRecipient"),
    shareLockStatus: document.querySelector("#shareLockStatus"),
    shareLockStatusText: document.querySelector("#shareLockStatusText"),
    sharedCardHost: document.querySelector("#sharedCardHost"),
    deliveryNote: document.querySelector("#deliveryNote"),
    toast: document.querySelector("#toast"),
    snowfield: document.querySelector("#snowfield"),
  };

  let state = createDefaultState();
  let selectedStickerId = null;
  let openedFromHash = false;
  let soundEnabled = false;
  let audioContext = null;
  let toastTimer = null;
  let packingTimer = null;
  let sceneBusy = false;
  let deliveryDates = getDeliveryDates();
  let remoteCard = null;
  let shareRequestPending = false;
  let shareRevealPending = false;
  let remoteLockTimer = null;

  function createDefaultState() {
    return {
      ...DEFAULT_STATE,
      stickers: DEFAULT_STATE.stickers.map((sticker) => ({ ...sticker })),
    };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function safeCreateIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({
        attrs: {
          "aria-hidden": "true",
        },
      });
    }
  }

  function getDeliveryDates() {
    const now = new Date();
    let year = now.getFullYear();
    const afterChristmas = now > new Date(year, 11, 25, 23, 59, 59);
    if (afterChristmas) year += 1;
    return {
      eve: new Date(year, 11, 24, 20, 0, 0),
      xmas: new Date(year, 11, 25, 8, 0, 0),
    };
  }

  function toDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatChineseDate(dateValue) {
    if (!dateValue) return "待选择";
    const parts = String(dateValue).split("-").map(Number);
    if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) return "待选择";
    return `${parts[0]} 年 ${parts[1]} 月 ${parts[2]} 日`;
  }

  function formatDeliveryMoment(dateValue) {
    const date = new Date(dateValue);
    if (!Number.isFinite(date.getTime())) return "预定时刻";
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  }

  function formatCountdown(milliseconds) {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) return `${days} 天 ${hours} 小时`;
    if (hours > 0) return `${hours} 小时 ${minutes} 分钟`;
    if (minutes > 0) return `${minutes} 分钟 ${seconds} 秒`;
    return `${seconds} 秒`;
  }

  function getCurrentTemplate() {
    return TEMPLATES.find((template) => template.id === state.template) || TEMPLATES[0];
  }

  function renderTemplateGrid() {
    els.templateGrid.replaceChildren();

    TEMPLATES.forEach((template) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "template-option";
      button.dataset.template = template.id;
      button.setAttribute("aria-label", `选择封面：${template.name}`);

      const thumb = document.createElement("span");
      thumb.className = "template-thumb";
      thumb.style.backgroundImage = `url("${template.image}")`;
      thumb.style.backgroundPosition = template.position;

      const thumbLabel = document.createElement("span");
      thumbLabel.className = "template-thumb-label";
      thumbLabel.textContent = template.name;

      const caption = document.createElement("span");
      caption.className = "template-caption";
      const captionName = document.createElement("strong");
      captionName.textContent = template.name;
      const captionNote = document.createElement("small");
      captionNote.textContent = template.note;
      caption.append(captionName, captionNote);

      thumb.append(thumbLabel);
      button.append(thumb, caption);
      els.templateGrid.append(button);
    });
  }

  function renderCard() {
    const template = getCurrentTemplate();
    els.cardObject.dataset.template = template.id;
    els.cardObject.dataset.font = state.font;

    els.coverArt.style.backgroundColor = template.color;
    els.coverArt.style.backgroundImage = `url("${template.image}")`;
    els.coverArt.style.backgroundPosition = template.position;
    els.closedCoverArt.style.backgroundColor = template.color;
    els.closedCoverArt.style.backgroundImage = `url("${template.image}")`;
    els.closedCoverArt.style.backgroundPosition = template.position;

    els.coverKicker.textContent = template.coverKicker;
    els.coverTitle.innerHTML = template.coverTitle.replace(/\n/g, "<br />");
    els.coverSubtitle.textContent = template.coverSubtitle;
    els.stageTemplateName.textContent = template.name;

    const rightPage = document.querySelector(".card-right");
    rightPage.style.backgroundColor = PAPER_COLORS[state.paper];
    rightPage.style.color = INK_COLORS[state.ink];

    const activeElement = document.activeElement;
    if (activeElement !== els.recipientInput) els.recipientInput.value = state.recipient;
    if (activeElement !== els.messageInput) els.messageInput.value = state.message;
    if (activeElement !== els.signatureInput) els.signatureInput.value = state.signature;
    if (activeElement !== els.recipientDisplay) els.recipientDisplay.textContent = state.recipient;
    if (activeElement !== els.messageDisplay) els.messageDisplay.textContent = state.message;
    if (activeElement !== els.signatureDisplay) els.signatureDisplay.textContent = state.signature;
    els.messageCount.textContent = String(state.message.length);

    els.packingCardArt.style.backgroundColor = template.color;
    els.packingCardArt.style.backgroundImage = `url("${template.image}")`;
    els.packingCardArt.style.backgroundPosition = template.position;
    updateStageCaption();
  }

  function updateStageCaption() {
    const writing = els.cardStage.classList.contains("is-writing");
    const templateIndex = Math.max(
      TEMPLATES.findIndex((template) => template.id === state.template),
      0
    );
    els.stageViewLabel.textContent = writing ? "内页" : "封面";
    els.stagePageCount.textContent = writing
      ? "1 / 2"
      : `${templateIndex + 1} / ${TEMPLATES.length}`;
  }

  function setStudioMode(mode) {
    const writing = mode === "writing";
    els.cardStage.classList.toggle("is-writing", writing);
    els.cardStage.classList.toggle("is-cover-mode", !writing);
    els.cardObject.classList.toggle("show-cover", !writing);

    const actionLabel = writing ? "回到封面" : "写内页";
    const actionIcon = writing ? "gallery-horizontal-end" : "book-open";
    els.flipToggle.innerHTML = `<i data-lucide="${actionIcon}" aria-hidden="true"></i><span>${actionLabel}</span>`;
    els.flipToggle.setAttribute("aria-label", actionLabel);
    els.flipToggle.title = actionLabel;
    els.flipToggle.setAttribute("aria-pressed", String(writing));

    if (writing) {
      resetCardTilt();
    } else {
      selectedStickerId = null;
      renderStickers();
    }

    updateStageCaption();
    safeCreateIcons();
  }

  function renderSelections() {
    document.querySelectorAll(".template-option").forEach((button) => {
      const selected = button.dataset.template === state.template;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    document.querySelectorAll("[data-font]").forEach((button) => {
      const selected = button.dataset.font === state.font;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });

    document.querySelectorAll("[data-paper]").forEach((button) => {
      const selected = button.dataset.paper === state.paper;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });

    document.querySelectorAll("[data-ink]").forEach((button) => {
      const selected = button.dataset.ink === state.ink;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });
  }

  function renderStickerControls() {
    const selected = state.stickers.find((sticker) => sticker.id === selectedStickerId);
    const hasSelection = Boolean(selected);
    els.stickerControls.classList.toggle("is-disabled", !hasSelection);
    els.selectedStickerName.textContent = selected ? STICKER_META[selected.icon].name : "尚未选择";
    els.stickerSize.disabled = !hasSelection;
    els.layerBack.disabled = !hasSelection;
    els.layerFront.disabled = !hasSelection;
    els.deleteSticker.disabled = !hasSelection;
    if (selected) els.stickerSize.value = String(selected.size);
  }

  function renderStickers() {
    els.cardStickers.replaceChildren();

    state.stickers
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((sticker) => {
        const meta = STICKER_META[sticker.icon] || STICKER_META.star;
        const element = document.createElement("button");
        element.type = "button";
        element.className = "sticker";
        element.dataset.stickerId = sticker.id;
        element.setAttribute("aria-label", `选择${meta.name}贴纸，可拖动`);
        element.style.left = `${sticker.x}%`;
        element.style.top = `${sticker.y}%`;
        element.style.zIndex = String(sticker.z);
        element.style.setProperty("--sticker-size", `${sticker.size}px`);
        element.style.setProperty("--sticker-color", meta.color);
        element.classList.toggle("is-selected", sticker.id === selectedStickerId);
        element.innerHTML = `<i data-lucide="${sticker.icon}" aria-hidden="true"></i>`;
        els.cardStickers.append(element);
      });

    safeCreateIcons();
    renderStickerControls();
  }

  function renderAll() {
    renderCard();
    renderSelections();
    renderStickers();
    renderDeliverySummary();
  }

  function setTemplate(templateId, playSound = false) {
    if (!TEMPLATES.some((template) => template.id === templateId)) return;
    state.template = templateId;
    renderCard();
    renderSelections();
    if (playSound) playChime(392, 0.035);
  }

  function setPanel(panelName) {
    const meta = PANEL_META[panelName];
    if (!meta) return;

    document.querySelectorAll(".tool-button").forEach((button) => {
      const active = button.dataset.panel === panelName;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });

    document.querySelectorAll("[data-panel-content]").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panelContent === panelName);
    });

    els.panelEyebrow.textContent = meta[0];
    els.panelTitle.textContent = meta[1];
    els.inspector.classList.remove("is-collapsed");
    els.inspectorToggle.setAttribute("aria-label", "收起编辑面板");
    setStudioMode(panelName === "templates" ? "cover" : "writing");
  }

  function addSticker(iconName) {
    if (!STICKER_META[iconName]) return;
    const id = `sticker-${Date.now()}-${Math.round(Math.random() * 1000)}`;
    const maxZ = state.stickers.reduce((max, sticker) => Math.max(max, sticker.z), 0);
    const sticker = {
      id,
      icon: iconName,
      x: 25 + Math.round(Math.random() * 48),
      y: 22 + Math.round(Math.random() * 48),
      size: 48,
      z: maxZ + 1,
    };
    state.stickers.push(sticker);
    selectedStickerId = id;
    renderStickers();
    setPanel("stickers");
    playChime(523, 0.025);
    showToast(`${STICKER_META[iconName].name}落在了信纸上`);
  }

  function selectSticker(id) {
    if (!state.stickers.some((sticker) => sticker.id === id)) return;
    selectedStickerId = id;
    document.querySelectorAll(".sticker").forEach((element) => {
      element.classList.toggle("is-selected", element.dataset.stickerId === id);
    });
    renderStickerControls();
  }

  function updateSelectedSticker(partial) {
    const sticker = state.stickers.find((item) => item.id === selectedStickerId);
    if (!sticker) return;
    Object.assign(sticker, partial);
    const element = els.cardStickers.querySelector(`[data-sticker-id="${sticker.id}"]`);
    if (element) {
      element.style.left = `${sticker.x}%`;
      element.style.top = `${sticker.y}%`;
      element.style.zIndex = String(sticker.z);
      element.style.setProperty("--sticker-size", `${sticker.size}px`);
    }
  }

  function handleStickerPointerDown(event) {
    const stickerElement = event.target.closest(".sticker");
    if (!stickerElement) return;

    event.preventDefault();
    const stickerId = stickerElement.dataset.stickerId;
    selectSticker(stickerId);

    const page = els.cardStickers.parentElement;
    const pageRect = page.getBoundingClientRect();
    const pointerId = event.pointerId;
    let moved = false;

    const move = (moveEvent) => {
      if (moveEvent.pointerId !== pointerId) return;
      moved = true;
      const x = clamp(((moveEvent.clientX - pageRect.left) / pageRect.width) * 100, 4, 96);
      const y = clamp(((moveEvent.clientY - pageRect.top) / pageRect.height) * 100, 4, 96);
      updateSelectedSticker({ x, y });
    };

    const end = (endEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      stickerElement.removeEventListener("pointermove", move);
      stickerElement.removeEventListener("pointerup", end);
      stickerElement.removeEventListener("pointercancel", end);
      deckClicksAfterDrag(moved);
    };

    stickerElement.setPointerCapture(pointerId);
    stickerElement.addEventListener("pointermove", move);
    stickerElement.addEventListener("pointerup", end);
    stickerElement.addEventListener("pointercancel", end);
  }

  function deckClicksAfterDrag(moved) {
    if (moved) playChime(330, 0.015);
  }

  function removeSelectedSticker() {
    if (!selectedStickerId) return;
    state.stickers = state.stickers.filter((sticker) => sticker.id !== selectedStickerId);
    selectedStickerId = null;
    renderStickers();
    playChime(294, 0.02);
  }

  function moveStickerLayer(direction) {
    const sticker = state.stickers.find((item) => item.id === selectedStickerId);
    if (!sticker) return;
    if (direction === "front") {
      sticker.z = state.stickers.reduce((max, item) => Math.max(max, item.z), 0) + 1;
    } else {
      sticker.z = state.stickers.reduce((min, item) => Math.min(min, item.z), sticker.z) - 1;
    }
    renderStickers();
  }

  function syncTextFromPanel(field) {
    const source =
      field === "recipient"
        ? els.recipientInput
        : field === "message"
          ? els.messageInput
          : els.signatureInput;
    state[field] = source.value;
    renderCard();
  }

  function syncTextFromCard(field, element) {
    state[field] = element.innerText.replace(/\n{3,}/g, "\n\n");
    if (field === "message") {
      els.messageInput.value = state[field];
      els.messageCount.textContent = String(state[field].length);
    }
    if (field === "recipient") els.recipientInput.value = state[field];
    if (field === "signature") els.signatureInput.value = state[field];
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 2400);
  }

  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioContext = new AudioContextClass();
    }
    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  }

  function playChime(frequency = 440, volume = 0.03) {
    if (!soundEnabled) return;
    const context = getAudioContext();
    if (!context) return;

    const now = context.currentTime;
    const gain = context.createGain();
    const first = context.createOscillator();
    const second = context.createOscillator();

    first.type = "sine";
    second.type = "triangle";
    first.frequency.setValueAtTime(frequency, now);
    second.frequency.setValueAtTime(frequency * 1.5, now + 0.04);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

    first.connect(gain);
    second.connect(gain);
    gain.connect(context.destination);
    first.start(now);
    second.start(now + 0.04);
    first.stop(now + 0.8);
    second.stop(now + 0.8);
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    els.soundToggle.classList.toggle("is-active", soundEnabled);
    els.soundToggle.setAttribute("aria-label", soundEnabled ? "关闭声音" : "开启声音");
    els.soundToggle.title = soundEnabled ? "关闭声音" : "开启声音";
    els.soundToggle.innerHTML = `<i data-lucide="${soundEnabled ? "volume-2" : "volume-x"}" aria-hidden="true"></i>`;
    safeCreateIcons();
    if (soundEnabled) {
      playChime(523, 0.035);
      showToast("声音已开启");
    }
  }

  function transitionScene(fromView, toView, callback) {
    if (sceneBusy) return;
    sceneBusy = true;
    fromView.classList.add("is-leaving");

    window.setTimeout(() => {
      fromView.hidden = true;
      fromView.classList.remove("is-leaving");
      toView.hidden = false;
      toView.classList.add("is-entering");
      window.scrollTo(0, 0);
      window.setTimeout(() => toView.classList.remove("is-entering"), 720);
      sceneBusy = false;
      if (callback) callback();
    }, 560);
  }

  function beginOpening() {
    if (sceneBusy || els.openingScene.classList.contains("is-opening")) return;
    els.openingScene.classList.add("is-opening");
    if (soundEnabled) playChime(440, 0.035);

    window.setTimeout(() => {
      transitionScene(views.opening, views.studio, () => {
        renderAll();
        setStudioMode("cover");
        safeCreateIcons();
      });
    }, 720);
  }

  function toggleCardCover() {
    const writing = !els.cardStage.classList.contains("is-writing");
    setStudioMode(writing ? "writing" : "cover");
    playChime(writing ? 349 : 392, 0.02);
  }

  function handleCardTilt(event) {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (!els.cardStage.classList.contains("is-writing")) return;
    const rect = els.cardPerspective.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    els.cardObject.style.setProperty("--rx", `${(y * -5 + 2).toFixed(2)}deg`);
    els.cardObject.style.setProperty("--ry", `${(x * 9 - 3).toFixed(2)}deg`);
  }

  function resetCardTilt() {
    els.cardObject.style.removeProperty("--rx");
    els.cardObject.style.removeProperty("--ry");
  }

  function renderStepper(step) {
    const order = ["write", "seal", "send"];
    const currentIndex = order.indexOf(step);
    document.querySelectorAll(".step").forEach((button) => {
      const buttonIndex = order.indexOf(button.dataset.step);
      button.classList.toggle("is-current", buttonIndex === currentIndex);
    });
  }

  function startPacking() {
    if (!state.recipient.trim()) {
      state.recipient = "想念的人";
      renderAll();
    }

    setStudioMode("writing");
    window.clearTimeout(packingTimer);
    renderStepper("seal");
    els.packingOverlay.hidden = false;
    els.packingOverlay.setAttribute("aria-hidden", "false");
    playChime(392, 0.03);

    packingTimer = window.setTimeout(() => {
      els.packingOverlay.hidden = true;
      els.packingOverlay.setAttribute("aria-hidden", "true");
      openDeliveryModal();
    }, 1350);
  }

  function openDeliveryModal() {
    renderDeliverySummary();
    els.deliveryForm.hidden = false;
    els.deliveryResult.hidden = true;
    els.deliveryModal.hidden = false;
    renderStepper("seal");

    const selected = document.querySelector(`input[name="delivery"][value="${state.delivery}"]`);
    if (selected) selected.checked = true;
    syncDeliveryFields();

    window.setTimeout(() => {
      const active = els.deliveryModal.querySelector(".modal-close");
      if (active) active.focus({ preventScroll: true });
    }, 80);
  }

  function closeDeliveryModal() {
    els.deliveryModal.hidden = true;
    renderStepper("write");
  }

  function syncDeliveryFields() {
    deliveryDates = getDeliveryDates();
    els.christmasEveLabel.textContent = `${deliveryDates.eve.getMonth() + 1} 月 ${deliveryDates.eve.getDate()} 日`;
    els.christmasDayLabel.textContent = `${deliveryDates.xmas.getMonth() + 1} 月 ${deliveryDates.xmas.getDate()} 日`;
    els.customDateInput.min = toDateInputValue(new Date());
    if (!state.customDate) {
      state.customDate = toDateInputValue(deliveryDates.xmas);
    }
    els.customDateInput.value = state.customDate;
    els.customDateField.hidden = state.delivery !== "custom";
    renderDeliverySummary();
  }

  function getDeliveryLabel(delivery = state.delivery, customDate = state.customDate) {
    if (delivery === "now") return "此刻抵达";
    if (delivery === "eve") {
      return `${deliveryDates.eve.getMonth() + 1} 月 ${deliveryDates.eve.getDate()} 日深夜`;
    }
    if (delivery === "custom") return formatChineseDate(customDate);
    return `${deliveryDates.xmas.getMonth() + 1} 月 ${deliveryDates.xmas.getDate()} 日清晨`;
  }

  function renderDeliverySummary() {
    if (!els.deliveryRecipient) return;
    els.deliveryRecipient.textContent = state.recipient.trim() || "想念的人";
    els.deliveryDateSummary.textContent = getDeliveryLabel();
  }

  function setDelivery(value) {
    state.delivery = value;
    els.customDateField.hidden = value !== "custom";
    if (value === "custom") {
      els.customDateInput.focus();
    }
    renderDeliverySummary();
  }

  function encodeBase64Url(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function decodeBase64Url(value) {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padding = "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(normalized + padding);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function buildShareState() {
    return {
      v: 1,
      t: state.template,
      r: state.recipient.trim(),
      m: state.message,
      s: state.signature.trim(),
      f: state.font,
      p: state.paper,
      i: state.ink,
      d: state.delivery,
      dd: state.customDate,
      st: state.stickers.map((sticker) => ({
        i: sticker.icon,
        x: sticker.x,
        y: sticker.y,
        s: sticker.size,
        z: sticker.z,
      })),
    };
  }

  function serializeState() {
    return encodeBase64Url(JSON.stringify(buildShareState()));
  }

  function validateState(input) {
    if (!input || typeof input !== "object" || input.v !== 1) {
      throw new Error("不支持的贺卡格式");
    }

    const next = createDefaultState();
    if (TEMPLATES.some((template) => template.id === input.t)) next.template = input.t;
    if (typeof input.r === "string") next.recipient = input.r.slice(0, 18);
    if (typeof input.m === "string") next.message = input.m.slice(0, 150);
    if (typeof input.s === "string") next.signature = input.s.slice(0, 28);
    if (["serif", "sans", "script"].includes(input.f)) next.font = input.f;
    if (Object.hasOwn(PAPER_COLORS, input.p)) next.paper = input.p;
    if (Object.hasOwn(INK_COLORS, input.i)) next.ink = input.i;
    if (["now", "eve", "xmas", "custom"].includes(input.d)) next.delivery = input.d;
    if (typeof input.dd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.dd)) {
      next.customDate = input.dd;
    }

    if (Array.isArray(input.st)) {
      next.stickers = input.st
        .filter((sticker) => sticker && Object.hasOwn(STICKER_META, sticker.i))
        .slice(0, 20)
        .map((sticker, index) => ({
          id: `shared-${index}-${Math.round(Math.random() * 1000)}`,
          icon: sticker.i,
          x: clamp(Number(sticker.x) || 50, 4, 96),
          y: clamp(Number(sticker.y) || 50, 4, 96),
          size: clamp(Number(sticker.s) || 48, 24, 110),
          z: Number.isFinite(Number(sticker.z)) ? Number(sticker.z) : index + 1,
        }));
    }

    return next;
  }

  function buildShareUrl() {
    if (remoteCard && remoteCard.url) return remoteCard.url;
    return `${window.location.href.split("#")[0]}#card=${serializeState()}`;
  }

  async function requestJson(path, options = {}) {
    const response = await fetch(apiUrl(path), {
      ...options,
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }

    if (!response.ok) {
      const requestError = new Error(payload && payload.error ? payload.error : "请求失败");
      requestError.status = response.status;
      if (payload && typeof payload === "object") Object.assign(requestError, payload);
      throw requestError;
    }

    return payload;
  }

  function setGenerateShareBusy(busy) {
    shareRequestPending = busy;
    els.generateShareButton.disabled = busy;
    els.generateShareButton.classList.toggle("is-loading", busy);
    els.generateShareButton.setAttribute("aria-busy", String(busy));
    els.generateShareButton.innerHTML = busy
      ? '<span class="button-spinner" aria-hidden="true"></span>正在封好并发送邮件'
      : '<i data-lucide="stamp" aria-hidden="true"></i>封好，并发送到 QQ 邮箱';
    if (!busy) safeCreateIcons();
  }

  async function generateShareLink() {
    if (shareRequestPending) return;
    const recipient = state.recipient.trim();
    if (!recipient) {
      showToast("先给收件人写一个名字");
      setPanel("text");
      els.recipientInput.focus();
      return;
    }

    if (state.delivery === "custom" && !state.customDate) {
      showToast("请选择一个打开日期");
      els.customDateInput.focus();
      return;
    }

    const email = els.recipientEmailInput.value.trim();
    if (!email || !els.recipientEmailInput.checkValidity()) {
      showToast("请填写有效的收件邮箱");
      els.recipientEmailInput.focus();
      return;
    }

    setGenerateShareBusy(true);
    try {
      const card = await requestJson("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: buildShareState(), email }),
      });

      remoteCard = {
        id: card.id,
        url: card.url,
        deliveryAt: card.deliveryAt,
        locked: Boolean(card.locked),
        emailTo: card.emailTo,
        emailSent: Boolean(card.emailSent),
        meta: null,
      };
      els.shareLinkInput.value = card.url;
      clearHashSafely();
      els.deliveryForm.hidden = true;
      els.deliveryResult.hidden = false;
      renderStepper("send");
      const deliveryCopy = card.locked
        ? `${recipient} 将在 ${formatDeliveryMoment(card.deliveryAt)} 拆开这封信。`
        : `${recipient} 现在就可以拆开这封信。`;
      els.resultCopy.textContent = card.emailSent
        ? `邮件已发送至 ${card.emailTo}。${deliveryCopy}`
        : `贺卡已创建，但邮件暂时没有发出。请复制下方链接手动发送。`;
      playChime(659, 0.04);
      safeCreateIcons();
    } catch (error) {
      showToast(
        error.status === 413
          ? "这张贺卡的内容太长了，请精简后再试"
          : "暂时无法封存贺卡，请稍后再试"
      );
    } finally {
      setGenerateShareBusy(false);
    }
  }

  async function copyText(text) {
    if (!text) return false;
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.append(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        return copied;
      } catch (fallbackError) {
        return false;
      }
    }
  }

  async function copyShareLink() {
    const copied = await copyText(els.shareLinkInput.value);
    showToast(copied ? "贺卡链接已复制" : "复制失败，请手动选择链接");
  }

  function clearHashSafely() {
    try {
      const target = /^\/c\/[A-Za-z0-9_-]{8,64}\/?$/.test(window.location.pathname)
        ? "/"
        : `${window.location.pathname}${window.location.search}`;
      history.replaceState(null, "", target);
    } catch (error) {
      window.location.hash = "";
    }
  }

  function stateFromRemoteMeta(meta) {
    return validateState({
      v: 1,
      t: meta.template,
      r: meta.recipient,
      s: meta.sender,
      d: meta.delivery,
      dd: meta.customDate,
    });
  }

  function cloneCardForShare() {
    const clone = els.cardObject.cloneNode(true);
    clone.classList.remove("show-cover");
    clone.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    clone.querySelectorAll("[contenteditable]").forEach((element) => {
      element.setAttribute("contenteditable", "false");
    });
    clone.querySelectorAll(".sticker.is-selected").forEach((element) => {
      element.classList.remove("is-selected");
    });
    clone.style.removeProperty("--rx");
    clone.style.removeProperty("--ry");
    els.sharedCardHost.replaceChildren(clone);
  }

  function stopRemoteLockClock() {
    window.clearInterval(remoteLockTimer);
    remoteLockTimer = null;
  }

  function renderShareAvailability() {
    if (!els.shareLockStatus) return;
    const locked = Boolean(remoteCard && remoteCard.locked);
    const busy = shareRevealPending;
    const deliveryTime = remoteCard ? Date.parse(remoteCard.deliveryAt) : NaN;

    els.shareEnvelopeButton.disabled = locked || busy;
    els.shareEnvelopeButton.classList.toggle("is-locked", locked);
    els.shareEnvelopeButton.setAttribute("aria-busy", String(busy));
    els.shareLockStatus.hidden = !locked;

    if (locked) {
      const remaining = Number.isFinite(deliveryTime) ? deliveryTime - Date.now() : 0;
      els.shareLockStatusText.textContent =
        remaining > 0
          ? `将在 ${formatDeliveryMoment(remoteCard.deliveryAt)} 抵达 · 还有 ${formatCountdown(remaining)}`
          : "正在确认这封信的抵达时间";
      els.shareEnvelopeButton.setAttribute("aria-label", "贺卡尚未到可以拆开的时间");
    } else {
      els.shareEnvelopeButton.setAttribute("aria-label", "拆开收件人贺卡");
    }
  }

  function refreshRemoteLockState() {
    if (!remoteCard || !remoteCard.locked) {
      stopRemoteLockClock();
      renderShareAvailability();
      return;
    }

    const deliveryTime = Date.parse(remoteCard.deliveryAt);
    if (Number.isFinite(deliveryTime) && Date.now() >= deliveryTime) {
      remoteCard.locked = false;
      stopRemoteLockClock();
      renderShareAvailability();
      showToast("约定的时间到了，现在可以拆开这封信");
      return;
    }

    renderShareAvailability();
  }

  function startRemoteLockClock() {
    stopRemoteLockClock();
    renderShareAvailability();
    if (!remoteCard || !remoteCard.locked) return;
    remoteLockTimer = window.setInterval(refreshRemoteLockState, 1000);
  }

  function showRecipientView(options = {}) {
    const animate = Boolean(options.animate);
    const preview = Boolean(options.preview);

    els.shareSender.textContent = state.signature.trim() || "一个想念你的人";
    els.shareRecipient.textContent = state.recipient.trim() || "你";
    els.envelopeRecipient.textContent = state.recipient.trim() || "你";
    els.deliveryNote.textContent =
      state.delivery === "now"
        ? "这封信穿过冬天，刚好在此刻抵达。"
        : remoteCard
          ? `这封信预约在 ${formatDeliveryMoment(remoteCard.deliveryAt)} 抵达。`
          : `这封信预约在${getDeliveryLabel()}抵达。`;
    els.sealedShare.hidden = false;
    els.revealedShare.hidden = true;
    els.shareView.classList.remove("is-opening");
    startRemoteLockClock();

    if (views.opening.hidden && views.studio.hidden) {
      views.share.hidden = false;
      safeCreateIcons();
      return;
    }

    const from = views.opening.hidden ? views.studio : views.opening;
    if (animate) {
      transitionScene(from, views.share, safeCreateIcons);
    } else {
      from.hidden = true;
      views.share.hidden = false;
      safeCreateIcons();
    }

    if (preview) {
      window.setTimeout(() => showToast("这是收件人打开链接后看到的画面"), 700);
    }
  }

  async function revealSharedCard() {
    if (shareRevealPending || els.shareView.classList.contains("is-opening")) return;
    if (remoteCard && remoteCard.locked) {
      refreshRemoteLockState();
      showToast("还没到拆开的时间，再等等");
      return;
    }

    shareRevealPending = true;
    renderShareAvailability();
    try {
      if (remoteCard) {
        const opened = await requestJson(`/api/cards/${encodeURIComponent(remoteCard.id)}/open`, {
          method: "POST",
        });
        state = validateState(opened.state);
        remoteCard.meta = opened.meta;
        remoteCard.deliveryAt = opened.meta.deliveryAt || remoteCard.deliveryAt;
        remoteCard.locked = Boolean(opened.meta.locked);
        stopRemoteLockClock();
        renderAll();
      }

      els.shareView.classList.add("is-opening");
      playChime(523, 0.04);
      await new Promise((resolve) => window.setTimeout(resolve, 820));
      cloneCardForShare();
      els.sealedShare.hidden = true;
      els.revealedShare.hidden = false;
      els.shareView.classList.remove("is-opening");
      safeCreateIcons();
      playChime(659, 0.028);
    } catch (error) {
      els.shareView.classList.remove("is-opening");
      if (error.code === "CARD_LOCKED") {
        remoteCard.deliveryAt = error.deliveryAt || remoteCard.deliveryAt;
        remoteCard.locked = true;
        startRemoteLockClock();
        showToast("还没到拆开的时间，再等等");
      } else if (error.status === 404) {
        showToast("这封信已经不存在了");
      } else {
        showToast("暂时无法拆开这封信，请稍后再试");
      }
    } finally {
      shareRevealPending = false;
      renderShareAvailability();
    }
  }

  function returnToStudioFromShare() {
    clearHashSafely();
    stopRemoteLockClock();
    remoteCard = null;
    const replyName = state.signature
      .replace(/^(念你的|爱你的|来自|你的)\s*/u, "")
      .replace(/\s+/g, " ")
      .trim();

    state = {
      ...createDefaultState(),
      template: state.template,
      recipient: replyName || state.recipient,
      message: "谢谢你的冬日来信。\n风很冷，但读到你写下的这些字，心里忽然就有了很暖的一小块地方。",
      signature: "你的朋友",
    };
    selectedStickerId = null;
    renderAll();
    transitionScene(views.share, views.studio, () => {
      setPanel("text");
      safeCreateIcons();
    });
  }

  function parseInitialHash() {
    const hash = window.location.hash;
    if (!hash.startsWith("#card=")) return false;
    try {
      const json = decodeBase64Url(hash.slice(6));
      state = validateState(JSON.parse(json));
      renderAll();
      views.opening.hidden = true;
      views.studio.hidden = true;
      views.share.hidden = false;
      showRecipientView({ preview: true });
      openedFromHash = true;
      return true;
    } catch (error) {
      clearHashSafely();
      showToast("这张贺卡的链接不完整，已返回制作台");
      return false;
    }
  }

  async function parseInitialRoute() {
    if (parseInitialHash()) return true;

    const match = window.location.pathname.match(/^\/c\/([A-Za-z0-9_-]{8,64})\/?$/);
    if (!match) return false;

    try {
      const meta = await requestJson(`/api/cards/${encodeURIComponent(match[1])}`);
      remoteCard = {
        id: meta.id,
        url: `${window.location.origin}/c/${meta.id}`,
        deliveryAt: meta.deliveryAt,
        locked: Boolean(meta.locked),
        meta,
      };
      state = stateFromRemoteMeta(meta);
      renderAll();
      views.opening.hidden = true;
      views.studio.hidden = true;
      views.share.hidden = false;
      showRecipientView();
      openedFromHash = true;
      return true;
    } catch (error) {
      clearHashSafely();
      showToast(
        error.status === 404
          ? "没有找到这张贺卡，已返回制作台"
          : "暂时无法打开这张贺卡，已返回制作台"
      );
      return false;
    }
  }

  function createSnow() {
    const count = window.matchMedia("(max-width: 760px)").matches ? 16 : 30;
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.setProperty("--flake-size", `${1.5 + Math.random() * 3}px`);
      flake.style.setProperty("--flake-duration", `${12 + Math.random() * 16}s`);
      flake.style.setProperty("--flake-delay", `${Math.random() * -28}s`);
      flake.style.setProperty("--flake-drift", `${-30 + Math.random() * 70}px`);
      flake.style.setProperty("--flake-opacity", `${0.18 + Math.random() * 0.4}`);
      fragment.append(flake);
    }
    els.snowfield.append(fragment);
  }

  function bindEvents() {
    document.querySelectorAll(".start-trigger").forEach((button) => {
      button.addEventListener("click", beginOpening);
    });

    document.querySelectorAll(".tool-button").forEach((button) => {
      button.addEventListener("click", () => {
        setPanel(button.dataset.panel);
        playChime(294, 0.018);
      });
    });

    els.inspectorToggle.addEventListener("click", () => {
      const collapsed = els.inspector.classList.toggle("is-collapsed");
      els.inspectorToggle.setAttribute("aria-label", collapsed ? "展开编辑面板" : "收起编辑面板");
    });

    els.templateGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-template]");
      if (button) setTemplate(button.dataset.template, true);
    });

    els.recipientInput.addEventListener("input", () => syncTextFromPanel("recipient"));
    els.messageInput.addEventListener("input", () => syncTextFromPanel("message"));
    els.signatureInput.addEventListener("input", () => syncTextFromPanel("signature"));

    [els.recipientDisplay, els.messageDisplay, els.signatureDisplay].forEach((element) => {
      element.addEventListener("input", () => syncTextFromCard(element.dataset.field, element));
      element.addEventListener("blur", () => {
        const field = element.dataset.field;
        if (field === "recipient") {
          state.recipient = state.recipient.replace(/\n/g, " ").trim() || "你";
        }
        if (field === "signature") {
          state.signature = state.signature.trim();
        }
        renderCard();
      });
      element.addEventListener("keydown", (event) => {
        if (element.dataset.field !== "message" && event.key === "Enter") {
          event.preventDefault();
          element.blur();
        }
      });
    });

    document.querySelectorAll("[data-font]").forEach((button) => {
      button.addEventListener("click", () => {
        state.font = button.dataset.font;
        renderCard();
        renderSelections();
      });
    });

    document.querySelectorAll("[data-paper]").forEach((button) => {
      button.addEventListener("click", () => {
        state.paper = button.dataset.paper;
        renderCard();
        renderSelections();
        playChime(247, 0.018);
      });
    });

    document.querySelectorAll("[data-ink]").forEach((button) => {
      button.addEventListener("click", () => {
        state.ink = button.dataset.ink;
        renderCard();
        renderSelections();
      });
    });

    els.stickerPalette.addEventListener("click", (event) => {
      const button = event.target.closest("[data-sticker]");
      if (button) addSticker(button.dataset.sticker);
    });

    els.cardStickers.addEventListener("click", (event) => {
      const sticker = event.target.closest(".sticker");
      if (sticker) selectSticker(sticker.dataset.stickerId);
    });
    els.cardStickers.addEventListener("pointerdown", handleStickerPointerDown);

    els.stickerSize.addEventListener("input", () => {
      updateSelectedSticker({ size: Number(els.stickerSize.value) });
    });
    els.layerBack.addEventListener("click", () => moveStickerLayer("back"));
    els.layerFront.addEventListener("click", () => moveStickerLayer("front"));
    els.deleteSticker.addEventListener("click", removeSelectedSticker);

    els.soundToggle.addEventListener("click", toggleSound);
    els.flipToggle.addEventListener("click", toggleCardCover);
    els.cardPerspective.addEventListener("pointermove", handleCardTilt);
    els.cardPerspective.addEventListener("pointerleave", resetCardTilt);
    els.cardPerspective.addEventListener("click", (event) => {
      if (els.cardObject.classList.contains("show-cover") && !event.target.closest(".sticker")) {
        toggleCardCover();
      }
    });

    [els.sealButton, ...document.querySelectorAll('[data-step="seal"], [data-step="send"]')].forEach(
      (button) => {
        button.addEventListener("click", startPacking);
      }
    );

    document.querySelectorAll("[data-close-delivery]").forEach((button) => {
      button.addEventListener("click", closeDeliveryModal);
    });

    document.querySelectorAll('input[name="delivery"]').forEach((input) => {
      input.addEventListener("change", () => {
        if (input.checked) setDelivery(input.value);
      });
    });

    els.customDateInput.addEventListener("change", () => {
      state.customDate = els.customDateInput.value;
      renderDeliverySummary();
    });

    els.recipientEmailInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        generateShareLink();
      }
    });

    els.generateShareButton.addEventListener("click", generateShareLink);
    document.querySelector("#copyLinkButton").addEventListener("click", copyShareLink);
    document.querySelector("#backToEditButton").addEventListener("click", () => {
      closeDeliveryModal();
      clearHashSafely();
    });
    els.openSharePreviewButton.addEventListener("click", () => {
      closeDeliveryModal();
      showRecipientView({ animate: true, preview: true });
    });

    els.shareEnvelopeButton.addEventListener("click", revealSharedCard);
    document.querySelector("#writeBackButton").addEventListener("click", returnToStudioFromShare);
    document.querySelector("#copyShareAgainButton").addEventListener("click", async () => {
      const copied = await copyText(buildShareUrl());
      showToast(copied ? "这张贺卡的链接已复制" : "复制失败，请从地址栏复制链接");
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !els.deliveryModal.hidden) {
        closeDeliveryModal();
      }
      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedStickerId &&
        !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName) &&
        !document.activeElement.isContentEditable
      ) {
        event.preventDefault();
        removeSelectedSticker();
      }
    });
  }

  async function init() {
    createSnow();
    renderTemplateGrid();
    bindEvents();
    renderAll();
    setStudioMode("cover");
    syncDeliveryFields();
    safeCreateIcons();
    await parseInitialRoute();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
