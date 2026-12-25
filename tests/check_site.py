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
      if (cs.textAlign === 'justify' || cs.textAlign === 'center') out.push(`${cs.textAlign} paragraph: "${snip(el)}"`);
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
    // The size it is laid out with: a card that has not come into view yet is still drawn a little smaller.
    const w = el.offsetWidth, h = el.offsetHeight, inline = el.matches('a') && getComputedStyle(el).display === 'inline';
    const need = el.matches('button, summary') ? 40 : 24;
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


async def links_and_copying(browser):
    page = await opened(browser, "/research#matching", reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
    await page.wait_for_timeout(500)
    top = await page.evaluate("document.getElementById('matching').getBoundingClientRect().top")
    expect(72 <= top < 220, f"a link to a section stops {round(top)}px from it")
    await page.goto(f"{BASE}/about", wait_until="networkidle")
    await page.evaluate("scrollTo({ top: 1200, behavior: 'instant' })")
    await page.get_by_role("button", name="Search the site").focus()
    expect(await page.evaluate("Math.round(scrollY)") == 1200, "the page jumps when something in the header gets focus")
    await page.locator("footer").get_by_role("link", name="Machine learning").click()
    await page.wait_for_url("**/work#ml")
    await soon(lambda: page.evaluate("Math.abs(document.getElementById('ml').getBoundingClientRect().top - 96) < 4"), "a track in the foot of the page does not lead to its field")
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


async def discovery(browser, motion):
    """REA in miniature: explore the shop, close the gap it found, then ask, answer and confirm."""
    page = await opened(browser, "/research", reduced_motion=motion)
    figure = page.get_by_role("figure", name=DISCOVERY)
    button = lambda name: figure.get_by_role("button", name=name)
    if motion == "reduce":
        await press(button("Let it explore"))
    else:
        await figure.evaluate("(f) => f.scrollIntoView({ block: 'center' })")  # It starts by itself when it comes into view.
        await button("Stop exploring").wait_for()
    await button("Explore again").wait_for(timeout=12000)
    said = figure.locator(".disco-answer")
    await press(button("Give Ines a mechanic"))
    expect("is still off" in await said.inner_text(), f"discovery, motion {motion}: an action with a missing value is not held back")
    await press(button("Open the staff screen to close the gap"))
    await press(button("Give Ines a mechanic"))
    await press(said.get_by_role("button").first)
    await press(button("Confirm this request"))
    expect("Ines" in await said.inner_text(), f"discovery, motion {motion}: nothing is said after the request is confirmed")
    await press(button("Move Maya’s booking to Saturday"))
    await press(button("Confirm this request"))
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
    shown = lambda: page.evaluate("[...document.querySelectorAll('main section[id]')].map((s) => s.id + s.querySelectorAll('.work-row').length).join()")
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
    same = """() => [...document.querySelectorAll('main section[id]')].filter((s) => s.querySelector('.work-row[data-active] h3').textContent !== s.querySelector('.viz-swap + p').textContent
        || s.querySelector('.viz-swap').getBoundingClientRect().top < s.querySelector('ul').getBoundingClientRect().top - 1 || s.querySelector('.viz-swap + p').getBoundingClientRect().bottom > s.getBoundingClientRect().bottom).map((s) => s.id).join()"""
    first = "document.querySelector('#ai .work-row[data-active] h3').textContent"

    async def in_step():
        return await page.evaluate(same) == ""

    for y in (300, 1100, 1500, 2600, 4200, 99999, 0):
        await page.evaluate("(y) => scrollTo({ top: y, behavior: 'instant' })", y)
        await soon(in_step, f"projects: at {y} a stage stands beside the name of its field, or does not show the marked project")
        await soon(lambda: page.evaluate(f"{first} === {'\"REA\"' if y <= 300 else '\"Business-card reader\"'}") if y in (0, 300, 99999) else in_step(), f"projects: after a jump to {y} the stage of the first field shows the wrong project")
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
    await page.context.close()


async def answers_keyboard(page, figure, where):
    controls = figure.locator("input[type=range], button:not([disabled]):not([aria-current])")
    said = lambda: figure.evaluate("(f) => f.innerText + [...f.querySelectorAll('[aria-pressed], [role=img]')].map((e) => e.getAttribute('aria-pressed') + e.getAttribute('aria-label')).join()")
    for j in range(await controls.count()):
        control = controls.nth(j)
        button = await control.evaluate("(c) => c.tagName === 'BUTTON'")
        if button and await control.get_attribute("aria-pressed") == "true":
            continue  # Chosen already, so pressing it changes nothing.
        before = await said()
        await control.focus()
        if not button:  # From the left end there is always a step to take.
            await page.keyboard.press("Home")
            before = await said()
        await page.keyboard.press("Enter" if button else "ArrowRight")
        await page.wait_for_timeout(250)
        expect(await said() != before, f"{where}: control {j + 1} does not answer the keyboard")


READING_JS = "(i) => { const r = document.querySelectorAll('[data-read]')[i].getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight * 0.3, behavior: 'instant' }) }"


async def post_drawing(browser, path):
    """The drawing of a post stays in sight beside each part of the text, changes with it and answers the keyboard."""
    page = await opened(browser, path, viewport={"width": 1536, "height": 780})
    figure = page.locator(".note:visible figure")
    parts = await page.locator("[data-read]").count()
    states, tried = set(), set()
    for i in range(parts):
        await page.evaluate(READING_JS, i)
        await page.wait_for_timeout(1500)
        box = await figure.bounding_box()
        expect(box["y"] >= 72 and box["y"] + box["height"] <= 780, f"{path}: the drawing beside part {i + 1} runs from {box['y']:.0f} to {box['y'] + box['height']:.0f} in a window of 780")
        states.add(await figure.inner_text() + str(await figure.locator("[aria-pressed=true]").all_inner_texts()))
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
    for path in ("/", "/work/rea", "/research", "/blogs/why-ai-data-centers-move-to-800-volts"):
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
    expect(sheets <= 6, f"the dossier prints on {sheets} sheets")
    await page.context.close()
    page = await opened(browser, "/work/mindsyncx-platform", java_script_enabled=False)
    expect(await page.locator("main h2").count() > 5 and await page.locator("main h2").last.is_visible(), "a project page needs scripts to show its text")
    await page.locator("summary").last.click()
    expect(await page.locator("details[open]").count() == 1, "technical notes need scripts to open")
    for path in ("/", "/work/rea", "/research", "/about", "/blogs/from-gps-points-to-whole-trips"):
        await page.goto(f"{BASE}{path}", wait_until="load")
        shut = await page.evaluate("[...document.querySelectorAll('[role=tabpanel]')].filter((e) => !e.getClientRects().length).map((e) => e.id).join(', ')")
        expect(not shut, f"{path}: without scripts these labs cannot be opened: {shut}")
        for faint in await page.evaluate(FAINT_JS):
            expect(False, f"{path}: without scripts this text cannot be seen: {faint}")
    await page.context.close()


async def dossier_matches_pdf(browser):
    """Every skill in the technical matrix stands in the résumé, and every tool shows its icon."""
    page = await opened(browser, "/dossier")
    items = await page.locator("#matrix .tool").all_inner_texts()
    expect(len(items) > 30, f"the technical matrix has only {len(items)} entries")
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
    plain = lambda t: re.sub(r"\s+", " ", t.translate(str.maketrans("“”’", "\"\"'")).replace("``", '"').replace("''", '"')).strip()
    text = plain(text).lower()
    for item in items:
        expect(plain(item).lower() in text, f"the résumé PDF does not say: {plain(item)[:90]}")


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
    expect(order == ["selected", "experience", "research", "notes"], f"home: its sections are {order}")
    numbers = await page.evaluate("() => [...document.querySelectorAll('main section[id]')].map((s) => s.querySelector('p').textContent.trim().slice(0, 2))")
    expect(numbers == ["01", "02", "03", "04"], f"home: its sections are numbered {numbers}")
    papers = await page.evaluate("() => [...document.querySelectorAll('#research li')].map((li) => [...li.querySelectorAll('a')].map((a) => a.getAttribute('href')))")
    expect(len(papers) == 2 and all(len(p) == 3 and p[0].startswith("/research#") and p[1].startswith("https://") and p[2].startswith("/work/") for p in papers), f"home: the papers lead to {papers}")
    tops = await page.evaluate("() => [...document.querySelectorAll('#research li')].map((li) => Math.round(li.children[2].getBoundingClientRect().top))")
    expect(len(set(tops)) == 1, f"home: the texts of the papers start at {tops}")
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
    walks += [(keyboard, p, "no-preference") for p in ("/", "/work/rea")]
    walks += [(post_drawing, p) for p in routes_from_sitemap() if p.startswith("/blogs/")]
    walks += [(walk, motion) for walk in (discovery, how_ai_sees_it) for motion in THEMES.values()]
    walks += [(walk,) for walk in (search, menus_and_theme, links_and_copying, models, lab_tabs, filters, studio_and_visuals, calm_print_and_no_scripts, dossier_matches_pdf, home_sections, career_line)]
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
