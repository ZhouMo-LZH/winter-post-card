# 冬笺 · Winter Post

冬日电子贺卡网站。用户可以在浏览器里制作封面、纸张、题字和贴纸，填写收件人邮箱与打开时间；后端会保存贺卡，并通过 QQ 邮箱发送前端分享链接。未到打开时间的正文不会出现在元数据接口或页面中。

## 当前生产架构

这个仓库同时包含前端和 Vercel Serverless 后端，生产环境拆成两个 Vercel 项目：

| 服务 | Vercel 项目 | 公开域名 | 作用 |
| --- | --- | --- | --- |
| 前端 | `winter-post-card-8ass` | `https://zmyyds.cc.cd` | 静态页面、制作台、拆信页面 |
| 后端 | `winter-post-backend` | `https://zmyydshd.cc.cd` | API、MySQL、QQ SMTP |

前端分享链接始终指向前端域名，例如：

```text
https://zmyyds.cc.cd/c/<card-id>
```

后端的健康检查：

```text
https://zmyydshd.cc.cd/api/health
```

正常响应应包含：

```json
{
  "ok": true,
  "service": "winter-post",
  "storage": "mysql"
}
```

## 本地运行

需要 Node.js 20 或更高版本。

```powershell
Copy-Item .env.example .env
npm install
npm start
```

打开 `http://127.0.0.1:4173/`。

不配置 `DATABASE_URL` 时，服务会把贺卡写入 `data/cards.json`。配置 MySQL 后会自动使用 `cards` 表，并在首次请求时创建表结构。

## 生产环境变量

后端 Vercel 项目至少需要以下变量。真实值只放在 Vercel 和本地 `.env`，不要提交到 GitHub，也不要把数据库密码或 QQ 授权码写进前端。

| 变量 | 生产用途 |
| --- | --- |
| `PUBLIC_BASE_URL` | `https://zmyyds.cc.cd`，生成邮件中的前端贺卡链接 |
| `FRONTEND_ORIGIN` | `https://zmyyds.cc.cd`，允许前端跨域访问 API |
| `SERVE_STATIC` | 后端设置为 `false`，静态页面由前端项目提供 |
| `DATABASE_URL` | MySQL 连接串，包含数据库地址、库名、用户名和密码 |
| `DB_SSL` | 数据库要求 TLS 时设置 `true` 或 `required` |
| `DB_SSL_REJECT_UNAUTHORIZED` | 数据库服务商要求关闭证书校验时设置为 `false` |
| `SMTP_HOST` | `smtp.qq.com` |
| `SMTP_PORT` | `465` 或 `587` |
| `SMTP_SECURE` | `465` SSL 使用 `true`，`587` STARTTLS 使用 `false` |
| `SMTP_REQUIRE_TLS` | `587` STARTTLS 通常设置为 `true` |
| `SMTP_USER` | 发件 QQ 邮箱地址 |
| `SMTP_PASS` | QQ 邮箱 SMTP 授权码，不是 QQ 登录密码 |
| `MAIL_FROM` | 一般与 `SMTP_USER` 相同 |
| `ADMIN_PASSWORD` | 管理员密码，至少 8 位 |
| `ADMIN_SESSION_SECRET` | 管理员会话签名密钥，至少 24 位随机字符串 |
| `ADMIN_SESSION_TTL_SECONDS` | 管理员会话有效期，默认 12 小时 |

QQ 邮箱发信前需要在 QQ 邮箱网页版的“设置 > 账号 > POP3/IMAP/SMTP 服务”开启 SMTP，并生成授权码。

也支持 `DB_HOST`、`DB_PORT`、`DB_NAME`、`DB_USER`、`DB_PASSWORD` 分开配置，优先级低于 `DATABASE_URL`。本地可以用 Navicat 连接同一组数据库参数查看 `cards` 表；应用运行时会自动创建表，不需要手动建表。

本地测试不需要真实发信，可设置：

```dotenv
MAIL_DRIVER=json
```

## Vercel 部署

两个 Vercel 项目都连接本仓库的 `main` 分支，推送到 `main` 会触发自动部署。

后端项目：

- Root Directory 使用仓库根目录。
- API 入口位于 `api/`，包括健康检查、创建贺卡、读取元数据和拆信接口。
- 设置上表中的后端环境变量。
- 不要把 `SERVE_STATIC` 设置为 `true`，否则后端会额外提供静态文件。
- `vercel.json` 中的 `/c/:path*` 重写只服务于前端分享路径；后端 API 通过 `api/` 函数处理。

前端项目：

- Root Directory 使用仓库根目录。
- 使用静态部署，`index.html`、`app.js`、`styles.css` 和 `assets/` 会被发布。
- `app.js` 中的生产 API 地址为 `https://zmyydshd.cc.cd`，也可以通过 `meta[name="winter-post-api-base"]` 覆盖。
- `/c/:id` 会重写到首页，再由前端读取卡片 ID 和后端 API。

管理员入口为 `https://zmyyds.cc.cd/admin.html`，登录后可以查看 SMTP 投递记录、打开数据、失败原因、重发指定邮件，并向任意邮箱发送 SMTP 测试信。管理员密码只配置在后端环境变量中，不会写入前端。

当前 API 路由：

```text
GET  /api/health
POST /api/cards
GET  /api/cards/:id
POST /api/cards/:id/open
POST /api/admin/login
GET  /api/admin/dashboard
POST /api/admin/cards/:id/resend
POST /api/admin/mail-test
```

`POST /api/cards` 接收：

```json
{
  "state": {
    "v": 1,
    "t": "evergreen",
    "r": "收件人",
    "m": "正文",
    "s": "署名",
    "f": "serif",
    "p": "ivory",
    "i": "forest",
    "d": "now",
    "dd": "",
    "st": []
  },
  "email": "recipient@example.com"
}
```

未来贺卡的 `GET /api/cards/:id` 只返回信封元数据；`POST /api/cards/:id/open` 在到达 `deliveryAt` 前返回 HTTP `423` 和错误码 `CARD_LOCKED`。

## DNSHE 域名

两个域名都在 DNSHE 添加 A 记录，名称使用 `@`：

```text
zmyyds.cc.cd    A    216.198.79.1
zmyydshd.cc.cd  A    216.198.79.1
```

Vercel 完成域名验证和 HTTPS 证书签发后，分别在前端、后端项目的 Domains 设置中绑定域名。若 Vercel 给出的目标值发生变化，应以 Vercel Domains 页面显示的目标为准。

当前系统代理已关闭；如果本机浏览器或 DNS 缓存仍返回旧结果，先刷新 DNS 缓存再检查域名。

## 测试与验收

```powershell
npm test
```

测试覆盖邮箱校验、未来贺卡锁定和正文保密、立即打开、服务重启后的持久化、展示字段、管理员鉴权、后台数据、重发和 SMTP 测试信，以及非法请求拒绝。

生产验收应至少检查：

1. `https://zmyyds.cc.cd` 能打开制作台。
2. `https://zmyydshd.cc.cd/api/health` 返回 `storage: "mysql"`。
3. 前端创建贺卡后，邮件链接的前端域名正确。
4. `/c/<id>` 能读取元数据；未到时间时拆信按钮禁用，且页面没有泄露正文。
5. 到时间后打开贺卡，`openCount` 增加，正文正常显示。
6. 桌面 Edge 和手机尺寸都无横向溢出。

## 素材来源

- `assets/card-blue.png`：Wikimedia Commons，`Christmas Card Blue.png`，CC0。
- `assets/card-green.png`：Wikimedia Commons，`Christmas Card Green.png`，CC0。
- `assets/card-vintage.jpg`：Wikimedia Commons，`Christmas Card 03 circa 1900.jpg`，Public Domain。
- `assets/card-crimson.png` 与 `assets/card-evergreen.png`：从用户提供的参考视频中提取，当前仅用于这个项目。
- `assets/lucide.min.js`：Lucide 图标库，ISC License。

公开或商业发布前，请确认这些素材的使用授权，并按需要替换为自有素材。
