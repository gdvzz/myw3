# 个人网站 / 学院内部网站（模板）

基于 Next.js 16 + TypeScript + Tailwind CSS 4 的静态优先网站模板。中英双语、亮/暗主题、Markdown 内容管理，并预留可替换的登录认证接口。

本仓库 `myw3` **只作为模板**持续完善；真实站点（个人站 `gdw3`、学院站 `aiw3`）从模板克隆，保留共同 Git 历史，之后用 `git merge` 拉取模板更新。具体见[模板与派生站点同步](#模板与派生站点同步)。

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

## 模板与派生站点同步

### 为什么用克隆而不是 “Use this template”

GitHub 的 “Use this template” 生成的仓库不保留模板提交历史，后续无法直接 `git merge` 模板更新。正确做法是 **克隆模板 → 把 `origin` 改名为 `template` → 再添加站点自己的 `origin`**，这样两边始终共享历史。

### 新建一个站点

1. 在 GitHub 创建空仓库（例如 `gdvzz/gdw3`），**不要**勾选 README / .gitignore / License。
2. 在模板目录执行：

   ```bash
   tools/create-site.sh gdw3
   # 或指定目录：tools/create-site.sh aiw3 ~/gdvzz/aiw3
   ```

   脚本会克隆 `gdvzz/myw3` 到 `~/gdvzz/gdw3`，自动配置：

   - `template` → `git@githubvzz.com:gdvzz/myw3.git`
   - `origin` → `git@githubvzz.com:gdvzz/gdw3.git`

   若目标空仓库已存在，会直接完成首次推送。
3. 修改站点资料（至少）：

   - `lib/site-config.ts`：姓名、身份、简介、邮箱、外链
   - `content/zh/`、`content/en/`：关于、项目、文章
   - `public/`：头像、封面等素材
   - `lib/i18n/config.ts`：如需调整站内固定文案
4. 本地预览、提交并推送：

   ```bash
   npm run dev
   git add -A
   git commit -m "Customize site"
   git push -u origin main
   ```

5. 在 GitHub 仓库 `Settings → Pages → Source` 选择 **GitHub Actions**。

### 同步模板更新

```bash
cd ~/gdvzz/gdw3
tools/sync-template.sh
```

脚本会检查工作区、拉取 `template/main`、列出新增提交并执行 merge。规则：

- `content/**`、`lib/site-config.ts`、`public/CNAME` 由 `.gitattributes` 的 `merge=ours` **自动保留本站版本**，不会被模板占位内容覆盖。
- 其他文件若冲突，脚本会停下并列出文件；处理后 `git add` + `git commit`，或 `git merge --abort` 放弃。
- 想所有冲突都保留本站版本，可用：

  ```bash
  tools/sync-template.sh --prefer-site
  ```

- 同步后先验证再推送：

  ```bash
  npm run typecheck && npm run build:static
  git push
  ```

> 模板改动 `lib/site-config.ts` 的结构时，`merge=ours` 会保留本站旧文件，可能缺少新字段。同步后留意脚本提示，必要时对照模板补字段。

### 对象格式必须是 SHA-256

本模板仓库使用 **SHA-256** 对象格式，派生仓库也必须相同，否则 `git push` / `git merge` 会报 `does not support this repository's hash algorithm`。

```bash
# 查看任意公开仓库的格式
curl -fsSL https://api.github.com/repos/gdvzz/gdw3/hash-algorithm
# {"hash_algorithm":"sha256"}
```

从模板 `git clone` 出来的仓库自然是 SHA-256；请勿用 SHA-1 仓库混推。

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

工作流已做成**站点无关**，派生仓库不需要改 CI：

- 项目仓库自动使用 `https://<owner>.github.io/<repo>`，子路径自动推导
- 用户/组织站点（`<owner>.github.io`）自动使用根路径
- 模板仓库 `gdvzz/myw3` 的地址为 `https://gdvzz.github.io/myw3/`
- 首次部署：在 GitHub 创建空仓库，然后 `Settings → Pages → Source` 选择 **GitHub Actions**
- 静态模式下登录为演示会话，不提供服务端回调

绑定自定义域名（如 `https://gdvzz.com`）时，在仓库 `Settings → Secrets and variables → Actions → Variables` 新建变量 **`SITE_URL`**，值为完整地址；工作流会自动以根路径构建。自定义域名还需在 `public/CNAME` 写入域名并配置 DNS。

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
