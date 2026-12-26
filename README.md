# 冬笺 · Winter Post

一个前后端一体的冬日电子贺卡网站。前端保留封面、纸张、题字、贴纸、封缄和拆信动画；后端负责持久化贺卡、保护未到时间的正文，并在约定时间后才允许打开。

## 本地运行

需要 Node.js 20 或更高版本。

```powershell
npm start
```

打开：

```text
http://127.0.0.1:4173/
```

健康检查：

```text
http://127.0.0.1:4173/api/health
```

## 已有功能

- 火漆信封首屏、拆信动画和桌面三栏制作台。
- 四套封面、四种纸张、四种墨水颜色和八种贴纸。
- 收件人、正文、署名和字体实时编辑。
- 贴纸拖动、缩放、前后层级调整和删除。
- 装信封动画，以及立即送达、平安夜、圣诞节和自定义日期。
- 服务端持久化贺卡，并通过 QQ 邮箱发送 `/c/<id>` 贺卡链接。
- 未到时间时只返回信封元数据，正文不会出现在页面或接口响应中。
- 到点前禁用拆信按钮并显示倒计时，到点后自动解锁。
- 收件人拆信、复制贺卡链接、写回信和返回制作台。
- 兼容旧版 `#card=<base64>` 本地分享链接。
- 桌面、平板和手机响应式布局。

## 数据持久化

贺卡默认保存在：

```text
data/cards.json
```

服务使用临时文件加原子重命名写入，单进程运行即可。请把整个 `data` 目录作为持久化数据备份：

```powershell
Copy-Item .\data .\backup\data -Recurse
```

生产环境建议挂载独立持久化卷，不要只保存容器内部文件。

## 环境变量

可复制 `.env.example` 中的变量到部署平台。

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `HOST` | `0.0.0.0` | 监听地址 |
| `PORT` | `4173` | 服务端口 |
| `DATA_DIR` | `./data` | 贺卡数据目录 |
| `PUBLIC_BASE_URL` | 自动识别 | 生成分享链接使用的公开域名，例如 `https://card.example.com` |
| `SMTP_HOST` | `smtp.qq.com` | QQ 邮箱 SMTP 服务器 |
| `SMTP_PORT` | `465` | SMTP 端口 |
| `SMTP_SECURE` | `true` | 使用 TLS |
| `SMTP_USER` | 无 | 发件 QQ 邮箱地址 |
| `SMTP_PASS` | 无 | QQ 邮箱 SMTP 授权码，不是 QQ 登录密码 |
| `MAIL_FROM` | `SMTP_USER` | 发件人地址 |

反向代理部署时必须设置 `PUBLIC_BASE_URL`。服务也会读取 `X-Forwarded-Host` 和 `X-Forwarded-Proto`。

在生产环境必须配置 `SMTP_USER` 和 `SMTP_PASS`。在 QQ 邮箱网页版的“设置 > 账号 > POP3/IMAP/SMTP 服务”中开启 SMTP 服务并生成授权码。授权码只放在服务端环境变量中，不能写进前端代码。

## Docker 部署

直接构建并运行：

```powershell
docker build -t winter-post .
docker run -d --name winter-post -p 4173:4173 -v winter-post-data:/app/data winter-post
```

或者使用 Compose：

```powershell
$env:PUBLIC_BASE_URL = "https://card.example.com"
$env:SMTP_USER = "your-account@qq.com"
$env:SMTP_PASS = "your-smtp-authorization-code"
$env:MAIL_FROM = $env:SMTP_USER
docker compose up -d --build
```

停止服务：

```powershell
docker compose down
```

`docker compose down` 不会删除命名卷。不要把 `winter-post-data` 卷和 `data/cards.json` 同时删除。

## 公网部署

把仓库或整个目录部署到任意支持 Node.js 或 Docker 的服务器，然后：

1. 挂载持久化磁盘到 `DATA_DIR`。
2. 设置 `PUBLIC_BASE_URL` 为正式 HTTPS 域名。
3. 让反向代理把全部路径转发到 `127.0.0.1:4173`，包括 `/api/*` 和 `/c/*`。
4. 只暴露一个 Node.js 实例写入同一个数据文件。
5. 定期备份 `data/cards.json`。

如果平台有临时文件系统，例如部分无状态容器服务，必须配置持久卷；否则重启后分享链接会失效。

## API

```text
GET  /api/health
POST /api/cards
GET  /api/cards/:id
POST /api/cards/:id/open
```

`POST /api/cards` 接收 `{ "state": { ... }, "email": "recipient@example.com" }`，创建贺卡后立即通过配置好的 QQ SMTP 发送链接。普通元数据接口不会返回正文；`POST /api/cards/:id/open` 在到达 `deliveryAt` 前返回 HTTP 423 和错误码 `CARD_LOCKED`。

## 测试

```powershell
npm test
```

测试覆盖邮箱校验与发信、未来贺卡锁定、正文保密、立即打开、服务重启后持久化，以及非法请求拒绝。

完整浏览器验证：

```powershell
node .\.tools\verify.cjs
```

该脚本使用本地 Edge 和 `.tools/node_modules/playwright-core`，会检查桌面、手机、分享页、未来贺卡与返回制作台流程。

## 素材来源

- `assets/card-blue.png`：Wikimedia Commons，`Christmas Card Blue.png`，CC0。
- `assets/card-green.png`：Wikimedia Commons，`Christmas Card Green.png`，CC0。
- `assets/card-vintage.jpg`：Wikimedia Commons，`Christmas Card 03 circa 1900.jpg`，Public Domain。
- `assets/card-crimson.png` 与 `assets/card-evergreen.png`：从用户提供的参考视频中提取，当前仅用于这个项目。公开或商业发布前建议替换为自有或已获授权素材。
- `assets/lucide.min.js`：Lucide 图标库，ISC License。

## 文件结构

```text
.
├── assets/
├── data/
├── test/
├── .tools/
├── app.js
├── compose.yaml
├── Dockerfile
├── index.html
├── package.json
├── README.md
├── server.js
└── styles.css
```
