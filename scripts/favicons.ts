// Favicon PNGs and the web manifest, drawn from the site mark in client/public/favicon.svg. Run: npm run favicons
import sharp from "sharp";
import fs from "fs";
import path from "path";
import { person } from "../shared/content/person";

const pub = path.resolve(import.meta.dirname, "..", "client", "public");
const svg = fs.readFileSync(path.join(pub, "favicon.svg"), "utf8");
const shapes = svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "");
/** The page and the ground of the mark (index.css, --c-paper and --c-accent). */
const paper = "#FFFFFF";
const ground = "#1F53B8";
const side = Number(svg.match(/viewBox="0 0 (\d+)/)![1]);

/** The mark at any size. Phones crop an icon to their own shape, so those versions fill the square and leave a margin. */
const mark = (size: number, cropped = false) => {
  const pad = cropped ? size * 0.14 : 0;
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      (cropped ? `<rect width="${size}" height="${size}" fill="${ground}"/>` : "") +
      `<g transform="translate(${pad} ${pad}) scale(${(size - pad * 2) / side})">${shapes}</g></svg>`,
  );
};

const icons = [
  { file: "favicon-32.png", size: 32 },
  { file: "apple-touch-icon.png", size: 180, cropped: true },
  { file: "icon-192.png", size: 192, sizes: "192x192" },
  { file: "icon-512.png", size: 512, sizes: "512x512" },
  { file: "icon-maskable-512.png", size: 512, cropped: true, sizes: "512x512", purpose: "maskable" },
];
await Promise.all(icons.map((i) => sharp(mark(i.size, i.cropped)).png().toFile(path.join(pub, i.file))));

const manifest = {
  name: person.name,
  short_name: "P. Doshi",
  description: person.description,
  start_url: "/",
  display: "browser",
  background_color: paper,
  theme_color: paper,
  icons: icons.filter((i) => i.sizes).map((i) => ({ src: `/${i.file}`, sizes: i.sizes, type: "image/png", ...(i.purpose && { purpose: i.purpose }) })),
};
fs.writeFileSync(path.join(pub, "site.webmanifest"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`favicons: wrote ${icons.map((i) => i.file).join(", ")} and site.webmanifest`);
