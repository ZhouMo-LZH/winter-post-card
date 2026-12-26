const path = require("node:path");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

const root = path.resolve(__dirname, "..");
const baseUrl = (process.env.BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, "");
const pageUrl = `${baseUrl}/`;
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function collectLayoutIssues(page) {
  return page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth;
    const overflow = [...document.querySelectorAll("body *")]
      .filter((element) => {
        const style = getComputedStyle(element);
        if (
          element.classList.contains("snowflake") ||
          element.closest(".template-grid") ||
          element.closest(".cover-deck") ||
          element.closest(".inspector-body")
        ) {
          return false;
        }
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          style.position === "fixed" ||
          element.closest("[hidden]")
        ) {
          return false;
        }
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && (rect.right > viewportWidth + 2 || rect.left < -2);
      })
      .slice(0, 12)
      .map((element) => ({
        tag: element.tagName,
        className: String(element.className).slice(0, 120),
        rect: {
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
          width: Math.round(element.getBoundingClientRect().width),
        },
      }));

    const textOverflow = [...document.querySelectorAll("button, h1, h2, h3, p, strong, small")]
      .filter((element) => {
        const style = getComputedStyle(element);
        if (style.display === "none" || element.closest("[hidden]")) return false;
        return element.scrollWidth > element.clientWidth + 2 && style.overflow === "visible";
      })
      .slice(0, 12)
      .map((element) => ({
        tag: element.tagName,
        className: String(element.className).slice(0, 120),
        text: element.textContent.trim().replace(/\s+/g, " ").slice(0, 80),
      }));

    return {
      viewportWidth,
      bodyScrollWidth: document.body.scrollWidth,
      overflow,
      textOverflow,
    };
  });
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: edgePath,
  });
  const errors = [];
  const consoleErrors = [];

  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await desktop.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto(pageUrl, { waitUntil: "load" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-opening.png"), fullPage: true });

  const openingMetrics = await collectLayoutIssues(page);
  const openingAssets = await page.evaluate(() => ({
    snowflakes: document.querySelectorAll(".snowflake").length,
    brandVisible: getComputedStyle(document.querySelector(".opening-header")).display !== "none",
    adminEntryVisible: Boolean(document.querySelector(".admin-entry")),
    envelopeWidth: Math.round(document.querySelector(".opening-envelope").getBoundingClientRect().width),
  }));

  await page.locator(".envelope-button").click();
  await page.locator("#studioView").waitFor({ state: "visible" });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-studio.png"), fullPage: true });

  const templateCount = await page.locator(".template-option").count();
  await page.locator('[data-panel="templates"]').click();
  await page.locator("#coverKickerInput").fill("PRIVATE WINTER EDITION");
  await page.locator("#coverTitleInput").fill("ONLY\nFOR YOU");
  await page.locator("#coverSubtitleInput").fill("一封只寄给你的冬信");
  await page.locator('[data-align="right"]').click();
  await page.locator('[data-template="crimson"]').click();
  const switchedTemplate = await page.locator("#cardObject").getAttribute("data-template");
  await page.locator('[data-template="evergreen"]').click();
  await page.locator("#flipToggle").click();
  const coverMode = await page.locator("#cardObject").evaluate((element) =>
    element.classList.contains("show-cover")
  );
  await page.locator("#flipToggle").click();
  await page.locator('[data-panel="paper"]').click();
  await page.locator('[data-paper="midnight"]').click();
  await page.locator('[data-ink="cobalt"]').click();
  await page.locator('[data-texture="fiber"]').click();
  await page.waitForTimeout(280);
  const switchedPaper = await page.locator(".card-right").evaluate((element) => ({
    background: getComputedStyle(element).backgroundColor,
    ink: getComputedStyle(element).color,
    paper: element.dataset.paper,
    texture: element.dataset.texture,
  }));
  await page.locator('[data-texture="linen"]').click();
  await page.locator('[data-ink="forest"]').click();
  await page.locator('[data-paper="ivory"]').click();

  await page.locator('[data-panel="music"]').click();
  await page.locator('[data-music="starlight"]').click();
  const selectedMusic = await page.locator("#selectedMusicName").textContent();

  await page.locator('[data-panel="text"]').click();
  await page.locator("#recipientInput").fill("林间");
  await page.locator("#messageInput").fill(
    "见字如面。\n今年第一场雪落下的时候，我想起我们一起走过的那条路。愿你的十二月有热茶、有好梦，也有一盏始终为你亮着的灯。"
  );
  await page.locator("#signatureInput").fill("想你的 小满");

  await page.locator('[data-panel="stickers"]').click();
  const stickerCount = await page.locator("#stickerPalette button").count();
  await page.locator('[data-sticker="holly"]').click();
  await page.locator('[data-sticker-tone="silver"]').click();
  await page.locator("#stickerSize").evaluate((element) => {
    element.value = "72";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.locator("#stickerRotation").evaluate((element) => {
    element.value = "28";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const sticker = page.locator(".sticker").first();
  const stickerBox = await sticker.boundingBox();
  if (stickerBox) {
    await page.mouse.move(stickerBox.x + stickerBox.width / 2, stickerBox.y + stickerBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(stickerBox.x + 36, stickerBox.y + 24, { steps: 5 });
    await page.mouse.up();
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-editor.png"), fullPage: true });

  const editorMetrics = await collectLayoutIssues(page);
  const editorState = await page.evaluate(() => ({
    recipient: document.querySelector("#recipientDisplay").textContent.trim(),
    stickers: document.querySelectorAll(".sticker").length,
    stickerColor: getComputedStyle(document.querySelector(".sticker")).getPropertyValue("--sticker-color").trim(),
    stickerRotation: getComputedStyle(document.querySelector(".sticker")).getPropertyValue("--sticker-rotation").trim(),
    coverTitle: document.querySelector("#coverTitle").textContent.trim().replace(/\s+/g, " "),
    coverAlign: document.querySelector("#cardObject").dataset.coverAlign,
    cardWidth: Math.round(document.querySelector("#cardObject").getBoundingClientRect().width),
    cardRightBackground: getComputedStyle(document.querySelector(".card-right")).backgroundColor,
  }));

  await page.locator("#sealButton").click();
  await page.locator("#deliveryModal").waitFor({ state: "visible" });
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-delivery.png"), fullPage: true });
  await page.locator(".custom-date-card").click();
  await page.locator("#customDateInput").fill("2027-01-01");
  const customDeliveryLabel = await page.locator("#deliveryDateSummary").textContent();
  await page.locator(".schedule-card").filter({ hasText: "此刻抵达" }).click();
  await page.locator("#recipientEmailInput").fill("recipient@example.com");
  await page.locator("#generateShareButton").click();
  await page.locator("#deliveryResult").waitFor({ state: "visible" });
  const shareLink = await page.locator("#shareLinkInput").inputValue();
  const shareRoute = await page.evaluate(() => new URL(document.querySelector("#shareLinkInput").value).pathname);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-result.png"), fullPage: true });
  await page.locator("#openSharePreviewButton").click();
  await page.locator("#shareView").waitFor({ state: "visible" });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-share-sealed.png"), fullPage: true });
  await page.locator("#shareEnvelopeButton").click();
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(root, ".analysis", "desktop-share-open.png"), fullPage: true });
  const shareState = await page.evaluate(() => ({
    pathname: location.pathname,
    hashLength: location.hash.length,
    revealedVisible: !document.querySelector("#revealedShare").hidden,
    sharedCardPages: document.querySelectorAll("#sharedCardHost .card-page").length,
    sharedRecipient: document.querySelector("#sharedCardHost .message-to")?.textContent.trim(),
  }));

  const lockedCard = await page.evaluate(async () => {
    const response = await fetch("/api/cards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "locked@example.com",
        state: {
          v: 1,
          t: "crimson",
          r: "未来收件人",
          m: "这段文字必须等到约定时间才会出现。",
          s: "此刻的寄信人",
          f: "serif",
          p: "ivory",
          i: "forest",
          d: "custom",
          dd: "2099-01-01",
          st: [],
        },
      }),
    });
    return response.json();
  });
  const lockedPage = await desktop.newPage();
  lockedPage.on("pageerror", (error) => errors.push(`locked share: ${error.message}`));
  lockedPage.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`locked share: ${message.text()}`);
  });
  await lockedPage.goto(lockedCard.url, { waitUntil: "load" });
  await lockedPage.locator("#shareView").waitFor({ state: "visible" });
  await lockedPage.waitForTimeout(300);
  await lockedPage.screenshot({
    path: path.join(root, ".analysis", "desktop-share-locked.png"),
    fullPage: true,
  });
  const lockedShareState = await lockedPage.evaluate(() => ({
    pathname: location.pathname,
    buttonDisabled: document.querySelector("#shareEnvelopeButton").disabled,
    lockStatusVisible: !document.querySelector("#shareLockStatus").hidden,
    lockStatus: document.querySelector("#shareLockStatusText").textContent.trim(),
    revealedHidden: document.querySelector("#revealedShare").hidden,
    privateMessageInPage: document.body.textContent.includes("这段文字必须等到约定时间才会出现。"),
  }));

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobile.newPage();
  mobilePage.on("pageerror", (error) => errors.push(`mobile: ${error.message}`));
  mobilePage.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`mobile: ${message.text()}`);
  });
  await mobilePage.goto(pageUrl, { waitUntil: "load" });
  await mobilePage.waitForTimeout(400);
  await mobilePage.screenshot({
    path: path.join(root, ".analysis", "mobile-opening.png"),
    fullPage: true,
  });
  const mobileOpeningMetrics = await collectLayoutIssues(mobilePage);
  await mobilePage.locator(".envelope-button").click();
  await mobilePage.locator("#studioView").waitFor({ state: "visible" });
  await mobilePage.waitForTimeout(900);
  const mobileTemplateCount = await mobilePage.locator(".template-option").count();
  await mobilePage.locator('[data-panel="stickers"]').click();
  await mobilePage.locator('[data-sticker="laurel"]').click();
  await mobilePage.waitForTimeout(250);
  await mobilePage.screenshot({
    path: path.join(root, ".analysis", "mobile-studio.png"),
    fullPage: true,
  });
  const mobileMetrics = await collectLayoutIssues(mobilePage);
  const mobileLayout = await mobilePage.evaluate(() => {
    const header = document.querySelector(".studio-header").getBoundingClientRect();
    const stage = document.querySelector(".card-stage").getBoundingClientRect();
    const inspector = document.querySelector(".inspector").getBoundingClientRect();
    const rail = document.querySelector(".tool-rail").getBoundingClientRect();
    return {
      header: { top: Math.round(header.top), bottom: Math.round(header.bottom) },
      stage: { top: Math.round(stage.top), bottom: Math.round(stage.bottom) },
      inspector: { top: Math.round(inspector.top), bottom: Math.round(inspector.bottom) },
      rail: { top: Math.round(rail.top), bottom: Math.round(rail.bottom) },
      viewportHeight: innerHeight,
      cardWidth: Math.round(document.querySelector("#cardObject").getBoundingClientRect().width),
    };
  });

  const sharedMobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const sharedMobilePage = await sharedMobile.newPage();
  sharedMobilePage.on("pageerror", (error) => errors.push(`shared mobile: ${error.message}`));
  await sharedMobilePage.goto(shareLink, { waitUntil: "load" });
  await sharedMobilePage.waitForTimeout(400);
  await sharedMobilePage.screenshot({
    path: path.join(root, ".analysis", "mobile-share-sealed.png"),
    fullPage: true,
  });
  await sharedMobilePage.locator("#shareEnvelopeButton").click();
  await sharedMobilePage.waitForTimeout(1000);
  await sharedMobilePage.screenshot({
    path: path.join(root, ".analysis", "mobile-share-open.png"),
    fullPage: true,
  });
  const sharedMobileMetrics = await collectLayoutIssues(sharedMobilePage);
  const sharedMobileState = await sharedMobilePage.evaluate(() => ({
    openingHidden: document.querySelector("#openingView").hidden,
    studioHidden: document.querySelector("#studioView").hidden,
    shareVisible: !document.querySelector("#shareView").hidden,
    revealedVisible: !document.querySelector("#revealedShare").hidden,
    recipient: document.querySelector("#sharedCardHost [contenteditable]")?.textContent.trim(),
  }));
  await sharedMobilePage.locator("#writeBackButton").click();
  await sharedMobilePage.locator("#studioView").waitFor({ state: "visible" });
  const writeBackPath = await sharedMobilePage.evaluate(() => location.pathname);

  const smallMobile = await browser.newContext({
    viewport: { width: 360, height: 667 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const smallMobilePage = await smallMobile.newPage();
  smallMobilePage.on("pageerror", (error) => errors.push(`small mobile: ${error.message}`));
  await smallMobilePage.goto(pageUrl, { waitUntil: "load" });
  await smallMobilePage.waitForTimeout(350);
  await smallMobilePage.screenshot({
    path: path.join(root, ".analysis", "small-mobile-opening.png"),
    fullPage: true,
  });
  await smallMobilePage.locator(".envelope-button").click();
  await smallMobilePage.locator("#studioView").waitFor({ state: "visible" });
  await smallMobilePage.waitForTimeout(850);
  await smallMobilePage.screenshot({
    path: path.join(root, ".analysis", "small-mobile-studio.png"),
    fullPage: true,
  });
  const smallMobileMetrics = await collectLayoutIssues(smallMobilePage);

  const envText = fs.readFileSync(path.join(root, ".env"), "utf8");
  const adminPassword = envText.match(/^ADMIN_PASSWORD=(.*)$/m)?.[1] || "";
  const adminPage = await desktop.newPage();
  adminPage.on("pageerror", (error) => errors.push(`admin: ${error.message}`));
  adminPage.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(`admin: ${message.text()}`);
  });
  await adminPage.goto(`${baseUrl}/admin.html`, { waitUntil: "load" });
  await adminPage.locator("#passwordInput").fill(adminPassword);
  await adminPage.locator("#loginButton").click();
  await adminPage.locator("#dashboardScreen").waitFor({ state: "visible" });
  await adminPage.waitForTimeout(350);
  await adminPage.screenshot({
    path: path.join(root, ".analysis", "desktop-admin.png"),
    fullPage: true,
  });
  const adminState = await adminPage.evaluate(() => ({
    loginHidden: getComputedStyle(document.querySelector("#loginScreen")).display === "none",
    dashboardVisible: getComputedStyle(document.querySelector("#dashboardScreen")).display !== "none",
    cardRows: document.querySelectorAll("#cardsBody tr").length,
    total: document.querySelector("#statTotal").textContent.trim(),
    mailHealth: document.querySelector("#mailHealth").textContent.trim(),
  }));

  await browser.close();
  console.log(
    JSON.stringify(
      {
        pageUrl,
        openingMetrics,
        openingAssets,
        templateCount,
        stickerCount,
        editorMetrics,
        editorState,
        switchedTemplate,
        coverMode,
        switchedPaper,
        selectedMusic,
        shareRoute,
        shareLinkLength: shareLink.length,
        customDeliveryLabel,
        shareState,
        lockedShareState,
        mobileOpeningMetrics,
        mobileMetrics,
        mobileLayout,
        mobileTemplateCount,
        sharedMobileMetrics,
        sharedMobileState,
        writeBackPath,
        smallMobileMetrics,
        adminState,
        errors,
        consoleErrors,
      },
      null,
      2
    )
  );
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
