(() => {
  "use strict";

  const PRODUCTION_API_BASE_URL = "https://zmyydshd.cc.cd";
  let API_BASE_URL = PRODUCTION_API_BASE_URL;

  function getConfiguredApiBaseUrl() {
    const configured = document
      .querySelector('meta[name="winter-post-api-base"]')
      ?.getAttribute("content")
      ?.trim();
    if (configured) return configured.replace(/\/+$/, "");

    if (["127.0.0.1", "localhost", "::1", "[::1]"].includes(window.location.hostname)) {
      return window.location.origin;
    }
    return "";
  }

  async function resolveApiBaseUrl() {
    const configured = getConfiguredApiBaseUrl();
    if (configured) return configured;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch(`${window.location.origin}/api/health`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller.signal,
      });
      const payload = response.ok ? await response.json() : null;
      if (payload?.storage === "mysql") return window.location.origin;
    } catch (error) {
      // A separate API is the normal production fallback.
    } finally {
      window.clearTimeout(timeout);
    }
    return PRODUCTION_API_BASE_URL;
  }

  function apiUrl(path) {
    return new URL(path, `${API_BASE_URL}/`).toString();
  }

  const TEMPLATES = [
    {
      id: "evergreen",
      name: "冬青金夜",
      note: "古典插画 · 松风与星芒",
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
      note: "古典插画 · 雪夜橱窗",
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
      note: "古典插画 · 蓝紫雪山",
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
      note: "旧时花笺 · 博物馆藏",
      image: "/assets/card-vintage.jpg",
      color: "#343a1f",
      coverKicker: "BEST WISHES · 1900",
      coverTitle: "BEST\nWISHES",
      coverSubtitle: "穿过旧时光的祝福",
      position: "center",
    },
    {
      id: "noel",
      name: "鎏金圣诞",
      note: "艺术纸 · 金色星芒",
      color: "#092d27",
      background:
        "radial-gradient(circle at 50% 40%, rgba(244, 207, 128, .82) 0 1.2%, transparent 1.7%), radial-gradient(circle at 50% 40%, rgba(212, 167, 79, .18) 0 18%, transparent 41%), conic-gradient(from 22.5deg at 50% 40%, transparent 0 10deg, rgba(216, 176, 94, .28) 11deg 12deg, transparent 13deg 30deg), linear-gradient(150deg, #041c18, #0b4a3e 58%, #082f29)",
      coverKicker: "THE GOLDEN HOUR · NO. 01",
      coverTitle: "NOEL\nEN OR",
      coverSubtitle: "愿金色钟声落在你的窗前",
    },
    {
      id: "aurora",
      name: "极光来信",
      note: "艺术纸 · 流动极光",
      color: "#123f46",
      background:
        "radial-gradient(ellipse at 18% 82%, rgba(101, 221, 181, .54), transparent 42%), radial-gradient(ellipse at 84% 28%, rgba(112, 145, 225, .58), transparent 46%), linear-gradient(145deg, #071b2a, #114f55 62%, #102c3e)",
      coverKicker: "LETTERS UNDER THE AURORA",
      coverTitle: "A SKY\nFULL OF WISHES",
      coverSubtitle: "把北方的光，寄给南方的你",
    },
    {
      id: "alabaster",
      name: "瓷白火漆",
      note: "极简纸 · 朱砂火漆",
      color: "#ece9df",
      background:
        "radial-gradient(circle at 72% 72%, #8e2430 0 4.5%, #6e1824 4.8% 7%, transparent 7.3%), linear-gradient(115deg, transparent 0 67%, rgba(126, 103, 69, .13) 67.2% 67.7%, transparent 68%), linear-gradient(150deg, #f8f5ed, #e8e2d6)",
      dark: true,
      coverKicker: "A QUIET NOTE · PRIVATE",
      coverTitle: "WITH\nLOVE",
      coverSubtitle: "所有留白，都写着你的名字",
    },
    {
      id: "deco",
      name: "装饰艺术",
      note: "黑金几何 · 盖茨比式",
      color: "#101922",
      background:
        "linear-gradient(30deg, transparent 47%, rgba(203, 164, 91, .62) 48% 49%, transparent 50%) 0 0 / 42px 42px, linear-gradient(-30deg, transparent 47%, rgba(203, 164, 91, .28) 48% 49%, transparent 50%) 0 0 / 42px 42px, radial-gradient(circle at 50% 38%, rgba(217, 183, 111, .22), transparent 30%), linear-gradient(165deg, #071119, #122b37)",
      coverKicker: "THE ART DECO LETTER",
      coverTitle: "WINTER\nSOIREE",
      coverSubtitle: "敬这一场雪，也敬与你相遇",
    },
    {
      id: "camellia",
      name: "山茶夜宴",
      note: "绛红丝绒 · 山茶盛放",
      color: "#561c28",
      background:
        "radial-gradient(circle at 20% 20%, rgba(225, 150, 143, .78) 0 2%, transparent 2.5%), radial-gradient(circle at 25% 26%, rgba(187, 83, 91, .65) 0 4%, transparent 4.5%), radial-gradient(circle at 72% 78%, rgba(213, 131, 128, .55) 0 3%, transparent 3.5%), radial-gradient(circle at 70% 74%, rgba(152, 46, 58, .7) 0 7%, transparent 7.5%), linear-gradient(145deg, #2c0d16, #6a202e 60%, #38111b)",
      coverKicker: "A CAMELLIA FOR YOU",
      coverTitle: "TENDER\nNOCTURNE",
      coverSubtitle: "等一场雪，也等一句晚安",
    },
    {
      id: "frost",
      name: "霜晶博物馆",
      note: "银蓝晶体 · 冷调高光",
      color: "#b9cbd0",
      background:
        "linear-gradient(45deg, transparent 47%, rgba(255, 255, 255, .7) 48% 49%, transparent 50%) 0 0 / 46px 46px, linear-gradient(-45deg, transparent 47%, rgba(75, 110, 122, .28) 48% 49%, transparent 50%) 0 0 / 46px 46px, radial-gradient(circle at 50% 42%, rgba(255, 255, 255, .92), transparent 18%), linear-gradient(145deg, #dce8e8, #91adb4)",
      dark: true,
      coverKicker: "MUSEUM OF FROST · 12",
      coverTitle: "CRYSTAL\nMEMORY",
      coverSubtitle: "把易碎的瞬间，珍藏成永恒",
    },
    {
      id: "archive",
      name: "旧邮局",
      note: "档案纸 · 墨绿邮戳",
      color: "#d8c9aa",
      background:
        "radial-gradient(circle at 76% 24%, transparent 0 8%, rgba(50, 83, 63, .72) 8.3% 8.8%, transparent 9.1% 12%, rgba(50, 83, 63, .42) 12.3% 12.6%, transparent 13%), repeating-linear-gradient(0deg, transparent 0 4px, rgba(87, 64, 36, .035) 5px), linear-gradient(145deg, #eadfc9, #c9b88f)",
      dark: true,
      coverKicker: "POSTE RESTANTE · 1927",
      coverTitle: "A LETTER\nFOR YOU",
      coverSubtitle: "见字如面，展信舒颜",
    },
    {
      id: "midnight",
      name: "午夜蓝调",
      note: "丝绒蓝 · 银色月桂",
      color: "#101a31",
      background:
        "radial-gradient(ellipse at 72% 24%, rgba(214, 225, 255, .34), transparent 24%), radial-gradient(circle at 23% 72%, rgba(184, 151, 91, .32) 0 1px, transparent 1.7px), radial-gradient(circle at 82% 66%, rgba(255, 255, 255, .7) 0 1px, transparent 1.6px), linear-gradient(145deg, #070d1d, #172746 58%, #0c1730)",
      coverKicker: "THE MIDNIGHT EDITION · 2026",
      coverTitle: "BENEATH\nTHE STARS",
      coverSubtitle: "把最安静的思念，留给最亮的星",
    },
  ];

  const PAPER_COLORS = {
    ivory: "#f1e8d6",
    snow: "#e9e8df",
    sage: "#dce1d2",
    blush: "#ead7cf",
    porcelain: "#f5f2e9",
    midnight: "#263842",
  };

  const INK_COLORS = {
    forest: { color: "#174438", rgb: "23, 68, 56", onDark: "#d8e9dd", onDarkRgb: "216, 233, 221" },
    ink: { color: "#171918", rgb: "23, 25, 24", onDark: "#f2eee4", onDarkRgb: "242, 238, 228" },
    wine: { color: "#7c2430", rgb: "124, 36, 48", onDark: "#f4c8ca", onDarkRgb: "244, 200, 202" },
    sepia: { color: "#715036", rgb: "113, 80, 54", onDark: "#efd6b5", onDarkRgb: "239, 214, 181" },
    cobalt: { color: "#244b78", rgb: "36, 75, 120", onDark: "#c8dcff", onDarkRgb: "200, 220, 255" },
    plum: { color: "#5d314e", rgb: "93, 49, 78", onDark: "#f0c9e3", onDarkRgb: "240, 201, 227" },
  };

  const DARK_PAPERS = new Set(["midnight"]);
  const TEXTURES = new Set(["linen", "fiber", "smooth"]);
  const MESSAGE_ALIGNS = new Set(["left", "center"]);
  const COVER_ALIGNS = new Set(["left", "center", "right"]);

  const STICKER_TONES = {
    gold: "#b9893f",
    silver: "#aeb8bd",
    rose: "#b97778",
    ruby: "#8d2834",
  };

  const STICKER_META = {
    holly: { name: "冬青鎏金", tone: "gold" },
    "wax-seal": { name: "火漆徽记", tone: "ruby" },
    laurel: { name: "月桂冠", tone: "gold" },
    orbit: { name: "星轨", tone: "silver" },
    camellia: { name: "山茶花", tone: "rose" },
    ribbon: { name: "缎带结", tone: "ruby" },
    postmark: { name: "旧邮戳", tone: "gold" },
    frost: { name: "霜晶", tone: "silver" },
    moon: { name: "月相", tone: "gold" },
    deco: { name: "装饰艺术", tone: "gold" },
    stamp: { name: "珍藏邮票", tone: "rose" },
    crest: { name: "私人纹章", tone: "gold" },
  };

  const MUSIC_TRACKS = {
    snow: { name: "雪落琴房", note: "清透钢琴 · 安静缓慢" },
    hearth: { name: "壁炉暖章", note: "木质弦乐 · 温暖松弛" },
    starlight: { name: "星光八音盒", note: "纤细钟琴 · 梦境闪烁" },
  };

  const PANEL_META = {
    templates: ["01 · COVER", "选择封面"],
    text: ["02 · WORDS", "写下想说的话"],
    stickers: ["03 · DETAILS", "添加收藏级纹章"],
    paper: ["04 · PAPER", "纸色与水墨"],
    music: ["05 · SOUND", "选择随信配乐"],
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
    texture: "linen",
    coverKicker: "",
    coverTitle: "",
    coverSubtitle: "",
    coverAlign: "left",
    messageAlign: "left",
    music: "snow",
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
    coverKickerInput: document.querySelector("#coverKickerInput"),
    coverTitleInput: document.querySelector("#coverTitleInput"),
    coverSubtitleInput: document.querySelector("#coverSubtitleInput"),
    templateGrid: document.querySelector("#templateGrid"),
    stickerPalette: document.querySelector("#stickerPalette"),
    cardStickers: document.querySelector("#cardStickers"),
    stickerControls: document.querySelector("#stickerControls"),
    selectedStickerName: document.querySelector("#selectedStickerName"),
    stickerSize: document.querySelector("#stickerSize"),
    stickerRotation: document.querySelector("#stickerRotation"),
    stickerToneOptions: document.querySelector("#stickerToneOptions"),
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
    shareMusicName: document.querySelector("#shareMusicName"),
    recipientMusicToggle: document.querySelector("#recipientMusicToggle"),
    sharedCardHost: document.querySelector("#sharedCardHost"),
    deliveryNote: document.querySelector("#deliveryNote"),
    deliveryResultTitle: document.querySelector("#deliveryResultTitle"),
    toast: document.querySelector("#toast"),
    snowfield: document.querySelector("#snowfield"),
    runtimeError: document.querySelector("#runtimeError"),
    selectedMusicName: document.querySelector("#selectedMusicName"),
  };

  let state = createDefaultState();
  let selectedStickerId = null;
  let openedFromHash = false;
  let soundEnabled = false;
  let recipientMusicEnabled = true;
  let audioContext = null;
  let musicBus = null;
  let musicTimer = null;
  let musicStep = 0;
  let activeMusicId = null;
  let toastTimer = null;
  let packingTimer = null;
  let sceneBusy = false;
  let deliveryDates = getDeliveryDates();
  let remoteCard = null;
  let shareRequestPending = false;
  let shareRevealPending = false;
  let remoteLockTimer = null;
  let stickerMovedDuringPointer = false;

  function createDefaultState() {
    return {
      ...DEFAULT_STATE,
      stickers: DEFAULT_STATE.stickers.map((sticker) => ({ ...sticker })),
    };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(object, key);
  }

  function renderMultiline(element, value) {
    element.replaceChildren();
    String(value)
      .split(/\r?\n/)
      .forEach((line, index, lines) => {
        if (index > 0) element.append(document.createElement("br"));
        element.append(document.createTextNode(line));
      });
  }

  function getStickerMarkup(iconName) {
    const common =
      'viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
    const marks = {
      holly: `<svg ${common}><path d="M50 72C38 60 27 43 30 24c14 2 27 14 25 30"/><path d="M51 72c8-13 18-28 12-45-13 1-25 16-17 31"/><path d="M48 71c-13-4-26 0-34 9"/><circle cx="63" cy="68" r="5" fill="currentColor" stroke="none"/><circle cx="71" cy="61" r="4" fill="currentColor" stroke="none"/><path d="M49 76v12"/></svg>`,
      "wax-seal": `<svg ${common}><path d="M35 47c0-9 7-16 15-16s15 7 15 16c8 4 13 10 10 18-4 10-14 14-25 14s-21-4-25-14c-3-8 2-14 10-18Z" fill="currentColor" fill-opacity=".13"/><circle cx="50" cy="56" r="17"/><path d="m50 44 3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z" fill="currentColor" stroke="none"/><path d="M32 79c-2 6 1 10 5 12m31-12c2 6-1 10-5 12"/></svg>`,
      laurel: `<svg ${common}><path d="M50 80V33"/><path d="M49 67c-15 1-24-7-27-18 13-2 23 4 27 14"/><path d="M49 53C36 51 30 42 31 31c12 1 20 9 20 18"/><path d="M51 66c15 1 24-7 27-18-13-2-23 4-27 14"/><path d="M51 53c13-2 19-11 18-22-12 1-20 9-20 18"/><path d="M42 80h16"/><path d="m50 24-4 7h8l-4-7Z" fill="currentColor" stroke="none"/></svg>`,
      orbit: `<svg ${common}><ellipse cx="50" cy="51" rx="37" ry="18" transform="rotate(-25 50 51)"/><ellipse cx="50" cy="51" rx="34" ry="13" transform="rotate(38 50 51)" stroke-dasharray="2 5"/><circle cx="50" cy="51" r="5" fill="currentColor" stroke="none"/><circle cx="80" cy="30" r="2.5" fill="currentColor" stroke="none"/><path d="m21 76 1.5 4.5L27 82l-4.5 1.5L21 88l-1.5-4.5L15 82l4.5-1.5L21 76Z" fill="currentColor" stroke="none"/></svg>`,
      camellia: `<svg ${common}><path d="M50 50c-14-5-18-17-12-25 7-10 21-6 22 6 4-11 18-15 25-5 6 9-2 20-16 24 14 2 23 12 17 22-6 9-19 4-24-5-2 12-16 17-23 7-6-9 0-19 11-24Z"/><circle cx="50" cy="50" r="7" fill="currentColor" fill-opacity=".28"/><path d="M50 57c2 10 1 20-4 29m5-18c7 3 13 8 17 15"/></svg>`,
      ribbon: `<svg ${common}><path d="M47 50C36 35 18 31 15 43c-3 13 17 21 32 7Z"/><path d="M53 50c11-15 29-19 32-7 3 13-17 21-32 7Z"/><circle cx="50" cy="50" r="8" fill="currentColor" fill-opacity=".24"/><path d="M44 57 32 86l18-8 18 8-12-29"/><path d="M32 86 26 75m42 11 6-11"/></svg>`,
      postmark: `<svg ${common}><circle cx="43" cy="48" r="28"/><circle cx="43" cy="48" r="22" stroke-dasharray="3 3"/><path d="M31 49h24M43 36v24"/><path d="M70 39c10-3 17-1 23 3M73 47c8-2 14 0 19 3M76 55c6-1 11 1 15 3"/><path d="M33 67c5 4 10 7 17 8"/></svg>`,
      frost: `<svg ${common}><path d="M50 15v70M20 32l60 36M80 32 20 68"/><path d="m50 15-8 8m8-8 8 8M50 85l-8-8m8 8 8-8M20 32l11 1m-11-1 3-10m57 10-11 1m11-1-3-10M80 68l-11-1m11 1-3 10M20 68l11-1m-11 1 3 10"/><circle cx="50" cy="50" r="5" fill="currentColor" stroke="none"/></svg>`,
      moon: `<svg ${common}><path d="M59 18c-16 5-25 21-20 37 4 13 16 21 30 20-8 9-21 13-33 9-17-6-26-24-20-41 5-15 25-26 43-25Z" fill="currentColor" fill-opacity=".13"/><circle cx="76" cy="30" r="3" fill="currentColor" stroke="none"/><path d="m82 49 1.5 4.5L88 55l-4.5 1.5L82 61l-1.5-4.5L76 55l4.5-1.5L82 49Zm-18 27 1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3Z" fill="currentColor" stroke="none"/></svg>`,
      deco: `<svg ${common}><path d="M50 17 79 50 50 83 21 50 50 17Z"/><path d="M50 25 71 50 50 75 29 50 50 25Z" stroke-opacity=".65"/><path d="M21 50h58M50 17v66M30 30l40 40M70 30 30 70"/><circle cx="50" cy="50" r="7" fill="currentColor" fill-opacity=".3"/><path d="M50 8v10m0 64v10M8 50h10m64 0h10"/></svg>`,
      stamp: `<svg ${common}><path d="M23 20h54v60H23z" stroke-dasharray="4 3"/><path d="M30 27h40v46H30z"/><path d="m50 35 4 12 12 4-12 4-4 12-4-12-12-4 12-4 4-12Z" fill="currentColor" stroke="none"/><path d="M27 74c15-9 31-9 46 0" stroke-opacity=".55"/></svg>`,
      crest: `<svg ${common}><path d="M50 14 78 25v23c0 19-12 31-28 39-16-8-28-20-28-39V25l28-11Z"/><path d="M50 23 69 31v17c0 13-8 21-19 28-11-7-19-15-19-28V31l19-8Z" stroke-opacity=".62"/><path d="m50 32 4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1 4-10Z" fill="currentColor" stroke="none"/><path d="M39 82h22"/></svg>`,
    };
    return marks[iconName] || marks.laurel;
  }

  function getStickerColor(sticker) {
    return STICKER_TONES[sticker.tone] || STICKER_TONES[STICKER_META[sticker.icon]?.tone] || STICKER_TONES.gold;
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

  function showRuntimeError() {
    if (els.runtimeError) els.runtimeError.hidden = false;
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
      thumb.className = `template-thumb template-art--${template.id}`;
      if (template.image) {
        thumb.style.backgroundImage = `url("${template.image}")`;
        thumb.style.backgroundPosition = template.position;
      } else {
        thumb.style.backgroundImage = template.background;
      }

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

      const edition = document.createElement("span");
      edition.className = "template-edition";
      edition.textContent = `NO. ${String(TEMPLATES.indexOf(template) + 1).padStart(2, "0")}`;

      thumb.append(edition, thumbLabel);
      button.append(thumb, caption);
      els.templateGrid.append(button);
    });
  }

  function renderStickerGrid() {
    els.stickerPalette.replaceChildren();

    Object.entries(STICKER_META).forEach(([iconName, meta]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.sticker = iconName;
      button.setAttribute("aria-label", `添加${meta.name}贴纸`);
      button.title = meta.name;
      button.innerHTML = `
        <span class="sticker-palette-art" aria-hidden="true">${getStickerMarkup(iconName)}</span>
        <span>${meta.name}</span>
      `;
      els.stickerPalette.append(button);
    });
  }

  function getCoverCopy(template) {
    return {
      kicker: state.coverKicker.trim() || template.coverKicker,
      title: state.coverTitle.trim() || template.coverTitle,
      subtitle: state.coverSubtitle.trim() || template.coverSubtitle,
    };
  }

  function getInkTheme() {
    const theme = INK_COLORS[state.ink] || INK_COLORS.forest;
    if (!DARK_PAPERS.has(state.paper)) {
      return { color: theme.color, rgb: theme.rgb };
    }
    return {
      color: theme.onDark || "#f2eee4",
      rgb: theme.onDarkRgb || "242, 238, 228",
    };
  }

  function renderCard() {
    const template = getCurrentTemplate();
    els.cardObject.dataset.template = template.id;
    els.cardObject.dataset.font = state.font;
    els.cardObject.dataset.coverAlign = state.coverAlign;
    els.cardObject.dataset.messageAlign = state.messageAlign;
    els.cardObject.classList.toggle("has-dark-cover", Boolean(template.dark));

    els.coverArt.style.backgroundColor = template.color;
    els.coverArt.style.backgroundImage = template.image
      ? `url("${template.image}")`
      : template.background;
    els.coverArt.style.backgroundPosition = template.position || "center";
    els.closedCoverArt.style.backgroundColor = template.color;
    els.closedCoverArt.style.backgroundImage = template.image
      ? `url("${template.image}")`
      : template.background;
    els.closedCoverArt.style.backgroundPosition = template.position || "center";

    const coverCopy = getCoverCopy(template);
    els.coverKicker.textContent = coverCopy.kicker;
    renderMultiline(els.coverTitle, coverCopy.title);
    els.coverSubtitle.textContent = coverCopy.subtitle;
    els.stageTemplateName.textContent = template.name;

    const closedCopy = els.cardObject.querySelector(".closed-card .cover-copy");
    if (closedCopy) {
      closedCopy.children[0].textContent = coverCopy.kicker;
      renderMultiline(closedCopy.children[1], coverCopy.title);
      closedCopy.children[2].textContent = coverCopy.subtitle;
    }

    const rightPage = document.querySelector(".card-right");
    const ink = getInkTheme();
    rightPage.style.backgroundColor = PAPER_COLORS[state.paper];
    rightPage.style.color = ink.color;
    rightPage.style.setProperty("--ink-color", ink.color);
    rightPage.style.setProperty("--ink-rgb", ink.rgb);
    rightPage.dataset.paper = state.paper;
    rightPage.dataset.texture = state.texture;

    const activeElement = document.activeElement;
    if (activeElement !== els.recipientInput) els.recipientInput.value = state.recipient;
    if (activeElement !== els.messageInput) els.messageInput.value = state.message;
    if (activeElement !== els.signatureInput) els.signatureInput.value = state.signature;
    if (activeElement !== els.coverKickerInput) els.coverKickerInput.value = state.coverKicker;
    if (activeElement !== els.coverTitleInput) els.coverTitleInput.value = state.coverTitle;
    if (activeElement !== els.coverSubtitleInput) {
      els.coverSubtitleInput.value = state.coverSubtitle;
    }
    if (activeElement !== els.recipientDisplay) els.recipientDisplay.textContent = state.recipient;
    if (activeElement !== els.messageDisplay) els.messageDisplay.textContent = state.message;
    if (activeElement !== els.signatureDisplay) els.signatureDisplay.textContent = state.signature;
    els.messageCount.textContent = String(state.message.length);

    els.packingCardArt.style.backgroundColor = template.color;
    els.packingCardArt.style.backgroundImage = template.image
      ? `url("${template.image}")`
      : template.background;
    els.packingCardArt.style.backgroundPosition = template.position || "center";
    const music = MUSIC_TRACKS[state.music] || MUSIC_TRACKS.snow;
    els.selectedMusicName.textContent = music.name;
    els.shareMusicName.textContent = music.name;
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

    document.querySelectorAll("[data-texture]").forEach((button) => {
      const selected = button.dataset.texture === state.texture;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });

    document.querySelectorAll("[data-align]").forEach((button) => {
      const selected = button.dataset.align === state.coverAlign;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });

    document.querySelectorAll("[data-message-align]").forEach((button) => {
      const selected = button.dataset.messageAlign === state.messageAlign;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });

    document.querySelectorAll("[data-music]").forEach((button) => {
      const selected = button.dataset.music === state.music;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-checked", String(selected));
    });
  }

  function renderStickerControls() {
    const selected = state.stickers.find((sticker) => sticker.id === selectedStickerId);
    const selectedMeta = selected ? STICKER_META[selected.icon] || null : null;
    const hasSelection = Boolean(selected);
    els.stickerControls.classList.toggle("is-disabled", !hasSelection);
    els.selectedStickerName.textContent = selectedMeta ? selectedMeta.name : "尚未选择";
    els.stickerSize.disabled = !hasSelection;
    els.stickerRotation.disabled = !hasSelection;
    els.layerBack.disabled = !hasSelection;
    els.layerFront.disabled = !hasSelection;
    els.deleteSticker.disabled = !hasSelection;
    if (selected) els.stickerSize.value = String(selected.size);
    if (selected) els.stickerRotation.value = String(selected.rotation || 0);
    document.querySelectorAll("[data-sticker-tone]").forEach((button) => {
      const isSelected = Boolean(
        selected &&
          button.dataset.stickerTone ===
            (selected.tone || selectedMeta?.tone || "gold")
      );
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-checked", String(isSelected));
      button.disabled = !hasSelection;
    });
  }

  function renderStickers() {
    els.cardStickers.replaceChildren();

    state.stickers
      .slice()
      .sort((a, b) => a.z - b.z)
      .forEach((sticker) => {
        const meta = STICKER_META[sticker.icon] || STICKER_META.laurel;
        const element = document.createElement("button");
        element.type = "button";
        element.className = "sticker";
        element.dataset.stickerId = sticker.id;
        element.setAttribute("aria-label", `选择${meta.name}贴纸，可拖动`);
        element.style.left = `${sticker.x}%`;
        element.style.top = `${sticker.y}%`;
        element.style.zIndex = String(sticker.z);
        element.style.setProperty("--sticker-size", `${sticker.size}px`);
        element.style.setProperty("--sticker-color", getStickerColor(sticker));
        element.style.setProperty("--sticker-rotation", `${sticker.rotation || 0}deg`);
        element.classList.toggle("is-selected", sticker.id === selectedStickerId);
        element.innerHTML = getStickerMarkup(sticker.icon);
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
    updateRecipientMusicButton();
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
      tone: STICKER_META[iconName].tone,
      rotation: Math.round(Math.random() * 12 - 6),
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
      element.style.setProperty("--sticker-color", getStickerColor(sticker));
      element.style.setProperty("--sticker-rotation", `${sticker.rotation || 0}deg`);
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

  function scheduleMusicTone(context, destination, options) {
    const {
      frequency,
      type = "sine",
      start = context.currentTime,
      duration = 1.2,
      volume = 0.035,
      detune = 0,
    } = options;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.detune.setValueAtTime(detune, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  function scheduleMusicStep(trackId, step, context, destination) {
    const now = context.currentTime;
    if (trackId === "hearth") {
      const chords = [
        [130.81, 164.81, 196.0],
        [110.0, 146.83, 174.61],
        [98.0, 130.81, 164.81],
        [116.54, 146.83, 196.0],
      ];
      const chord = chords[step % chords.length];
      chord.forEach((frequency, index) => {
        scheduleMusicTone(context, destination, {
          frequency,
          type: index === 0 ? "triangle" : "sine",
          duration: 4.4,
          volume: 0.018,
          detune: index * 2 - 2,
          start: now + index * 0.04,
        });
      });
      return;
    }

    if (trackId === "starlight") {
      const notes = [1046.5, 1318.51, 1567.98, 1396.91, 1174.66, 1567.98, 2093, 1760];
      const frequency = notes[step % notes.length];
      scheduleMusicTone(context, destination, {
        frequency,
        type: "sine",
        duration: 1.35,
        volume: 0.026,
        start: now,
      });
      if (step % 4 === 0) {
        scheduleMusicTone(context, destination, {
          frequency: frequency / 2,
          type: "triangle",
          duration: 2.2,
          volume: 0.009,
          start: now + 0.08,
        });
      }
      return;
    }

    const melody = [392, 493.88, 587.33, 493.88, 440, 523.25, 659.25, 523.25];
    const frequency = melody[step % melody.length];
    scheduleMusicTone(context, destination, {
      frequency,
      type: "triangle",
      duration: 1.7,
      volume: 0.021,
      start: now,
    });
    if (step % 2 === 0) {
      scheduleMusicTone(context, destination, {
        frequency: frequency / 2,
        type: "sine",
        duration: 2.6,
        volume: 0.012,
        start: now + 0.04,
      });
    }
  }

  function stopBackgroundMusic() {
    window.clearInterval(musicTimer);
    musicTimer = null;
    activeMusicId = null;
    musicStep = 0;
    if (!musicBus) return;
    const previousBus = musicBus;
    musicBus = null;
    const now = previousBus.context.currentTime;
    try {
      previousBus.gain.gain.cancelScheduledValues(now);
      previousBus.gain.gain.setValueAtTime(Math.max(previousBus.gain.gain.value, 0.0001), now);
      previousBus.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      window.setTimeout(() => previousBus.gain.disconnect(), 700);
    } catch (error) {
      previousBus.gain.disconnect();
    }
  }

  function startBackgroundMusic(trackId = state.music) {
    if (!MUSIC_TRACKS[trackId]) return;
    stopBackgroundMusic();
    const context = getAudioContext();
    if (!context) {
      showToast("当前浏览器无法播放背景音乐");
      return;
    }

    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.8, context.currentTime + 1.2);
    gain.connect(context.destination);
    musicBus = { context, gain };
    activeMusicId = trackId;
    musicStep = 0;

    const advance = () => {
      if (!musicBus || activeMusicId !== trackId) return;
      scheduleMusicStep(trackId, musicStep, musicBus.context, musicBus.gain);
      musicStep += 1;
    };

    advance();
    const interval = trackId === "starlight" ? 620 : trackId === "hearth" ? 1450 : 920;
    musicTimer = window.setInterval(advance, interval);
  }

  function updateRecipientMusicButton() {
    if (!els.recipientMusicToggle) return;
    els.recipientMusicToggle.classList.toggle("is-muted", !recipientMusicEnabled);
    els.recipientMusicToggle.setAttribute("aria-pressed", String(recipientMusicEnabled));
    els.recipientMusicToggle.setAttribute(
      "aria-label",
      recipientMusicEnabled ? "关闭背景音乐" : "开启背景音乐"
    );
    els.recipientMusicToggle.innerHTML = `<i data-lucide="${
      recipientMusicEnabled ? "music-2" : "volume-x"
    }" aria-hidden="true"></i>`;
    safeCreateIcons();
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
      startBackgroundMusic(state.music);
      showToast("声音已开启");
    } else {
      stopBackgroundMusic();
      showToast("声音已关闭");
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
    stopBackgroundMusic();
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
      tx: state.texture,
      ck: state.coverKicker.trim(),
      ct: state.coverTitle.trim(),
      cs: state.coverSubtitle.trim(),
      ca: state.coverAlign,
      ma: state.messageAlign,
      mu: state.music,
      d: state.delivery,
      dd: state.customDate,
      st: state.stickers.map((sticker) => ({
        i: sticker.icon,
        x: sticker.x,
        y: sticker.y,
        s: sticker.size,
        z: sticker.z,
        tone: sticker.tone,
        rot: sticker.rotation || 0,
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
    if (hasOwn(PAPER_COLORS, input.p)) next.paper = input.p;
    if (hasOwn(INK_COLORS, input.i)) next.ink = input.i;
    if (TEXTURES.has(input.tx)) next.texture = input.tx;
    if (typeof input.ck === "string") next.coverKicker = input.ck.slice(0, 32);
    if (typeof input.ct === "string") next.coverTitle = input.ct.slice(0, 48);
    if (typeof input.cs === "string") next.coverSubtitle = input.cs.slice(0, 36);
    if (COVER_ALIGNS.has(input.ca)) next.coverAlign = input.ca;
    if (MESSAGE_ALIGNS.has(input.ma)) next.messageAlign = input.ma;
    if (hasOwn(MUSIC_TRACKS, input.mu)) next.music = input.mu;
    if (["now", "eve", "xmas", "custom"].includes(input.d)) next.delivery = input.d;
    if (typeof input.dd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.dd)) {
      next.customDate = input.dd;
    }

    if (Array.isArray(input.st)) {
      next.stickers = input.st
        .filter((sticker) => sticker && hasOwn(STICKER_META, sticker.i))
        .slice(0, 20)
        .map((sticker, index) => ({
          id: `shared-${index}-${Math.round(Math.random() * 1000)}`,
          icon: sticker.i,
          x: clamp(Number(sticker.x) || 50, 4, 96),
          y: clamp(Number(sticker.y) || 50, 4, 96),
          size: clamp(Number(sticker.s) || 48, 24, 110),
          z: Number.isFinite(Number(sticker.z)) ? Number(sticker.z) : index + 1,
          tone: hasOwn(STICKER_TONES, sticker.tone)
            ? sticker.tone
            : STICKER_META[sticker.i].tone,
          rotation: clamp(Number(sticker.rot) || 0, -180, 180),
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
        emailStatus: card.emailStatus || (card.emailSent ? "sent" : "failed"),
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
      if (card.emailSent) {
        els.deliveryResultTitle.textContent = "邮件已交给邮局。";
        els.resultCopy.textContent =
          `邮件已发送至 ${card.emailTo}。如果收件箱里没看到，请让收件人检查垃圾邮件。${deliveryCopy}`;
        playChime(659, 0.04);
      } else {
        els.deliveryResultTitle.textContent = "贺卡已保存，邮件暂未送达。";
        els.resultCopy.textContent =
          "邮件服务器没有确认接收。请先复制下方链接直接发送，管理员可在后台查看原因并重发。";
      }
      safeCreateIcons();
    } catch (error) {
      showToast(
        error.status === 413
          ? "这张贺卡的内容太长了，请精简后再试"
          : error instanceof TypeError
            ? "网络连接中断，请刷新页面后重试"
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
    const presentation =
      meta && meta.presentation && typeof meta.presentation === "object"
        ? meta.presentation
        : {};
    return validateState({
      v: 1,
      t: meta.template,
      r: meta.recipient,
      s: meta.sender,
      d: meta.delivery,
      dd: meta.customDate,
      f: presentation.font,
      p: presentation.paper,
      i: presentation.ink,
      tx: presentation.texture,
      ck: presentation.coverKicker,
      ct: presentation.coverTitle,
      cs: presentation.coverSubtitle,
      ca: presentation.coverAlign,
      ma: presentation.messageAlign,
      mu: presentation.music,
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

    stopBackgroundMusic();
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
    updateRecipientMusicButton();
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

    if (recipientMusicEnabled) startBackgroundMusic(state.music);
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
      if (els.revealedShare.hidden) stopBackgroundMusic();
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
    stopBackgroundMusic();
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
    els.coverKickerInput.addEventListener("input", () => {
      state.coverKicker = els.coverKickerInput.value;
      renderCard();
    });
    els.coverTitleInput.addEventListener("input", () => {
      state.coverTitle = els.coverTitleInput.value;
      renderCard();
    });
    els.coverSubtitleInput.addEventListener("input", () => {
      state.coverSubtitle = els.coverSubtitleInput.value;
      renderCard();
    });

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

    document.querySelectorAll("[data-align]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!COVER_ALIGNS.has(button.dataset.align)) return;
        state.coverAlign = button.dataset.align;
        renderCard();
        renderSelections();
      });
    });

    document.querySelectorAll("[data-message-align]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!MESSAGE_ALIGNS.has(button.dataset.messageAlign)) return;
        state.messageAlign = button.dataset.messageAlign;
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

    document.querySelectorAll("[data-texture]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!TEXTURES.has(button.dataset.texture)) return;
        state.texture = button.dataset.texture;
        renderCard();
        renderSelections();
      });
    });

    document.querySelectorAll("[data-music]").forEach((button) => {
      button.addEventListener("click", () => {
        if (!hasOwn(MUSIC_TRACKS, button.dataset.music)) return;
        state.music = button.dataset.music;
        renderCard();
        renderSelections();
        if (soundEnabled) startBackgroundMusic(state.music);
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
    els.stickerRotation.addEventListener("input", () => {
      updateSelectedSticker({ rotation: Number(els.stickerRotation.value) });
    });
    els.stickerToneOptions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-sticker-tone]");
      if (!button || !hasOwn(STICKER_TONES, button.dataset.stickerTone)) return;
      updateSelectedSticker({ tone: button.dataset.stickerTone });
      renderStickerControls();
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
    els.recipientMusicToggle.addEventListener("click", () => {
      recipientMusicEnabled = !recipientMusicEnabled;
      updateRecipientMusicButton();
      if (recipientMusicEnabled) {
        startBackgroundMusic(state.music);
      } else {
        stopBackgroundMusic();
      }
    });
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
    API_BASE_URL = await resolveApiBaseUrl();
    createSnow();
    renderTemplateGrid();
    renderStickerGrid();
    bindEvents();
    renderAll();
    setStudioMode("cover");
    syncDeliveryFields();
    safeCreateIcons();
    await parseInitialRoute();
  }

  window.addEventListener("error", showRuntimeError);
  window.addEventListener("unhandledrejection", showRuntimeError);

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        init().catch((error) => {
          console.error(error);
          showRuntimeError();
        });
      },
      { once: true }
    );
  } else {
    init().catch((error) => {
      console.error(error);
      showRuntimeError();
    });
  }
})();
