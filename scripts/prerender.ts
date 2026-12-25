/**
 * Writes every public page, and the 404 page, as finished HTML: the built index.html with the page rendered into
 * <div id="root">, with links to the page's own style sheets and a modulepreload link for its code. The server sends
 * these files, filling in the title, description and structured data per request, and the browser hydrates them
 * (client/src/main.tsx).
 *
 * Runs after both Vite builds (see "build" in package.json):
 *   dist/public/index.html and .vite/manifest.json  from the client build
 *   dist/server/entry-server.js                     from the server-render build
 * and writes dist/pages/<path>.html.
 */
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { publicPaths } from "../shared/page-meta";

const dist = path.resolve(import.meta.dirname, "..", "dist");
const publicDir = path.join(dist, "public");
const outDir = path.join(dist, "pages");

type Chunk = { file: string; css?: string[]; imports?: string[]; isEntry?: boolean; isDynamicEntry?: boolean };

// The manifest is a build input for this script, not something to serve, so it moves out of the public folder.
const manifestIn = path.join(publicDir, ".vite", "manifest.json");
const manifestOut = path.join(dist, "client-manifest.json");
if (fs.existsSync(manifestIn)) {
  fs.renameSync(manifestIn, manifestOut);
  fs.rmSync(path.join(publicDir, ".vite"), { recursive: true, force: true });
}
const manifest: Record<string, Chunk> = JSON.parse(fs.readFileSync(manifestOut, "utf-8"));

const template = fs.readFileSync(path.join(publicDir, "index.html"), "utf-8");
const ROOT = '<div id="root"></div>';
if (!template.includes(ROOT) || !template.includes("<!--app-head-->")) {
  throw new Error("dist/public/index.html has no empty #root or no <!--app-head--> marker.");
}

const entry = await import(pathToFileURL(path.join(dist, "server", "entry-server.js")).href);
const render: (p: string) => Promise<string> = entry.render;
const pageSource: (p: string) => string = entry.pageSource;

/** The page's chunk and the chunks it imports with their style sheets, minus the entry chunk, which index.html already loads. */
function filesFor(src: string) {
  const scripts = new Set<string>();
  const styles = new Set<string>();
  const visit = (key: string) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || scripts.has(chunk.file)) return;
    scripts.add(chunk.file);
    chunk.imports?.forEach(visit);
    chunk.css?.forEach((file) => styles.add(file));
  };
  if (!manifest[src]) throw new Error(`${src} is not in the build manifest; check the src fields in client/src/app/routes.tsx.`);
  visit(src);
  return { scripts: [...scripts], styles: [...styles] };
}

// Any path that matches no route renders the 404 page; the server sends this file with status 404.
const NOT_FOUND = "/404";
fs.rmSync(outDir, { recursive: true, force: true });

let count = 0;
for (const page of [...publicPaths(), NOT_FOUND]) {
  const app = await render(page);
  if (!/<h1[\s>]/.test(app)) throw new Error(`${page} rendered without an <h1>.`);
  const { scripts, styles } = filesFor(pageSource(page));
  const preloads = scripts.map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`).join("\n    ");
  // The page's own styles come after the main style sheet, in the order the browser would add them itself. Without
  // these links the page would show once before its styles arrive with the code.
  const sheets = styles.map((file) => `    <link rel="stylesheet" crossorigin href="/${file}">\n`).join("");
  // Replacer functions, so "$" in the page's text is inserted as written.
  // The headline of the home page ends in italics, a font no other page opens with.
  const italic = page === "/" ? '<link rel="preload" href="/fonts/site-serif-italic.woff2" as="font" type="font/woff2" crossorigin />\n    ' : "";
  const html = template
    .replace("<!--app-head-->", () => `<!--app-head-->\n    ${italic}${preloads}`)
    .replace("</head>", () => `${sheets}  </head>`)
    .replace(ROOT, () => `<div id="root">${app}</div>`);
  const file = path.join(outDir, `${page === "/" ? "index" : page.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  count++;
}
console.log(`Prerendered ${count} pages into ${path.relative(process.cwd(), outDir)}`);
