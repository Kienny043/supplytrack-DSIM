SupplyTrack - provided database
===============================

supplytrack.sqlite3  Ready-to-use SQLite database with the clean demo data
                     (4 users, 5 categories, 12 items, 8 requests, stock transactions).
supplytrack.sql      The same data as a plain SQL script (for viewing or importing elsewhere).

USE THE PROVIDED DATABASE INSTEAD OF SEEDING
--------------------------------------------
From the repo root, copy the file to the place Django expects it:

    CMD / PowerShell:   copy database\supplytrack.sqlite3 backend\db.sqlite3

Then, in the backend folder (venv active), still run:

    python manage.py migrate
    python manage.py runserver 8000

("migrate" finds nothing to do on this file; it is safe to run.)
Skip "python manage.py seed" when you use this file.

Note: the demo request and transaction dates are the dates when this file was made.
To get fresh dates relative to today, run "python manage.py seed --reset" instead.

REBUILDING THESE FILES
----------------------
    cd backend
    python manage.py seed --reset
    cd ..
    python scripts\export_database.py
