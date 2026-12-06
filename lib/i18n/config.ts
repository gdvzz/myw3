export const locales = ["zh", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh";

export function hasLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export type Dictionary = {
  nav: {
    home: string;
    about: string;
    projects: string;
    posts: string;
    contact: string;
    login: string;
    logout: string;
    account: string;
  };
  home: {
    kicker: string;
    ctaProjects: string;
    ctaPosts: string;
    featuredProjects: string;
    featuredPosts: string;
    viewAllProjects: string;
    viewAllPosts: string;
    available: string;
  };
  about: { title: string; subtitle: string };
  projects: { title: string; subtitle: string; back: string; empty: string };
  posts: { title: string; subtitle: string; back: string; empty: string; minRead: string };
  contact: { title: string; subtitle: string; email: string; links: string; note: string };
  login: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    roleLabel: string;
    signIn: string;
    signingIn: string;
    mockHint: string;
    signedInAs: string;
    demoNote: string;
    logout: string;
  };
  account: { title: string; subtitle: string; role: string; subject: string; email: string; guestHint: string };
  common: {
    language: string;
    theme: string;
    light: string;
    dark: string;
    readMore: string;
    notFoundTitle: string;
    notFoundDescription: string;
    backHome: string;
    toggleMenu: string;
  };
  footer: { note: string; rights: string };
};

const zh: Dictionary = {
  nav: {
    home: "首页",
    about: "关于",
    projects: "项目",
    posts: "文章",
    contact: "联系",
    login: "登录",
    logout: "退出",
    account: "账户",
  },
  home: {
    kicker: "个人网站 · 作品与思考",
    ctaProjects: "查看项目",
    ctaPosts: "阅读文章",
    featuredProjects: "精选项目",
    featuredPosts: "近期文章",
    viewAllProjects: "全部项目",
    viewAllPosts: "全部文章",
    available: "开放交流与合作",
  },
  about: { title: "关于我", subtitle: "简介、经历与技能" },
  projects: { title: "项目与成果", subtitle: "部分工作与作品记录", back: "返回项目列表", empty: "暂无项目内容。" },
  posts: { title: "文章", subtitle: "笔记、想法与总结", back: "返回文章列表", empty: "暂无文章内容。", minRead: "分钟阅读" },
  contact: {
    title: "联系我",
    subtitle: "欢迎邮件交流、合作或讨论",
    email: "邮箱",
    links: "相关链接",
    note: "（此处为占位联系方式，请修改 lib/site-config.ts）",
  },
  login: {
    title: "登录",
    subtitle: "演示登录：用于验证登录与权限界面，接入学校统一认证后此页将自动跳转。",
    nameLabel: "姓名",
    namePlaceholder: "输入任意姓名",
    roleLabel: "角色（演示）",
    signIn: "登录",
    signingIn: "登录中…",
    mockHint: "当前为演示模式，不会连接真实账号系统。",
    signedInAs: "当前登录",
    demoNote: "已建立本地演示会话，可在页头查看登录状态。",
    logout: "退出登录",
  },
  account: {
    title: "账户",
    subtitle: "登录状态与权限演示",
    role: "角色",
    subject: "统一认证标识",
    email: "邮箱",
    guestHint: "尚未登录，登录后才能查看此页面。",
  },
  common: {
    language: "语言",
    theme: "主题",
    light: "亮色",
    dark: "暗色",
    readMore: "阅读更多",
    notFoundTitle: "页面不存在",
    notFoundDescription: "你访问的页面可能已被移动或删除。",
    backHome: "返回首页",
    toggleMenu: "打开菜单",
  },
  footer: { note: "简洁，专注内容。", rights: "保留所有权利" },
};

const en: Dictionary = {
  nav: {
    home: "Home",
    about: "About",
    projects: "Projects",
    posts: "Writing",
    contact: "Contact",
    login: "Sign in",
    logout: "Sign out",
    account: "Account",
  },
  home: {
    kicker: "Personal site · Work & thoughts",
    ctaProjects: "View projects",
    ctaPosts: "Read writing",
    featuredProjects: "Featured projects",
    featuredPosts: "Recent writing",
    viewAllProjects: "All projects",
    viewAllPosts: "All posts",
    available: "Open to collaboration",
  },
  about: { title: "About me", subtitle: "Background, experience and skills" },
  projects: { title: "Projects", subtitle: "Selected work and outcomes", back: "Back to projects", empty: "No projects yet." },
  posts: { title: "Writing", subtitle: "Notes, ideas and summaries", back: "Back to writing", empty: "No posts yet.", minRead: "min read" },
  contact: {
    title: "Contact",
    subtitle: "Feel free to reach out for collaboration or discussion",
    email: "Email",
    links: "Links",
    note: "(Placeholder contact details — edit lib/site-config.ts)",
  },
  login: {
    title: "Sign in",
    subtitle: "Demo sign-in for validating the auth UI. After integrating the university SSO, this page redirects automatically.",
    nameLabel: "Name",
    namePlaceholder: "Enter any name",
    roleLabel: "Role (demo)",
    signIn: "Sign in",
    signingIn: "Signing in…",
    mockHint: "Demo mode only — no real account system is connected.",
    signedInAs: "Signed in as",
    demoNote: "A local demo session has been created; see the header for your status.",
    logout: "Sign out",
  },
  account: {
    title: "Account",
    subtitle: "Session and role demo",
    role: "Role",
    subject: "SSO subject",
    email: "Email",
    guestHint: "Please sign in to view this page.",
  },
  common: {
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    readMore: "Read more",
    notFoundTitle: "Page not found",
    notFoundDescription: "The page you requested may have moved or been removed.",
    backHome: "Back home",
    toggleMenu: "Open menu",
  },
  footer: { note: "Simple by design, focused on content.", rights: "All rights reserved" },
};

export function getDictionary(locale: Locale): Dictionary {
  return locale === "en" ? en : zh;
}
