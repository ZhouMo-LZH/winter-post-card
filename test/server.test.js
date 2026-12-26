"use strict";

const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs/promises");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const ROOT = path.resolve(__dirname, "..");

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function getFreePort() {
  const server = net.createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

async function startServer(dataDir, overrides = {}) {
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ["server.js"], {
    cwd: ROOT,
    env: {
      ...process.env,
      DATA_DIR: dataDir,
      HOST: "127.0.0.1",
      PORT: String(port),
      PUBLIC_BASE_URL: baseUrl,
      MAIL_DRIVER: "json",
      MAIL_FROM: "winter-post@example.com",
      SERVE_STATIC: "true",
      DATABASE_URL: "",
      MYSQL_URL: "",
      DB_HOST: "",
      DB_USER: "",
      DB_NAME: "",
      ADMIN_PASSWORD: "test-admin-password",
      ADMIN_SESSION_SECRET: "test-admin-session-secret-32-bytes-minimum",
      ADMIN_SESSION_TTL_SECONDS: "900",
      ...overrides,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk;
  });
  child.stderr.on("data", (chunk) => {
    output += chunk;
  });

  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Server exited before becoming ready:\n${output}`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) {
        return {
          baseUrl,
          child,
          async stop() {
            if (child.exitCode !== null) return;
            child.kill("SIGTERM");
            await Promise.race([once(child, "exit"), delay(3000)]);
            if (child.exitCode === null) child.kill("SIGKILL");
          },
        };
      }
    } catch (error) {
      // The listener may not be ready yet.
    }
    await delay(100);
  }

  child.kill("SIGKILL");
  throw new Error(`Server did not become ready:\n${output}`);
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const payload = await response.json();
  return { response, payload };
}

async function createCard(baseUrl, state, email = "recipient@example.com") {
  return requestJson(`${baseUrl}/api/cards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ state, email }),
  });
}

function baseState(overrides = {}) {
  return {
    v: 1,
    t: "evergreen",
    r: "林间",
    m: "愿这个冬天，好消息如约而至。",
    s: "想你的 小满",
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
    d: "now",
    dd: "",
    st: [{ i: "holly", x: 30, y: 40, s: 48, z: 1, tone: "gold", rot: -8 }],
    ...overrides,
  };
}

test("card API keeps future messages private until delivery", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  const server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const created = await createCard(
    server.baseUrl,
    baseState({ d: "custom", dd: "2099-01-01", m: "未来的秘密" })
  );
  assert.equal(created.response.status, 201);
  assert.match(created.payload.id, /^[A-Za-z0-9_-]{16}$/);
  assert.equal(created.payload.url, `${server.baseUrl}/c/${created.payload.id}`);
  assert.equal(created.payload.locked, true);
  assert.equal(created.payload.emailSent, true);
  assert.equal(created.payload.emailTo, "recipient@example.com");

  const metadata = await requestJson(`${server.baseUrl}/api/cards/${created.payload.id}`);
  assert.equal(metadata.response.status, 200);
  assert.equal(metadata.payload.recipient, "林间");
  assert.equal(metadata.payload.locked, true);
  assert.equal(Object.hasOwn(metadata.payload, "message"), false);
  assert.equal(Object.hasOwn(metadata.payload, "state"), false);

  const lockedOpen = await requestJson(
    `${server.baseUrl}/api/cards/${created.payload.id}/open`,
    { method: "POST" }
  );
  assert.equal(lockedOpen.response.status, 423);
  assert.equal(lockedOpen.payload.code, "CARD_LOCKED");
  assert.equal(lockedOpen.payload.deliveryAt, created.payload.deliveryAt);
  assert.equal(Object.hasOwn(lockedOpen.payload, "state"), false);
});

test("an immediate card can be opened and records its first open", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  const server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const created = await createCard(server.baseUrl, baseState());
  assert.equal(created.response.status, 201);
  assert.equal(created.payload.locked, false);
  assert.equal(created.payload.emailSent, true);

  const opened = await requestJson(`${server.baseUrl}/api/cards/${created.payload.id}/open`, {
    method: "POST",
  });
  assert.equal(opened.response.status, 200);
  assert.equal(opened.payload.state.m, "愿这个冬天，好消息如约而至。");
  assert.equal(opened.payload.meta.opened, true);
  assert.equal(opened.payload.meta.openCount, 1);
});

test("presentation controls round-trip and legacy cards receive safe defaults", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  const server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const created = await createCard(
    server.baseUrl,
    baseState({
      t: "midnight",
      tx: "fiber",
      ck: "PRIVATE WINTER EDITION",
      ct: "ONLY\nFOR YOU",
      cs: "一封只寄给你的冬信",
      ca: "right",
      ma: "center",
      mu: "starlight",
      st: [
        {
          i: "holly",
          x: 74,
          y: 28,
          s: 68,
          z: 4,
          tone: "silver",
          rot: 24,
        },
      ],
    })
  );
  assert.equal(created.response.status, 201);

  const metadata = await requestJson(`${server.baseUrl}/api/cards/${created.payload.id}`);
  assert.deepEqual(metadata.payload.presentation, {
    font: "serif",
    paper: "ivory",
    ink: "forest",
    texture: "fiber",
    coverKicker: "PRIVATE WINTER EDITION",
    coverTitle: "ONLY\nFOR YOU",
    coverSubtitle: "一封只寄给你的冬信",
    coverAlign: "right",
    messageAlign: "center",
    music: "starlight",
  });

  const opened = await requestJson(
    `${server.baseUrl}/api/cards/${created.payload.id}/open`,
    { method: "POST" }
  );
  assert.equal(opened.response.status, 200);
  assert.equal(opened.payload.state.tx, "fiber");
  assert.equal(opened.payload.state.mu, "starlight");
  assert.deepEqual(opened.payload.state.st[0], {
    i: "holly",
    x: 74,
    y: 28,
    s: 68,
    z: 4,
    tone: "silver",
    rot: 24,
  });

  const legacy = await createCard(server.baseUrl, {
    v: 1,
    t: "evergreen",
    r: "旧卡片",
    m: "旧版本仍然可以拆开。",
    s: "冬笺",
    d: "now",
    st: [],
  });
  assert.equal(legacy.response.status, 201);
  const legacyOpen = await requestJson(
    `${server.baseUrl}/api/cards/${legacy.payload.id}/open`,
    { method: "POST" }
  );
  assert.equal(legacyOpen.response.status, 200);
  assert.equal(legacyOpen.payload.state.tx, "linen");
  assert.equal(legacyOpen.payload.state.mu, "snow");
  assert.equal(legacyOpen.payload.state.ca, "left");
  assert.equal(legacyOpen.payload.state.ma, "left");
});

test("admin APIs require authentication and support overview, resend and SMTP test", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  const server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const unauthorized = await requestJson(`${server.baseUrl}/api/admin/dashboard`);
  assert.equal(unauthorized.response.status, 401);

  const wrongPassword = await requestJson(`${server.baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "wrong-password" }),
  });
  assert.equal(wrongPassword.response.status, 401);

  const login = await requestJson(`${server.baseUrl}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "test-admin-password" }),
  });
  assert.equal(login.response.status, 200);
  assert.match(login.payload.token, /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  assert.equal(login.payload.expiresIn, 900);

  const created = await createCard(server.baseUrl, baseState({ m: "后台可见的贺卡" }));
  assert.equal(created.response.status, 201);
  const authorization = { Authorization: `Bearer ${login.payload.token}` };

  const dashboard = await requestJson(`${server.baseUrl}/api/admin/dashboard`, {
    headers: authorization,
  });
  assert.equal(dashboard.response.status, 200);
  assert.equal(dashboard.payload.stats.total, 1);
  assert.equal(dashboard.payload.stats.sent, 1);
  assert.equal(dashboard.payload.mail.configured, true);
  const listedCard = dashboard.payload.cards.find((card) => card.id === created.payload.id);
  assert.ok(listedCard);
  assert.equal(listedCard.delivery.status, "sent");
  assert.equal(listedCard.delivery.email, "recipient@example.com");

  const mailTest = await requestJson(`${server.baseUrl}/api/admin/mail-test`, {
    method: "POST",
    headers: { ...authorization, "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin-check@example.com" }),
  });
  assert.equal(mailTest.response.status, 200);
  assert.equal(mailTest.payload.ok, true);
  assert.equal(mailTest.payload.emailTo, "admin-check@example.com");

  const resent = await requestJson(
    `${server.baseUrl}/api/admin/cards/${created.payload.id}/resend`,
    {
      method: "POST",
      headers: { ...authorization, "Content-Type": "application/json" },
      body: JSON.stringify({ email: "second-recipient@example.com" }),
    }
  );
  assert.equal(resent.response.status, 200);
  assert.equal(resent.payload.emailTo, "second-recipient@example.com");
  assert.equal(resent.payload.emailSent, true);

  const refreshed = await requestJson(`${server.baseUrl}/api/admin/dashboard`, {
    headers: authorization,
  });
  const refreshedCard = refreshed.payload.cards.find((card) => card.id === created.payload.id);
  assert.equal(
    refreshed.payload.cards.filter((card) => card.id === created.payload.id).length,
    1
  );
  assert.equal(refreshedCard.delivery.email, "second-recipient@example.com");
  assert.equal(refreshedCard.delivery.attemptCount, 2);
});

test("cards survive a server restart", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  let server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const created = await createCard(server.baseUrl, baseState({ m: "重启后仍然存在" }));
  assert.equal(created.response.status, 201);
  await server.stop();

  server = await startServer(dataDir);
  const metadata = await requestJson(`${server.baseUrl}/api/cards/${created.payload.id}`);
  assert.equal(metadata.response.status, 200);
  assert.equal(metadata.payload.sender, "想你的 小满");

  const opened = await requestJson(`${server.baseUrl}/api/cards/${created.payload.id}/open`, {
    method: "POST",
  });
  assert.equal(opened.response.status, 200);
  assert.equal(opened.payload.state.m, "重启后仍然存在");
});

test("invalid card payloads are rejected", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  const server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const missingRecipient = await createCard(
    server.baseUrl,
    baseState({ r: "", m: "没有收件人" })
  );
  assert.equal(missingRecipient.response.status, 400);

  const unsupportedVersion = await createCard(server.baseUrl, baseState({ v: 2 }));
  assert.equal(unsupportedVersion.response.status, 400);

  const missingEmail = await createCard(server.baseUrl, baseState(), "");
  assert.equal(missingEmail.response.status, 400);

  const invalidEmail = await createCard(server.baseUrl, baseState(), "not-an-email");
  assert.equal(invalidEmail.response.status, 400);
});

test("the production frontend origin is allowed on API responses", async (t) => {
  const dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "winter-post-"));
  const server = await startServer(dataDir);
  t.after(async () => {
    await server.stop();
    await fs.rm(dataDir, { recursive: true, force: true });
  });

  const origin = "https://zmyyds.cc.cd";
  const health = await fetch(`${server.baseUrl}/api/health`, {
    headers: { Origin: origin },
  });
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("access-control-allow-origin"), origin);
  assert.match(health.headers.get("vary") || "", /Origin/);

  const missing = await fetch(`${server.baseUrl}/api/cards/abcdefgh`, {
    headers: { Origin: origin },
  });
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get("access-control-allow-origin"), origin);
});
