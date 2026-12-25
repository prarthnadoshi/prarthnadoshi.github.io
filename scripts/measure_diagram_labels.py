"""Measures diagram label widths in Chromium with the site's own font file.

Usage: python scripts/measure_diagram_labels.py <request.json> <result.json>

The request is {"font": {"family": str, "file": str, "adjust": str}, "items": [{"text": str, "size": number, "weight": number}]}.
The result is a JSON list of widths in CSS px, in the order of the items. Called by scripts/layout-diagrams.ts;
needs Python with Playwright and its Chromium (see TESTING.md).
"""
import base64
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright


def main() -> None:
    req = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    font_file = pathlib.Path(req["font"]["file"])
    data = base64.b64encode(font_file.read_bytes()).decode("ascii")
    html = (
        "<!doctype html><html><head><style>"
        '@font-face{font-family:"DiagramMeasure";'
        f'src:url(data:font/woff2;base64,{data}) format("woff2");'
        f'font-weight:300 700;size-adjust:{req["font"]["adjust"]};}}'
        "</style></head><body></body></html>"
    )
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.set_content(html)
        widths = page.evaluate(
            """async (items) => {
                const fonts = [...new Set(items.map((i) => `${i.weight} ${i.size}px DiagramMeasure`))];
                await Promise.all(fonts.map((f) => document.fonts.load(f)));
                for (const f of fonts) if (!document.fonts.check(f)) throw new Error(`font not loaded: ${f}`);
                const ctx = document.createElement("canvas").getContext("2d");
                return items.map((i) => {
                    ctx.font = `${i.weight} ${i.size}px DiagramMeasure`;
                    return ctx.measureText(i.text).width;
                });
            }""",
            req["items"],
        )
        browser.close()
    pathlib.Path(sys.argv[2]).write_text(json.dumps(widths), encoding="utf-8")


if __name__ == "__main__":
    main()
