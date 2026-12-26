(() => {
  "use strict";

  const PRODUCTION_API_BASE_URL = "https://zmyydshd.cc.cd";
  const TOKEN_KEY = "winter-post-admin-token";
  let apiBaseUrl = PRODUCTION_API_BASE_URL;
  let dashboard = null;
  let toastTimer = null;

  const els = {
    loginScreen: document.querySelector("#loginScreen"),
    dashboardScreen: document.querySelector("#dashboardScreen"),
    loginForm: document.querySelector("#loginForm"),
    passwordInput: document.querySelector("#passwordInput"),
    loginButton: document.querySelector("#loginButton"),
    loginError: document.querySelector("#loginError"),
    refreshButton: document.querySelector("#refreshButton"),
    logoutButton: document.querySelector("#logoutButton"),
    sessionState: document.querySelector("#sessionState"),
    dashboardTimestamp: document.querySelector("#dashboardTimestamp"),
    mailHealth: document.querySelector("#mailHealth"),
    mailFrom: document.querySelector("#mailFrom"),
    statTotal: document.querySelector("#statTotal"),
    statSent: document.querySelector("#statSent"),
    statIssue: document.querySelector("#statIssue"),
    statOpened: document.querySelector("#statOpened"),
    statOpenCount: document.querySelector("#statOpenCount"),
    cardsBody: document.querySelector("#cardsBody"),
    emptyState: document.querySelector("#emptyState"),
    searchInput: document.querySelector("#searchInput"),
    statusFilter: document.querySelector("#statusFilter"),
    mailTestForm: document.querySelector("#mailTestForm"),
    mailTestEmail: document.querySelector("#mailTestEmail"),
    mailTestButton: document.querySelector("#mailTestButton"),
    toast: document.querySelector("#toast"),
  };

  function safeCreateIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
    }
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 3000);
  }

  function getToken() {
    return window.sessionStorage.getItem(TOKEN_KEY) || "";
  }

  function setToken(token) {
    if (token) window.sessionStorage.setItem(TOKEN_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_KEY);
  }

  async function resolveApiBaseUrl() {
    const configured = document
      .querySelector('meta[name="winter-post-api-base"]')
      ?.getAttribute("content")
      ?.trim();
    if (configured) return configured.replace(/\/+$/, "");
    if (["127.0.0.1", "localhost", "::1", "[::1]"].includes(window.location.hostname)) {
      return window.location.origin;
    }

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
      // The separate backend remains the production fallback.
    } finally {
      window.clearTimeout(timeout);
    }
    return PRODUCTION_API_BASE_URL;
  }

  function apiUrl(path) {
    return new URL(path, `${apiBaseUrl}/`).toString();
  }

  async function request(path, options = {}) {
    const token = getToken();
    const headers = {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };
    const response = await fetch(apiUrl(path), { ...options, headers });
    let payload = null;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }
    if (!response.ok) {
      const requestError = new Error(payload?.error || "请求失败");
      requestError.status = response.status;
      throw requestError;
    }
    return payload;
  }

  function setLoginBusy(busy) {
    els.loginButton.disabled = busy;
    els.loginButton.innerHTML = busy
      ? '<span class="button-loader" aria-hidden="true"></span><span>正在验证</span>'
      : '<i data-lucide="key-round" aria-hidden="true"></i><span>进入管理台</span>';
    safeCreateIcons();
  }

  function showLogin(message = "") {
    els.loginScreen.hidden = false;
    els.dashboardScreen.hidden = true;
    els.refreshButton.hidden = true;
    els.logoutButton.hidden = true;
    els.sessionState.textContent = "安全会话";
    els.loginError.hidden = !message;
    els.loginError.textContent = message;
    window.setTimeout(() => els.passwordInput.focus(), 50);
  }

  function showDashboard() {
    els.loginScreen.hidden = true;
    els.dashboardScreen.hidden = false;
    els.refreshButton.hidden = false;
    els.logoutButton.hidden = false;
    els.sessionState.textContent = "已加密验证";
  }

  async function login(event) {
    event.preventDefault();
    const password = els.passwordInput.value;
    if (!password) return;
    setLoginBusy(true);
    els.loginError.hidden = true;
    try {
      const result = await request("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      setToken(result.token);
      els.passwordInput.value = "";
      await loadDashboard();
      showDashboard();
    } catch (error) {
      const message =
        error.status === 401
          ? "密码不正确，请重新输入。"
          : error.status === 503
            ? "管理端尚未配置，请先在部署环境中设置管理员密码和会话密钥。"
            : "登录失败，请检查网络后重试。";
      showLogin(message);
    } finally {
      setLoginBusy(false);
    }
  }

  function formatDate(value, includeTime = true) {
    if (!value) return "-";
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "-";
    return new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      ...(includeTime ? { hour: "2-digit", minute: "2-digit", hour12: false } : {}),
    }).format(date);
  }

  function deliveryStatus(card) {
    const status = card.delivery?.status || "pending";
    if (status === "sent") return { id: "sent", label: "服务器已接收" };
    if (status === "failed") return { id: "failed", label: "投递失败" };
    return { id: "pending", label: "待确认" };
  }

  function makeCell(className = "") {
    const cell = document.createElement("td");
    if (className) cell.className = className;
    return cell;
  }

  function renderCardRow(card) {
    const row = document.createElement("tr");
    const recipientCell = makeCell();
    const recipient = document.createElement("div");
    recipient.className = "recipient-cell";
    const recipientName = document.createElement("strong");
    recipientName.textContent = card.recipient || "未命名";
    const email = document.createElement("span");
    email.textContent = card.delivery?.email || "未记录邮箱";
    recipient.append(recipientName, email);
    recipientCell.append(recipient);

    const templateCell = makeCell();
    const template = document.createElement("span");
    template.className = "template-chip";
    template.textContent = card.template || "evergreen";
    templateCell.append(template);

    const dateCell = makeCell("date-cell");
    const date = document.createElement("div");
    date.textContent = formatDate(card.deliveryAt);
    const created = document.createElement("span");
    created.textContent = `创建 ${formatDate(card.createdAt)}`;
    dateCell.append(date, created);

    const status = deliveryStatus(card);
    const statusCell = makeCell();
    const statusChip = document.createElement("span");
    statusChip.className = `status-chip ${status.id}`;
    statusChip.textContent = status.label;
    if (card.delivery?.error) {
      statusChip.title = card.delivery.error;
      statusChip.setAttribute("aria-label", `${status.label}：${card.delivery.error}`);
    }
    statusCell.append(statusChip);

    const openCell = makeCell();
    const openCount = document.createElement("span");
    openCount.className = "open-count";
    openCount.textContent = card.openCount ? `${card.openCount} 次` : "未打开";
    openCell.append(openCount);

    const actionCell = makeCell();
    const resend = document.createElement("button");
    resend.type = "button";
    resend.className = "resend-button";
    resend.title = "重新发送邮件";
    resend.setAttribute("aria-label", `向 ${card.recipient || "收件人"} 重新发送邮件`);
    resend.innerHTML = '<i data-lucide="send" aria-hidden="true"></i>';
    resend.addEventListener("click", () => resendCard(card, resend));
    actionCell.append(resend);

    row.append(recipientCell, templateCell, dateCell, statusCell, openCell, actionCell);
    return row;
  }

  function filteredCards() {
    if (!dashboard) return [];
    const query = els.searchInput.value.trim().toLowerCase();
    const filter = els.statusFilter.value;
    return dashboard.cards.filter((card) => {
      const status = deliveryStatus(card).id;
      if (filter !== "all" && filter !== status && !(filter === "opened" && card.openCount)) {
        return false;
      }
      if (!query) return true;
      return [card.recipient, card.sender, card.id, card.delivery?.email, card.template]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }

  function renderTable() {
    const cards = filteredCards();
    els.cardsBody.replaceChildren(...cards.map(renderCardRow));
    els.emptyState.hidden = cards.length > 0;
    safeCreateIcons();
  }

  function renderDashboard() {
    if (!dashboard) return;
    const { stats, mail } = dashboard;
    els.statTotal.textContent = String(stats.total);
    els.statSent.textContent = String(stats.sent);
    els.statIssue.textContent = String(stats.failed + stats.pending);
    els.statOpened.textContent = String(stats.opened);
    els.statOpenCount.textContent = `${stats.opens} 次阅读`;
    els.mailHealth.textContent = mail.configured ? "SMTP 已配置" : "SMTP 未配置";
    els.mailFrom.textContent = mail.from ? `${mail.host} · ${mail.from}` : mail.host || "未配置发件账号";
    els.dashboardTimestamp.textContent = `数据更新于 ${formatDate(dashboard.generatedAt)}`;
    renderTable();
  }

  async function loadDashboard() {
    dashboard = await request("/api/admin/dashboard", { method: "GET" });
    renderDashboard();
  }

  async function refreshDashboard(showMessage = false) {
    els.refreshButton.disabled = true;
    try {
      await loadDashboard();
      if (showMessage) showToast("管理数据已刷新");
    } catch (error) {
      if (error.status === 401) {
        setToken("");
        showLogin("登录已过期，请重新验证。");
      } else {
        showToast("无法刷新管理数据，请稍后重试");
      }
    } finally {
      els.refreshButton.disabled = false;
    }
  }

  async function resendCard(card, button) {
    let email = card.delivery?.email || "";
    if (!email) {
      email = window.prompt("这张旧贺卡没有记录收件邮箱，请输入需要重发的地址：", "") || "";
      if (!email) return;
    }
    button.disabled = true;
    try {
      await request(`/api/admin/cards/${encodeURIComponent(card.id)}/resend`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      showToast(`邮件已交给服务器：${email}`);
      await refreshDashboard();
    } catch (error) {
      showToast(error.message || "重发失败，请检查 SMTP 状态");
    } finally {
      button.disabled = false;
    }
  }

  async function sendMailTest(event) {
    event.preventDefault();
    const email = els.mailTestEmail.value.trim();
    if (!email) return;
    els.mailTestButton.disabled = true;
    const previous = els.mailTestButton.innerHTML;
    els.mailTestButton.innerHTML =
      '<span class="button-loader" aria-hidden="true"></span><span>正在连接 SMTP</span>';
    try {
      await request("/api/admin/mail-test", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      showToast(`测试邮件已交给 SMTP：${email}`);
    } catch (error) {
      showToast(error.message || "测试邮件发送失败");
    } finally {
      els.mailTestButton.disabled = false;
      els.mailTestButton.innerHTML = previous;
      safeCreateIcons();
    }
  }

  function logout() {
    setToken("");
    dashboard = null;
    showLogin();
    showToast("已安全退出管理台");
  }

  async function init() {
    apiBaseUrl = await resolveApiBaseUrl();
    els.loginForm.addEventListener("submit", login);
    els.refreshButton.addEventListener("click", () => refreshDashboard(true));
    els.logoutButton.addEventListener("click", logout);
    els.searchInput.addEventListener("input", renderTable);
    els.statusFilter.addEventListener("change", renderTable);
    els.mailTestForm.addEventListener("submit", sendMailTest);
    safeCreateIcons();

    const token = getToken();
    if (!token) {
      showLogin();
      return;
    }
    try {
      await loadDashboard();
      showDashboard();
    } catch (error) {
      setToken("");
      showLogin(error.status === 401 ? "登录已过期，请重新验证。" : "暂时无法连接管理服务。");
    }
  }

  init().catch((error) => {
    console.error(error);
    showLogin("管理台载入失败，请刷新页面重试。");
  });
})();
