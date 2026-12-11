SupplyTrack - Departmental Supply & Inventory Manager
=====================================================
How to run it on your own Windows computer (localhost).
Type the commands below in Command Prompt (CMD) or PowerShell.


1. INSTALL (one time)
   - Python 3.10 or newer   https://www.python.org/downloads/
     (during setup, tick "Add python.exe to PATH")
   - Node.js 20.19 or newer (the LTS version)   https://nodejs.org/

2. START THE BACKEND (window 1), from the project folder:

     cd backend
     python -m venv venv
     venv\Scripts\activate
     pip install -r requirements.txt
     python manage.py migrate
     python manage.py seed
     python manage.py runserver 8000

   Leave this window open. The next time, you only need:
     cd backend
     venv\Scripts\activate
     python manage.py runserver 8000

3. START THE FRONTEND (open a NEW window), from the project folder:

     cd frontend
     npm install
     npm run dev

   Leave this window open too. The next time, only "npm run dev" is needed.

4. OPEN  http://localhost:5173  in your browser and log in (accounts below).
   The database admin page is at http://localhost:8000/admin/ (log in as admin).

5. TO STOP: press Ctrl+C in both windows.


LOGIN ACCOUNTS
--------------
  Role                  Username    Password
  --------------------  ----------  ------------
  Administrator         admin       admin123
  Inventory Custodian   custodian   custodian123
  Faculty / Staff       faculty1    faculty123
  Faculty / Staff       faculty2    faculty123


USE THE PROVIDED DATABASE INSTEAD OF SEEDING (optional)
-------------------------------------------------------
database\supplytrack.sqlite3 already contains the demo data.
In step 2, before "python manage.py migrate", run this from the project folder:

     copy database\supplytrack.sqlite3 backend\db.sqlite3

then skip "python manage.py seed". database\supplytrack.sql is the same data as a
plain SQL file. To go back to fresh demo data at any time:

     python manage.py seed --reset


PROBLEM: "port is already in use" / "Error: That port is already in use."
------------------------------------------------------------------------
Another program (often an old server window) is using the port.
Find its PID (the number in the last column):

     netstat -ano | findstr :8000

then stop it (replace <pid> with that number):

     taskkill /PID <pid> /F

For the frontend, use :5173 instead of :8000.


MORE INFORMATION
----------------
  README.md                   developer notes (API, business rules, tests)
  docs\User_Admin_Guide.pdf   how to use the system, with screenshots
