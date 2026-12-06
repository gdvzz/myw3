import { createServer } from "node:http";
import next from "next";
import { handleAuthRequest } from "./auth.mjs";

const port = Number.parseInt(process.env.PORT || "3000", 10);
const hostname = process.env.HOSTNAME || "0.0.0.0";
const app = next({ dev: false, dir: process.cwd() });

await app.prepare();
const handle = app.getRequestHandler();

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/auth/")) {
      const handled = await handleAuthRequest(req, res, url);
      if (handled) return;
    }
    await handle(req, res);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end("Internal Server Error");
    }
  }
});

server.listen(port, hostname, () => {
  console.log(`> Personal site listening on http://${hostname}:${port}`);
  console.log(`> Auth provider: ${process.env.AUTH_PROVIDER || "mock"}`);
});
