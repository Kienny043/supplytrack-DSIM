# SupplyTrack: Retrospective Facts (Week 4)

These lists come from the code on the `week4` branch. They contain facts only; the team will write the challenges and lessons section.

## Finished features (what works now)

### Accounts and access
- A full-screen login page with the school branding (DLL seal and building photo) and a show-password button, merged from a groupmate's repository.
- Login and logout with three roles (Administrator, Inventory Custodian, Faculty / Staff). Each role is sent to its own portal after login and has its own sidebar menu.
- Permissions are checked on the backend (DRF permission classes), not only in the UI:
  - Faculty / Staff can view items, submit requests, and see only their own requests.
  - Administrators and Custodians can change inventory and handle requests.
  - Only Administrators can manage users.
- User Management (Administrator): list, add, edit, assign roles, deactivate and reactivate users, and set a new password.
- My Profile (Faculty / Staff): edit name, email, department and position.

### Administrator / Custodian portal
- **Dashboard**:
  - Cards for Total Items, Total Available Stock, Low-Stock, Out-of-Stock, Pending Requests, and Approved (not yet released) Requests. Each card links to the related page.
  - A Recent Transactions table.
- **Inventory Management**: a table with search, a category filter, a status filter, and coloured In Stock / Low Stock / Out of Stock badges. Items can be added and edited in a pop-up window.
  - The status is computed from quantity and reorder level: Low Stock when quantity ≤ reorder level.
  - A new item's starting quantity is recorded as a Stock In transaction.
- **Stock In**: a form with item, quantity, date, supplier, receiving personnel and remarks. It increases stock and records a transaction with the previous and updated quantity.
- **Supplies Requests**:
  - All / Pending / Approved / Rejected / Released tabs, with search.
  - Opening a request shows its items, the requested quantities, and the current stock.
  - Actions: Mark Under Review, Approve, and Reject. Rejecting requires a reason.
- **Release Verification & Signatures**:
  - The release queue lists approved requests.
  - The form checks ID type and ID number, has a "recipient matches" checkbox, takes an actual released quantity per item (at most the requested quantity or the stock, whichever is smaller), and has two signature pads.
  - Confirm Release deducts stock, records Stock Out transactions, and sets the status to Released.
- **Transaction History**: all Stock In / Stock Out records, with search, a type filter, and a date-range filter.
- **Reorder Management**: lists low- and out-of-stock items with a suggested order quantity (reorder level × 2 − current), and links to Stock In.
- **Django admin** (`/admin/`): every model is registered with list columns, so it can be used as a database viewer.

### Faculty / Staff portal
- **Dashboard**: counts of the user's own total / pending / approved / rejected / released requests, plus recent requests and recent activity.
- **Available Supplies**: a read-only list with search, a category filter, and Available / Limited / Unavailable badges.
- **Send Supplies Request**:
  - The requester and department are filled in automatically, and the user adds several item rows.
  - Purpose and remarks are entered, then a review step comes before Submit.
  - On the review step the requester draws an e-signature; Submit stays disabled until they sign. The signature is saved with the request (`requester_signature`, migration `0002`) and shown in the request details.
  - The generated request number (`REQ-YYYY-NNNN`) is shown after submitting.
- **My Requests**: status tabs, the rejection reason, release information (date, released by, ID, both signatures), and a detail view.
- **Request History**: finished requests (Released or Rejected).

### Business rules enforced in the backend (`backend/inventory/services.py`)
- Status flow: Pending → Under Review → Approved / Rejected → For Verification and Release → Released. A rejected request can never be released.
- Submitting or approving a request does not change stock. Stock is deducted only when a release is confirmed, using the actual released quantity. This happens inside `transaction.atomic()` with `select_for_update()`.
- A release is refused if any of these is missing: ID type, ID number, the recipient confirmation, either signature, or a quantity for each item. It is also refused if a quantity is more than requested or more than the available stock.
- Every Stock In and Stock Out creates a `StockTransaction` that stores the previous and updated quantity.
- Item edits cannot change the quantity. Quantities change only through Stock In or a release.
- Important actions are written to `ActivityLog`: login and logout, stock in, item added or updated, request submitted, reviewed, approved, rejected or released, and user changes.

### Data, tests and handoff
- `python manage.py seed`, which is safe to re-run, and `seed --reset`. They create 4 users, 5 categories, 12 items, and 8 requests covering every status, with matching approvals, releases, transactions and logs.
- A provided database, `database/supplytrack.sqlite3`, and its SQL dump, `database/supplytrack.sql`.
- 4 automated backend tests:
  - the full request → approve → release flow, with stock deducted only on release
  - rejection requires a reason, and a rejected request cannot be released
  - faculty permissions
  - Stock In records the previous and updated quantity
- README.txt, README.md, and the 2-page User & Admin Guide (PDF).

## Cut or unfinished features

- **Reports page**: shows only "Coming soon" (`/manage/reports`). There are no printable or exportable reports (PDF, Excel or CSV).
- **Settings page**: shows only "Coming soon" (`/manage/settings`, Administrator only).
- **Activity log page**: the backend has an `/api/activity/` endpoint, but no frontend page shows the full log. It can only be viewed in Django admin. Faculty see only their own recent activity on their dashboard.
- **Category management in the app**: the 5 categories come from the seed. The API accepts new categories, but there is no screen to add or rename them; that has to be done in Django admin.
- **Deleting items or users**: not supported. Users can be deactivated, and items have no delete or deactivate option.
- **Manual stock adjustments** (damaged, lost, or count corrections): not built. Stock goes down only through a release.
- **Cancelling or editing a submitted request**: not built. Faculty / Staff cannot withdraw a request after submitting it.
- **Changing your own password**: not built in My Profile. Only an Administrator can set a new password, from User Management.
- **My Profile for Administrator / Custodian**: the page exists at `/manage/profile` but is not in their sidebar menu.
- **Notifications** (email or in-app alerts for approved, rejected or low-stock events): not built.
- **Pagination**: lists load all records at once, which is fine for demo-sized data.
- **Frontend automated tests**: none. Only the 4 backend tests exist.
- **Deployment**: runs on localhost only, with `DEBUG = True`, SQLite, and the development `SECRET_KEY`. There is no production setup.

## Known issues

- Some fields that are meant to be narrow are drawn full-width: the quantity box on Send Supplies Request, and the category and status filters on Inventory Management (both seen in the screenshots). This is because the `.input` style in `frontend/src/index.css` overrides Tailwind width classes such as `w-24` and `w-auto`. It is cosmetic only; the forms still work.
- The requester e-signature is required only in the browser. The API still accepts a new request without one, and no test covers it.
- The login page loads its font from Google Fonts. Without internet it falls back to a system font.
- The login page turns off page scrolling, so on a short browser window the bottom of the login card can be cut off.
- The login page's "Username" and "Password" labels are not linked to their input boxes, so screen readers do not announce them.
- The requester signature pad is cleared when the browser window is resized, but the signature already drawn is kept and still submitted.
