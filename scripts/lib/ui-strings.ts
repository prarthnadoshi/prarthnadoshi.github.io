/**
 * User-facing strings in the client source, read with the TypeScript compiler API: JSX text, user-facing JSX
 * attributes (aria-label, alt, title, placeholder, label, description, caption) and sentence-like string or
 * template literals. Used by the content audit, the copy deck and the copy reuse audit.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import { repoRoot } from "./build-dir.ts";

export interface UiString {
  file: string;
  line: number;
  kind: string;
  value: string;
}

const ATTRS = new Set(["aria-label", "placeholder", "title", "alt", "label", "description", "caption", "aria-description"]);

/** A string made only of utility classes, such as "mt-2 font-display text-ink". */
const isClassList = (s: string) => {
  const toks = s.trim().split(/\s+/);
  return toks.length > 0 && toks.every((t) => /^[a-z0-9:\-/[\].()%#_!&>*@=,'"]+$/.test(t)) && toks.some((t) => /[-:[]/.test(t));
};
const sentenceLike = (s: string) =>
  /[A-Za-z]{2,}/.test(s) && /\s/.test(s.trim()) && !isClassList(s) && !/^[a-z]+(\/[a-z]+)+$/.test(s) && !/^https?:/.test(s);

/** Source text that is code or markup rather than copy (HTML tags, CSS, expressions, SVG paths). */
export const looksLikeCode = (s: string) => /^M[X\d]\S* [-X\d.LlMmHhVvZzCcSsAa ]+$/.test(s) || /[<>{};=]|=>|\$\{|^\s*[.#@[]|\(\)/.test(s) || /^(noopener|noreferrer|nofollow)\b/.test(s);

function* sourceFiles(dir: string): Generator<string> {
  for (const f of readdirSync(dir)) {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) yield* sourceFiles(p);
    else if (/\.(ts|tsx)$/.test(f) && !/\.d\.ts$/.test(f)) yield p;
  }
}

/** Every user-facing string in client/src and shared/page-meta.ts. Server templates are left to tests/check_site.py. */
export function extractUiStrings(): UiString[] {
  const files = [...sourceFiles(path.join(repoRoot, "client", "src")), path.join(repoRoot, "shared", "page-meta.ts")];
  const rows: UiString[] = [];
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const rel = path.relative(repoRoot, file).replace(/\\/g, "/");
    const push = (node: ts.Node, kind: string, value: string) => {
      const v = value.replace(/\s+/g, " ").trim();
      if (!v || !/[A-Za-z]/.test(v)) return;
      rows.push({ file: rel, line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1, kind, value: v });
    };
    const visit = (node: ts.Node) => {
      if (ts.isJsxText(node)) {
        if (node.getText().trim()) push(node, "jsx-text", node.getText());
      } else if (ts.isJsxAttribute(node)) {
        const name = node.name.getText();
        const init = node.initializer;
        if (name === "className" || name === "class" || name.startsWith("data-")) return;
        if (ATTRS.has(name) && init) {
          if (ts.isStringLiteral(init)) push(node, `attr:${name}`, init.text);
          else if (ts.isJsxExpression(init) && init.expression && (ts.isStringLiteral(init.expression) || ts.isNoSubstitutionTemplateLiteral(init.expression)))
            push(node, `attr:${name}`, init.expression.text);
        }
      } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        const p = node.parent;
        const inImport = p && (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p));
        const isKey = p && ts.isPropertyAssignment(p) && p.name === node;
        const inClass = p && ts.isCallExpression(p) && /^(cn|clsx|cva|twMerge)$/.test(p.expression.getText());
        const inThrow = !!(p && ts.isNewExpression(p) && /Error$/.test(p.expression.getText()));
        if (!inImport && !isKey && !inClass && !inThrow && sentenceLike(node.text)) push(node, "string", node.text);
      } else if (ts.isTemplateExpression(node)) {
        const raw = node.getText().slice(1, -1);
        if (sentenceLike(raw.replace(/\$\{[^}]*\}/g, "X"))) push(node, "template", raw);
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  return rows;
}

/** UI strings that are copy a reader sees, with template placeholders replaced by "X". */
export function uiCopy(): UiString[] {
  return extractUiStrings()
    .map((r) => (r.kind === "template" ? { ...r, value: r.value.replace(/\$\{[^}]*\}/g, "X") } : r))
    .filter((r) => !looksLikeCode(r.value));
}
