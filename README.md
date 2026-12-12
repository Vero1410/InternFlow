# InternFlow — Internship Project

A responsive internship discovery platform developed as part of my internship program. InternFlow provides students with an organized interface to explore internship opportunities, discover career resources, and navigate their career journey.

---

## 📌 Project Overview

InternFlow is a frontend web development project focused on creating a clean, responsive, and user-friendly experience for students looking to explore internship opportunities and career-related resources.

The project demonstrates practical implementation of HTML, CSS, and JavaScript, with an emphasis on responsive layouts, structured content, and interactive user interfaces.

## ✨ Features

- **Responsive Design:** Adapts to desktop, tablet, and mobile screen sizes.
- **Internship Discovery:** Dedicated section to explore internship opportunities.
- **Career Resources:** Separate section for career guidance and learning resources.
- **About Page:** Dedicated page section introducing the platform.
- **Interactive Interface:** JavaScript-powered interactions.
- **Organized Content:** Distinct content sections for easier navigation.
- **User-Friendly Experience:** Clean layouts and intuitive browsing.

## Task 1 — Responsive Internship Board

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic structure and webpage content |
| CSS3 | Styling, layouts, animations, and responsiveness |
| JavaScript | User interactions and dynamic functionality |

## 🏗️ System Architecture

InternFlow follows a frontend-based architecture. The user accesses the application through a web browser, where HTML, CSS, and JavaScript work together to deliver the interface and its interactions.

```mermaid
flowchart TD
    A["User"] --> B["Web Browser"]
    B --> C["InternFlow Application"]

    C --> D["HTML5"]
    C --> E["CSS3"]
    C --> F["JavaScript"]

    D --> G["User Interface"]
    E --> G
    F --> G

    G --> H["Home"]
    G --> I["Explore Internships"]
    G --> J["Career Resources"]
    G --> K["About"]
```

## 📸 Screenshots

### 1. Home Page

![InternFlow Home Page](assets/screenshots/home.png)

### 2. Explore Internships

![Explore Internships](assets/screenshots/internships.png)

### 3. Career Resources

![Career Resources](assets/screenshots/resources.png)

### 4. About Page

![About Page](assets/screenshots/about.png)
![Footer](assets/screenshots/footer.png)

## 📁 Project Structure

```text
InternFlow/
│
├── index.html
├── style.css
├── script.js
│
├── assets/
│   └── screenshots/
│       ├── dashboard.png
│       ├── explore internship.png
│       ├── resources.png
│       └── about.png
│
└── README.md
```

## 🚀 Getting Started

Follow these steps to run InternFlow locally.

### Prerequisites

- Visual Studio Code
- Live Server extension

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/Vero1410/InternFlow.git
```

**2. Navigate to the project directory**

```bash
cd InternFlow
```

**3. Open the project in Visual Studio Code**

```bash
code .
```

**4. Run the application**

Open `index.html` using the Live Server extension.

The application will open in your default browser.

## 🎯 Learning Outcomes

Through this internship project, I gained practical experience in:

- Building responsive webpages using HTML and CSS.
- Implementing JavaScript-based interactions.
- Structuring web content using semantic HTML.
- Designing user-friendly interfaces.
- Organizing frontend project files.
- Using Git and GitHub for version control and project management.

  ## 🌐 Live Demo

Explore the deployed version of **InternFlow**:

🔗 **[Visit InternFlow – Live Website](https://vero1410.github.io/InternFlow/)**

The project is deployed using **GitHub Pages** and is accessible directly through your browser.

---

*Developed with dedication as part of my internship learning journey.*

---

## Task 2 — Backend REST API

### Backend overview

The backend is a separate REST API for internship records. Express routes validate requests, controllers build consistent responses, and a PostgreSQL repository performs parameterized queries. The frontend remains a separate static application.

### Technology stack

- Node.js 20 or Node.js 22+
- Express 5
- PostgreSQL with `pg`
- Zod request validation
- dotenv for local environment configuration
- cors for cross-origin requests
- nodemon for development

### Backend structure

```text
backend/
├── database/
│   ├── schema.sql
│   ├── migrations/
│   │   ├── 001_create_users.sql
│   │   └── 002_create_applications.sql
│   └── setup.sql
├── scripts/
│   └── seed.js
├── src/
│   ├── config/database.js
│   ├── controllers/
│   ├── middleware/
│   ├── repositories/
│   ├── routes/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── test/integration/
├── .env.example
└── package.json
```

### Prerequisites and database setup (Windows PowerShell)

Install Node.js, npm, and PostgreSQL. Make sure the PostgreSQL service and `psql` command-line client are available. The PostgreSQL role used for setup needs permission to create the database and install the `pg_trgm` extension.

From the repository root:

```powershell
Set-Location .\backend
npm install
Copy-Item .env.example .env
notepad .env
```

Set the local connection values in `.env`, then create the database and apply its schema:

```powershell
psql -U postgres -d postgres -v DB_NAME=internflow -f .\database\setup.sql
```

`setup.sql` creates `internflow` only when it does not exist, connects to it, and applies `schema.sql` plus the additive users migration. It does not drop or clear existing data. The command may prompt for the local PostgreSQL password; do not put credentials in command history or commit `.env`.

### Environment variables

| Variable | Purpose | Example/default |
|---|---|---|
| `PORT` | HTTP port | `3000` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:5500` |
| `JWT_SECRET` | JWT signing secret; at least 32 random bytes | Generate locally; never commit |
| `COOKIE_SAME_SITE` | Session cookie cross-site policy (`Lax`, `Strict`, or `None`) | `Lax` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_NAME` | Database name | `internflow` |
| `DB_USER` | PostgreSQL role | `postgres` |
| `DB_PASSWORD` | Local PostgreSQL password | Set locally in `.env`; keep it secret |

Generate a signing secret locally and put it in `backend/.env`:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

For initial admin provisioning, apply the database setup first, then enter credentials without putting the password in shell history:

```powershell
$env:ADMIN_EMAIL = Read-Host "Initial admin email"
$securePassword = Read-Host "Initial admin password" -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
  $env:ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
  npm run provision-admin
} finally {
  $env:ADMIN_PASSWORD = $null
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
  Remove-Variable securePassword, passwordPointer
}
```

Provisioning inserts an admin account, assigns it any legacy internships without an owner, and refuses duplicate email addresses. Public registration cannot create admin accounts.

### Install, start, seed, and test

Run these commands from `backend/`:

```powershell
npm install
npm run dev
```

The API listens on port `3000` by default. `npm start` starts it without nodemon. The health endpoint is `http://localhost:3000/api/health`.

Seed ten sample records:

```powershell
npm run seed
```

The seed script uses parameterized inserts and skips records with the same title and company. It does not update, delete, or truncate existing internships, so it can be run repeatedly.

Run the PostgreSQL-backed integration suite:

```powershell
npm run test:integration
```

The integration tests use the configured database, create records with unique test markers, and remove only those test records afterward.

### Database schema

The `internships` table is created by `database/schema.sql`. IDs are generated as `BIGINT GENERATED ALWAYS AS IDENTITY` primary keys.

| Column | PostgreSQL type | Nullability / constraint |
|---|---|---|
| `id` | `BIGINT` | Generated identity, primary key |
| `title` | `TEXT` | Required; cannot be blank |
| `company` | `TEXT` | Required; cannot be blank |
| `location` | `TEXT` | Required; cannot be blank |
| `mode` | `TEXT` | Required; one of `On-site`, `Remote`, `Hybrid` |
| `category` | `TEXT` | Required; cannot be blank |
| `duration` | `TEXT` | Optional |
| `stipend` | `TEXT` | Optional |
| `description` | `TEXT` | Optional |
| `apply_url` | `TEXT` | Optional; if set, must use HTTP or HTTPS |
| `deadline` | `DATE` | Optional |
| `created_at` | `TIMESTAMPTZ` | Required; defaults to current time |
| `updated_at` | `TIMESTAMPTZ` | Required; defaults to current time and updates on API PUT |

The schema enables `pg_trgm` for substring search and creates B-tree indexes on `category`, `mode`, `location`, and `(created_at DESC, id DESC)`, plus GIN trigram indexes on `title` and `company`.

The additive `database/migrations/001_create_users.sql` migration creates `users` with normalized unique email, bcrypt password hash, constrained `student`/`recruiter`/`admin` role, timestamps, and role/email indexes. `setup.sql` applies this migration after the existing internship schema.

The additive `database/migrations/002_create_applications.sql` migration adds an owner reference to internships and creates `applications`. Applications reference an internship and student with restrictive foreign keys, enforce one application per student/internship, constrain status and HTTPS resume URLs, and add lookup indexes. Existing internships are assigned to the first existing admin during migration; if no admin exists, the admin provisioning command assigns remaining unowned internships. New internships are owned by their creating recruiter.

The additive `database/migrations/003_admin_management.sql` migration adds `is_active` flags to users and internships, defaulting existing and new records to active. Admin deactivation is reversible and does not delete applications or account history. Inactive users cannot log in or use existing sessions, and inactive internship listings are hidden from public internship reads.

### API endpoints

All responses use a JSON envelope with `success`, `message`, and `data` on success. Validation failures include an `errors` array.

| Method and path | Description | Relevant status codes |
|---|---|---|
| `GET /api/internships` | List internships with pagination, search, and filters | `200`, `400`, `500` |
| `GET /api/internships/:id` | Retrieve one internship | `200`, `400`, `404`, `500` |
| `POST /api/internships` | Create an internship (recruiter/admin) | `201`, `400`, `401`, `403`, `500` |
| `PUT /api/internships/:id` | Replace an internship's editable fields (recruiter/admin) | `200`, `400`, `401`, `403`, `404`, `500` |
| `DELETE /api/internships/:id` | Delete an internship (recruiter/admin) | `200`, `400`, `401`, `403`, `404`, `500` |
| `POST /api/auth/register/student` | Register a student and set the session cookie | `201`, `400`, `409` |
| `POST /api/auth/register/recruiter` | Register a recruiter and set the session cookie | `201`, `400`, `409` |
| `POST /api/auth/login` | Authenticate and set the session cookie | `200`, `400`, `401` |
| `POST /api/auth/logout` | Clear the session cookie | `200` |
| `GET /api/auth/me` | Return the authenticated user's safe profile | `200`, `401` |
| `GET /api/auth/csrf` | Issue a short-lived CSRF token for browser requests | `200` |
| `POST /api/applications` | Submit an application (student) | `201`, `400`, `401`, `403`, `404`, `409` |
| `GET /api/applications/my` | List the signed-in student's applications | `200`, `401`, `403` |
| `GET /api/recruiter/applications` | List applications for owned internships (admin can review all) | `200`, `401`, `403` |
| `PATCH /api/recruiter/applications/:id/status` | Shortlist, accept, or reject an owned application | `200`, `400`, `401`, `403`, `404` |
| `GET /api/admin/dashboard` | Read platform totals, application status counts, and recent activity | `200`, `401`, `403` |
| `GET /api/admin/users` | Search and paginate student/recruiter accounts | `200`, `400`, `401`, `403` |
| `PATCH /api/admin/users/:id/status` | Activate or deactivate a student/recruiter account | `200`, `400`, `401`, `403`, `404`, `409` |
| `GET /api/admin/internships` | Search and paginate all listings by active status | `200`, `400`, `401`, `403` |
| `PATCH /api/admin/internships/:id/status` | Safely activate or deactivate a listing | `200`, `400`, `401`, `403`, `404` |
| `GET /api/admin/applications` | Search and paginate applications, optionally filtered by status and internship ID | `200`, `400`, `401`, `403` |

Every `/api/admin` endpoint requires an authenticated admin session. Admin mutations also require the existing CSRF token and allow-listed origin. User listing only includes students and recruiters and never returns password hashes; application monitoring omits cover letters and resume URLs. Admins cannot change their own account status. Admin internship deactivation preserves applications and makes the listing unavailable to public internship reads.

The admin dashboard's recent activity is derived from existing account, internship, and application creation timestamps. The database does not currently record a complete audit trail for status changes or other administrative actions.

Auth request bodies use `{ "email": "person@example.com", "password": "at-least-8-characters" }`. Application submissions require `internship_id`, `cover_letter` (20–5,000 characters), and an HTTPS `resume_url`; the student ID always comes from the authenticated session. Session JWTs are stored only in HTTP-only cookies; never store or return password hashes or JWT secrets.

All state-changing routes require an allow-listed `Origin` and an `X-CSRF-Token` header. Fetch a signed, short-lived token from `GET /api/auth/csrf`; the frontend obtains and sends it automatically. The API uses exact-origin CORS with credentials enabled. For a frontend hosted on a different site, set its exact origin in `CORS_ORIGIN`, serve the API over HTTPS, and set `COOKIE_SAME_SITE=None`.

List query parameters:

| Parameter | Behavior |
|---|---|
| `page` | 1-based page number; defaults to `1` |
| `limit` | Results per page, from `1` to `100`; defaults to `20` |
| `search` | Case-insensitive partial search in title, company, category, mode, and location |
| `category` | Exact category filter |
| `mode` | Exact mode filter: `On-site`, `Remote`, or `Hybrid` |
| `location` | Exact location filter |

The list response includes `internships`, `totalRecords`, `currentPage`, `limit`, and `totalPages` under `data`. Invalid query parameters or unrecognized fields return `400`.

#### POST request body

Required fields are `title`, `company`, `location`, `mode`, and `category`. The remaining fields are optional; `apply_url` must be an HTTP(S) URL and `deadline` must use `YYYY-MM-DD`.

```json
{
  "title": "Product Design Intern",
  "company": "Northstar Studio",
  "location": "Bengaluru",
  "mode": "Hybrid",
  "category": "UI/UX Design",
  "duration": "4 months",
  "stipend": "INR 30,000 per month",
  "description": "Support research, wireframes, and product prototypes.",
  "apply_url": "https://careers.example.com/northstar/product-design-intern",
  "deadline": "2027-01-15"
}
```

#### PUT request body

PUT accepts the same complete body shape as POST. It replaces the editable fields; omitted optional fields are stored as `null`.

```json
{
  "title": "Senior Product Design Intern",
  "company": "Northstar Studio",
  "location": "Bengaluru",
  "mode": "Remote",
  "category": "UI/UX Design",
  "duration": "5 months",
  "stipend": "INR 35,000 per month",
  "description": "Updated internship responsibilities and learning outcomes.",
  "apply_url": "https://careers.example.com/northstar/product-design-intern",
  "deadline": "2027-02-15"
}
```

#### Example success and error responses

```json
{
  "success": true,
  "message": "Internship retrieved successfully",
  "data": {
    "id": "42",
    "title": "Product Design Intern",
    "company": "Northstar Studio",
    "location": "Bengaluru",
    "mode": "Hybrid",
    "category": "UI/UX Design",
    "duration": "4 months",
    "stipend": "INR 30,000 per month",
    "description": "Support research, wireframes, and product prototypes.",
    "apply_url": "https://careers.example.com/northstar/product-design-intern",
    "deadline": "2027-01-15",
    "created_at": "2026-12-11T12:00:00.000Z",
    "updated_at": "2026-12-11T12:00:00.000Z"
  }
}
```

```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "body.mode",
      "message": "Invalid option",
      "code": "invalid_value"
    }
  ]
}
```

Common statuses are `200` for successful reads, updates, and deletes; `201` for creation; `400` for invalid input; `404` for missing records; and `500` for unexpected server or database errors. `/api/health` returns `200` when PostgreSQL is reachable and `503` when it is unavailable.

## Task 3: Frontend and API integration

The Explore Internships board loads records from `GET /api/internships`. Search, domain, mode, and location controls use the API query parameters; the browser requests every results page so the existing card expansion and saved filters operate on the complete matching set. Saved internships remain in browser storage.

`api.js` centralizes the API base URL, which defaults to `http://localhost:3000/api`. To use another API origin, define `window.INTERNFLOW_API_BASE_URL` before loading `api.js`. The frontend contains no database credentials.

For local development, start the backend with `npm run dev` from `backend/` and serve the repository root over HTTP at `http://localhost:5500` (for example, with the VS Code Live Server extension). This origin must match `CORS_ORIGIN` in `backend/.env`; opening `index.html` directly as a `file://` URL is not supported by the browser's CORS rules.

Sign In supports student/recruiter registration, login, and logout through the backend. Students can apply from internship details and track statuses in My Applications. Recruiters can review applicants and update statuses in Applicants; only owned internships are included.

### Frontend/backend architecture

The existing static frontend remains responsible for rendering and browser interactions. `api.js` is its single API client for internship and auth endpoints; the API base URL can be overridden with `window.INTERNFLOW_API_BASE_URL`. Browser API requests include credentials so the HTTP-only session cookie is sent; database credentials and JWT secrets stay on the backend.

The client follows the API's pagination metadata and loads all pages (up to 100 records per request) so the board can retain its existing six-card initial view, Show More/Show Less behavior, and saved-internship view. API fields are adapted to the existing card model: `category` becomes the displayed domain, `mode` becomes the internship type, and `created_at` supplies the posted date. The backend does not provide skills, so the frontend does not invent them.

### Search and filtering

Search is debounced while typing and submitted immediately from either search form. It is limited to 100 characters to match backend validation. The API performs case-insensitive partial matching across title, company, category, mode, and location. The Domain, Mode, and Location controls send their corresponding API query parameters; category and location options are populated from fetched records. Saved internships remain a local browser filter and can be combined with the API filters. Clear filters resets search, domain, mode, location, and the saved-only view.

When any API filter is active, all matching records are shown rather than applying the unfiltered six-card limit.

### Loading, empty, error, and retry states

- The board shows skeleton cards during its initial request and an updating status during filter requests.
- A successful request with no matches displays an empty state and a clear-filters action.
- Failed or unreadable API responses display a safe, user-facing message and a Retry button. The API client handles network failures, checks the response envelope, and discards stale requests when filters change.

### Validation and security handling

- Search input length matches the API's 100-character validation limit; API request validation remains authoritative.
- Internship text from the API is escaped before insertion into card HTML; modal details use text content.
- API queries use query parameters only. No database credentials or secrets are placed in frontend files.
- The backend uses Zod validation, parameterized SQL, environment-based database credentials, and the configured CORS origin. Keep `backend/.env` local and use `.env.example` only as a placeholder template.
- Student and recruiter account registration, login, session restoration, and logout use the HTTP-only backend session cookie.
- Internship creation, update, and deletion require a recruiter or admin session; recruiters can only update/delete their own listings.
- Applications require student sessions, are unique per student and internship, and are visible only to the applying student, the listing's owner, or an admin.
- State-changing requests use short-lived signed CSRF tokens and exact-origin checks in addition to credentialed CORS.
- Admin accounts are provisioned with the backend CLI and cannot be registered publicly.

### Task 3 validation results

- **Browser integration:** Passed against the running frontend, Express API, and configured PostgreSQL database. Verified 10 records loaded; six cards initially; Show More displayed all 10 and Show Less returned to six; search returned three matching records; category, mode, and location filters returned matching records; saved and clear filters worked; no-match empty state appeared; backend-unavailable error and Retry worked after restoring the service; desktop and mobile toolbar layouts fit their viewports.
- **JavaScript syntax:** Passed `node --check script.js` and `node --check api.js`.
- **PostgreSQL integration suite:** Passed, 35 tests and 0 failures, covering registration, login, password hashing, role restrictions, token validation, logout, CSRF, application submission/history/status, recruiter ownership, and existing internship CRUD, validation, pagination, search, and filters.
- **Authentication UI smoke test:** Passed student registration, authenticated header state, and logout in the browser.
- **Whitespace check:** Passed `git diff --check`.

### Security checklist

- [x] No database credentials are included in frontend code.
- [x] Local database credentials belong in the ignored `backend/.env`; keep that file untracked.
- [x] Browser requests use the configured API origin; do not replace the restricted CORS origin with a wildcard for deployment.
- [x] API input validation and parameterized database queries remain enabled.
- [x] Authentication uses bcrypt hashes, short-lived JWTs in HTTP-only cookies, validated inputs, and role checks; Apply Now is clearly identified as a demo action.
