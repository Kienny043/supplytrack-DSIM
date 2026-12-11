"""Take the screenshots used in docs/User_Admin_Guide.pdf.

Both servers must already be running:
    backend  -> http://localhost:8000   (python manage.py runserver 8000)
    frontend -> http://localhost:5173   (npm run dev)
and the database should hold the demo data (python manage.py seed --reset).

The script only logs in and fills forms; it never submits a request, a stock-in or a
release, so stock quantities are not changed. (Each login is written to the activity log.)

One-time setup (in any Python 3.10+ environment, not needed to run the app):
    pip install playwright
    python -m playwright install chromium

Run from the repo root:
    python scripts/take_screenshots.py
Output: docs/screenshots/*.png
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'docs' / 'screenshots'
APP = 'http://localhost:5173'
VIEWPORT = {'width': 1280, 'height': 800}

ACCOUNTS = {
    'admin': 'admin123',
    'custodian': 'custodian123',
    'faculty2': 'faculty123',  # faculty2 has a rejected request, so the reason shows in My Requests
}


def shot(page, name, **kwargs):
    page.wait_for_load_state('networkidle')
    page.wait_for_timeout(400)  # let debounced searches and transitions settle
    path = OUT / f'{name}.png'
    page.screenshot(path=path, **kwargs)
    print(f'  saved {path.relative_to(ROOT)}')


def crop(height, top=0):
    """Keep only a horizontal band of the window (cuts empty space on short pages)."""
    return {'x': 0, 'y': top, 'width': VIEWPORT['width'], 'height': height}


def login(browser, username):
    context = browser.new_context(viewport=VIEWPORT)
    page = context.new_page()
    page.goto(f'{APP}/login')
    # The login page's labels are not linked to their inputs, so find the inputs by placeholder.
    page.get_by_placeholder('Enter your username').fill(username)
    page.get_by_placeholder('Enter your password').fill(ACCOUNTS[username])
    page.get_by_role('button', name='Sign in').click()
    page.wait_for_url(lambda url: '/login' not in url)
    return context, page


def select_by_text(select, text):
    value = select.locator('option', has_text=text).first.get_attribute('value')
    select.select_option(value)


def draw_signature(page, canvas, offset=0):
    box = canvas.bounding_box()
    x, y, w, h = box['x'], box['y'], box['width'], box['height']
    page.mouse.move(x + w * 0.12, y + h * 0.65)
    page.mouse.down()
    points = [(0.2, 0.3), (0.28, 0.75), (0.36, 0.35), (0.45, 0.7), (0.55, 0.3 + offset), (0.63, 0.65),
              (0.72, 0.4), (0.85, 0.55)]
    for px, py in points:
        page.mouse.move(x + w * px, y + h * py, steps=8)
    page.mouse.up()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()

        print('Login page')
        context = browser.new_context(viewport=VIEWPORT)
        page = context.new_page()
        page.goto(f'{APP}/login')
        page.get_by_placeholder('Enter your username').wait_for()
        page.wait_for_timeout(1500)  # web font and background photo
        shot(page, '01_login', clip=crop(540, top=120))
        context.close()

        print('Administrator')
        context, page = login(browser, 'admin')
        page.goto(f'{APP}/manage/users')
        page.get_by_text('faculty2').first.wait_for()
        shot(page, '02_admin_users', clip=crop(500))
        context.close()

        print('Inventory Custodian')
        context, page = login(browser, 'custodian')
        page.goto(f'{APP}/manage/dashboard')
        page.get_by_text('Recent Transactions').wait_for()
        shot(page, '03_custodian_dashboard')

        page.goto(f'{APP}/manage/inventory')
        page.get_by_text('Bond Paper').first.wait_for()
        shot(page, '04_inventory')

        page.goto(f'{APP}/manage/stock-in')
        page.get_by_text('Bond Paper').first.wait_for(state='attached')
        select_by_text(page.locator('select').first, 'Bond Paper')
        page.get_by_label('Quantity Received').fill('50')
        page.get_by_label('Source / Supplier').fill('Office Warehouse Inc.')
        page.get_by_label('Remarks').fill('DR No. 10234, complete and in good condition')
        shot(page, '05_stock_in', clip=crop(580))

        page.goto(f'{APP}/manage/requests?tab=Pending')
        page.get_by_text('REQ-2026-0007').click()
        page.get_by_role('button', name='Approve').wait_for()
        shot(page, '06_request_opened')

        # Make the window tall enough to show the whole form, BEFORE signing:
        # the signature pads clear themselves when the window is resized.
        page.set_viewport_size({'width': 1280, 'height': 1250})
        page.goto(f'{APP}/manage/release')
        page.get_by_text('REQ-2026-0004').click()
        page.get_by_text('Identity Verification').wait_for()
        page.wait_for_load_state('networkidle')
        page.get_by_label('ID Number').fill('EMP-1003')
        page.get_by_role('checkbox').check()
        canvases = page.locator('canvas')
        draw_signature(page, canvases.nth(0))
        draw_signature(page, canvases.nth(1), offset=0.15)
        page.mouse.move(5, 5)
        shot(page, '07_release_verification')
        context.close()

        print('Faculty / Staff')
        context, page = login(browser, 'faculty2')
        page.goto(f'{APP}/faculty/new-request')
        page.get_by_text('Select an item').first.wait_for(state='attached')
        page.wait_for_load_state('networkidle')
        select_by_text(page.locator('select').first, 'Bond Paper')
        page.locator('input[type=number]').first.fill('10')
        page.get_by_role('button', name='+ Add item row').click()
        select_by_text(page.locator('select').nth(1), 'Ballpen')
        page.locator('input[type=number]').nth(1).fill('12')
        page.get_by_label('Purpose').fill('Printing of quizzes and handouts for BA 101')
        shot(page, '08_send_request')

        page.goto(f'{APP}/faculty/requests')
        page.get_by_text('REQ-2026-0003').wait_for()
        shot(page, '09_my_requests', clip=crop(660))
        context.close()

        browser.close()
    print('Done.')


if __name__ == '__main__':
    main()
