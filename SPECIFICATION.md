# 个人网站规格说明书（v1.2）

> 状态：**规格已确认**；一期 M1–M6 已实现，lint / typecheck / 静态构建 / 服务端构建 / 运行验证均通过。模板同步机制已落地，等待补充真实个人资料、项目文章素材与学校统一认证文档后进入二期。
> 变更记录：v0.1 → v1.0 锁定技术栈、内容方案、部署形态与视觉基调；v1.0 → v1.1 同步一期实现结果（目录结构、认证接口、构建脚本与验证结论）；v1.1 → v1.2 增加模板与派生站点同步机制，GitHub Pages 工作流改为站点无关。

---

## 0. 背景与目标

| 项 | 说明 |
| --- | --- |
| 当前目标 | 搭建一个**简洁、有质感**的个人网站，展示个人简介、成果、文章与联系方式 |
| 中期目标 | 以同一套代码为基础，扩展出**学院内部网站**（需要登录验证与角色权限） |
| 关键约束 | 登录后续要与**学校统一认证鉴权接口**对接（协议待学校提供文档后确定） |
| 部署目标 | **同时支持** GitHub Pages 与国内云主机两套发布流程 |
| 内容维护 | Markdown 文件同仓管理，改文件即更新 |

设计原则：**先做对，再做多**。一期不引入数据库、不引入后台服务，保持可静态部署；把"登录"做成可替换的接口，为二期留好扩展点。

### 已确认决策

| 决策项 | 结论 |
| --- | --- |
| 技术栈 | Next.js（App Router）+ TypeScript + Tailwind CSS |
| 内容更新 | Markdown 文件（Content as Code），不引入 CMS |
| 学校认证协议 | 暂不确定；先完成认证接口 + Mock 实现，拿到文档后只替换实现 |
| 部署 | GitHub Pages（静态）与国内云主机（Node 服务）两套都要 |
| 视觉基调 | 亮色为主 + 暗色可切换；**中英双语** |
| 简历下载页 | 本次不纳入（如后续需要再加） |

---

## 1. 范围与分期

| 阶段 | 名称 | 交付内容 | 部署形态 |
| --- | --- | --- | --- |
| 一期 | 个人网站（公开） | 静态站点 + 中英双语 + 内容展示 + 登录入口占位 | GitHub Pages / 云主机静态托管 |
| 二期 | 学院内部网站 | 真实登录、统一认证对接、角色权限、内部内容 | 国内云主机（Node 服务 + Nginx） |

> 一期所有"登录相关"代码都是**骨架 + 本地模拟**，不接触真实学校账号系统；二期只替换认证实现，不改页面结构。

---

## 2. 功能清单

### 2.1 一期：个人网站

| 优先级 | 模块 | 功能说明 |
| --- | --- | --- |
| P0 | 首页 | Hero 区（姓名 / 身份 / 一句话简介 / 主要入口）、精选项目或文章 |
| P0 | 关于我 | 个人简介、技能标签、教育/工作经历时间线 |
| P0 | 项目/成果 | 卡片列表 + 详情页（封面、描述、技术标签、链接） |
| P0 | 文章/博客 | 列表（按标签筛选）+ 详情页，Markdown 排版与代码高亮 |
| P0 | 联系我 | 邮箱、社交/学术链接（个人主页、Google Scholar、GitHub 等） |
| P0 | 中英双语 | 全站内容中英切换，URL 或状态持久化；缺译文时回退到中文 |
| P0 | 主题 | 亮色为主 + 暗色切换，跟随系统并可手动覆盖 |
| P0 | 全站基础 | 响应式布局、SEO（title/description/OG/sitemap/robots）、404 页 |
| P0 | 登录占位 | 登录入口、登录页、回调页、登录状态组件、鉴权中间件骨架（模拟模式） |
| P1 | 站内搜索 | 构建期索引 + 纯前端搜索（无需后端） |
| P2 | 留言板 / 友链 / 影集 | 视时间与隐私需求决定 |

### 2.2 二期：学院内部网站（预留）

| 模块 | 功能说明 |
| --- | --- |
| 统一认证登录 | 对接学校 CAS / OAuth2 / SAML（拿到文档后确定），支持退出登录 |
| 用户与角色 | 首次登录自动建号，角色：访客 / 学生 / 教师 / 管理员（可配置） |
| 权限控制 | 路由级 + 内容级鉴权，未登录跳转登录页，无权限显示友好提示 |
| 内部内容 | 通知公告、资料下载、成员名录等（复用一期的文章内容模型） |
| 管理界面 | 可选：若出现多人非技术维护需求，再引入 Git-backed CMS（Decap CMS） |

---

## 3. 技术架构

### 3.1 已确认方案

- **框架**：Next.js（App Router）+ TypeScript
  - 同一套代码可产出**纯静态站点**（GitHub Pages）和**Node 服务端站点**（国内云主机）。
- **样式**：Tailwind CSS + CSS 变量（主题色、亮暗主题集中管理）
- **内容**：Markdown / MDX 文件 + frontmatter 类型校验
- **国际化**：中英双语，文案与内容按语言分组，切换时保持当前页面
- **认证**：自建轻量 `AuthProvider` 抽象层（见第 4 节），一期用 Mock 实现
- **图片**：本地 `public/`，WebP/AVIF + 懒加载

### 3.2 本次不采用的备选（记录备查）

Astro、VitePress、Nuxt 等方案在本次讨论中未选用；若后续需求变化再评估。

### 3.3 两个构建目标（同一代码库）

```
npm run dev              # 本地开发（Mock 登录）
npm run build:static     # 输出 out/ → GitHub Pages（静态，认证为演示模式）
npm run build:server     # 输出 Node 服务 → 国内云主机（真实认证模式）
```

环境变量 `NEXT_PUBLIC_AUTH_MODE=mock|school` 决定客户端使用哪个认证实现；静态构建固定为 `mock`，服务端部署可切换为 `school`（`server/index.mjs` 读取 `AUTH_PROVIDER` 仅用于日志标识）。完整的环境变量清单见 `.env.example`。

---

## 4. 登录与认证设计

### 4.1 设计原则

1. **前端不写死学校认证细节**：所有对接逻辑封装在认证提供者的实现文件里。
2. **密钥不进前端包**：Client Secret、证书等只通过服务端环境变量注入。
3. **一期可用、二期可换**：页面和组件只依赖抽象接口，不依赖具体协议。
4. **默认安全**：Cookie 使用 `HttpOnly`、`Secure`（HTTPS 下）、`SameSite=Lax`。

### 4.2 抽象接口（TypeScript 示意）

```ts
interface Session {
  user: {
    id: string;          // 本站内部 ID
    ssoSubject?: string; // 学校统一认证返回的唯一标识
    displayName: string;
    email?: string;
    department?: string;
    role: 'guest' | 'student' | 'teacher' | 'admin';
  };
  expiresAt: string;
}

interface AuthProvider {
  name: string;                                        // 'mock' | 'school'
  getSession(): Promise<Session | null>;               // 读取当前会话
  getLoginUrl(next?: string, locale?: Locale): Promise<string>; // 生成登录跳转地址
  signIn(displayName?: string, role?: Role): Promise<Session>;  // 一期演示登录
  signOut(): Promise<void>;                            // 清除会话
}
```

> 已实现：`lib/auth/types.ts`（接口）、`mock-provider.ts`（浏览器本地会话）、`http-provider.ts`（服务端签名 Cookie）、`guard.ts`（`canAccess()` 权限判断）、`index.ts`（`authMode()` / `notifyAuthChange()`）。认证回调由云主机 `server/auth.mjs` 处理，不放在前端 Route Handler 中，以保持静态导出可用。

### 4.3 学校统一认证对接（协议待定）

当前**不实现任何具体协议**，只完成：

- 接口定义与 Mock 实现；
- 登录页 / 回调页 / 退出页的路由与 UI；
- 环境变量占位（如 `AUTH_PROVIDER`、`SSO_*`），写进 `.env.example`；
- 预留 CAS / OAuth2(OIDC) 适配器的文件位置与接入说明。

拿到学校文档后，按实际协议实现一个 `AuthProvider` 即可，页面无需改动：

| 协议 | 典型流程 | 备注 |
| --- | --- | --- |
| CAS 3.0 | 跳转学校 CAS 登录 → 回调携带 ticket → 后端校验 → 建会话 | 高校最常见，优先支持 |
| OAuth2 / OIDC | 跳转授权页 → 回调带 code → 后端换 token → 拉取用户信息 | 若学校提供 OIDC 则更简洁 |
| SAML 2.0 | SP-Initiated SSO，校验 Assertion | 配置较繁琐，按需支持 |

### 4.4 会话与权限

- 会话存储：一期 Mock 用签名 Cookie；二期可平滑升级为服务端 Session。
- 权限判断：`canAccess(session, roles)`（`lib/auth/guard.ts`）；二期接入真实认证后再增加服务端 `requireAuth()` / `requireRole()` 守卫。静态导出不使用 Next.js Middleware/Proxy。
- 路由：`/{locale}/login`、`/{locale}/auth/callback`、`/{locale}/account`、`/api/auth/*`（会话、登录地址、演示登录、退出、回调）。
- 未登录访问受保护页面 → 跳转登录页并携带 `next=原地址`；登录后回到原地址。

### 4.5 前端登录组件

- 页头右上角登录/用户信息组件，根据 `getSession()` 结果切换显示。
- 一期点击进入**演示登录页**（可输入任意姓名模拟），验证权限 UI。
- 二期改为"跳转学校统一认证"按钮或自动跳转。

---

## 5. 内容更新方案

### 5.1 内容即代码（已确认）

Markdown 文件与代码同仓存放，frontmatter 描述元数据，构建时生成页面。

```
content/
├─ zh/
│  ├─ pages/about.md
│  ├─ projects/project-a.md
│  └─ posts/2026-01-my-first-post.md
└─ en/
   ├─ pages/about.md
   ├─ projects/project-a.md
   └─ posts/2026-01-my-first-post.md
```

示例 frontmatter：

```yaml
---
title: 我的第一个项目
date: 2026-01-15
summary: 一句话简介
tags: [Web, 工具]
cover: /images/project-a.webp
featured: true
draft: false
---
```

**优点**：零数据库、零后台、版本可追溯、天然适配 GitHub Pages。
**中文为默认语言**；英文文件缺失时回退到中文内容（避免双语内容维护负担）。

### 5.2 更新流程

1. 本地编辑 Markdown → `npm run dev` 预览；
2. 提交到 Git 仓库（可走 Pull Request 审核）；
3. CI 自动构建并发布（GitHub Pages 或云主机）。

---

## 6. 部署与运维

### 6.1 GitHub Pages（已确认要配置）

- 模板仓库：`github.com/gdvzz/myw3`（项目仓库），站点地址 `https://gdvzz.github.io/myw3/`。
- push 到 `main` → GitHub Actions 执行 `build:static` → 发布 `out/`。
- 工作流**站点无关**：项目仓库自动推导 `https://<owner>.github.io/<repo>` 及子路径；`<owner>.github.io` 仓库自动使用根路径。派生站点无需修改 CI。
- 支持自定义域名（`public/CNAME` + DNS，GitHub 自动签发 HTTPS）；在仓库 Actions Variables 中设置 `SITE_URL` 为完整地址即可切换为根路径构建。
- **限制**：只能托管静态文件，无法运行服务端登录回调；此模式登录为演示/占位。

### 6.2 国内云主机（已确认要配置）

- Node 服务（`build:server`） + Nginx 反向代理 + HTTPS。
- 进程守护：systemd 或 PM2；提供 Docker 部署选项。
- 学校统一认证回调部署在这里。
- 国内自定义域名需完成 **ICP 备案**。

### 6.3 两种部署的认证差异

| 部署形态 | 登录能力 | 说明 |
| --- | --- | --- |
| GitHub Pages（静态） | 演示登录 / 占位 | 页面完整，本地模拟会话 |
| 云主机（Node 服务） | 真实统一认证 | 替换 `AuthProvider` 实现即可，页面零改动 |

### 6.4 CI/CD

- GitHub Actions：lint → typecheck → build → deploy（Pages）。
- 云主机：Actions 构建后 rsync/SCP 发布，或服务器拉代码后构建。

### 6.5 模板与派生站点同步（v1.2）

- `myw3` 仅作模板；真实站点（`gdw3`、`aiw3`）通过 **克隆模板并保留共同历史** 创建，不使用 GitHub “Use this template”（不保留历史，无法后续 merge）。
- 派生仓库保留两个远程：`origin`（站点仓库）与 `template`（`gdvzz/myw3`）。
- 新建站点：`tools/create-site.sh <name> [dir]`。
- 同步模板：`tools/sync-template.sh`，流程为 fetch → 展示新增提交 → merge。
- 站点自有文件 `content/**`、`lib/site-config.ts`、`public/CNAME` 通过 `.gitattributes` 的 `merge=ours` 自动保留本站版本；其他冲突默认停下人工处理，`--prefer-site` 可全部保留本站版本。
- SHA-256 约束：派生仓库必须与模板同为 SHA-256；从模板 clone 可保证，禁止与 SHA-1 仓库混用。

---

## 7. 视觉与交互规范

- **整体气质**：极简、克制、排版驱动；大量留白，少阴影、多细边框；不堆砌动效。
- **配色**：**亮色为主**，近黑/深灰文字 + 浅色底；单一强调色（建议深蓝或墨绿）；**暗色主题可切换**，跟随系统并支持手动覆盖。
- **字体**：中文优先系统字体栈（PingFang SC / 思源黑体），英文 Inter 或系统无衬线；标题与正文层级清晰。
- **布局**：内容最大宽度约 900–1100px，移动优先，兼容 320px 以上屏幕。
- **动效**：入场淡入、滚动渐显；尊重 `prefers-reduced-motion`；不使用花哨轮播。
- **双语**：语言切换入口放在页头；切换后停留在当前页面；`<html lang>` 与 SEO 元数据同步更新。
- **无障碍**：语义化 HTML、键盘可达、对比度 AA、图片有 alt。
- **性能**：图片懒加载与压缩、按需加载脚本。

---

## 8. 目录结构（已实现）

```
myw3/
├─ SPECIFICATION.md
├─ app/
│  ├─ [locale]/               # zh / en 双语路由
│  │  ├─ page.tsx            # 首页
│  │  ├─ about/ projects/ posts/ contact/
│  │  ├─ login/ account/ auth/callback/
│  ├─ layout.tsx              # 主题初始化脚本、全局元数据
│  ├─ sitemap.ts robots.ts not-found.tsx
│  └─ globals.css             # 设计系统（CSS 变量 + Tailwind 4）
├─ components/                # 页头/页脚、Reveal、登录表单、账户视图
├─ content/{zh,en}/           # Markdown 内容（pages / projects / posts）
├─ lib/
│  ├─ auth/                   # AuthProvider 接口 + mock + http + guard
│  ├─ content/                # gray-matter 解析 + marked 渲染 + 回退逻辑
│  ├─ i18n/                   # 双语字典与语言校验
│  ├─ routing/types.ts        # 路由参数类型
│  └─ site-config.ts          # 姓名、职称、邮箱、外链等占位资料
├─ server/                    # Node 服务与 /api/auth/* 认证端点
├─ deploy/nginx.conf          # 云主机 Nginx 示例
├─ tools/
│  ├─ create-site.sh          # 从模板创建派生站点
│  ├─ sync-template.sh        # 派生站点同步模板更新
│  └─ spec_viewer.py          # 规格本地预览服务（见附录 A）
├─ public/.nojekyll
├─ .gitattributes             # 站点自有文件 merge=ours
├─ next.config.ts             # BUILD_TARGET 切换静态/服务端构建
├─ package.json
└─ .env.example
```

---

## 9. 里程碑

| 步骤 | 内容 | 产出 | 状态 |
| --- | --- | --- | --- |
| M1 | 项目脚手架 + 设计系统（亮/暗主题、字体、布局） | 可运行的空站点 | ✅ 完成 |
| M2 | 双语框架（路由 + 字典 + 切换）+ 页面实现 | 中英双语个人站页面 | ✅ 完成 |
| M3 | 内容层接入（Markdown + frontmatter 校验） | 改文件即可更新内容 | ✅ 完成 |
| M4 | 登录骨架（接口 + Mock + 页面 + 权限判断） | 可演示登录/权限 | ✅ 完成 |
| M5 | SEO / 响应式 / 性能优化 | 可发布版本 | ✅ 完成 |
| M6 | 部署配置（GitHub Pages + 云主机两套） | CI 与部署文档 | ✅ 完成 |
| M6.5 | 模板派生与同步（create / sync 脚本、站点无关 CI） | `gdw3` / `aiw3` 可持续同步模板 | ✅ 完成 |
| M7（二期） | 学校统一认证对接 + 角色权限 + 内部内容 | 学院内部网站 | ⏳ 等待学校文档 |

**验证结论**：`npm run lint`、`npm run typecheck`、`npm run build:static`、`npm run build:server` 全部通过；服务端 `/zh`、`/en`、`/api/auth/*` 签名 Cookie 会话与退出流程实测正常；浏览器端登录/退出、语言切换、主题持久化、英文回退、无控制台错误均已确认。

---

## 10. 仍需你提供的信息（不阻塞 M1–M3，可边做边补）

1. 姓名、身份/职称、一句话简介、联系方式（邮箱、学术主页等）——当前为占位符，见 `lib/site-config.ts`。
2. 项目与文章素材——当前为占位 Markdown，见 `content/{zh,en}/`。
3. 学校统一认证的接口文档或对接联系人——二期替换 `server/auth.mjs` 中的回调实现时使用。
4. ~~是否已有域名、是否完成 ICP 备案~~ ——已确认：`gdvzz.com` / `gdvzz.online` 等均已完成备案。
5. ~~强调色偏好 / 是否需要自定义 Logo~~ ——已确认：默认深蓝，暂不做自定义 Logo。

---

**一期已完成，可直接预览和部署。** 本地运行：`npm run dev`；部署说明见 `README.md`。规格后续更新只需修改本文档，本地预览网页会自动同步。

---

## 附录 A：规格的本地预览网页

规格文档 `SPECIFICATION.md` 会配一个本地网页预览，方便随时查看，无需手动转换格式：

- **打开方式**：双击项目根目录下的 `打开规格网页.command`，或运行 `python3 tools/spec_viewer.py`。
- **访问地址**：浏览器自动打开 `http://127.0.0.1:4173/`（也可手动访问）。
- **自动同步**：网页每 3 秒检查 `SPECIFICATION.md` 的修改时间，文件一改就自动刷新。
- **功能**：目录导航、亮/暗主题切换、查看原始 Markdown、打印样式。
- **依赖**：零依赖，仅需 macOS 自带的 Python 3；服务只监听本机 `127.0.0.1`。

> 以后规格有更新，只需修改 `SPECIFICATION.md`，打开的网页会自动同步。
