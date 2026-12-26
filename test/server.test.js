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

async function startServer(dataDir) {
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
    d: "now",
    dd: "",
    st: [{ i: "snowflake", x: 30, y: 40, s: 48, z: 1 }],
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
