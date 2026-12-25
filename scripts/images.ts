// Image pipeline: the portrait and figures to AVIF, WebP and JPEG at fixed widths.
// Sources are read from outside the repository and never modified.
import sharp from "sharp";
import fs from "fs";
import path from "path";

const out = path.resolve(import.meta.dirname, "..", "client", "public", "images");
fs.mkdirSync(out, { recursive: true });

interface Job {
  src: string;
  name: string;
  widths: number[];
  /** Optional crop to an aspect ratio (width / height). */
  aspect?: number;
  /** Also make widths beyond the source's own, for a picture shown large on dense screens. */
  enlarge?: boolean;
}

// Source paths are machine-specific, so they live in scripts/image-jobs.local.json (git-ignored):
// [{ "src": "<absolute path>", "name": "portrait", "widths": [320, 480, 640], "aspect": 0.8 }, ...]
// PORTRAIT_SRC can stand in for the portrait job.
const localJobs = path.resolve(import.meta.dirname, "image-jobs.local.json");
const jobs: Job[] = fs.existsSync(localJobs) ? JSON.parse(fs.readFileSync(localJobs, "utf-8")) : [];
if (process.env.PORTRAIT_SRC && !jobs.some((j) => j.name === "portrait")) {
  jobs.unshift({ src: process.env.PORTRAIT_SRC, name: "portrait", widths: [320, 480, 640], aspect: 4 / 5 });
}
if (jobs.length === 0) console.log("images: no jobs. Add scripts/image-jobs.local.json or set PORTRAIT_SRC.");

for (const job of jobs) {
  if (!fs.existsSync(job.src)) {
    console.log(`skipped (missing source): ${job.name}`);
    continue;
  }
  const meta = await sharp(job.src).metadata();
  for (const w of job.widths) {
    // Without "enlarge", the largest width is what the source can give after the crop.
    const nativeW = job.aspect && meta.width && meta.height ? Math.min(meta.width, meta.height * job.aspect) : meta.width ?? w;
    if (w > nativeW && !job.enlarge) continue;
    let img = sharp(job.src).rotate();
    if (job.aspect && meta.width && meta.height) {
      const targetH = Math.round(w / job.aspect);
      img = img.resize({ width: w, height: targetH, fit: "cover", position: "attention" });
    } else {
      img = img.resize({ width: w, withoutEnlargement: !job.enlarge, kernel: "lanczos3" });
    }
    const base = path.join(out, `${job.name}-${w}`);
    await img.clone().avif({ quality: 55 }).toFile(`${base}.avif`);
    await img.clone().webp({ quality: 78 }).toFile(`${base}.webp`);
    await img.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(`${base}.jpg`);
    const info = await sharp(`${base}.jpg`).metadata();
    console.log(`${job.name}-${w}: ${info.width}x${info.height}`);
  }
}
