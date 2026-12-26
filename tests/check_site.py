"""
Checks the built site against a running server (BASE_URL, default http://127.0.0.1:5000).

    python tests/check_site.py              everything
    python tests/check_site.py pages        every page at four widths, light with animations on and dark with them off
    python tests/check_site.py pages:1/3    a third of those views; run 1/3, 2/3 and 3/3 side by side to finish sooner ("interact:1/2" works too)
    python tests/check_site.py interact     keyboard, search, menus, live models, visuals, how AI sees the page, printing, no scripts

A public page fails for: a wrong status, console or hydration errors, failed requests, sideways scrolling, clipped or
overlapping text, text under 14 px, long lines, small targets, broken images, dashes or banned words, private names,
unclear links, or any axe-core finding rated serious or critical or tied to WCAG 2.2 A or AA.
"""
import asyncio
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

import pymupdf
from playwright.async_api import async_playwright

from common import BASE, BUILD, ROOT, VISIBLE_TEXT_JS, load_denylist, load_rules, privacy_failures, routes_from_sitemap, style_failures

AT_ONCE = int(os.environ.get("AT_ONCE", 4))  # pages per browser; fewer when the machine is short of memory
MISSING = "/no-such-page"
WIDTHS = {320: 700, 390: 844, 768: 1024, 1440: 900}
THEMES = {"light": "no-preference", "dark": "reduce"}  # with the motion setting each one is opened in
AXE_AT = (390, 1440)
AXE = (ROOT / "node_modules" / "axe-core" / "axe.min.js").read_text(encoding="utf-8")
GENERIC = [t.lower() for t in json.loads((ROOT / "scripts" / "style-rules.json").read_text(encoding="utf-8"))["genericLinkText"]]
HYDRATION = re.compile(r"hydrat|did not match|server.rendered|React error #4(18|23|25)", re.I)

ASKED = [a.partition(":") for a in sys.argv[1:]]
SHARE, SHARES = next((map(int, of.split("/")) for _, _, of in ASKED if of), (1, 1))
BROWSERS = 3 if SHARES == 1 else 1  # three in all either way; more run short of memory

failures: dict[str, list[str]] = {}
notes: dict[str, list[str]] = {}


def fail(where, what):
    failures.setdefault(what, []).append(where)


def note(where, what):
    notes.setdefault(what, []).append(where)


# ---------------------------------------------------------------- checks inside the page

VISIBLE = r"""
  const visible = (el) => {
    if (el.closest('.sr-only, [hidden], [aria-hidden="true"]')) return false;
    const closed = el.closest('details:not([open])');
    if (closed && !el.closest('summary')) return false;
    // Words for screen readers stand in a box of one pixel.
    for (let e = el; e && e !== document.body; e = e.parentElement) if (e.offsetWidth <= 1 && e.offsetHeight <= 1 && getComputedStyle(e).overflow === 'hidden') return false;
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 1 && r.height > 1;
  };
  const snip = (el) => (el.getAttribute?.('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50);
"""

BASICS_JS = r"""() => {
  const out = [], de = document.documentElement;
  if (de.scrollWidth > de.clientWidth + 1) {
    const wide = [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > de.clientWidth + 1).slice(-1)[0];
    out.push(`scrolls sideways${wide ? ` (${wide.tagName.toLowerCase()}: ${(wide.textContent || '').trim().slice(0, 40)})` : ''}`);
  }
  const h1 = document.querySelectorAll('h1').length;
  if (h1 !== 1) out.push(`${h1} h1 elements`);
  for (const i of document.images) if (!i.hasAttribute('alt') || !i.getAttribute('width') || !i.getAttribute('height')) out.push(`image without alt, width or height: ${i.src}`);
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id), twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (twice.length) out.push(`repeated ids: ${[...new Set(twice)].join(', ')}`);
  // The main pages end in one way: a last word right above the foot, its text on the line of the third column, its buttons close under its title.
  if (['/', '/work', '/research', '/dossier', '/blogs', '/about'].includes(location.pathname)) {
    const end = document.querySelector('main .ending'), base = document.querySelector('footer');
    const ground = (end?.previousElementSibling ? getComputedStyle(end.previousElementSibling).backgroundColor : 'rgba(0, 0, 0, 0)').match(/[\d.]+/g).map(Number);
    if (ground[3] !== 0 && (document.documentElement.classList.contains('dark') || Math.min(...ground.slice(0, 3)) < 200)) out.push('what stands right above the last word has a ground too close to the wall');
    if (!end || Math.abs(end.getBoundingClientRect().bottom - base.getBoundingClientRect().top) > 1) out.push('the page does not end with its last word right above the foot');
    else if (innerWidth >= 1024) {
      const left = (e) => Math.round(e.getBoundingClientRect().left), under = end.querySelector('.btn').getBoundingClientRect().top - end.querySelector('h2').getBoundingClientRect().bottom;
      if (left(end.querySelector('h2')) !== left(base.querySelector('address')) || Math.abs(left(end.querySelector('p')) - left(base.querySelectorAll('nav > div')[1])) > 1) out.push('the last word and the foot do not stand on common lines');
      if (under > 32) out.push(`the buttons of the last word stand ${Math.round(under)}px under its title`);
    }
  }
  // The foot of the page stays low and leads to the mail program and to LinkedIn. The address is written nowhere, and nothing on the site leads to GitHub.
  const foot = document.querySelector('footer');
  if (foot && (foot.offsetHeight > (innerWidth < 360 ? 320 : innerWidth < 1024 ? 290 : 150) || !foot.querySelector('a[href^="mailto:"]') || !foot.querySelector('a[href*="linkedin.com/in/"]'))) out.push(`footer of ${foot.offsetHeight}px, or a way to write is missing in it`);
  if (/\S@\S+\.\w/.test(document.body.innerText)) out.push('an email address is written on the page');
  const git = [...document.querySelectorAll('a[href*="github.com"]')].length + document.head.innerHTML.split('github.com/prarthnadoshi').length - 1;
  if (git) out.push(`${git} links to GitHub`);
  return out;
}"""

TYPE_JS = "() => {" + VISIBLE + r"""
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), seen = new Set();
  let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement;
    if (!n.textContent.trim() || seen.has(el) || el.closest('script, style, noscript, title') || !visible(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    let px = parseFloat(cs.fontSize);
    const svg = el.closest('svg');
    if (svg) { const m = svg.getScreenCTM(); px *= Math.hypot(m.a, m.b); }
    if (px < 13.9) out.push(`text of ${px.toFixed(1)}px: "${snip(el)}"`);
    if (!svg && /hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) out.push(`cut off text: "${snip(el)}"`);
    if (el.matches('p, dd, li') && el.textContent.trim().length > 160) {
      if (cs.textAlign === 'center') out.push(`centered paragraph: "${snip(el)}"`);
      // Text fills its lines (use-even-text.ts), and a line may hold no gap wider than a letter.
      if (cs.textAlign === 'justify' && innerWidth < 640) out.push(`justified paragraph on a phone: "${snip(el)}"`);
      if (parseFloat(cs.lineHeight) / px < 1.35) out.push(`tight lines: "${snip(el)}"`);
    }
  }
  // A panel that hides what sticks out of it also hides the mistake: no text and no button may cross its left or right edge.
  for (const el of document.querySelectorAll('main p, main li, main dt, main dd, main span, main label, main button, main input, main summary')) {
    if (!visible(el) || el.closest('[aria-hidden="true"], svg, .sr-only, .viz')) continue;
    if (!el.matches('button, input') && ![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue;
    const r = el.getBoundingClientRect();
    for (let q = el.parentElement; q && q !== document.body; q = q.parentElement) {
      if (!/hidden|clip/.test(getComputedStyle(q).overflowX)) continue;
      const b = q.getBoundingClientRect();
      if (r.right > b.right + 1 || r.left < b.left - 1) { out.push(`cut at the edge of its panel: "${snip(el)}"`); break; }
    }
  }
  // WCAG 2.5.8: 24 px, except links inside a sentence. Buttons and fields get 40.
  for (const el of document.querySelectorAll('button, summary, input, header a, footer a, main a')) {
    if (!visible(el)) continue;
    // A part of a drawing is picked by a click anywhere on its explanation, and by touch below the width that shows the drawing.
    const part = el.closest('.diagram-part');
    // The size it is laid out with: a card that has not come into view yet is still drawn a little smaller.
    const w = (part ?? el).offsetWidth, h = (part ?? el).offsetHeight, inline = el.matches('a') && getComputedStyle(el).display === 'inline';
    const need = el.matches('button, summary') && !(part && innerWidth >= 1024) ? 40 : 24;
    if (!inline && (h < need || w < 24)) out.push(`target of ${w} by ${h}px: "${snip(el)}"`);
  }
  return out;
}"""

LINKS_JS = "(generic) => {" + VISIBLE + r"""
  const out = [], places = new Map();
  for (const a of document.querySelectorAll('a[href]')) {
    const name = (a.getAttribute('aria-label') || a.innerText || a.textContent).replace(/\s+/g, ' ').trim();
    const key = name.toLowerCase().replace(/[.:]+$/, '');
    if (!name) out.push(`link without a name: ${a.getAttribute('href')}`);
    if (generic.includes(key)) out.push(`generic link "${name}"`);
    if (!places.has(key)) places.set(key, new Set());
    places.get(key).add(new URL(a.getAttribute('href'), location.href).href);
    // Inside a paragraph a link must not rely on color alone.
    if (a.closest('main p, main li, main dd') && visible(a) && a.matches('.link') && !getComputedStyle(a).textDecorationLine.includes('underline')) out.push(`link in text without an underline: "${name}"`);
  }
  for (const [name, to] of places) if (to.size > 1) out.push(`"${name}" leads to ${to.size} places`);
  return out;
}"""

# WCAG 1.4.12: with the reader's own text spacing, nothing may be cut off or overlap.
SPACING_JS = "async () => {" + VISIBLE + r"""
  const style = document.createElement('style');
  style.textContent = '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-bottom: 2em !important }';
  document.head.append(style);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  // Words for screen readers only take no room on the page.
  const unseen = (el) => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).clip === 'rect(0px, 0px, 0px, 0px)') return true; return false; };
  const out = [], leaves = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el instanceof SVGElement || !visible(el) || unseen(el)) continue;
    const own = [...el.childNodes].filter((c) => c.nodeType === 3 && c.textContent.trim());
    if (!own.length) continue;
    const cs = getComputedStyle(el);
    if ((/hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1) || (/hidden|clip/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1)) out.push(`cut off with wider spacing: "${snip(el)}"`);
    const rects = own.flatMap((c) => { const r = document.createRange(); r.selectNodeContents(c); return [...r.getClientRects()].filter((q) => q.width > 1 && q.height > 1); });
    if (rects.length && !el.closest('header')) leaves.push({ el, rects, top: Math.min(...rects.map((q) => q.top)), bottom: Math.max(...rects.map((q) => q.bottom)) });
  }
  leaves.sort((a, b) => a.top - b.top);
  const hit = (P, Q) => P.some((a) => Q.some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3));
  leaves.forEach((A, i) => {
    for (let j = i + 1; j < leaves.length && leaves[j].top < A.bottom; j++) {
      const B = leaves[j];
      if (!A.el.contains(B.el) && !B.el.contains(A.el) && hit(A.rects, B.rects)) out.push(`overlaps with wider spacing: "${snip(A.el)}" and "${snip(B.el)}"`);
    }
  });
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push('scrolls sideways with wider spacing');
  style.remove();
  return [...new Set(out)];
}"""

IMAGES_JS = r"""async () => {
  const out = [];
  for (const i of document.images) {
    i.scrollIntoView();
    for (let t = 0; t < 40 && !(i.complete && i.naturalWidth); t++) await new Promise((r) => setTimeout(r, 50));
    if (!i.naturalWidth) out.push(`image did not load: ${i.currentSrc || i.src}`);
  }
  return out;
}"""

# Until everything that plays by itself has played, and nothing new has started. What follows the scroll position never finishes.
SETTLED_JS = """async () => {
  const playing = () => document.getAnimations().filter((a) => a.timeline === document.timeline && a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity);
  for (let calm = 0, i = 0; calm < 3 && i < 40; i++) {
    const now = playing();
    calm = now.length ? 0 : calm + 1;
    await Promise.all(now.map((a) => a.finished.catch(() => 0)));
    await new Promise((r) => setTimeout(r, 60));
  }
}"""

AXE_JS = """async () => (await axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => ({
  id: v.id, impact: v.impact, wcag: v.tags.some((t) => /^wcag2(1|2)?a{1,2}$/.test(t)), help: v.help,
  at: v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | '), n: v.nodes.length }))"""


# ---------------------------------------------------------------- pages


def check_html(path):
    """What a reader without scripts, a search engine or a link preview gets."""
    try:
        with urllib.request.urlopen(f"{BASE}{path}", timeout=30) as r:
            status, html = r.status, r.read().decode("utf-8")
    except urllib.error.HTTPError as e:
        status, html = e.code, e.read().decode("utf-8")
    if status != (404 if path == MISSING else 200):
        fail(path, f"status {status}")
    main = html[html.find("<main") :]
    if not re.search(r"<h1[\s>].*?<p[\s>]", main, re.S):
        fail(path, "HTML has no h1 and paragraph before scripts run")
    if path == MISSING:
        return
    one = lambda rx: (re.search(rx, html, re.S) or [None, ""])[1]
    description = one(r'<meta name="description" content="([^"]*)"')
    if not 110 <= len(description) <= 165:
        note(path, f"description of {len(description)} characters")
    if len(one(r"<title>(.*?)</title>")) > 95:
        note(path, "title over 95 characters")
    for need in ('rel="canonical"', 'property="og:image"', 'application/ld+json'):
        if need not in html:
            fail(path, f"HTML lacks {need}")
    for block in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S):
        json.loads(block)
    image = one(r'property="og:image" content="([^"]*)"')
    try:
        urllib.request.urlopen(re.sub(r"^https?://[^/]+", BASE, image), timeout=30).close()
    except urllib.error.HTTPError:
        fail(path, f"share image missing: {image}")


# A phone zooms out when a page is too wide even for a moment, so this looks at every frame of the first seconds.
WIDEST_JS = """(() => {
  window.widest = 0;
  const look = () => {
    const d = document.documentElement;
    if (document.body) window.widest = Math.max(window.widest, d.scrollWidth - d.clientWidth);
    if (performance.now() < 4000) requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})()"""


async def check_page(ctx, path, width, theme, rules, deny):
    where = f"{path} {width} {theme}"
    page = await ctx.new_page()
    try:
        page.on("console", lambda m: (m.type == "error" or HYDRATION.search(m.text)) and not (path == MISSING and "404" in m.text) and fail(where, f"console: {m.text[:200]}"))
        page.on("pageerror", lambda e: fail(where, f"page error: {str(e)[:200]}"))
        page.on("requestfailed", lambda r: fail(where, f"request failed: {r.url}"))
        await page.goto(f"{BASE}{path}", wait_until="networkidle")
        # While it opens, the page leaves sections further down unlaid (lib/opening.ts). Their real size comes after.
        for _ in range(50):
            if not await page.evaluate("document.documentElement.hasAttribute('data-opening')"):
                break
            await page.wait_for_timeout(100)
        if (over := await page.evaluate("window.widest")) > 1:
            fail(where, f"{over} px wider than its window while it opens")
        for p in await page.evaluate(BASICS_JS):
            fail(where, p)
        for p in await page.evaluate(TYPE_JS):
            fail(where, p)
        if theme == "light":
            for p in await page.evaluate(IMAGES_JS):
                fail(where, p)
            if width == 1440:
                text = await page.evaluate(VISIBLE_TEXT_JS, None)
                for p in style_failures(text, *rules) + privacy_failures(text, await page.evaluate(VISIBLE_TEXT_JS, "[data-coauthors]"), deny):
                    fail(where, f"text: {p}")
                for p in await page.evaluate(LINKS_JS, GENERIC):
                    fail(where, p)
            if width == 390:
                for p in await page.evaluate(SPACING_JS):
                    fail(where, p)
        if width in AXE_AT:
            # The drawings at rest: a word caught halfway through its fade is not what a reader gets to read.
            await page.emulate_media(reduced_motion="reduce")
            # As a function: a bare expression is evaluated again as a string, which the policy of the site forbids.
            await page.wait_for_function("() => document.documentElement.dataset.motion === 'off'")
            await page.evaluate(SETTLED_JS)
            # Through evaluate: the site's Content Security Policy blocks injected script tags.
            await page.evaluate(AXE)
            for v in await page.evaluate(AXE_JS):
                (fail if v["wcag"] or v["impact"] in ("serious", "critical") else note)(where, f"axe {v['id']} ({v['impact']}): {v['help']} [{v['at']}]")
    except Exception as e:
        fail(where, f"could not be checked: {str(e).splitlines()[0]}")
    finally:
        await page.close()


async def pages(browsers):
    routes = [*routes_from_sitemap(), MISSING]
    await asyncio.gather(*(asyncio.to_thread(check_html, r) for r in routes[SHARE - 1 :: SHARES]))
    rules, deny = load_rules(), load_denylist()
    views = [(path, width, height, theme) for width, height in WIDTHS.items() for theme in THEMES for path in routes][SHARE - 1 :: SHARES]
    jobs = asyncio.Queue()
    for view in views:
        jobs.put_nowait(view)

    async def worker(browser):
        # One context per worker and setting, so pages share a cache the way a visitor's do.
        contexts = {}
        while not jobs.empty():
            path, width, height, theme = jobs.get_nowait()
            if (width, theme) not in contexts:
                ctx = contexts[width, theme] = await browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme, reduced_motion=THEMES[theme])
                await ctx.add_init_script(f"try {{ localStorage.setItem('pd-theme', '{theme}') }} catch {{}}")
                await ctx.add_init_script(WIDEST_JS)
            await check_page(contexts[width, theme], path, width, theme, rules, deny)

    await asyncio.gather(*(worker(b) for b in browsers for _ in range(AT_ONCE)))
    return f"{len(routes)} pages, {len(views)} views"


# ---------------------------------------------------------------- interaction

FOCUS_JS = r"""() => {
  const a = document.activeElement;
  if (!a || a === document.body) return null;
  // Radio buttons are drawn by the label next to them, which carries the focus ring.
  const drawn = a.matches('input[type=radio]') ? a.nextElementSibling : a, cs = getComputedStyle(drawn), r = drawn.getBoundingClientRect();
  const header = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0;
  return { name: (a.getAttribute('aria-label') || a.textContent || a.id || a.tagName).trim().slice(0, 40), ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
    seen: a.closest('header, .skip-link') ? true : r.bottom > header + 1 && r.top < innerHeight - 1 };
}"""


FAINT_JS = "() => {" + VISIBLE + r"""
  const faint = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= getComputedStyle(e).opacity; return o < 0.5; };
  return [...document.querySelectorAll('main h1, main h2, main h3, main p, main dt, main dd, main figcaption')].filter((e) => !e.closest('[aria-hidden="true"], .sr-only, details:not([open])') && e.textContent.trim() && (faint(e) || getComputedStyle(e).visibility === 'hidden')).map(snip);
}"""


async def opened(browser, path, **options):
    ctx = await browser.new_context(**{"viewport": {"width": 1440, "height": 900}, **options})
    page = await ctx.new_page()
    await page.goto(f"{BASE}{path}", wait_until="networkidle")
    return page


def expect(ok, what):
    if not ok:
        fail("interact", what)


async def soon(check, what, seconds=4):
    """Waits for something that a busy machine may be late with."""
    until = time.time() + seconds
    while time.time() < until:
        if await check():
            return
        await asyncio.sleep(0.05)
    expect(False, what)


async def keyboard(browser, path, motion="reduce"):
    page = await opened(browser, path, reduced_motion=motion)
    await page.keyboard.press("Tab")
    expect(await page.evaluate("document.activeElement.matches('.skip-link')"), f"{path}: the first Tab misses the skip link")
    await page.keyboard.press("Enter")
    expect(await page.evaluate("document.activeElement.id") == "main", f"{path}: the skip link does not move focus to the page")
    count = 0
    while count < 400:
        await page.keyboard.press("Tab")
        at = await page.evaluate(FOCUS_JS)
        if not at:
            break
        if not at["ring"]:
            # With many pages open at once the browser can be a moment late with the ring.
            await page.wait_for_timeout(120)
            at = await page.evaluate(FOCUS_JS)
        count += 1
        expect(at["ring"], f"{path}: no focus ring on \"{at['name']}\"")
        expect(at["seen"], f"{path}: focus is out of sight on \"{at['name']}\"")
    expect(count > 10, f"{path}: only {count} stops with the keyboard")
    await page.context.close()


async def search(browser):
    page = await opened(browser, "/")
    dialog = page.get_by_role("dialog")
    button = page.get_by_role("button", name="Search the site")
    await page.evaluate("scrollTo({ top: 1200, behavior: 'instant' })")
    # With the mouse itself: a scripted click first scrolls to the button, which is in view already.
    box = await button.bounding_box()
    await page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    await dialog.wait_for()
    await page.keyboard.press("Escape")
    await dialog.wait_for(state="hidden")
    await page.wait_for_timeout(150)
    expect(await button.evaluate("(b) => b === document.activeElement"), "closing search does not return focus to its button")
    expect(abs(await page.evaluate("scrollY") - 1200) < 2, "the page loses its place when search is closed")
    await page.keyboard.press("Control+k")
    await dialog.wait_for()
    await page.keyboard.type("dsPIC33")
    await page.keyboard.press("Enter")
    await page.wait_for_url("**/work/multiphase-buck-converter")

    async def follows():
        return "buck" in (await page.title()).lower()

    await soon(follows, "the title does not follow the page")
    await page.keyboard.press("Control+k")
    await dialog.wait_for()
    await page.keyboard.type("zzzz")
    await page.wait_for_timeout(300)
    expect(await dialog.get_by_text("Nothing matches").is_visible(), "search says nothing when nothing matches")
    await page.context.close()


async def menus_and_theme(browser):
    page = await opened(browser, "/", viewport={"width": 390, "height": 844})
    await page.get_by_role("button", name="Open menu").click()
    menu = page.locator("#mobile-nav")
    expect(await menu.is_visible(), "the phone menu does not open")
    await page.keyboard.press("Escape")
    expect(not await menu.is_visible(), "Escape does not close the phone menu")
    await page.get_by_role("button", name="Open menu").click()
    await menu.get_by_role("link", name="Lab & research").click()
    await page.wait_for_url("**/research")
    expect(not await menu.is_visible(), "the phone menu stays open after a choice")
    await page.get_by_role("button", name="Switch to dark theme").click()
    await page.reload(wait_until="networkidle")
    expect(await page.evaluate("document.documentElement.classList.contains('dark')"), "the theme is forgotten on reload")
    await page.context.close()
    # The initials in the header swing under the pointer, the name makes room, and both come to rest when it leaves.
    page = await opened(browser, "/work", reduced_motion="no-preference")
    mark = "getComputedStyle(document.querySelector('.initials'))"
    room = "new DOMMatrix(getComputedStyle(document.querySelector('.home-name')).transform).e"
    await page.locator(".initials").hover()
    await soon(lambda: page.evaluate(f"Math.abs(Math.asin(new DOMMatrix({mark}.transform).b)) > 0.1"), "the initials do not swing under the pointer")
    await soon(lambda: page.evaluate(f"{room} > 4"), "the name does not make room for the initials")
    await page.mouse.move(700, 600)
    await soon(lambda: page.evaluate(f"{mark}.animationName === 'none' && {mark}.transform === 'none' && {room} === 0"), "the initials do not come to rest")
    await page.context.close()


async def links_and_copying(browser):
    page = await opened(browser, "/research#matching", reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])

    async def there():
        return 72 <= await page.evaluate("document.getElementById('matching').getBoundingClientRect().top") < 220

    await soon(there, "a link to one lab does not open it and stop above it")
    await page.goto(f"{BASE}/about", wait_until="networkidle")
    await page.evaluate("scrollTo({ top: 1200, behavior: 'instant' })")
    await page.get_by_role("button", name="Search the site").focus()
    expect(await page.evaluate("Math.round(scrollY)") == 1200, "the page jumps when something in the header gets focus")
    old = await page.context.new_page()
    await old.goto(f"{BASE}/work/rea", wait_until="load")
    expect(old.url.split("?")[0] == f"{BASE}/work/actionbridge", f"the old address /work/rea leads to {old.url}")
    await old.close()
    await page.goto(f"{BASE}/work/hand-hygiene-vision", wait_until="networkidle")
    await page.locator("main a[href='/work#ml']").first.click()
    await page.wait_for_url("**/work#ml")
    await soon(lambda: page.evaluate("Math.abs(document.getElementById('ml').getBoundingClientRect().top - 96) < 4"), "the field above the title of a project does not lead to its part of the list")
    await page.goto(f"{BASE}/research", wait_until="networkidle")
    await page.locator("#papers summary").first.click()
    await page.get_by_role("button", name="Copy BibTeX").first.click()
    await page.get_by_text("BibTeX copied").first.wait_for()
    expect((await page.evaluate("navigator.clipboard.readText()")).startswith("@inproceedings"), "Copy BibTeX copies something else")
    await page.context.close()


DISCOVERY = "A website turned into an API and into actions an agent can use"


async def press(control):
    await control.focus()
    await control.press("Enter")


ROWS_JS = """() => [...document.querySelectorAll('.disco-line')].filter((l) => {
  const words = document.createRange();
  words.selectNodeContents(l);
  return words.getBoundingClientRect().bottom > Math.min(l.getBoundingClientRect().bottom, l.parentElement.getBoundingClientRect().bottom) + 1;
}).map((l) => l.innerText)"""


async def discovery(browser, motion):
    """ActionBridge in miniature: explore the shop, close the gap it found, then ask, answer and confirm."""
    page = await opened(browser, "/research", reduced_motion=motion)
    figure = page.get_by_role("figure", name=DISCOVERY)
    button = lambda name: figure.get_by_role("button", name=name)
    if motion == "reduce":
        await press(button("Let it explore"))
    else:
        await figure.evaluate("(f) => f.scrollIntoView({ block: 'center' })")  # It starts by itself when it comes into view.
        await button("Stop exploring").wait_for()
    await button("Explore again").wait_for(timeout=12000)
    # A note on a second line makes its row taller. On the project page the lists are narrower than here.
    if motion == "reduce":
        narrow = await opened(browser, "/work/actionbridge", reduced_motion=motion)
        await press(narrow.get_by_role("button", name="Let it explore"))
        await narrow.get_by_role("button", name="Explore again").wait_for(timeout=12000)
        for width in (1700, 1366, 1240, 390):
            await narrow.set_viewport_size({"width": width, "height": 850})
            over = await narrow.evaluate(ROWS_JS)
            expect(not over, f"discovery at {width}: {over} runs over its row")
        await narrow.context.close()
    said = figure.locator(".disco-answer")
    answer = said.get_by_role("group", name="Answer")
    confirm = button("Confirm this request")

    async def ask(sentence):
        """The answer opens with the Ask button, and not before."""
        await press(button(sentence))
        expect(await answer.count() == 0 and await confirm.count() == 0, f"discovery, motion {motion}: the answer to \"{sentence}\" is open before Ask is pressed")
        await press(figure.get_by_role("button", name="Ask", exact=True))
        await answer.wait_for()

    await ask("Give Ines a mechanic")
    expect("is still off" in await said.inner_text(), f"discovery, motion {motion}: an action with a missing value is not held back")
    await press(button("Open the staff screen to close the gap"))
    await ask("Give Ines a mechanic")
    await press(said.get_by_role("button").first)
    expect(await answer.evaluate("(e) => e === document.activeElement"), f"discovery, motion {motion}: the focus is lost when a question is answered")
    await press(confirm)
    expect("Ines" in await said.inner_text() and await confirm.count() == 0, f"discovery, motion {motion}: nothing is said after the request is confirmed")
    expect(await page.evaluate("document.activeElement !== document.body"), f"discovery, motion {motion}: the focus is lost when a request is confirmed")
    await ask("Move Maya’s booking to Saturday")
    await confirm.wait_for()
    await figure.get_by_role("textbox").fill("Move Maya’s booking to Sunday")
    expect(await answer.count() == 0, f"discovery, motion {motion}: the answer stays open when the request changes")
    await ask("Move Maya’s booking to Saturday")
    await press(confirm)
    expect("Saturday" in await figure.locator(".disco-row", has_text="Maya").inner_text(), f"discovery, motion {motion}: the booking did not move")
    await page.context.close()


WHOLE_JS = "() => { const p = document.getElementById('page'); return p.dataset.apart === undefined && !p.getAttribute('style') }"


async def how_ai_sees_it(browser, motion):
    """The page opens into its layers, runs an action once it is approved, and is whole again afterwards."""
    page = await opened(browser, "/work", reduced_motion=motion)
    dialog = page.get_by_role("dialog")
    opener = page.get_by_role("button", name="Search the site")

    async def open_it():
        await press(opener)
        await dialog.get_by_role("combobox").wait_for()
        await page.keyboard.type("how ai sees")
        await dialog.get_by_role("option", name="How AI sees this page").wait_for()
        await page.keyboard.press("Enter")
        await dialog.get_by_role("button", name="Back to the page").first.wait_for()

    await page.evaluate("scrollTo({ top: 1200, behavior: 'instant' })")
    place = await page.evaluate("scrollY")
    await open_it()
    await page.evaluate(SETTLED_JS)
    way_out = await dialog.get_by_role("button", name="Back to the page").first.bounding_box()
    expect(way_out and way_out["y"] + way_out["height"] <= page.viewport_size["height"], f"how AI sees it, motion {motion}: no way out is in sight when it opens")
    await page.evaluate(AXE)
    for v in await page.evaluate(AXE_JS):
        (fail if v["wcag"] or v["impact"] in ("serious", "critical") else note)(f"how AI sees it, motion {motion}", f"axe {v['id']} ({v['impact']}): {v['help']} [{v['at']}]")
    await page.keyboard.press("Escape")
    await dialog.wait_for(state="hidden")
    await page.wait_for_function(WHOLE_JS, timeout=3000)
    expect(await opener.evaluate("(b) => b === document.activeElement"), f"how AI sees it, motion {motion}: closing does not return focus to the button")
    expect(abs(await page.evaluate("scrollY") - place) < 2, f"how AI sees it, motion {motion}: the page loses its place")
    await open_it()
    await dialog.get_by_label("Try it: tell the site what to do").fill("Tell me about HAigenie")
    await page.keyboard.press("Enter")
    await press(dialog.get_by_role("button", name="Approve"))
    await page.wait_for_url("**/work/hand-hygiene-vision")
    await dialog.wait_for(state="hidden")
    await page.wait_for_function(WHOLE_JS, timeout=3000)
    await page.context.close()


async def filters(browser):
    """A button leaves one field and says how many projects it holds, and the text field leaves the projects with those words."""
    page = await opened(browser, "/work")
    buttons = page.get_by_role("group", name="Show projects from").get_by_role("button")
    field = page.get_by_role("searchbox", name="Filter by tool, domain, or title")
    shown = lambda: page.evaluate("[...document.querySelectorAll('main section[id]:not(#contact)')].map((s) => s.id + s.querySelectorAll('.work-row').length).join()")
    every = await shown()
    expect(await buttons.count() == 5 and every == "ai7,ml4,data3,power3", f"projects: the fields are not in their order: {every}")

    async def leaves(what):
        return await shown() == what

    for button, what in zip(await buttons.all(), [every, *every.split(",")]):
        await press(button)
        await soon(lambda: leaves(what), f"projects: the button {await button.inner_text()} does not leave {what}")
        expect(await button.get_attribute("aria-pressed") == "true", "projects: a pressed filter does not say so")
        count = sum(int(re.sub(r"\D", "", f)) for f in what.split(","))
        expect(f"({count})" in await button.inner_text(), f"projects: the button {await button.inner_text()} counts wrong")
    await press(buttons.first)
    for words, what in (("simulink", "data1,power2"), ("telematics scale", "data1"), ("resume", ""), ("Vision", "ai2,ml4")):
        await field.fill(words)
        await soon(lambda: leaves(what), f"projects: “{words}” does not leave {what or 'nothing'} but {await shown()}")
    await press(buttons.nth(4))
    await field.fill("python")
    await soon(lambda: leaves(""), "projects: a word and a button together leave too much")
    await press(page.get_by_role("button", name="Show all 17 projects"))
    await soon(lambda: leaves(every), "projects: the full list does not come back")
    expect(await field.input_value() == "", "projects: the field keeps its words when all projects are asked for")
    await page.context.close()


async def studio_and_visuals(browser):
    """The portrait is there, the header is clear above it and solid below, and a drawing can be paused."""
    page = await opened(browser, "/")
    expect(await page.locator(".studio img").first.evaluate("(i) => i.complete && i.naturalWidth > 400"), "home: the portrait did not load")
    clear = lambda: page.evaluate("getComputedStyle(document.querySelector('.site-header')).backgroundColor")
    over = await clear()
    expect(over in ("rgba(0, 0, 0, 0)", "transparent"), f"home: the header is not clear over the portrait but {over}")
    # As soon as the wall moves, the header has to cover the portrait and the text that run under it.
    await page.evaluate("scrollTo({ top: document.querySelector('.studio').getBoundingClientRect().bottom + scrollY - innerHeight + 60, behavior: 'instant' })")
    await soon(lambda: page.evaluate("getComputedStyle(document.querySelector('.site-header')).backgroundImage.includes('gradient')"), "home: text shows through the header when the portrait moves")
    await page.evaluate("document.getElementById('selected').scrollIntoView({ behavior: 'instant' })")

    async def solid():
        return await clear() not in ("rgba(0, 0, 0, 0)", "transparent")

    await soon(solid, "home: the header stays clear over the text")
    await page.context.close()
    page = await opened(browser, "/work")
    same = """() => [...document.querySelectorAll('main section[id]:not(#contact)')].filter((s) => s.querySelector('.work-row[data-active] h3').textContent !== s.querySelector('.viz-swap + p').textContent
        || s.querySelector('.viz-swap').getBoundingClientRect().top < s.querySelector('ul').getBoundingClientRect().top - 1 || s.querySelector('.viz-swap + p').getBoundingClientRect().bottom > s.getBoundingClientRect().bottom).map((s) => s.id).join()"""
    # The most significant projects of a field stand on top. The two business platforms close the AI products.
    names = await page.evaluate("[...document.querySelectorAll('#ai .work-row h3')].map((h) => h.textContent)")
    expect(names[0] == "ActionBridge" and names[-2:] == ["OM365", "Travel CRM AtithiOne"], f"projects: the AI products stand in the order {', '.join(names)}")
    marked = lambda i: page.evaluate("(i) => [...document.querySelectorAll('#ai .work-row')].at(i).hasAttribute('data-active')", i)

    async def in_step():
        return await page.evaluate(same) == ""

    for y in (300, 1100, 1500, 2600, 4200, 99999, 0):
        await page.evaluate("(y) => scrollTo({ top: y, behavior: 'instant' })", y)
        await soon(in_step, f"projects: at {y} a stage stands beside the name of its field, or does not show the marked project")
        await soon(lambda: marked(0 if y <= 300 else -1) if y in (0, 300, 99999) else in_step(), f"projects: after a jump to {y} the stage of the first field shows the wrong project")
    # The stage stays, whole and in its place, until the last project of its field stands in the middle of the window.
    middle = """(id) => { const r = [...document.querySelectorAll(`#${id} .work-row`)].pop().getBoundingClientRect(); scrollTo({ top: scrollY + (r.top + r.bottom - innerHeight) / 2, behavior: 'instant' }); }"""
    stands = """(id) => { const s = document.getElementById(id), b = s.querySelector('.sticky').getBoundingClientRect(), last = [...s.querySelectorAll('.work-row')].pop();
        return Math.abs(b.top - parseFloat(getComputedStyle(s.querySelector('.sticky')).top)) < 1.5 && b.bottom <= innerHeight && last.hasAttribute('data-active'); }"""
    for width, height in ((1536, 780), (1366, 650), (1024, 768)):
        await page.set_viewport_size({"width": width, "height": height})
        for field in ("ai", "ml", "data", "power"):
            await page.evaluate(middle, field)
            await soon(lambda: page.evaluate(stands, field), f"projects: at {width}x{height} the stage of {field} leaves before the last project is in the middle")
    await page.context.close()
    page = await opened(browser, "/work/mindsyncx-platform")
    visual = page.locator(".viz").first
    inside = "(v) => [...v.querySelectorAll('.viz-in *')].map((e) => e.getAttribute('style') + (e.getAttribute('transform') || '')).join()"

    async def moves():
        before = await visual.evaluate(inside)
        await page.wait_for_timeout(400)
        return await visual.evaluate(inside) != before

    await soon(moves, "a visual at the top of a project page does not play", 8)
    await press(visual.get_by_role("button", name=re.compile("^Pause")))
    await page.wait_for_timeout(100)
    expect(not await moves(), "a paused visual goes on moving")
    await press(visual.get_by_role("button", name=re.compile("^Play")))
    await soon(moves, "a paused visual does not play again", 8)
    await page.context.close()


async def models(browser):
    """Every slider and button of every live model answers the keyboard."""
    page = await opened(browser, "/research")
    for tab in await page.get_by_role("tab").all():
        await press(tab)
        lab = page.locator("#" + await tab.get_attribute("aria-controls"))
        await lab.wait_for()
        await page.wait_for_timeout(600)  # One lab fades into the next.
        figure = lab.locator("figure:has(input, button)")
        expect(await figure.count() == 1, f"lab: the tab {await tab.inner_text()} shows {await figure.count()} live models")
        name = await figure.first.get_attribute("aria-label")
        if name == DISCOVERY:
            continue  # Its buttons come and go: see discovery().
        await answers_keyboard(page, figure.first, f"lab: \"{name}\"")
    await page.context.close()


async def lab_tabs(browser):
    """One lab stands open, the one whose tab was pressed last, and a link to a lab or to a question opens it from anywhere."""
    page = await opened(browser, "/research")
    shown = "[...document.querySelectorAll('[role=tabpanel]')].filter((e) => e.getClientRects().length).map((e) => e.id).join()"
    labs = await page.evaluate("[...document.querySelectorAll('[role=tab]')].map((t) => t.hash.slice(1))")
    expect(len(labs) == 7 and await page.evaluate(shown) == labs[0], f"lab: of {len(labs)} labs {await page.evaluate(shown)} stands open at first")

    async def open_now(lab):
        return page.url == f"{BASE}/research#{lab}" and await page.evaluate(shown) == lab and await page.locator("[role=tab][aria-selected=true]").get_attribute("id") == f"tab-{lab}"

    for tab, lab in zip(await page.get_by_role("tab").all(), labs):
        await tab.click()
        await soon(lambda: open_now(lab), f"lab: the tab of {lab} does not open it")
    for key, lab in (("Home", labs[0]), ("ArrowRight", labs[1]), ("End", labs[-1]), ("ArrowRight", labs[0]), ("ArrowLeft", labs[-1])):
        await page.keyboard.press(key)
        await soon(lambda: open_now(lab), f"lab: the key {key} does not lead to {lab}")
    await page.get_by_role("tabpanel").get_by_role("link", name="The research question").click()
    await soon(lambda: page.evaluate("location.hash === '#converter-health' && document.getElementById('converter-health').open"), "lab: the link to a question does not open it")
    await page.locator("#converter-health").get_by_role("link", name="The drifting phase in the lab").click()
    await soon(lambda: open_now("drift"), "research: the link to a lab does not open it")
    await page.goto(f"{BASE}/lab#buck", wait_until="networkidle")
    await soon(lambda: open_now("buck"), "the old address of a lab does not lead to it")
    # The arrow beside the card leads on from lab to lab, and from the last one back.
    await page.goto(f"{BASE}/research", wait_until="networkidle")
    for lab, word in [*((lab, "Next") for lab in labs[1:]), (labs[-2], "Previous")]:
        arrow = page.locator(".lab-step:visible")
        expect(await arrow.locator("span").first.inner_text() == word, f"lab: the arrow that leads to {lab} does not say {word}")
        await arrow.click()
        await soon(lambda: open_now(lab), f"lab: the arrow {word} does not lead to {lab}")
    await page.context.close()


async def answers_keyboard(page, figure, where):
    controls = figure.locator("input[type=range], button:not([disabled]):not([aria-current])")
    said = lambda: figure.evaluate("(f) => f.innerText + [...f.querySelectorAll('[aria-pressed], [role=img]')].map((e) => e.getAttribute('aria-pressed') + e.getAttribute('aria-label')).join()")
    for j in range(await controls.count()):
        control = controls.nth(j)
        button = await control.evaluate("(c) => c.tagName === 'BUTTON'")
        if button and await control.get_attribute("aria-pressed") == "true":
            continue  # Chosen already, so pressing it changes nothing.
        before, top = await said(), await page.evaluate("scrollY")
        await control.focus()
        if await control.evaluate("(c) => !!c.closest('.sticky')"):
            moved = await page.evaluate("scrollY") - top
            expect(abs(moved) < 2, f"{where}: the page moves by {moved:.0f} pixels when the keyboard reaches control {j + 1}")
        if not button:  # From the left end there is always a step to take.
            await page.keyboard.press("Home")
            before = await said()
        await page.keyboard.press("Enter" if button else "ArrowRight")
        await page.wait_for_timeout(250)
        expect(await said() != before, f"{where}: control {j + 1} does not answer the keyboard")


# The first part starts level with its drawing, so it is read from right under the header.
READING_JS = "(i) => { const r = document.querySelectorAll('[data-read]')[i].getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight * (i ? 0.3 : 0.11), behavior: 'instant' }) }"


async def post_drawing(browser, path):
    """The drawing of a post stays in sight beside each part of the text, changes with it and answers the keyboard. The list of sections names what the page holds."""
    page = await opened(browser, path, viewport={"width": 1536, "height": 780})
    has = await page.evaluate(SECTIONS_JS)
    expect(len(has["named"]) > 4 and has["named"] == has["listed"] and not has["empty"], f"{path} has the sections {has['named']}, its list says {has['listed']}, {has['empty']} hold nothing")
    figure = page.locator(".note:visible figure")
    parts = await page.locator("[data-read]").count()
    states, tried = set(), set()
    for i in range(parts):
        await page.evaluate(READING_JS, i)
        await page.wait_for_timeout(1500)
        box = await figure.bounding_box()
        expect(box["y"] >= 72 and box["y"] + box["height"] <= 780, f"{path}: the drawing beside part {i + 1} runs from {box['y']:.0f} to {box['y'] + box['height']:.0f} in a window of 780")
        states.add(await figure.inner_text() + str(await figure.evaluate("(f) => [...f.querySelectorAll('[aria-pressed=true], [aria-checked=true], input:checked')].map((e) => (e.closest('label') ?? e).textContent)")))
    expect(len(states) == parts, f"{path}: {parts} parts show {len(states)} states of the drawing")
    for i in range(parts):
        await page.evaluate(READING_JS, i)
        await page.wait_for_timeout(1000)
        name = await figure.get_attribute("aria-label")
        if name not in tried:
            tried.add(name)
            await answers_keyboard(page, figure, f"{path}: \"{name}\"")
    await page.context.close()


async def calm_print_and_no_scripts(browser):
    page = await opened(browser, "/", reduced_motion="reduce")
    for path in ("/", "/work/actionbridge", "/research", "/blogs/why-ai-data-centers-move-to-800-volts"):
        await page.goto(f"{BASE}{path}", wait_until="networkidle")
        await page.evaluate("scrollTo({ top: 2000, behavior: 'instant' })")
        await page.wait_for_timeout(300)
        moving = await page.evaluate("document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime > 50).length")
        expect(not moving, f"{path}: {moving} things move although motion is reduced")
    await page.keyboard.press("Control+k")
    await page.get_by_role("dialog").wait_for()
    await page.keyboard.type("turn animations on")
    choice = page.get_by_role("option", name="Turn animations on")
    expect(await choice.is_visible(), "the search does not offer to turn the animations on where the system has them off")
    await page.keyboard.press("Enter")
    await page.get_by_role("dialog").wait_for(state="hidden")
    await page.reload(wait_until="networkidle")
    expect(await page.evaluate("document.documentElement.dataset.motion") == "on", "the choice of animations is forgotten on reload")
    await page.goto(f"{BASE}/resume?motion=off", wait_until="networkidle")
    expect(page.url.startswith(f"{BASE}/dossier"), f"the old address of the résumé leads to {page.url}")
    pdf = await page.pdf(format="Letter")
    sheets = len(re.findall(rb"/Type\s*/Page[^s]", pdf))
    expect(sheets <= 7, f"the dossier prints on {sheets} sheets")
    await page.context.close()
    page = await opened(browser, "/work/mindsyncx-platform", java_script_enabled=False)
    expect(await page.locator("main h2").count() > 5 and await page.locator("main h2").last.is_visible(), "a project page needs scripts to show its text")
    hidden = await page.evaluate("[...document.querySelectorAll('.diagram-whole .diagram-part')].filter((p) => p.getBoundingClientRect().width < 40).length")
    expect(await page.locator(".diagram-whole .diagram-part").count() > 20 and not hidden, f"without scripts {hidden} parts of a drawing are not explained")
    for path in ("/", "/work/actionbridge", "/research", "/about", "/blogs/from-gps-points-to-whole-trips"):
        await page.goto(f"{BASE}{path}", wait_until="load")
        shut = await page.evaluate("[...document.querySelectorAll('[role=tabpanel]')].filter((e) => !e.getClientRects().length).map((e) => e.id).join(', ')")
        expect(not shut, f"{path}: without scripts these labs cannot be opened: {shut}")
        for faint in await page.evaluate(FAINT_JS):
            expect(False, f"{path}: without scripts this text cannot be seen: {faint}")
    await page.context.close()


async def dossier_tools_and_pdf(browser):
    """Every tool under Technical skills shows its icon, and the résumé behind the first download opens and holds text."""
    page = await opened(browser, "/dossier")
    items = await page.locator("#skills .tool").all_inner_texts()
    expect(len(items) > 30, f"Technical skills has only {len(items)} entries")
    href = await page.locator("a[download]").first.get_attribute("href")
    for theme in ("light", "dark"):
        await page.evaluate("(dark) => document.documentElement.classList.toggle('dark', dark)", theme == "dark")
        await page.evaluate("async () => { for (const t of document.querySelectorAll('.tool-group')) { t.scrollIntoView(); await new Promise((r) => setTimeout(r, 60)); } }")
        await page.wait_for_load_state("networkidle")
        bare = await page.evaluate("""[...document.querySelectorAll('.tool')].filter((t) => {
            const seen = [...t.querySelectorAll('.tool-tile > *')].filter((i) => i.getBoundingClientRect().width > 20);
            return seen.length !== 1 || (seen[0].tagName === 'IMG' && !seen[0].naturalWidth);
        }).map((t) => t.innerText)""")
        expect(not bare, f"/dossier, {theme}: no icon for {', '.join(bare)}")
    await page.context.close()
    with urllib.request.urlopen(BASE + href, timeout=20) as r:
        text = "".join(p.get_text() for p in pymupdf.open(stream=r.read(), filetype="pdf"))
    expect("prarthana doshi" in text.lower(), f"{href}: the résumé does not open as a PDF with text")


SECTIONS = ["Project overview", "The problem", "Results", "Technical work", "System architecture", "Evaluation and release", "Decisions", "Security and controls"]
ROLE_SECTIONS = ["Role overview", "Results", "Key contributions", "Skills and technologies"]
# What the list beside the text says, what stands over the sections, and the sections that hold nothing.
SECTIONS_JS = """() => {
  const words = (e) => e.textContent.trim(), parts = [...document.querySelectorAll('[data-chapter]')];
  return { listed: [...document.querySelectorAll('.case-list a > span:last-child')].map(words), named: parts.map((p) => words(p.querySelector('h2'))),
           empty: parts.filter((p) => words(p).length < 80).map((p) => p.id), drawn: document.querySelector('.diagram-svg')?.closest('[data-chapter]')?.id }; }"""


async def project_pages(browser):
    """Every project has the same eight sections, and its drawing with the words to its right among them. The list of sections follows the reading, and the six stages have their card beside them."""
    page = await opened(browser, "/work/actionbridge#decisions", viewport={"width": 1536, "height": 780})
    at = "(id) => { const t = document.getElementById(id).getBoundingClientRect().top; return t > 60 && t < 200; }"
    marked = "document.querySelector('.case-list [aria-current]')?.hash.slice(1)"
    await soon(lambda: page.evaluate(at, "decisions"), "a link to a chapter does not open the page at it")
    chapters = await page.evaluate("[...document.querySelectorAll('[data-chapter]')].map((c) => c.id)")
    listed = await page.evaluate("[...document.querySelectorAll('.case-list a')].map((a) => a.hash.slice(1))")
    expect(len(chapters) > 6 and chapters == listed, f"the list of chapters says {listed}, the page holds {chapters}")
    # The last ones may be too short to reach the top of the window.
    reach = await page.evaluate("[...document.querySelectorAll('[data-chapter]')].filter((c) => c.getBoundingClientRect().top + scrollY - 100 < document.documentElement.scrollHeight - innerHeight).map((c) => c.id)")
    expect(len(reach) > 5, f"only {reach} can reach the top of the window")
    for chapter in reach[1:]:
        await page.locator(f".case-list a[href='#{chapter}']").click()
        await soon(lambda: page.evaluate(f"({at})('{chapter}') && {marked} === '{chapter}'"), f"the list of chapters does not lead to {chapter} and mark it")
    # The card beside the stages stays whole in the window and acts out the one being read. Beside the first one, in a low window, its words may still be below.
    stage = """(i) => { const row = document.querySelectorAll('.field-list .work-row')[i], card = document.querySelector('.field-list + div .sticky'), b = card.getBoundingClientRect(), v = card.querySelector('.viz-swap').getBoundingClientRect(), end = i ? b.bottom : v.bottom - v.height / 20;
        return row.hasAttribute('data-active') && card.querySelector('.viz-swap + p').textContent === row.querySelector('h3').textContent && b.top > 60 && end <= innerHeight + 1; }"""
    middle = "(i) => { const r = document.querySelectorAll('.field-list .work-row')[i].getBoundingClientRect(); scrollTo({ top: scrollY + (r.top + r.bottom - innerHeight) / 2, behavior: 'instant' }); }"
    stages = await page.locator(".field-list .work-row").count()

    async def still():
        before = await page.evaluate("scrollY")
        await page.wait_for_timeout(250)
        return await page.evaluate("scrollY") == before

    await soon(still, "the page goes on gliding after a click in the list of chapters", 8)
    expect(stages == 6, f"ActionBridge has {stages} stages")
    # The pointer rests where the last click was. Over a stage it would choose that one.
    await page.mouse.move(1, 1)
    for width, height in ((1700, 850), (1366, 650), (1024, 768)):
        await page.set_viewport_size({"width": width, "height": height})
        for i in range(stages):
            await page.evaluate(middle, i)
            await soon(lambda: page.evaluate(stage, i), f"at {width}x{height} the card beside the stages does not show stage {i + 1}")
    await page.set_viewport_size({"width": 1700, "height": 850})
    for path in (p for p in routes_from_sitemap() if p.startswith("/work/")):
        await page.goto(f"{BASE}{path}", wait_until="domcontentloaded")
        what = await page.evaluate("""() => {
          const svg = document.querySelector('.diagram-svg'), list = document.querySelector('.diagram-list');
          if (!svg || !list) return 'has no drawing of how it works';
          const d = svg.getBoundingClientRect(), parts = [...list.querySelectorAll('.diagram-part')], drawn = svg.querySelectorAll('.diagram-node:not([data-guest])').length;
          if (parts.length !== drawn) return 'explains ' + parts.length + ' parts of ' + drawn;
          return parts.some((p) => p.getBoundingClientRect().left < d.right || p.getBoundingClientRect().width < 200) ? 'has words of its drawing elsewhere than on the right' : '';
        }""")
        expect(not what, f"{path} {what}")
        has = await page.evaluate(SECTIONS_JS)
        expect(has["named"] == SECTIONS and has["listed"] == SECTIONS, f"{path} has the sections {has['named']}, its list says {has['listed']}")
        expect(not has["empty"] and has["drawn"] == "architecture", f"{path}: {has['empty']} hold nothing, and the drawing stands in {has['drawn']}")
        beside = await page.evaluate("[...document.querySelectorAll('#architecture li, #architecture p')].filter((e) => !e.closest('#diagram')).map((e) => e.textContent)")
        expect(not beside, f"{path}: the drawing already says what stands beside it: {beside}")
    # Every position is told in the same four sections, and each of its projects is named once.
    for path in (p for p in routes_from_sitemap() if p.startswith("/experience/")):
        await page.goto(f"{BASE}{path}", wait_until="domcontentloaded")
        has = await page.evaluate(SECTIONS_JS)
        expect(has["named"] == ROLE_SECTIONS and has["listed"] == ROLE_SECTIONS and not has["empty"], f"{path} has the sections {has['named']}, its list says {has['listed']}, {has['empty']} hold nothing")
        led = await page.evaluate("[...document.querySelectorAll('[data-chapter] a[href^=\"/work/\"]')].map((a) => a.getAttribute('href'))")
        expect(led and len(led) == len(set(led)), f"{path} leads to a project twice or to none: {led}")
    # A drawing shows one stage at a time, each within a window, and all stages together explain what the whole one does.
    for path in (p for p in routes_from_sitemap() if p.startswith("/work/")):
        await page.goto(f"{BASE}{path}", wait_until="networkidle")
        whole = await page.evaluate("[...document.querySelectorAll('.diagram-whole .diagram-part button')].map((b) => b.textContent)")
        told = []
        for i in range(await page.locator(".diagram-stops li").count()):
            if i:
                await page.locator(".diagram-chosen .lab-step").click()
            told += await page.evaluate("[...document.querySelectorAll('.diagram-chosen .diagram-part button')].map((b) => b.textContent)")
            tall = await page.evaluate("document.querySelector('.diagram-chosen').offsetHeight")
            expect(tall < 740, f"{path}: stage {i + 1} of the drawing is {tall}px high")
            wide = await page.evaluate("(() => { const n = document.querySelector('.diagram-chosen .lab-step'); return n.getBoundingClientRect().right - n.parentElement.getBoundingClientRect().right })()")
            expect(wide < 1, f"{path}: the button to stage {i + 2} is {wide}px too wide")
        expect(sorted(told) == sorted(whole) and len(whole) > 15, f"{path}: the stages explain {len(told)} parts, the whole drawing {len(whole)}")
        await page.locator(".diagram-switch").click()
        expect(await page.locator(".diagram-whole .diagram-svg").is_visible(), f"{path}: the whole drawing does not open")
    # The former addresses of two projects lead on, also to a chapter.
    for was, now in (("rea", "actionbridge"), ("om365-hrms", "om365")):
        await page.goto(f"{BASE}/work/{was}#decisions", wait_until="networkidle")
        expect(page.url == f"{BASE}/work/{now}#decisions", f"/work/{was} leads to {page.url}")
    await page.context.close()


CAREER_JS = """() => {
  const box = (e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }; };
  const stop = (e) => ({ ...box(e), from: e.querySelector('p').textContent.match(/\\d{4}/)[0], name: e.querySelector('h4').textContent });
  const all = (s, f) => [...document.querySelectorAll(s)].map(f);
  return { work: all('.career-work .career-stop', stop), school: all('.career-school .career-stop', stop), years: all('.career-years > span', (e) => ({ ...box(e), year: e.textContent.trim() })) };
}"""


async def home_sections(browser):
    """The home page holds its sections in this order, and each paper leads to its text, to the Research page and to the work behind it."""
    page = await opened(browser, "/")
    order = await page.evaluate("() => [...document.querySelectorAll('main section[id]')].map((s) => s.id)")
    expect(order == ["selected", "experience", "research", "notes", "contact"], f"home: its sections are {order}")
    numbers = await page.evaluate("() => [...document.querySelectorAll('main section[id]:not(#contact)')].map((s) => s.querySelector('p').textContent.trim().slice(0, 2))")
    expect(numbers == ["01", "02", "03", "04"], f"home: its sections are numbered {numbers}")
    papers = await page.evaluate("() => [...document.querySelectorAll('#research li')].map((li) => [...li.querySelectorAll('a')].map((a) => a.getAttribute('href')))")
    expect(len(papers) == 2 and all(len(p) == 4 and p[0].startswith("/research#") and p[1].startswith("https://ieeexplore.ieee.org/") and p[2].startswith("https://arxiv.org/") and p[3].startswith("/work/") for p in papers), f"home: the papers lead to {papers}")
    tops = await page.evaluate("() => [...document.querySelectorAll('#research li')].map((li) => Math.round(li.children[2].getBoundingClientRect().top))")
    expect(len(set(tops)) == 1, f"home: the texts of the papers start at {tops}")
    await page.get_by_role("link", name="Connect with me").click()
    await soon(lambda: page.evaluate("(() => { const r = document.querySelector('#contact').getBoundingClientRect(); return r.top > 60 && r.bottom <= innerHeight + 1 })()"), "home: Connect with me does not lead to the ending")
    link = page.locator("#research li").first.get_by_role("link", name="The engineering behind it")
    await link.click()
    await page.wait_for_url("**/work/telematics-at-scale")
    await page.context.close()


async def career_line(browser):
    """In a wide window work stands above the years and study below them, each from the year it began; on a phone the line runs down, the newest first."""
    page = await opened(browser, "/", viewport={"width": 1536, "height": 780})
    line = await page.evaluate(CAREER_JS)
    years = {y["year"]: y for y in line["years"]}
    expect(len(line["work"]) >= 5 and len(line["school"]) >= 2, "a position or a degree is missing on the line of time")
    for s in line["work"] + line["school"]:
        year = years.get(s["from"])
        expect(year and abs(year["left"] - s["left"]) < 2, f"{s['name']} does not begin at {s['from']} on the line of time")
        expect(year and (s["bottom"] <= year["top"] if s in line["work"] else s["top"] >= year["bottom"]), f"{s['name']} stands on the wrong side of the line of time")
    await page.set_viewport_size({"width": 390, "height": 844})
    down = await page.evaluate(CAREER_JS)
    order = [s["from"] for s in sorted(down["work"] + down["school"], key=lambda s: s["top"])]
    expect(order == sorted(order, reverse=True), f"on a phone the line of time runs {', '.join(order)}")
    await page.context.close()


async def interact(browsers):
    browser = browsers[0]
    walks = [(keyboard, p) for p in ("/", "/work", "/work/mindsyncx-platform", "/research", "/blogs/when-a-rag-answer-is-wrong", "/about", "/dossier")]
    walks += [(keyboard, p, "no-preference") for p in ("/", "/work/actionbridge")]
    walks += [(post_drawing, p) for p in routes_from_sitemap() if p.startswith("/blogs/")]
    walks += [(walk, motion) for walk in (discovery, how_ai_sees_it) for motion in THEMES.values()]
    walks += [(walk,) for walk in (search, menus_and_theme, links_and_copying, models, lab_tabs, filters, studio_and_visuals, calm_print_and_no_scripts, dossier_tools_and_pdf, project_pages, home_sections, career_line)]
    walks = walks[SHARE - 1 :: SHARES]
    turn = asyncio.Semaphore(AT_ONCE)

    async def one(walk, *args):
        async with turn:
            try:
                await walk(browser, *args)
            except Exception as e:
                fail("interact", f"{walk.__name__} {' '.join(args)} stopped early: {str(e).splitlines()[0]}")

    await asyncio.gather(*(one(*w) for w in walks))
    return f"{len(walks)} walkthroughs"


# ---------------------------------------------------------------- run


async def main():
    parts = [p for p in (pages, interact) if not ASKED or p.__name__ in [name for name, *_ in ASKED]]
    started = time.time()
    async with async_playwright() as p:
        browsers = await asyncio.gather(*(p.chromium.launch() for _ in range(BROWSERS)))
        await (await opened(browsers[0], "/")).context.close()  # warms the server up
        # One after the other: the walkthroughs depend on keyboard focus, which a busy browser hands out late.
        done = [await part(browsers) for part in parts]
        await asyncio.gather(*(b.close() for b in browsers))
    show = lambda kind, found: [print(f"{kind}  {what}\n      {len(at)} times: {', '.join(at[:4])}") for what, at in sorted(found.items(), key=lambda x: -len(x[1]))]
    show("note", notes)
    show("FAIL", failures)
    if BUILD.exists():
        (BUILD / "audits").mkdir(parents=True, exist_ok=True)
        (BUILD / "audits" / f"site{'-' + '-'.join(name for name, *_ in ASKED) + (f'-{SHARE}' if SHARES > 1 else '') if ASKED else ''}.json").write_text(json.dumps({"when": time.strftime("%Y-%m-%d %H:%M"), "failures": failures, "notes": notes}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nsite: {', '.join(done)} in {time.time() - started:.0f} s. {len(failures)} kinds of failure, {len(notes)} notes.")
    sys.exit(1 if failures else 0)


asyncio.run(main())
