"""Create the Week 4 submission ZIP: ../GroupX_Week4_Final.zip (next to the repo folder).

Includes all source code, database/, docs/, scripts/, README.txt, README.md,
backend/requirements.txt, frontend/package.json and package-lock.json.
Excludes dependencies, build output, git data, editor settings, secrets and the
local working database (backend/db.sqlite3; the clean copy is in database/).

Run from anywhere:
    python scripts/make_zip.py
"""
import fnmatch
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ZIP_NAME = 'GroupX_Week4_Final.zip'
OUT = ROOT.parent / ZIP_NAME
TOP = 'SupplyTrack'  # folder name inside the ZIP
LIMIT_MB = 20

EXCLUDE_DIRS = {'node_modules', 'venv', '.venv', '__pycache__', '.git', '.vscode', '.idea'}
EXCLUDE_PATHS = {'frontend/dist', 'backend/db.sqlite3', 'backend/media'}
EXCLUDE_FILES = ['*.pyc', '*.pyo', '.env', '*.log', '.DS_Store', 'Thumbs.db']
MUST_INCLUDE = ['README.txt', 'README.md', 'backend/requirements.txt', 'frontend/package.json',
                'frontend/package-lock.json', 'database/supplytrack.sqlite3', 'database/supplytrack.sql',
                'docs/User_Admin_Guide.pdf', 'backend/manage.py', 'frontend/src/App.jsx']


def is_excluded(rel: str, is_dir: bool) -> bool:
    name = rel.rsplit('/', 1)[-1]
    if rel in EXCLUDE_PATHS:
        return True
    if is_dir:
        return name in EXCLUDE_DIRS
    return any(fnmatch.fnmatch(name, pat) for pat in EXCLUDE_FILES)


def collect():
    files = []
    stack = [ROOT]
    while stack:
        folder = stack.pop()
        for entry in sorted(folder.iterdir()):
            rel = entry.relative_to(ROOT).as_posix()
            if entry.is_symlink():
                continue
            if entry.is_dir():
                if not is_excluded(rel, True):
                    stack.append(entry)
            elif not is_excluded(rel, False):
                files.append((entry, rel))
    return sorted(files, key=lambda f: f[1])


def main():
    files = collect()
    rels = {rel for _, rel in files}
    missing = [m for m in MUST_INCLUDE if m not in rels]
    if missing:
        raise SystemExit(f'Missing required files: {missing}')

    if OUT.exists():
        OUT.unlink()
    with zipfile.ZipFile(OUT, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        for path, rel in files:
            zf.write(path, f'{TOP}/{rel}')

    size_mb = OUT.stat().st_size / (1024 * 1024)
    print(f'Created {OUT}')
    print(f'{len(files)} files, {size_mb:.2f} MB')
    if size_mb >= LIMIT_MB:
        raise SystemExit(f'ERROR: ZIP is {size_mb:.2f} MB; it must be under {LIMIT_MB} MB.')


if __name__ == '__main__':
    main()
