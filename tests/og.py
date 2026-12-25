"""Renders /og/<slug> at 1200 by 630 into client/public/og/<slug>.png, one card for every public page. Rebuild after."""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

from common import BASE, ROOT, routes_from_sitemap

OUT = ROOT / "client" / "public" / "og"
AT_ONCE = int(os.environ.get("AT_ONCE", 4))

FIT_JS = """() => {
  const col = document.querySelector('[data-og-ready] > div:last-child'), h1 = col.querySelector('h1'), line = col.querySelector('h1 + p');
  // Glyphs can reach a few pixels past a tight line box; a clamped line adds a whole line.
  const clipped = (e) => e.scrollHeight > e.clientHeight + parseFloat(getComputedStyle(e).lineHeight) / 2;
  return [col.scrollHeight > col.clientHeight + 1 && 'card', clipped(h1) && 'title', clipped(line) && 'line'].filter(Boolean);
}"""


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    slugs = ["home" if path == "/" else path.rstrip("/").split("/")[-1] for path in routes_from_sitemap()]
    todo, problems = list(slugs), []

    async def worker(browser):
        page = await browser.new_page(viewport={"width": 1200, "height": 630})
        while todo:
            slug = todo.pop()
            await page.goto(f"{BASE}/og/{slug}?motion=off", wait_until="networkidle")
            await page.evaluate("document.fonts.ready")
            await page.wait_for_selector("[data-og-ready]")
            if bad := await page.evaluate(FIT_JS):
                problems.append(f"og/{slug}: does not fit ({', '.join(bad)})")
            await page.screenshot(path=str(OUT / f"{slug}.png"))

    async with async_playwright() as p:
        browser = await p.chromium.launch()
        await asyncio.gather(*(worker(browser) for _ in range(AT_ONCE)))
        await browser.close()
    for stale in OUT.glob("*.png"):
        if stale.stem not in slugs:
            problems.append(f"{stale.name} belongs to no page")
    print("\n".join([*(f"FAIL  {x}" for x in problems), f"og: {len(slugs)} cards, {len(problems)} problems"]))
    sys.exit(1 if problems else 0)


asyncio.run(main())
