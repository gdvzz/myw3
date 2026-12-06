import crypto from "node:crypto";

const COOKIE_NAME = "myw3_session";
const SECRET = process.env.AUTH_SECRET || "dev-only-secret-change-me";
const ROLES = new Set(["guest", "student", "teacher", "admin"]);

function json(res, data, status = 200) {
  const body = JSON.stringify(data);
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Content-Length", Buffer.byteLength(body));
  res.end(body);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) req.destroy(new Error("Payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function readCookies(req) {
  const result = {};
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key) result[key] = rest.join("=");
  }
  return result;
}

function encodeSession(session) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

function decodeSession(value) {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!session?.user || new Date(session.expiresAt).getTime() < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

function setSessionCookie(res, session) {
  const parts = [
    `${COOKIE_NAME}=${encodeSession(session)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=604800",
  ];
  if (process.env.COOKIE_SECURE === "1") parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(res) {
  const parts = [`${COOKIE_NAME}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (process.env.COOKIE_SECURE === "1") parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function createSession(displayName, role) {
  return {
    user: {
      id: `local-${Date.now().toString(36)}`,
      displayName,
      role: ROLES.has(role) ? role : "guest",
    },
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

/**
 * 认证端点。学校统一认证的具体协议只在 handleCallback 中实现，
 * 其余端点与前端抽象层保持不变。
 */
export async function handleAuthRequest(req, res, url) {
  const pathname = url.pathname;
  const session = decodeSession(readCookies(req)[COOKIE_NAME]);

  if (pathname === "/api/auth/session" && req.method === "GET") {
    json(res, { session });
    return true;
  }

  if (pathname === "/api/auth/login-url" && req.method === "GET") {
    const next = url.searchParams.get("next") || "/zh";
    const locale = next.startsWith("/en") ? "en" : "zh";
    const protocol = process.env.SSO_PROTOCOL || "mock";
    const loginBase = process.env.SSO_LOGIN_URL;

    if (protocol === "mock" || !loginBase) {
      json(res, { url: `/${locale}/login?next=${encodeURIComponent(next)}`, provider: "mock" });
      return true;
    }

    const callback = process.env.SSO_CALLBACK_URL || `${url.origin}/api/auth/callback`;
    const separator = loginBase.includes("?") ? "&" : "?";
    const target = `${loginBase}${separator}redirect_uri=${encodeURIComponent(callback)}&state=${encodeURIComponent(next)}`;
    json(res, { url: target, provider: protocol, note: "CAS 需将 redirect_uri 替换为 service，见 TODO" });
    return true;
  }

  if (pathname === "/api/auth/mock-login" && req.method === "POST") {
    const body = await readJson(req);
    const created = createSession(String(body.displayName || "演示用户"), String(body.role || "guest"));
    setSessionCookie(res, created);
    json(res, { session: created });
    return true;
  }

  if (pathname === "/api/auth/logout" && req.method === "POST") {
    clearSessionCookie(res);
    json(res, { ok: true });
    return true;
  }

  if (pathname === "/api/auth/callback" && req.method === "GET") {
    // TODO: 根据 SSO_PROTOCOL 校验 ticket / code / SAML assertion 并建立会话。
    json(res, { error: "School SSO provider is not configured yet." }, 501);
    return true;
  }

  return false;
}
