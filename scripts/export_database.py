"""Export the backend SQLite database into the database/ folder.

Creates (overwriting):
    database/supplytrack.sqlite3   ready-to-use copy of backend/db.sqlite3
    database/supplytrack.sql       plain SQL dump of the same data (sqlite3 iterdump)

Login tokens and browser sessions are removed from the exported copy, so the
handoff files contain only the demo data. backend/db.sqlite3 itself is not changed.

Usage (from the repo root, after `python manage.py seed --reset`):
    python scripts/export_database.py
"""
import shutil
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'backend' / 'db.sqlite3'
OUT_DIR = ROOT / 'database'
DB_OUT = OUT_DIR / 'supplytrack.sqlite3'
SQL_OUT = OUT_DIR / 'supplytrack.sql'


def main():
    if not SOURCE.exists():
        raise SystemExit(f'{SOURCE} not found. Run "python manage.py migrate" and "python manage.py seed" first.')
    OUT_DIR.mkdir(exist_ok=True)

    # Use SQLite's backup API so the copy is consistent even if the dev server is running.
    src = sqlite3.connect(SOURCE)
    if DB_OUT.exists():
        DB_OUT.unlink()
    dst = sqlite3.connect(DB_OUT)
    src.backup(dst)
    src.close()

    # Drop per-login data that should not be handed off.
    for table in ('authtoken_token', 'django_session'):
        dst.execute(f'DELETE FROM {table}')
    dst.commit()
    dst.execute('VACUUM')

    with open(SQL_OUT, 'w', encoding='utf-8', newline='\n') as f:
        for line in dst.iterdump():
            f.write(line + '\n')

    counts = {t: dst.execute(f'SELECT COUNT(*) FROM {t}').fetchone()[0] for t in (
        'inventory_user', 'inventory_category', 'inventory_inventoryitem', 'inventory_supplyrequest',
        'inventory_stocktransaction', 'inventory_activitylog')}
    dst.close()

    print(f'Wrote {DB_OUT.relative_to(ROOT)} ({DB_OUT.stat().st_size / 1024:.0f} KB)')
    print(f'Wrote {SQL_OUT.relative_to(ROOT)} ({SQL_OUT.stat().st_size / 1024:.0f} KB)')
    for table, n in counts.items():
        print(f'  {table}: {n} rows')


if __name__ == '__main__':
    main()
