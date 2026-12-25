import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import zlib from "zlib";

/**
 * The Content Security Policy for the production server. The theme bootstrap in index.html is the only inline script,
 * allowed by its hash; JSON-LD blocks are data, not scripts. Google Analytics is allowed only when this build uses it:
 * the client reads that setting at build time, so the build decides the policy.
 */
function contentSecurityPolicy(html: string, env: Record<string, string>) {
  // Browsers hash an inline script after HTML parsing has turned CRLF and lone CR into LF (a Windows checkout with
  // core.autocrlf has CRLF), so hash the same text.
  const hashes = Array.from(
    html.matchAll(/<script>([\s\S]*?)<\/script>/g),
    (m) => `'sha256-${createHash("sha256").update(m[1].replace(/\r\n?/g, "\n")).digest("base64")}'`,
  );
  const ga = Boolean(env.VITE_GA_MEASUREMENT_ID);
  // Google's published GA4 policy hosts, with the Google Signals ones.
  const gaScript = ga ? " https://*.googletagmanager.com" : "";
  const gaData = ga ? " https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://*.google.com" : "";
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.join(" ")}${gaScript}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data:${gaData}`,
    "font-src 'self'",
    `connect-src 'self'${gaData}`,
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/**
 * Files for the production server, written after the bundle: dist/csp.txt with the finished policy, and a Brotli copy
 * (quality 11) of every script, style sheet and SVG in assets/, which the server sends instead of compressing each
 * request.
 */
function forProductionServer(): Plugin {
  let env: Record<string, string> = {};
  let outDir = "";
  let ssr = false;
  return {
    name: "for-production-server",
    apply: "build",
    configResolved(config) {
      env = config.env;
      outDir = config.build.outDir;
      ssr = Boolean(config.build.ssr);
    },
    closeBundle() {
      // The server-render build (for the prerender script) has no index.html and needs neither file.
      if (ssr) return;
      const html = fs.readFileSync(path.join(outDir, "index.html"), "utf-8");
      fs.writeFileSync(path.resolve(outDir, "..", "csp.txt"), contentSecurityPolicy(html, env));
      const assets = path.join(outDir, "assets");
      for (const name of fs.readdirSync(assets).filter((n) => /\.(js|css|svg)$/.test(n))) {
        const file = path.join(assets, name);
        const br = zlib.brotliCompressSync(fs.readFileSync(file), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } });
        fs.writeFileSync(`${file}.br`, br);
      }
    },
  };
}

/**
 * Puts a no-break space between a number and its unit ("800 V", "59 billion") in shared/content, so the two never end
 * up on different lines. The source keeps plain spaces.
 */
function unitSpaces(): Plugin {
  const unit = /(\d) (?=(?:V|A|W|kW|Hz|kHz|MHz|ms|µs|mH|µF|Ω|KB|MB|GB|TB|mph|m|km|rpm|million|billion)(?![A-Za-z0-9]))/g;
  return {
    name: "unit-spaces",
    enforce: "pre",
    transform(code, id) {
      return /[\\/]shared[\\/]content[\\/].+\.ts$/.test(id) ? { code: code.replace(unit, "$1\u00a0"), map: null } : null;
    },
  };
}

export default defineConfig({
  plugins: [
    unitSpaces(),
    react(),
    forProductionServer(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
    },
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    // scripts/prerender.ts reads the manifest to preload each page's code, then moves it out of the public folder.
    manifest: true,
    rollupOptions: {
      output: {
        // Libraries change less often than the content, so in their own file they stay cached across content updates.
        // cmdk stays with the command palette, which loads the first time it opens.
        manualChunks(id) {
          if (id.includes("node_modules") && !id.includes("cmdk")) return "vendor";
        },
      },
    },
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
