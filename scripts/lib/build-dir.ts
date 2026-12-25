import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const repoRoot = path.resolve(here, "..", "..");
/** The private working folder next to the repository. Never bundled, never committed. */
export const buildDir = process.env.PORTFOLIO_BUILD_DIR ?? path.resolve(repoRoot, "..", "_portfolio_build");

export function readBuildJson<T>(name: string, script: string): T | null {
  const p = path.join(buildDir, name);
  if (!existsSync(p)) {
    console.log(`${script}: skipped, ${name} not found next to the repository (this is expected outside the build machine).`);
    return null;
  }
  return JSON.parse(readFileSync(p, "utf8")) as T;
}
