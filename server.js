"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const http = require("node:http");
const mysql = require("mysql2/promise");
const nodemailer = require("nodemailer");
const path = require("node:path");
const { URL } = require("node:url");

try {
  process.loadEnvFile?.(path.join(__dirname, ".env"));
} catch (error) {
  if (error.code !== "ENOENT") {
    console.warn("Could not load .env:", error.message);
  }
}

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || "0.0.0.0";
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, "data"));
const DATA_FILE = path.join(DATA_DIR, "cards.json");
const MAX_BODY_BYTES = 64 * 1024;
const SMTP_HOST = process.env.SMTP_HOST || "smtp.qq.com";
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_SECURE = process.env.SMTP_SECURE !== "false";
const SMTP_REQUIRE_TLS = process.env.SMTP_REQUIRE_TLS === "true";
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const MAIL_FROM = process.env.MAIL_FROM || SMTP_USER;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const ADMIN_SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "";
const ADMIN_SESSION_TTL_SECONDS = clamp(
  Number(process.env.ADMIN_SESSION_TTL_SECONDS) || 12 * 60 * 60,
  900,
  7 * 24 * 60 * 60
);
const SERVE_STATIC = process.env.SERVE_STATIC !== "false";
const DATABASE_URL = process.env.DATABASE_URL || process.env.MYSQL_URL || "";
const DB_HOST = process.env.DB_HOST || process.env.MYSQLHOST || "";
const DB_PORT = Number(process.env.DB_PORT || process.env.MYSQLPORT) || 3306;
const DB_NAME = process.env.DB_NAME || process.env.MYSQLDATABASE || "";
const DB_USER = process.env.DB_USER || process.env.MYSQLUSER || "";
const DB_PASSWORD =
  process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD ?? "";
const DB_CONNECTION_LIMIT = clamp(
  Number(process.env.DB_CONNECTION_LIMIT) || 10,
  1,
  50
);
const FRONTEND_ORIGINS = new Set(
  [
    "https://zmyyds.cc.cd",
    "http://127.0.0.1:4173",
    "http://localhost:4173",
    ...(process.env.FRONTEND_ORIGIN || "").split(","),
  ]
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)
);

const TEMPLATES = new Set([
  "evergreen",
  "crimson",
  "glacier",
  "heritage",
  "noel",
  "aurora",
  "alabaster",
  "deco",
  "camellia",
  "frost",
  "archive",
  "midnight",
]);
const FONTS = new Set(["serif", "sans", "script"]);
const PAPERS = new Set(["ivory", "snow", "sage", "blush", "porcelain", "midnight"]);
const INKS = new Set(["forest", "ink", "wine", "sepia", "cobalt", "plum"]);
const TEXTURES = new Set(["linen", "fiber", "smooth"]);
const COVER_ALIGNS = new Set(["left", "center", "right"]);
const MESSAGE_ALIGNS = new Set(["left", "center"]);
const MUSIC_TRACKS = new Set(["snow", "hearth", "starlight"]);
const STICKER_TONES = new Set(["gold", "silver", "rose", "ruby"]);
const DELIVERIES = new Set(["now", "eve", "xmas", "custom"]);
const STICKERS = new Set([
  "holly",
  "wax-seal",
  "laurel",
  "orbit",
  "camellia",
  "ribbon",
  "postmark",
  "frost",
  "moon",
  "deco",
  "stamp",
  "crest",
]);

const DEFAULT_STATE = {
  v: 1,
  t: "evergreen",
  r: "",
  m: "",
  s: "",
  f: "serif",
  p: "ivory",
  i: "forest",
  tx: "linen",
  ck: "",
  ct: "",
  cs: "",
  ca: "left",
  ma: "left",
  mu: "snow",
  d: "xmas",
  dd: "",
  st: [],
};

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

let storePromise = null;
let mutationQueue = Promise.resolve();
let mailTransport = null;
let mysqlPool = null;
let databaseReadyPromise = null;
let databaseConfigResolved = false;
let databaseConfig = null;

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function cleanText(value, maxLength, fallback = "") {
  if (typeof value !== "string") return fallback;
  return value
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .slice(0, maxLength);
}

function normalizeEmail(value) {
  if (typeof value !== "string") {
    throw new HttpError(400, "Recipient email is required");
  }
  const email = value.trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    throw new HttpError(400, "Recipient email is invalid");
  }
  return email;
}

function getMailTransport() {
  if (mailTransport) return mailTransport;

  if (process.env.MAIL_DRIVER === "json") {
    mailTransport = nodemailer.createTransport({ jsonTransport: true });
    return mailTransport;
  }

  if (!SMTP_USER || !SMTP_PASS || !MAIL_FROM) {
    throw new HttpError(503, "QQ email delivery is not configured");
  }

  mailTransport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE,
    requireTLS: SMTP_REQUIRE_TLS,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
  return mailTransport;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDeliveryTime(deliveryAt) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(deliveryAt));
}

async function sendCardEmail({ to, url, card }) {
  const sender = card.state.s || "一位想念你的人";
  const recipient = card.state.r;
  const deliveryTime = formatDeliveryTime(card.deliveryAt);
  const safeSender = escapeHtml(sender);
  const safeRecipient = escapeHtml(recipient);
  const safeUrl = escapeHtml(url);

  return getMailTransport().sendMail({
    from: MAIL_FROM,
    to,
    subject: `${sender}给你寄来一张冬日贺卡`,
    text: [
      `${recipient}，你好：`,
      "",
      `${sender}给你寄来了一张冬日贺卡。`,
      `打开时间：${deliveryTime}`,
      `贺卡链接：${url}`,
      "",
      "到时间后打开链接，就可以拆开这封信。",
    ].join("\n"),
    html: `
      <div style="margin:0;background:#f1e8d6;padding:36px 18px;color:#20382c;font-family:Georgia,'Songti SC',serif">
        <div style="max-width:560px;margin:0 auto;padding:38px 34px;background:#fffaf0;border:1px solid #d8cbb5">
          <p style="margin:0 0 22px;color:#9a3d40;font-size:12px;letter-spacing:2px">A WINTER LETTER</p>
          <h1 style="margin:0 0 18px;font-size:28px;font-weight:500">${safeRecipient}，有你的来信</h1>
          <p style="margin:0 0 12px;font-size:16px;line-height:1.8">${safeSender}给你寄来了一张冬日贺卡。</p>
          <p style="margin:0 0 26px;color:#667069;font-size:14px;line-height:1.8">打开时间：${escapeHtml(deliveryTime)}</p>
          <a href="${safeUrl}" style="display:inline-block;padding:13px 22px;background:#20382c;color:#f1e8d6;text-decoration:none">打开贺卡</a>
          <p style="margin:26px 0 0;color:#8a8f89;font-size:12px;line-height:1.7">若按钮无法打开，请访问：<br><a href="${safeUrl}" style="color:#6e292b">${safeUrl}</a></p>
        </div>
      </div>
    `,
  });
}

async function sendTestEmail(to) {
  const transport = getMailTransport();
  if (typeof transport.verify === "function") await transport.verify();
  return transport.sendMail({
    from: MAIL_FROM,
    to,
    subject: "冬笺 · 邮件发送测试",
    text: "这是一封来自冬笺管理员后台的测试邮件。收到它表示当前 SMTP 配置可以正常发送。",
    html: `
      <div style="font-family:Georgia,'Songti SC',serif;padding:32px;background:#f1eadc;color:#24372e">
        <div style="max-width:520px;margin:auto;padding:28px;background:#fffaf1;border:1px solid #d8ccb8">
          <p style="font-size:12px;letter-spacing:2px;color:#8f3035">WINTER POST · DELIVERY TEST</p>
          <h1 style="font-size:24px;font-weight:500">SMTP 邮件测试成功</h1>
          <p style="line-height:1.8;color:#687168">冬笺管理员后台已成功连接当前邮件服务器。</p>
        </div>
      </div>
    `,
  });
}

async function attemptCardDelivery(card, email, url) {
  await recordDeliveryAttempt(card.id, email, "sending", "", true);
  try {
    const result = await sendCardEmail({ to: email, url, card });
    await recordDeliveryAttempt(card.id, email, "sent");
    return { sent: true, result };
  } catch (error) {
    console.error("QQ email delivery failed:", error);
    const message = safeDeliveryError(error);
    await recordDeliveryAttempt(card.id, email, "failed", message);
    return { sent: false, error: message };
  }
}

function normalizeShareState(input) {
  if (!input || typeof input !== "object" || input.v !== 1) {
    throw new HttpError(400, "Unsupported card format");
  }

  const state = { ...DEFAULT_STATE };
  if (TEMPLATES.has(input.t)) state.t = input.t;
  state.r = cleanText(input.r, 18).replace(/[\r\n]+/g, " ").trim();
  state.m = cleanText(input.m, 150);
  state.s = cleanText(input.s, 28).replace(/[\r\n]+/g, " ").trim();
  if (FONTS.has(input.f)) state.f = input.f;
  if (PAPERS.has(input.p)) state.p = input.p;
  if (INKS.has(input.i)) state.i = input.i;
  if (TEXTURES.has(input.tx)) state.tx = input.tx;
  state.ck = cleanText(input.ck, 32);
  state.ct = cleanText(input.ct, 48);
  state.cs = cleanText(input.cs, 36);
  if (COVER_ALIGNS.has(input.ca)) state.ca = input.ca;
  if (MESSAGE_ALIGNS.has(input.ma)) state.ma = input.ma;
  if (MUSIC_TRACKS.has(input.mu)) state.mu = input.mu;
  if (DELIVERIES.has(input.d)) state.d = input.d;

  if (typeof input.dd === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input.dd)) {
    const timestamp = Date.parse(`${input.dd}T00:00:00+08:00`);
    if (Number.isFinite(timestamp)) state.dd = input.dd;
  }

  if (!state.r) {
    throw new HttpError(400, "Recipient is required");
  }
  if (state.d === "custom" && !state.dd) {
    throw new HttpError(400, "Custom delivery date is required");
  }

  if (Array.isArray(input.st)) {
    state.st = input.st
      .filter((sticker) => sticker && STICKERS.has(sticker.i))
      .slice(0, 20)
      .map((sticker, index) => ({
        i: sticker.i,
        x: clamp(Number(sticker.x) || 50, 4, 96),
        y: clamp(Number(sticker.y) || 50, 4, 96),
        s: clamp(Number(sticker.s) || 48, 24, 110),
        z: Number.isFinite(Number(sticker.z)) ? Number(sticker.z) : index + 1,
        tone: STICKER_TONES.has(sticker.tone) ? sticker.tone : "gold",
        rot: clamp(Number(sticker.rot) || 0, -180, 180),
      }));
  }

  return state;
}

function getChinaDateParts(date) {
  const values = {};
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  formatter.formatToParts(date).forEach((part) => {
    if (part.type !== "literal") values[part.type] = part.value;
  });
  return values;
}

function resolveDeliveryAt(state, now = new Date()) {
  if (state.d === "now") return now.toISOString();

  const china = getChinaDateParts(now);
  let year = Number(china.year);
  const today = `${china.year}-${china.month}-${china.day}`;
  if (today > `${year}-12-25`) year += 1;

  let target;
  if (state.d === "eve") {
    target = new Date(`${year}-12-24T20:00:00+08:00`);
  } else if (state.d === "custom") {
    target = new Date(`${state.dd}T08:00:00+08:00`);
  } else {
    target = new Date(`${year}-12-25T08:00:00+08:00`);
  }

  if (!Number.isFinite(target.getTime())) {
    throw new HttpError(400, "Invalid delivery date");
  }
  return new Date(Math.max(target.getTime(), now.getTime())).toISOString();
}

function getSslOption(rawValue) {
  const value = String(rawValue || "").trim().toLowerCase();
  if (!value || ["false", "0", "off", "disabled"].includes(value)) return undefined;
  const explicitVerification = process.env.DB_SSL_REJECT_UNAUTHORIZED;
  return {
    minVersion: "TLSv1.2",
    rejectUnauthorized:
      explicitVerification === undefined
        ? !["accept", "preferred", "require", "required"].includes(value)
        : String(explicitVerification).toLowerCase() !== "false",
  };
}

function getDatabaseConfig() {
  if (databaseConfigResolved) return databaseConfig;
  databaseConfigResolved = true;

  let parsedUrl = null;
  if (DATABASE_URL) {
    try {
      parsedUrl = new URL(DATABASE_URL);
    } catch (error) {
      throw new Error("DATABASE_URL must be a valid MySQL connection URL");
    }
    if (!["mysql:", "mysql2:", "mariadb:"].includes(parsedUrl.protocol)) {
      throw new Error("DATABASE_URL must use the mysql:// protocol");
    }
  }

  const host = parsedUrl?.hostname || DB_HOST;
  const user = parsedUrl
    ? decodeURIComponent(parsedUrl.username)
    : DB_USER;
  const database = parsedUrl
    ? decodeURIComponent(parsedUrl.pathname.replace(/^\/+/, ""))
    : DB_NAME;

  if (!host && !user && !database && !DATABASE_URL) return null;
  if (!host || !user || !database) {
    throw new Error(
      "MySQL configuration requires DATABASE_URL or DB_HOST, DB_USER, and DB_NAME"
    );
  }

  const sslParam =
    parsedUrl?.searchParams.get("ssl") ||
    parsedUrl?.searchParams.get("sslaccept") ||
    parsedUrl?.searchParams.get("sslmode");
  databaseConfig = {
    host,
    port: Number(parsedUrl?.port || DB_PORT) || 3306,
    user,
    password: parsedUrl
      ? decodeURIComponent(parsedUrl.password)
      : DB_PASSWORD,
    database,
    ssl: getSslOption(sslParam ?? process.env.DB_SSL),
  };
  return databaseConfig;
}

function isDatabaseConfigured() {
  return Boolean(getDatabaseConfig());
}

async function getDatabasePool() {
  if (databaseReadyPromise) {
    await databaseReadyPromise;
    return mysqlPool;
  }

  const config = getDatabaseConfig();
  if (!config) throw new Error("MySQL is not configured");

  mysqlPool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: config.database,
    charset: "utf8mb4",
    connectionLimit: DB_CONNECTION_LIMIT,
    waitForConnections: true,
    queueLimit: 0,
    timezone: "Z",
    ...(config.ssl ? { ssl: config.ssl } : {}),
  });

  databaseReadyPromise = (async () => {
    await mysqlPool.query(`
      CREATE TABLE IF NOT EXISTS cards (
        id VARCHAR(64) NOT NULL PRIMARY KEY,
        state JSON NOT NULL,
        created_at DATETIME(3) NOT NULL,
        delivery_at DATETIME(3) NOT NULL,
        opened_at DATETIME(3) NULL,
        open_count INT UNSIGNED NOT NULL DEFAULT 0,
        INDEX idx_cards_delivery_at (delivery_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    await mysqlPool.query(`
      CREATE TABLE IF NOT EXISTS card_deliveries (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        card_id VARCHAR(64) NOT NULL,
        email VARCHAR(254) NOT NULL,
        status VARCHAR(16) NOT NULL,
        error VARCHAR(512) NULL,
        attempt_count INT UNSIGNED NOT NULL DEFAULT 0,
        last_attempt_at DATETIME(3) NULL,
        sent_at DATETIME(3) NULL,
        created_at DATETIME(3) NOT NULL,
        updated_at DATETIME(3) NOT NULL,
        UNIQUE KEY uq_card_delivery (card_id, email),
        INDEX idx_delivery_status (status),
        CONSTRAINT fk_delivery_card
          FOREIGN KEY (card_id) REFERENCES cards(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  })().catch((error) => {
    databaseReadyPromise = null;
    throw error;
  });

  await databaseReadyPromise;
  return mysqlPool;
}

function parseStoredState(value) {
  if (value && typeof value === "object" && !Buffer.isBuffer(value)) {
    return value;
  }
  return JSON.parse(Buffer.isBuffer(value) ? value.toString("utf8") : value);
}

function isoFromDatabase(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

function cardFromDatabase(row) {
  return {
    id: row.id,
    createdAt: isoFromDatabase(row.created_at),
    deliveryAt: isoFromDatabase(row.delivery_at),
    openedAt: isoFromDatabase(row.opened_at),
    openCount: Number(row.open_count) || 0,
    state: parseStoredState(row.state),
  };
}

async function loadStore() {
  if (storePromise) return storePromise;

  storePromise = (async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      const raw = await fs.readFile(DATA_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || typeof parsed.cards !== "object") {
        throw new Error("Invalid card store");
      }
      return parsed;
    } catch (error) {
      if (error.code === "ENOENT") {
        return { version: 1, cards: {} };
      }
      if (error instanceof SyntaxError || error.message === "Invalid card store") {
        throw new Error(`Card store is damaged: ${DATA_FILE}`);
      }
      throw error;
    }
  })();

  return storePromise;
}

async function persistStore(store) {
  const temporaryFile = `${DATA_FILE}.${process.pid}.tmp`;
  const payload = `${JSON.stringify(store, null, 2)}\n`;
  await fs.writeFile(temporaryFile, payload, "utf8");
  await fs.rename(temporaryFile, DATA_FILE);
}

function mutateStore(mutator) {
  const operation = mutationQueue.then(async () => {
    const store = await loadStore();
    const result = mutator(store);
    await persistStore(store);
    return result;
  });
  mutationQueue = operation.catch(() => {});
  return operation;
}

async function createCardRecord(card) {
  if (!isDatabaseConfigured()) {
    await mutateStore((store) => {
      store.cards[card.id] = card;
    });
    return;
  }

  const pool = await getDatabasePool();
  await pool.execute(
    `
      INSERT INTO cards (id, state, created_at, delivery_at, opened_at, open_count)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      card.id,
      JSON.stringify(card.state),
      new Date(card.createdAt),
      new Date(card.deliveryAt),
      null,
      card.openCount,
    ]
  );
}

async function getCardRecord(id) {
  if (!isDatabaseConfigured()) {
    const store = await loadStore();
    return store.cards[id] || null;
  }

  const pool = await getDatabasePool();
  const [rows] = await pool.execute(
    `
      SELECT id, state, created_at, delivery_at, opened_at, open_count
      FROM cards
      WHERE id = ?
      LIMIT 1
    `,
    [id]
  );
  return rows.length ? cardFromDatabase(rows[0]) : null;
}

function safeDeliveryError(error) {
  let message = error && error.message ? error.message : String(error || "Unknown email error");
  [SMTP_PASS, SMTP_USER].filter(Boolean).forEach((secret) => {
    message = message.split(secret).join("[redacted]");
  });
  return cleanText(message.replace(/\s+/g, " ").trim(), 500);
}

async function recordDeliveryAttempt(cardId, email, status, error = "", increment = false) {
  const now = new Date();
  const normalizedError = error ? safeDeliveryError(error) : "";
  const updateLastAttempt = increment || status === "sending";
  const updateSentAt = status === "sent";
  if (!isDatabaseConfigured()) {
    return mutateStore((store) => {
      const card = store.cards[cardId];
      if (!card) throw new HttpError(404, "Card not found");
      const previous = card.delivery && typeof card.delivery === "object" ? card.delivery : {};
      const attemptCount = (Number(previous.attemptCount) || 0) + (increment ? 1 : 0);
      card.delivery = {
        email,
        status,
        error: normalizedError,
        attemptCount,
        lastAttemptAt: increment || status === "sending" ? now.toISOString() : previous.lastAttemptAt || null,
        sentAt: status === "sent" ? now.toISOString() : previous.sentAt || null,
        createdAt: previous.createdAt || now.toISOString(),
        updatedAt: now.toISOString(),
      };
      return card.delivery;
    });
  }

  const pool = await getDatabasePool();
  await pool.execute(
    `
      INSERT INTO card_deliveries (
        card_id, email, status, error, attempt_count,
        last_attempt_at, sent_at, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        email = VALUES(email),
        status = VALUES(status),
        error = VALUES(error),
        attempt_count = attempt_count + ?,
        last_attempt_at = CASE
          WHEN ? = 1 THEN VALUES(last_attempt_at)
          ELSE last_attempt_at
        END,
        sent_at = CASE
          WHEN ? = 1 THEN VALUES(sent_at)
          ELSE sent_at
        END,
        updated_at = VALUES(updated_at)
    `,
    [
      cardId,
      email,
      status,
      normalizedError || null,
      increment ? 1 : 0,
      increment || status === "sending" ? now : null,
      status === "sent" ? now : null,
      now,
      now,
      increment ? 1 : 0,
      updateLastAttempt ? 1 : 0,
      updateSentAt ? 1 : 0,
    ]
  );
  return getDeliveryRecord(cardId);
}

async function getDeliveryRecord(cardId) {
  if (!isDatabaseConfigured()) {
    const store = await loadStore();
    const card = store.cards[cardId];
    return card && card.delivery ? card.delivery : null;
  }
  const pool = await getDatabasePool();
  const [rows] = await pool.execute(
    `
      SELECT email, status, error, attempt_count, last_attempt_at, sent_at, created_at, updated_at
      FROM card_deliveries
      WHERE card_id = ?
      ORDER BY updated_at DESC
      LIMIT 1
    `,
    [cardId]
  );
  if (!rows.length) return null;
  return {
    email: rows[0].email,
    status: rows[0].status,
    error: rows[0].error || "",
    attemptCount: Number(rows[0].attempt_count) || 0,
    lastAttemptAt: isoFromDatabase(rows[0].last_attempt_at),
    sentAt: isoFromDatabase(rows[0].sent_at),
    createdAt: isoFromDatabase(rows[0].created_at),
    updatedAt: isoFromDatabase(rows[0].updated_at),
  };
}

async function openCardRecord(id) {
  if (!isDatabaseConfigured()) {
    return mutateStore((store) => {
      const card = store.cards[id];
      if (!card) throw new HttpError(404, "Card not found");

      const now = Date.now();
      if (now < Date.parse(card.deliveryAt)) {
        throw new HttpError(423, "Card is not available yet", {
          code: "CARD_LOCKED",
          deliveryAt: card.deliveryAt,
        });
      }

      card.openedAt ||= new Date(now).toISOString();
      card.openCount += 1;
      return { card, meta: cardMeta(card, now) };
    });
  }

  const pool = await getDatabasePool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `
        SELECT id, state, created_at, delivery_at, opened_at, open_count
        FROM cards
        WHERE id = ?
        FOR UPDATE
      `,
      [id]
    );
    if (!rows.length) throw new HttpError(404, "Card not found");

    const card = cardFromDatabase(rows[0]);
    const now = Date.now();
    if (now < Date.parse(card.deliveryAt)) {
      throw new HttpError(423, "Card is not available yet", {
        code: "CARD_LOCKED",
        deliveryAt: card.deliveryAt,
      });
    }

    const openedAt = card.openedAt || new Date(now).toISOString();
    await connection.execute(
      `
        UPDATE cards
        SET opened_at = COALESCE(opened_at, ?), open_count = open_count + 1
        WHERE id = ?
      `,
      [new Date(openedAt), id]
    );
    card.openedAt = openedAt;
    card.openCount += 1;
    await connection.commit();
    return { card, meta: cardMeta(card, now) };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function getRequestOrigin(request) {
  if (process.env.PUBLIC_BASE_URL) {
    return process.env.PUBLIC_BASE_URL.replace(/\/+$/, "");
  }
  const forwardedProto = String(request.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim();
  const forwardedHost = String(request.headers["x-forwarded-host"] || "")
    .split(",")[0]
    .trim();
  const protocol = forwardedProto || (request.socket.encrypted ? "https" : "http");
  const host = forwardedHost || request.headers.host || `127.0.0.1:${PORT}`;
  return `${protocol}://${host}`;
}

function getPublicCardUrl(request, id) {
  const configured = String(process.env.PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  if (configured) return `${configured}/c/${encodeURIComponent(id)}`;

  const requestOrigin = getRequestOrigin(request);
  const origin = String(request.headers.origin || "").replace(/\/+$/, "");
  const publicOrigin = isAllowedOrigin(origin) ? origin : requestOrigin;
  return `${publicOrigin}/c/${encodeURIComponent(id)}`;
}

function cardMeta(card, now = Date.now()) {
  const deliveryTime = Date.parse(card.deliveryAt);
  return {
    id: card.id,
    sender: card.state.s,
    recipient: card.state.r,
    template: card.state.t,
    delivery: card.state.d,
    customDate: card.state.dd,
    createdAt: card.createdAt,
    deliveryAt: card.deliveryAt,
    locked: now < deliveryTime,
    opened: Boolean(card.openedAt),
    openCount: card.openCount,
    presentation: {
      font: card.state.f,
      paper: card.state.p,
      ink: card.state.i,
      texture: card.state.tx,
      coverKicker: card.state.ck,
      coverTitle: card.state.ct,
      coverSubtitle: card.state.cs,
      coverAlign: card.state.ca,
      messageAlign: card.state.ma,
      music: card.state.mu,
    },
  };
}

function getAdminConfig() {
  if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new HttpError(503, "Admin login is not configured");
  }
  if (!ADMIN_SESSION_SECRET || ADMIN_SESSION_SECRET.length < 24) {
    throw new HttpError(503, "Admin session is not configured");
  }
  return { password: ADMIN_PASSWORD, secret: ADMIN_SESSION_SECRET };
}

function secureTextEqual(left, right) {
  const leftHash = crypto.createHash("sha256").update(String(left)).digest();
  const rightHash = crypto.createHash("sha256").update(String(right)).digest();
  return crypto.timingSafeEqual(leftHash, rightHash);
}

function createAdminToken() {
  const config = getAdminConfig();
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SECONDS,
      nonce: crypto.randomBytes(12).toString("base64url"),
    })
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", config.secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function verifyAdminToken(token) {
  const config = getAdminConfig();
  if (typeof token !== "string" || !token.includes(".")) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = crypto
    .createHmac("sha256", config.secret)
    .update(payload)
    .digest("base64url");
  if (!secureTextEqual(signature, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed.role === "admin" && Number(parsed.exp) > Math.floor(Date.now() / 1000);
  } catch (error) {
    return false;
  }
}

function requireAdmin(request) {
  const authorization = String(request.headers.authorization || "");
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!verifyAdminToken(token)) {
    throw new HttpError(401, "Admin session is invalid or expired");
  }
}

async function listAdminCards(limit = 200) {
  if (!isDatabaseConfigured()) {
    const store = await loadStore();
    return Object.values(store.cards)
      .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
      .slice(0, limit)
      .map((card) => ({
        id: card.id,
        state: card.state,
        createdAt: card.createdAt,
        deliveryAt: card.deliveryAt,
        openedAt: card.openedAt,
        openCount: Number(card.openCount) || 0,
        delivery: card.delivery || null,
      }));
  }

  const pool = await getDatabasePool();
  const safeLimit = clamp(Number(limit) || 200, 1, 2000);
  const [rows] = await pool.query(
    `
      SELECT
        c.id, c.state, c.created_at, c.delivery_at, c.opened_at, c.open_count,
        d.email, d.status, d.error, d.attempt_count,
        d.last_attempt_at, d.sent_at, d.created_at AS delivery_created_at,
        d.updated_at AS delivery_updated_at
      FROM cards c
      LEFT JOIN (
        SELECT
          card_id, email, status, error, attempt_count, last_attempt_at,
          sent_at, created_at, updated_at
        FROM (
          SELECT
            card_id, email, status, error, attempt_count, last_attempt_at,
            sent_at, created_at, updated_at,
            ROW_NUMBER() OVER (
              PARTITION BY card_id
              ORDER BY updated_at DESC, id DESC
            ) AS delivery_rank
          FROM card_deliveries
        ) ranked_deliveries
        WHERE delivery_rank = 1
      ) d ON d.card_id = c.id
      ORDER BY c.created_at DESC
      LIMIT ?
    `,
    [safeLimit]
  );
  return rows.map((row) => ({
    id: row.id,
    state: parseStoredState(row.state),
    createdAt: isoFromDatabase(row.created_at),
    deliveryAt: isoFromDatabase(row.delivery_at),
    openedAt: isoFromDatabase(row.opened_at),
    openCount: Number(row.open_count) || 0,
    delivery: row.email
      ? {
          email: row.email,
          status: row.status,
          error: row.error || "",
          attemptCount: Number(row.attempt_count) || 0,
          lastAttemptAt: isoFromDatabase(row.last_attempt_at),
          sentAt: isoFromDatabase(row.sent_at),
          createdAt: isoFromDatabase(row.delivery_created_at),
          updatedAt: isoFromDatabase(row.delivery_updated_at),
        }
      : null,
  }));
}

async function getAdminDashboard() {
  const cards = await listAdminCards(2000);
  const stats = {
    total: cards.length,
    sent: 0,
    failed: 0,
    pending: 0,
    opened: 0,
    opens: 0,
    locked: 0,
  };
  const now = Date.now();
  cards.forEach((card) => {
    const status = card.delivery?.status || "pending";
    if (status === "sent") stats.sent += 1;
    else if (status === "failed") stats.failed += 1;
    else stats.pending += 1;
    if (card.openedAt) stats.opened += 1;
    stats.opens += card.openCount;
    if (Date.parse(card.deliveryAt) > now) stats.locked += 1;
  });

  return {
    stats,
    cards: cards.slice(0, 100).map((card) => ({
      id: card.id,
      sender: card.state.s || "",
      recipient: card.state.r || "",
      template: card.state.t || "",
      music: card.state.mu || "snow",
      createdAt: card.createdAt,
      deliveryAt: card.deliveryAt,
      openedAt: card.openedAt,
      openCount: card.openCount,
      delivery: card.delivery,
    })),
    mail: {
      configured: Boolean(process.env.MAIL_DRIVER === "json" || (SMTP_USER && SMTP_PASS && MAIL_FROM)),
      host: SMTP_HOST,
      from: SMTP_USER ? SMTP_USER.replace(/^(.{2}).*(@.*)$/, "$1***$2") : "",
    },
    generatedAt: new Date().toISOString(),
  };
}

function sendJson(response, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  response.end(body);
}

function sendError(response, error) {
  const status = error instanceof HttpError ? error.status : 500;
  const message =
    error instanceof HttpError ? error.message : "The server could not complete this request";
  if (status >= 500) console.error(error);
  sendJson(response, status, {
    error: message,
    ...(error instanceof HttpError && error.details ? error.details : {}),
  });
}

async function readJson(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      throw new HttpError(413, "Request body is too large");
    }
    chunks.push(chunk);
  }
  if (!chunks.length) throw new HttpError(400, "Request body is required");

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch (error) {
    throw new HttpError(400, "Request body must be valid JSON");
  }
}

async function serveFile(request, response, filePath, cacheControl) {
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) throw new HttpError(404, "Not found");
    const extension = path.extname(filePath).toLowerCase();
    const headers = {
      "Content-Type": CONTENT_TYPES[extension] || "application/octet-stream",
      "Content-Length": stat.size,
      "Cache-Control": cacheControl,
    };
    response.writeHead(200, headers);
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    response.end(await fs.readFile(filePath));
  } catch (error) {
    if (error.code === "ENOENT") throw new HttpError(404, "Not found");
    throw error;
  }
}

async function handleCreateCard(request, response) {
  const payload = await readJson(request);
  const state = normalizeShareState(payload.state || payload);
  const email = normalizeEmail(payload.email);
  const now = new Date();
  const deliveryAt = resolveDeliveryAt(state, now);
  const id = crypto.randomBytes(12).toString("base64url");
  const card = {
    id,
    createdAt: now.toISOString(),
    deliveryAt,
    openedAt: null,
    openCount: 0,
    state,
  };

  await createCardRecord(card);

  const url = getPublicCardUrl(request, id);
  const delivery = await attemptCardDelivery(card, email, url);

  sendJson(response, 201, {
    id,
    url,
    deliveryAt,
    locked: Date.now() < Date.parse(deliveryAt),
    emailTo: email,
    emailSent: delivery.sent,
    emailStatus: delivery.sent ? "sent" : "failed",
    ...(delivery.sent
      ? {}
      : {
          emailWarning:
            "The card was saved, but the email server did not confirm delivery",
          emailError: delivery.error,
        }),
  });
}

async function handleAdminLogin(request, response) {
  const config = getAdminConfig();
  const payload = await readJson(request);
  if (!secureTextEqual(payload.password || "", config.password)) {
    throw new HttpError(401, "管理员密码不正确");
  }
  sendJson(response, 200, {
    token: createAdminToken(),
    expiresIn: ADMIN_SESSION_TTL_SECONDS,
  });
}

async function handleAdminDashboard(request, response) {
  requireAdmin(request);
  sendJson(response, 200, await getAdminDashboard());
}

async function handleAdminResend(request, response, id) {
  requireAdmin(request);
  const payload = await readJson(request);
  const card = await getCardRecord(id);
  if (!card) throw new HttpError(404, "Card not found");

  const existingDelivery = await getDeliveryRecord(id);
  const email = normalizeEmail(payload.email || existingDelivery?.email || "");
  const url = getPublicCardUrl(request, id);
  const delivery = await attemptCardDelivery(card, email, url);
  sendJson(response, delivery.sent ? 200 : 502, {
    id,
    url,
    emailTo: email,
    emailSent: delivery.sent,
    emailStatus: delivery.sent ? "sent" : "failed",
    ...(delivery.sent ? {} : { error: delivery.error }),
  });
}

async function handleAdminMailTest(request, response) {
  requireAdmin(request);
  const payload = await readJson(request);
  const email = normalizeEmail(payload.email);
  const result = await sendTestEmail(email);
  sendJson(response, 200, {
    ok: true,
    emailTo: email,
    accepted: Array.isArray(result.accepted) ? result.accepted.length : 0,
    rejected: Array.isArray(result.rejected) ? result.rejected.length : 0,
  });
}

async function handleCardMeta(response, id) {
  const card = await getCardRecord(id);
  if (!card) throw new HttpError(404, "Card not found");
  sendJson(response, 200, cardMeta(card));
}

async function handleOpenCard(response, id) {
  const result = await openCardRecord(id);

  sendJson(response, 200, {
    meta: result.meta,
    state: result.card.state,
  });
}

async function handleApi(request, response, pathname) {
  if (request.method === "GET" && pathname === "/api/health") {
    if (isDatabaseConfigured()) {
      const pool = await getDatabasePool();
      await pool.query("SELECT 1");
    }
    sendJson(response, 200, {
      ok: true,
      service: "winter-post",
      storage: isDatabaseConfigured() ? "mysql" : "json",
      time: new Date().toISOString(),
    });
    return;
  }

  if (pathname === "/api/cards") {
    if (request.method !== "POST") {
      throw new HttpError(405, "Method not allowed");
    }
    await handleCreateCard(request, response);
    return;
  }

  if (pathname === "/api/admin/login") {
    if (request.method !== "POST") {
      throw new HttpError(405, "Method not allowed");
    }
    await handleAdminLogin(request, response);
    return;
  }

  if (pathname === "/api/admin/dashboard") {
    if (request.method !== "GET") {
      throw new HttpError(405, "Method not allowed");
    }
    await handleAdminDashboard(request, response);
    return;
  }

  if (pathname === "/api/admin/mail-test") {
    if (request.method !== "POST") {
      throw new HttpError(405, "Method not allowed");
    }
    await handleAdminMailTest(request, response);
    return;
  }

  const adminResendMatch = pathname.match(
    /^\/api\/admin\/cards\/([A-Za-z0-9_-]{8,64})\/resend$/
  );
  if (adminResendMatch) {
    if (request.method !== "POST") {
      throw new HttpError(405, "Method not allowed");
    }
    await handleAdminResend(request, response, adminResendMatch[1]);
    return;
  }

  const match = pathname.match(/^\/api\/cards\/([A-Za-z0-9_-]{8,64})(\/open)?$/);
  if (!match) throw new HttpError(404, "API route not found");
  const [, id, action] = match;

  if (action && request.method !== "POST") {
    throw new HttpError(405, "Method not allowed");
  }
  if (!action && request.method !== "GET") {
    throw new HttpError(405, "Method not allowed");
  }

  if (action) {
    await handleOpenCard(response, id);
  } else {
    await handleCardMeta(response, id);
  }
}

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (FRONTEND_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    return ["127.0.0.1", "localhost", "::1", "[::1]"].includes(url.hostname);
  } catch (error) {
    return false;
  }
}

function applyCorsHeaders(request, response) {
  const origin = String(request.headers.origin || "").replace(/\/+$/, "");
  if (!isAllowedOrigin(origin)) return;

  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader(
    "Access-Control-Allow-Methods",
    "GET, HEAD, POST, OPTIONS"
  );
  response.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type, Accept, Authorization"
  );
  response.setHeader("Access-Control-Max-Age", "86400");
  response.setHeader("Vary", "Origin");
}

async function handleRequest(request, response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "same-origin");
  response.setHeader("X-Frame-Options", "SAMEORIGIN");
  applyCorsHeaders(request, response);

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  const url = new URL(request.url, getRequestOrigin(request));
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch (error) {
    throw new HttpError(400, "Invalid URL");
  }

  if (pathname.startsWith("/api/")) {
    await handleApi(request, response, pathname);
    return;
  }

  if (!SERVE_STATIC) throw new HttpError(404, "Not found");

  if (request.method !== "GET" && request.method !== "HEAD") {
    throw new HttpError(405, "Method not allowed");
  }

  if (pathname === "/favicon.ico") {
    response.writeHead(204);
    response.end();
    return;
  }

  if (
    pathname === "/" ||
    pathname === "/index.html" ||
    /^\/c\/[A-Za-z0-9_-]{8,64}\/?$/.test(pathname)
  ) {
    await serveFile(request, response, path.join(ROOT, "index.html"), "no-cache");
    return;
  }

  if (
    pathname === "/app.js" ||
    pathname === "/styles.css" ||
    pathname === "/admin.js" ||
    pathname === "/admin.css"
  ) {
    await serveFile(
      request,
      response,
      path.join(ROOT, pathname.slice(1)),
      "public, max-age=300"
    );
    return;
  }

  if (pathname === "/admin.html") {
    await serveFile(request, response, path.join(ROOT, "admin.html"), "no-cache");
    return;
  }

  if (/^\/assets\/[A-Za-z0-9._-]+$/.test(pathname)) {
    await serveFile(
      request,
      response,
      path.join(ROOT, pathname.slice(1)),
      "public, max-age=86400"
    );
    return;
  }

  throw new HttpError(404, "Not found");
}

function createServer() {
  return http.createServer(handleNodeRequest);
}

function handleNodeRequest(request, response) {
  return handleRequest(request, response).catch((error) => {
    if (response.headersSent) {
      response.destroy();
      return;
    }
    sendError(response, error);
  });
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, HOST, () => {
    const displayHost = HOST === "0.0.0.0" ? "127.0.0.1" : HOST;
    const storage = isDatabaseConfigured() ? "MySQL" : DATA_FILE;
    console.log(`Winter Post is running at http://${displayHost}:${PORT}`);
    console.log(`Card data: ${storage}`);
  });

  let shuttingDown = false;
  const shutdown = async () => {
    if (shuttingDown) return;
    shuttingDown = true;
    if (mysqlPool) {
      try {
        await mysqlPool.end();
      } catch (error) {
        console.error("Could not close MySQL pool:", error);
      }
    }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = {
  createServer,
  handleNodeRequest,
  normalizeEmail,
  normalizeShareState,
  resolveDeliveryAt,
};
