# Lab Record Submission Tracker

**Live Demo:** https://lab-record-submission-tracker.vercel.app/

A lightweight, responsive web application to track student lab record submissions, statuses (`Pending`, `Submitted`, `Verified`, `Late`), subject-wise completion progress, and CSV exports. Built with HTML, CSS, and Vanilla JavaScript using browser `localStorage` for persistence.

## Team Details & Work Division

| Member | Name / Roll No | Role & Responsibilities | Feature Branch | Owned Files | Reviews PR Of |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Member 1** | Mohan D S (`1KS25CS070`) | Repo setup, core layout (`index.html`, `css/styles.css`), data layer (`js/storage.js`), bootstrap (`js/app.js`), pre-commit hook, GitHub Actions CI, `README.md` | `feat/setup-and-core-layout` | `index.html`, `css/styles.css`, `js/storage.js`, `js/app.js`, `.githooks/`, `.github/workflows/`, `scripts/`, `tests/check.js`, `README.md` | Member 4 |
| **Member 2** | M Sharath (`1KS25CS063`) | Add/Edit/Delete submission form modal, validation, CRUD integration with `LabStorage` | `feat/submission-form` | `js/form.js` (+ hook script tag in `index.html`) | Member 1 |
| **Member 3** | Manish H R (`1KS25CS065`) | Dynamic tracker table, live search, subject & status filters, sorting, quick status toggle | `feat/tracker-table-filters` | `js/table.js` (+ hook script tag in `index.html`) | Member 2 |
| **Member 4** | M Dithya Reddy (`1KS25CS071`) | Subject-wise progress bars, KPI analytics polish, Export to CSV download, extra tests | `feat/dashboard-export` | `js/analytics.js` (+ hook script tag in `index.html`, `tests/check.js`) | Member 3 |

## Mandatory Git & GitHub Requirements Checklist

- [x] Shared GitHub repository setup (`https://github.com/mohands0810-debug/Lab-Record-Submission-Tracker`)
- [x] Individual feature branches with meaningful commits (all 4 members contributed on separate branches)
- [x] Pull Requests raised by each member with peer review & comments (PR #1, #2, #3, #4)
- [x] Review feedback addressed and approved PRs merged into `main`
- [x] Pre-commit hook configured (`.githooks/pre-commit`) to block quality issues
- [x] GitHub Actions CI workflow configured (`.github/workflows/ci.yml`) running on every push and PR
- [x] `README.md` with project overview, team details, setup instructions, and execution steps

## Project Structure

```text
.
├── .githooks/
│   └── pre-commit           # Blocks .env files, conflict markers, console.log/debugger, JS syntax errors
├── .github/
│   └── workflows/
│       └── ci.yml           # Runs conflict-marker check and Node.js test suite on every push/PR
├── css/
│   └── styles.css           # Responsive styling and design tokens
├── js/
│   ├── storage.js           # Shared data API (LabStorage) + seed records + validation
│   ├── app.js               # Core bootstrap, summary cards, basic table, modal shell
│   ├── form.js              # Add/Edit/Delete submission modal & validation (Member 2)
│   ├── table.js             # Dynamic table, search, filters, sorting & status toggle (Member 3)
│   └── analytics.js         # Subject progress bars & CSV export (Member 4)
├── scripts/
│   ├── install-hooks.ps1    # One-command hook setup (Windows PowerShell)
│   └── install-hooks.sh     # One-command hook setup (Git Bash / macOS / Linux)
├── tests/
│   └── check.js             # Automated checks & storage unit tests (zero dependencies)
├── index.html               # Main application page
└── README.md                # Project documentation
```

## Setup Instructions

### Prerequisites
- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (v18+ recommended, used for syntax checks and automated tests)
- Any modern web browser (Chrome, Edge, Firefox)

### 1. Clone the repository
```bash
git clone <YOUR_SHARED_GITHUB_REPO_URL>
cd "Git MP"
```

### 2. Install the Pre-commit Hook (Required for every team member)

**Windows (PowerShell):**
```powershell
.\scripts\install-hooks.ps1
```

**Git Bash / macOS / Linux:**
```bash
sh scripts/install-hooks.sh
```

What the pre-commit hook blocks:
1. Committing `.env` or `.env.*` files
2. Merge conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`)
3. Leftover `console.log()` or `debugger` statements in `js/*.js`
4. JavaScript syntax errors (via `node --check`)

## Execution Steps

### Run the Website
No build step or package installation is needed.
- Simply double-click `index.html` to open it in your browser, **or**
- Serve locally using VS Code **Live Server** / Python:
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000`.

### Run Automated Checks & Tests
```bash
node tests/check.js
```

## Team Git Workflow (Repeat for Every Member)

```bash
# 1. Sync main branch
git checkout main
git pull origin main

# 2. Create your individual feature branch
git checkout -b feat/your-feature-name

# 3. Make meaningful commits (pre-commit hook runs automatically)
git add <your-files>
git commit -m "feat: describe your change clearly"

# 4. Push your branch to GitHub
git push -u origin feat/your-feature-name
```

Then on GitHub:
1. Open a **Pull Request** from your feature branch into `main`.
2. Assign your assigned **peer reviewer** (see table above).
3. Reviewer leaves at least one meaningful **comment** (or requests changes).
4. Address any feedback with a follow-up commit and push.
5. Once **GitHub Actions CI passes** and the PR is **approved**, merge into `main`.

## Shared Data API (`window.LabStorage`)

Members 2, 3, and 4 should reuse `window.LabStorage` instead of writing directly to `localStorage`:

- `LabStorage.getRecords()` — returns array of lab record objects
- `LabStorage.addRecord(input)` — validates and adds a new record
- `LabStorage.updateRecord(id, patch)` — validates and updates an existing record
- `LabStorage.deleteRecord(id)` — deletes a record by `id`
- `LabStorage.getSummary(records?)` — returns `{ total, verified, submitted, pending, late, completionRate }`
- `LabStorage.VALID_STATUSES` — `["Pending", "Submitted", "Verified", "Late"]`
