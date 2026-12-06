# 个人网站 / 学院内部网站（基础版）

基于 Next.js 16 + TypeScript + Tailwind CSS 4 的静态优先个人网站。中英双语、亮/暗主题、Markdown 内容管理，并预留可替换的登录认证接口。

完整规格见 [SPECIFICATION.md](./SPECIFICATION.md)；双击 `打开规格网页.command` 可在本地浏览器实时查看规格（文件改动自动刷新）。

## 环境

- Node.js 22 LTS（本机已安装在 `~/.local/node`，运行命令前可执行 `export PATH="$HOME/.local/node/bin:$PATH"`）
- macOS / Linux 均可

```bash
npm install
npm run dev
```

打开 http://localhost:3000 。根路径会按浏览器语言跳转到 `/zh` 或 `/en`。

## 页面

| 路径 | 说明 |
| --- | --- |
| `/zh`、`/en` | 首页 |
| `/{locale}/about` | 关于我（Markdown） |
| `/{locale}/projects` | 项目列表与详情 |
| `/{locale}/posts` | 文章列表与详情 |
| `/{locale}/contact` | 联系方式 |
| `/{locale}/login` | 演示登录（一期为本地模拟会话） |
| `/{locale}/account` | 登录状态与角色权限演示 |

语言切换按钮位于页头，切换后停留在当前页面；`zh` 为默认语言，英文文件缺失时自动回退到中文内容。

## 更新内容

内容放在 `content/{zh,en}/`，使用 Markdown + frontmatter：

```
content/
├─ zh/
│  ├─ pages/about.md
│  ├─ projects/*.md
│  └─ posts/*.md
└─ en/...
```

步骤：编辑 Markdown → `npm run dev` 预览 → 提交 Git → CI 自动发布。

- 项目 frontmatter：`title`、`date`、`summary`、`tags`、`featured`、`order`、`year`、`role`、`link`、`draft`
- 文章 frontmatter：`title`、`date`、`summary`、`tags`、`featured`、`draft`
- `draft: true` 的文件不会发布
- 个人资料（姓名、职称、邮箱、链接）在 `lib/site-config.ts`，当前均为占位符

## 登录与统一认证

认证抽象层位于 `lib/auth/`：

- `types.ts`：`AuthProvider` / `Session` / `Role` 接口
- `mock-provider.ts`：一期演示实现，会话存浏览器本地
- `http-provider.ts`：服务端模式实现，通过 `/api/auth/*` 读写签名 Cookie
- `guard.ts`：`canAccess(session, roles)` 权限判断

二期对接学校统一认证时：在 `server/auth.mjs` 的 `/api/auth/callback` 中实现 CAS / OAuth2 / SAML 校验并建立会话，前端页面无需修改。相关环境变量见 `.env.example`。

> 密钥只放在服务端环境变量中，不要写入前端代码或提交到仓库。

## 构建与部署

### GitHub Pages（静态）

```bash
npm run build:static
# 产物在 out/
```

GitHub Actions 工作流 `.github/workflows/deploy-pages.yml` 会在 push 到 `main` 后自动构建并发布。

本项目部署在 **`gdvzz/myw3`** 项目仓库：

- 仓库地址：`https://github.com/gdvzz/myw3`
- 站点地址：`https://gdvzz.github.io/myw3/`
- 工作流已固定 `NEXT_BASE_PATH=/myw3` 与 `NEXT_PUBLIC_BASE_PATH=/myw3`，无需额外设置
- 首次部署：在 GitHub 创建空仓库 `myw3`（不要勾选 README），然后 `Settings → Pages → Source` 选择 **GitHub Actions**
- 静态模式下登录为演示会话，不提供服务端回调
- 若以后改为用户站点 `gdvzz.github.io` 或绑定自定义域名根路径，请把两个 `BASE_PATH` 清空并更新 `NEXT_PUBLIC_SITE_URL`

### 国内云主机（Node 服务）

```bash
npm run build:server
npm run start:server
# 默认监听 3000，可用 PORT 环境变量修改
```

生产环境建议：Nginx 反向代理 + HTTPS + systemd/PM2 守护，或直接使用 `Dockerfile` 构建镜像。Nginx 示例见 `deploy/nginx.conf`。

- 域名 `gdvzz.com` / `gdvzz.online` 已完成 ICP 备案，可直接使用
- HTTPS 下设置 `COOKIE_SECURE=1`、`AUTH_SECRET=<随机字符串>`
- 学校统一认证的回调地址应配置为 `https://你的域名/api/auth/callback`

## 检查

```bash
npm run typecheck
npm run lint
npm run build:static
npm run build:server
```
