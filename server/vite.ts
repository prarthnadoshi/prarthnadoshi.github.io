import express, { type Express, type Request } from "express";
import fs from "fs";
import path from "path";
import { type Server } from "http";
import { moved } from "../shared/content/menu";
import { headTags, metaFor, type PageMeta } from "./meta";

export function log(message: string, source = "express") {
  const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true });
  console.log(`${time} [${source}] ${message}`);
}

/** Absolute site origin: SITE_URL when set, otherwise the request's own host when it looks like a host name. */
export function siteBase(req: Request) {
  const fromEnv = process.env.SITE_URL?.replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  // The Host header comes from the client and ends up in the sitemap, robots.txt and canonical links, so anything
  // that is not a plain host name, IPv4 or bracketed IPv6 address (with an optional port) is replaced. This blocks
  // markup injection, not a well-formed foreign host: set SITE_URL wherever the site is deployed.
  const host = req.get("host") ?? "";
  const safeHost = /^(\[[0-9a-f:.]+\]|[a-z0-9.-]+)(:\d{1,5})?$/i.test(host) ? host : `localhost:${process.env.PORT || "5000"}`;
  return `${req.protocol === "https" ? "https" : "http"}://${safeHost}`;
}

/**
 * The HTML for a request: the template chosen for the page, with its title, description and structured data filled in
 * at the <!--app-head--> marker. Mounted without a path, so req.path is the requested path.
 */
function render(req: Request, templateFor: (meta: PageMeta) => string) {
  const base = siteBase(req);
  let pathname = req.path;
  try {
    pathname = decodeURIComponent(pathname);
  } catch {
    // A malformed escape: keep the path as sent. It matches no page, so it gets the 404 page.
  }
  const meta = metaFor(pathname, base);
  // A replacer function, so "$`" or "$'" in a requested path is inserted as text, not expanded by String.replace.
  return { status: meta.status, html: templateFor(meta).replace("<!--app-head-->", () => headTags(meta, base)) };
}

export async function setupVite(app: Express, server: Server) {
  const { createServer: createViteServer, createLogger } = await import("vite");
  // A non-literal specifier keeps the Vite config (and its dev-only plugins) out of the production bundle.
  const configModule = "../vite.config";
  const viteConfig = (await import(/* @vite-ignore */ configModule)).default;
  const viteLogger = createLogger();
  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: viteLogger,
    server: { middlewareMode: true, hmr: { server }, allowedHosts: true as const },
    appType: "custom",
  });

  app.use(vite.middlewares);
  // In development pages render in the browser only; `npm run build` prerenders them.
  app.use(async (req, res, next) => {
    try {
      const file = path.resolve(import.meta.dirname, "..", "client", "index.html");
      const template = await fs.promises.readFile(file, "utf-8");
      const page = await vite.transformIndexHtml(req.originalUrl, template);
      const { status, html } = render(req, () => page);
      res.status(status).set({ "Content-Type": "text/html", "Cache-Control": "no-cache" }).end(html);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(`Could not find the build directory: ${distPath}. Run "npm run build" first.`);
  }
  const template = fs.readFileSync(path.resolve(distPath, "index.html"), "utf-8");
  // Prerendered pages (scripts/prerender.ts), by path: index.html is "/", work/voice-agent.html is "/work/voice-agent".
  const pagesDir = path.resolve(distPath, "..", "pages");
  const pages = new Map<string, string>();
  const loadPages = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, e.name);
      if (e.isDirectory()) loadPages(file);
      else if (e.name.endsWith(".html")) {
        const rel = path.relative(pagesDir, file).split(path.sep).join("/").replace(/\.html$/, "");
        pages.set(rel === "index" ? "/" : `/${rel}`, fs.readFileSync(file, "utf-8"));
      }
    }
  };
  if (fs.existsSync(pagesDir)) loadPages(pagesDir);
  else log(`${pagesDir} is missing, so pages render in the browser only. Run "npm run build".`);
  // The build writes the finished policy (vite.config.ts), because only the build knows which outside hosts it uses.
  const cspFile = path.resolve(distPath, "..", "csp.txt");
  const csp = fs.existsSync(cspFile) ? fs.readFileSync(cspFile, "utf-8").trim() : "";
  if (!csp) log(`${cspFile} is missing, so pages go out without a Content Security Policy. Run "npm run build".`);
  app.use((_req, res, next) => {
    if (csp) res.setHeader("Content-Security-Policy", csp);
    next();
  });

  // One address per page: "/about/" and "/index.html" redirect to "/about" and "/", an old address to the new one. Leading slashes collapse to one,
  // so "//host/" can never become a redirect to another site.
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const p = req.path;
    const query = req.originalUrl.includes("?") ? req.originalUrl.slice(req.originalUrl.indexOf("?")) : "";
    if (p === "/index.html") return res.redirect(301, `/${query}`);
    const now = moved[p.replace(/\/$/, "")];
    if (now) return res.redirect(301, `${now}${query}`);
    if (p.length > 1 && p.endsWith("/")) return res.redirect(301, `/${p.replace(/^\/+|\/+$/g, "")}${query}`);
    next();
  });

  // Scripts, styles and SVGs have a Brotli copy made at build time. Browsers that accept it get that copy, and the
  // compression middleware leaves a response that already has a Content-Encoding alone.
  const assets = path.resolve(distPath, "assets");
  app.use("/assets", (req, res, next) => {
    const file = path.join(assets, req.path);
    if (!/\.(js|css|svg)$/.test(req.path) || !file.startsWith(assets + path.sep) || !req.acceptsEncodings("br") || !fs.existsSync(`${file}.br`)) {
      return next();
    }
    res.set({ "Content-Encoding": "br", Vary: "Accept-Encoding", "Cache-Control": "public, max-age=31536000, immutable" });
    res.type(path.extname(file));
    res.sendFile(`${file}.br`);
  });
  app.use(
    "/assets",
    express.static(path.resolve(distPath, "assets"), { immutable: true, maxAge: "1y", index: false, fallthrough: false }),
  );
  app.use(
    express.static(distPath, {
      index: false,
      maxAge: "7d",
      setHeaders: (res, file) => {
        if (/\.(html|pdf)$/.test(file)) res.setHeader("Cache-Control", "no-cache");
      },
    }),
  );

  app.use((req, res) => {
    const { status, html } = render(req, (meta) => pages.get(meta.path) ?? (meta.status === 404 ? pages.get("/404") : undefined) ?? template);
    res.status(status).set({ "Content-Type": "text/html", "Cache-Control": "no-cache" }).end(html);
  });
}
