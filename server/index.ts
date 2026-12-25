import express, { type NextFunction, type Request, type Response } from "express";
import compression from "compression";
import { createServer } from "http";
import { setupVite, serveStatic, log, siteBase } from "./vite";
import { llmsTxt, robotsTxt, sitemapXml } from "./seo";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", true);
app.use(compression());

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()");
  next();
});

app.get("/sitemap.xml", (req, res) => {
  res.type("application/xml").send(sitemapXml(siteBase(req)));
});

app.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(robotsTxt(siteBase(req)));
});

app.get("/llms.txt", (req, res) => {
  res.type("text/plain").send(llmsTxt(siteBase(req)));
});

(async () => {
  const server = createServer(app);

  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    log(`error: ${err.message}`);
    if (!res.headersSent) res.status(err.status ?? 500).type("text/plain").send("Something went wrong on the server.");
  });

  // PORT chooses the port, 5000 without it.
  const port = parseInt(process.env.PORT || "5000", 10);
  // On Windows the site listens on 127.0.0.1 only, so it cannot be reached from the network and Windows does not ask for
  // a firewall exception. Elsewhere it listens on every interface. HOST overrides both; an empty HOST counts as unset.
  const host = process.env.HOST || (process.platform === "win32" ? "127.0.0.1" : "0.0.0.0");
  const shown = host === "0.0.0.0" || host === "::" ? "localhost" : host.includes(":") ? `[${host}]` : host;
  // reusePort is not supported on Windows (ENOTSUP), so only ask for it elsewhere.
  server.listen(
    {
      port,
      host,
      ...(process.platform !== "win32" ? { reusePort: true } : {}),
    },
    () => {
      log(`serving on http://${shown}:${port}`);
    },
  );
})();
