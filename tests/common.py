"""Shared helpers for the Playwright scripts in this folder."""
import json
import os
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = os.environ.get("BASE_URL", "http://127.0.0.1:5000").rstrip("/")
BUILD = pathlib.Path(os.environ.get("PORTFOLIO_BUILD_DIR", ROOT.parent / "_portfolio_build"))


def routes_from_sitemap():
    """Every public route, read from the running server's sitemap."""
    with urllib.request.urlopen(f"{BASE}/sitemap.xml", timeout=30) as r:
        xml = r.read().decode("utf-8")
    paths = []
    for loc in re.findall(r"<loc>([^<]+)</loc>", xml):
        p = re.sub(r"^https?://[^/]+", "", loc) or "/"
        paths.append(p)
    return paths


def slug_for(path):
    return "home" if path == "/" else path.strip("/").replace("/", "_")


VISIBLE_TEXT_JS = """
(skipSelector) => {
  const clone = document.body.cloneNode(true);
  // A detached clone has no layout, so its innerText is plain textContent and neighbouring blocks run together
  // ("GitHub" + "name@mail.com" reads as one address). End every non-inline element with a line break, using
  // the display of the matching live element (the clone has the same structure).
  const live = document.body.querySelectorAll('*');
  const copies = clone.querySelectorAll('*');
  live.forEach((el, i) => {
    const d = getComputedStyle(el).display;
    if (d !== 'inline' && d !== 'contents') copies[i].append('\\n');
  });
  clone.querySelectorAll('pre, code, kbd, samp, script, style, noscript, .sr-only, [aria-hidden="true"]').forEach(n => n.remove());
  if (skipSelector) clone.querySelectorAll(skipSelector).forEach(n => n.remove());
  return clone.textContent || '';
}
"""


def load_rules():
    rules = json.loads((ROOT / "scripts" / "style-rules.json").read_text(encoding="utf-8"))
    words = sorted(rules["banned"], key=len, reverse=True)
    banned = re.compile(r"(?<![\w'-])(?:" + "|".join(re.escape(w) for w in words) + r")(?![\w'-])", re.I)
    placeholders = re.compile(r"(?<![\w'-])(?:" + "|".join(re.escape(w) for w in rules["placeholders"]) + r")(?![\w'-])", re.I)
    # Sentences the owner wrote stand as they are (scripts/lib/rules.ts reads the same list).
    owner = [s.replace("\u2019", "'").replace("\u2018", "'") for s in (ROOT / "scripts" / "owner-sentences.txt").read_text(encoding="utf-8").splitlines() if s and not s.startswith("#")]
    return banned, placeholders, [*sorted(owner, key=len, reverse=True), *rules["allowPhrases"]]


EMOJI = re.compile("[\U0001F300-\U0001FAFF\U00002600-\U000027BF\U0001F000-\U0001F2FF]")


def style_failures(text, banned, placeholders, allowed):
    t = text.replace("\u2019", "'").replace("\u2018", "'").replace("\u00a0", " ")
    for phrase in allowed:
        t = t.replace(phrase, "")
    out = []
    if re.search("[\u2013\u2014]", t):
        out.append("em or en dash")
    if "--" in t:
        out.append("double hyphen")
    if re.search(r"\w - \w", t):
        out.append("spaced hyphen")
    if "!" in t:
        out.append("exclamation mark")
    if "..." in t:
        out.append("three dots")
    if re.search("[\u2190-\u21FF]", t):
        out.append("arrow character")
    if EMOJI.search(t):
        out.append("emoji")
    out += [f'banned word "{m.group(0)}"' for m in banned.finditer(t)]
    out += [f'placeholder "{m.group(0)}"' for m in placeholders.finditer(t)]
    return out


def load_denylist():
    p = BUILD / "privacy-denylist.json"
    if not p.exists():
        return None
    d = json.loads(p.read_text(encoding="utf-8"))
    pats = []
    for e in d["patterns"]:
        flags = re.I if "i" in e.get("flags", "") else 0
        pats.append((re.compile(e["pattern"], flags), e))
    allow = [a["text"] for a in d["allow"]]
    return pats, allow


def privacy_failures(text, text_without_publications, deny):
    if not deny:
        return []
    pats, allow = deny
    out = []
    for rx, e in pats:
        body = text_without_publications if e.get("onlyIn") else text
        for m in rx.finditer(body):
            hit = m.group(0)
            if any(hit == a or hit in a for a in allow):
                continue
            out.append(f'{e["note"]} ("{hit[:40]}")')
    return out
