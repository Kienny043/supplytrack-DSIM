"""Render docs/guide_template.html to docs/User_Admin_Guide.pdf (A4) with Playwright.

The screenshots must exist first (python scripts/take_screenshots.py).
One-time setup: pip install playwright && python -m playwright install chromium

Run from the repo root:
    python scripts/build_guide.py
"""
import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / 'docs' / 'guide_template.html'
PDF = ROOT / 'docs' / 'User_Admin_Guide.pdf'
MAX_PAGES = 2


def count_pages(pdf_bytes):
    # Each page object in the PDF has "/Type /Page" (the page tree is "/Type /Pages").
    return len(re.findall(rb'/Type\s*/Page(?![s\w])', pdf_bytes))


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.goto(TEMPLATE.as_uri())
        page.wait_for_load_state('networkidle')
        page.pdf(path=str(PDF), format='A4', print_background=True, prefer_css_page_size=True,
                 margin={'top': '0', 'right': '0', 'bottom': '0', 'left': '0'})
        browser.close()

    pages = count_pages(PDF.read_bytes())
    print(f'Wrote {PDF.relative_to(ROOT)} ({PDF.stat().st_size / 1024:.0f} KB, {pages} page(s))')
    if pages > MAX_PAGES:
        raise SystemExit(f'ERROR: guide has {pages} pages; it must be {MAX_PAGES} or fewer.')


if __name__ == '__main__':
    main()
