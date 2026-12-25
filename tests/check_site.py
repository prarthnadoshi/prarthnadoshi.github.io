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

TYPE_JS = "(wide) => {" + VISIBLE + r"""
  const out = [], cx = document.createElement('canvas').getContext('2d');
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
      cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const text = el.textContent.replace(/\s+/g, ' ').trim();
      const perLine = (el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / (cx.measureText(text).width / text.length);
      if (wide && perLine > 95) out.push(`line of about ${Math.round(perLine)} characters: "${snip(el)}"`);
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
  const out = [], leaves = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el instanceof SVGElement || !visible(el)) continue;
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
        for p in await page.evaluate(TYPE_JS, width == 1440):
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
            await page.evaluate("document.documentElement.dataset.motion !== 'off' && document.querySelector('.motion-switch').click(); localStorage.removeItem('pd-motion')")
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
    expect((await page.title()).startswith("Interleaved") or "buck" in (await page.title()).lower(), "the title does not follow the page")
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
    await menu.get_by_role("link", name="Lab").click()
    await page.wait_for_url("**/lab")
    expect(not await menu.is_visible(), "the phone menu stays open after a choice")
    await page.get_by_role("button", name="Switch to dark theme").click()
    await page.reload(wait_until="networkidle")
    expect(await page.evaluate("document.documentElement.classList.contains('dark')"), "the theme is forgotten on reload")
    await page.context.close()


async def links_and_copying(browser):
    page = await opened(browser, "/lab#matching", reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
    await page.wait_for_timeout(500)
    top = await page.evaluate("document.getElementById('matching').getBoundingClientRect().top")
    expect(0 <= top < 200, f"a link to a section stops {round(top)}px from it")
    await page.goto(f"{BASE}/research", wait_until="networkidle")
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
    page = await opened(browser, "/lab", reduced_motion=motion)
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
    opener = page.get_by_role("button", name="How AI sees this page").first
    await page.evaluate("scrollTo({ top: 1200, behavior: 'instant' })")
    await opener.focus()
    place = await page.evaluate("scrollY")
    await page.keyboard.press("Enter")
    await dialog.wait_for()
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
    await page.keyboard.press("Enter")
    await dialog.get_by_label("Try it: tell the site what to do").fill("Tell me about HAigenie")
    await page.keyboard.press("Enter")
    await press(dialog.get_by_role("button", name="Approve"))
    await page.wait_for_url("**/work/hand-hygiene-vision")
    await dialog.wait_for(state="hidden")
    await page.wait_for_function(WHOLE_JS, timeout=3000)
    await page.context.close()


async def filters_and_trends(browser):
    page = await opened(browser, "/work")
    group = page.get_by_role("group", name="Show projects from")
    areas = page.locator("main section[aria-labelledby$='-title']")
    every = await areas.count()

    async def left(count, button=None):
        return await areas.count() == count and (button is None or await button.get_attribute("aria-pressed") == "true")

    for i in range(1, await group.get_by_role("button").count()):
        button = group.get_by_role("button").nth(i)
        await press(button)
        await soon(lambda: left(1, button), f"projects: filter {i} does not leave one area")
    await press(group.get_by_role("button").first)
    await soon(lambda: left(every), "projects: the full list does not come back")
    await page.context.close()
    page = await opened(browser, "/")
    trends = page.locator(".trend")
    expect(await trends.count() == 11, f"the home page lists {await trends.count()} trends")
    for i in (4, 0):
        await press(trends.nth(i).locator("summary"))
        is_open = lambda: trends.evaluate_all("(all, i) => all.every((t, at) => t.open === (at === i))", i)
        await soon(is_open, f"trends: opening row {i + 1} does not close the others")
        link = await page.locator("#trends .sticky a").last.get_attribute("href")
        await soon(lambda: page.locator(f"#trends .viz[data-viz='{link.split('/')[-1]}']").count(), f"trends: the drawing beside row {i + 1} is not the project it names")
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
    await page.evaluate("document.getElementById('trends').scrollIntoView({ behavior: 'instant' })")

    async def solid():
        return await clear() not in ("rgba(0, 0, 0, 0)", "transparent")

    await soon(solid, "home: the header stays clear over the text")
    await page.context.close()
    page = await opened(browser, "/work")
    for y in (300, 1500, 2600):
        await page.evaluate("(y) => scrollTo({ top: y, behavior: 'instant' })", y)
        await soon(lambda: page.evaluate("document.querySelector('.work-row[data-active] h3')?.textContent === document.querySelector('.viz-swap + p')?.textContent"), f"projects: the stage and the marked row do not say the same name at {y}")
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
    page = await opened(browser, "/lab")
    figures = page.locator("main figure:has(input, button)")
    expect(await figures.count() == 7, f"the lab shows {await figures.count()} live models")
    for i in range(await figures.count()):
        figure = figures.nth(i)
        name = await figure.get_attribute("aria-label")
        if name == DISCOVERY:
            continue  # Its buttons come and go: see discovery().
        controls = figure.locator("input[type=range], button:not([disabled]):not([aria-current])")
        for j in range(await controls.count()):
            control = controls.nth(j)
            button = await control.evaluate("(c) => c.tagName === 'BUTTON'")
            before = await figure.inner_text()
            await control.focus()
            await page.keyboard.press("Enter" if button else "ArrowRight")
            await page.wait_for_timeout(250)
            expect(await figure.inner_text() != before, f"lab: control {j + 1} of \"{name}\" does not answer the keyboard")
    await page.context.close()


async def calm_print_and_no_scripts(browser):
    page = await opened(browser, "/", reduced_motion="reduce")
    for path in ("/", "/work/rea", "/lab"):
        await page.goto(f"{BASE}{path}", wait_until="networkidle")
        await page.evaluate("scrollTo({ top: 2000, behavior: 'instant' })")
        await page.wait_for_timeout(300)
        moving = await page.evaluate("document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getComputedTiming().endTime > 50).length")
        expect(not moving, f"{path}: {moving} things move although motion is reduced")
    switch = page.get_by_role("switch", name="Animations")
    expect(await switch.get_attribute("aria-checked") == "false", "the animation switch does not follow the system setting")
    await press(switch)
    await page.reload(wait_until="networkidle")
    expect(await page.evaluate("document.documentElement.dataset.motion") == "on" and await switch.get_attribute("aria-checked") == "true", "the animation switch is forgotten on reload")
    await page.goto(f"{BASE}/resume?motion=off", wait_until="networkidle")
    pdf = await page.pdf(format="Letter")
    sheets = len(re.findall(rb"/Type\s*/Page[^s]", pdf))
    expect(sheets <= 2, f"the résumé page prints on {sheets} sheets")
    await page.context.close()
    page = await opened(browser, "/work/mindsyncx-platform", java_script_enabled=False)
    expect(await page.locator("main h2").count() > 5 and await page.locator("main h2").last.is_visible(), "a project page needs scripts to show its text")
    await page.locator("summary").last.click()
    expect(await page.locator("details[open]").count() == 1, "technical notes need scripts to open")
    for path in ("/", "/work/rea", "/about"):
        await page.goto(f"{BASE}{path}", wait_until="load")
        for faint in await page.evaluate(FAINT_JS):
            expect(False, f"{path}: without scripts this text cannot be seen: {faint}")
    await page.context.close()


async def resume_matches_pdf(browser):
    page = await opened(browser, "/resume")
    items = await page.locator(".resume-sheet li").all_inner_texts()
    href = await page.locator("a[download]").first.get_attribute("href")
    await page.context.close()
    with urllib.request.urlopen(BASE + href, timeout=20) as r:
        text = "".join(p.get_text() for p in pymupdf.open(stream=r.read(), filetype="pdf"))
    plain = lambda t: re.sub(r"\s+", " ", t.translate(str.maketrans("“”’", "\"\"'")).replace("``", '"').replace("''", '"')).strip()
    text = plain(text)
    for item in items:
        expect(plain(item) in text, f"the résumé PDF does not say: {plain(item)[:90]}")


async def interact(browsers):
    browser = browsers[0]
    walks = [(keyboard, p) for p in ("/", "/work", "/work/mindsyncx-platform", "/lab", "/research", "/about", "/resume")]
    walks += [(keyboard, p, "no-preference") for p in ("/", "/work/rea")]
    walks += [(walk, motion) for walk in (discovery, how_ai_sees_it) for motion in THEMES.values()]
    walks += [(walk,) for walk in (search, menus_and_theme, links_and_copying, models, filters_and_trends, studio_and_visuals, calm_print_and_no_scripts, resume_matches_pdf)]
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
