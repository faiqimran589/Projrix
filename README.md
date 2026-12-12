<p align="center">
  <img src="frontend/app/icon.svg" alt="PROJRIX. Logo" width="72" height="72" />
</p>

<h1 align="center">PROJRIX.</h1>

<p align="center">
  <strong>Pakistan's National Student Academic Project Discovery Platform</strong><br/>
  <em>Discover. Learn. Build. Inspire.</em>
</p>

<p align="center">
  An editorial-grade digital archive connecting university students, researchers, and builders across every campus and academic discipline in Pakistan.
</p>

---

`PROJRIX.` is a full-stack academic publication and project discovery platform where university students across Pakistan publish, showcase, and explore capstone projects, research prototypes, and semester builds across any university, department, and semester.

---

## Problem Statement

Every semester, thousands of undergraduate projects, hardware prototypes, and software systems built at Pakistani universities disappear into local drives and paper binders. Students have no unified way to see what peers at other campuses—or even in other departments—are building at their exact semester level, leading to duplicated effort and missed collaboration.

## Solution

`PROJRIX.` is an open-source, editorial-first national archive where:
- **Anyone** can browse projects, universities, academic hierarchies, and student profiles **without creating an account**.
- **Students** can sign in via email/password or Google, earn a **Verified `.edu.pk` University Email Badge**, publish projects with screenshots (Cloudinary) and YouTube demo embeds, credit teammates, and log development updates over time.
- **Community moderation** (report flow + admin queue) keeps project claims authentic.

---

## Key Features

- **Public Discovery (`/discover`):** Full-text/keyword search, multi-filter bar (University, Department, Semester, Category, Technology, Status, Sort), URL-synced query parameters, and a **"Same semester, other universities"** peer comparison row.
- **Universities Directory (`/universities` & `/universities/[id]`):** Alphabetical directory (never ranked by reputation) with city filter, campus stats, department chips, and dedicated per-university filters.
- **Hierarchy Navigator (`/browse`):** Drill down `Pakistan → University → Department → Degree Program → Semester → Section → Projects` with live counts at each level.
- **Peer Level Inspiration (`/inspire`):** Select a semester (1–8) and category to see what peers at that exact stage are building nationwide.
- **Rich Project Dossiers (`/projects/[id]`):** Screenshot gallery, embedded YouTube demo video, problem statement, objectives, challenges, learnings, technology chips, contributor list, development timeline, view counter, Save (bookmark), Report modal, and Similar Projects.
- **Student Workspace (`/my-projects`, `/saved`, `/settings/profile`):** Manage published projects, quick status updates, add timeline milestones, manage bookmarks, and upload avatars.
- **Auth & Verification (`/login`, `/register`, `/complete-profile`):** Argon2 password hashing, httpOnly JWT cookies, Google OAuth2 ID token verification, and automatic `.edu.pk` university email verification badge.
- **Admin Moderation (`/admin`):** Role-protected moderation queue to resolve, dismiss, or remove reported projects.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui (Radix UI), Framer Motion, Lucide React, React Hook Form + Zod, `@react-oauth/google`, `next/font` (`DM Serif Display` & `Manrope`) |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0, Alembic, `psycopg`, PyJWT, `argon2-cffi`, `slowapi`, `google-auth`, Cloudinary Python SDK, `pytest` + `httpx` |
| **Database** | PostgreSQL (Neon in production, Docker PostgreSQL for local dev) |
| **Media Storage** | Cloudinary (avatars & project screenshots), YouTube (embedded demo videos) |
| **Hosting** | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) |

---

## Architecture

```
┌─────────────────────────┐        /api/* rewrite         ┌──────────────────────────┐
│   Next.js App Router    │ ────────────────────────────► │     FastAPI Backend      │
│   (Vercel / localhost)  │   httpOnly JWT Cookie Auth    │   (Render / localhost)   │
└─────────────────────────┘                               └────────────┬─────────────┘
                                                                       │
                                           ┌───────────────────────────┼───────────────────────────┐
                                           ▼                           ▼                           ▼
                                ┌────────────────────┐      ┌────────────────────┐      ┌────────────────────┐
                                │  PostgreSQL (Neon) │      │     Cloudinary     │      │    Google OAuth2   │
                                │  SQLAlchemy+Alembic│      │  Image Uploads     │      │  ID Token Verify   │
                                └────────────────────┘      └────────────────────┘      └────────────────────┘
```

The Next.js frontend proxies `/api/*` requests to `BACKEND_URL` via `next.config.ts` rewrites so the browser communicates with a single origin and httpOnly cookies work seamlessly.

---

## Setup Instructions

### 1. Prerequisites
- **Node.js** 20+ and **npm**
- **Python** 3.11+
- **PostgreSQL** 16+ (local Docker via `docker-compose.yml` or a free [Neon](https://neon.tech) database)

### 2. Database Setup
Start local PostgreSQL with Docker (or use your Neon `DATABASE_URL`):
```bash
docker compose up -d
```

### 3. Backend Setup
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit backend/.env with your DATABASE_URL, JWT_SECRET_KEY, GOOGLE_CLIENT_ID, CLOUDINARY_* and SEED_*_PASSWORD

# Run Alembic migrations
alembic upgrade head

# Seed demonstration data (universities, technologies, demo student/admin accounts, sample projects)
python seed.py

# Start FastAPI server (Swagger docs available at http://localhost:8000/docs)
uvicorn app.main:app --reload --port 8000
```

> **Note on Seed Data:** All universities, student profiles, and projects created by `backend/seed.py` are **demonstration/sample data** showcasing platform functionality. Passwords for seeded accounts are read from `SEED_STUDENT_PASSWORD` and `SEED_ADMIN_PASSWORD` in `.env`.

### 4. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
# Edit frontend/.env.local with BACKEND_URL=http://localhost:8000 and NEXT_PUBLIC_GOOGLE_CLIENT_ID

npm run dev
```
Open `http://localhost:3000`.

### 5. Google Cloud Console Setup (for Google Sign-In)
1. Create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. Configure the **OAuth consent screen**:
   - Set User Type to **External**.
   - Publish status: set to **In production** so any student with a Google account can sign in (otherwise only listed test users can log in).
3. Create **OAuth 2.0 Client ID** (Web application):
   - **Authorized JavaScript origins:** add `http://localhost:3000` and your production Vercel URL (e.g., `https://projrix.vercel.app`).
4. Copy the Client ID into both `backend/.env` (`GOOGLE_CLIENT_ID`) and `frontend/.env.local` (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`).

### 6. Cloudinary Setup (for Image Uploads)
1. Create a free account at [Cloudinary](https://cloudinary.com/).
2. Copy **Cloud Name**, **API Key**, and **API Secret** from the dashboard into `backend/.env` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`).

### 7. Running Backend Tests
```bash
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

---

## Demo

> *Screenshots placeholder — add screenshots of Home, Discover, Universities, Project Details, and Student Workspace after deployment.*

---

## Deployment (Free Tier)

1. **Neon (PostgreSQL):** Create a free Neon project, copy the connection string (`postgresql+psycopg://...`), run `alembic upgrade head` and `python seed.py`.
2. **Render (Backend):** Deploy `backend/` as a Web Service:
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Set env vars (`DATABASE_URL`, `JWT_SECRET_KEY`, `COOKIE_SECURE=true`, `CORS_ORIGINS`, `GOOGLE_CLIENT_ID`, `CLOUDINARY_*`).
   - *Note:* Render's free web service sleeps after 15 minutes of inactivity and takes ~30–50 seconds on the first cold request.
3. **Vercel (Frontend):** Deploy `frontend/` with Root Directory set to `frontend`, and set `BACKEND_URL` (your Render URL) and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.

---

## Team Contributions

`PROJRIX.` was conceptualized, designed, and engineered collaboratively from end to end by:

- **Muhammad Faiq Imran** — Co-Creator & Full-Stack Builder *(jointly contributed across product architecture, UI/UX design system, frontend & backend implementation, database modeling, authentication, testing, and deployment)*
- **Muhammad Areeb Khan** — Co-Creator & Full-Stack Builder *(jointly contributed across product architecture, UI/UX design system, frontend & backend implementation, database modeling, authentication, testing, and deployment)*

---

## License

This project is open source under the [MIT License](LICENSE).

---

## Acknowledgements

- [Next.js](https://nextjs.org/) & [React](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/) & [Radix UI](https://www.radix-ui.com/)
- [Framer Motion](https://www.framer.com/motion/) & [Lucide Icons](https://lucide.dev/)
- [FastAPI](https://fastapi.tiangolo.com/), [SQLAlchemy](https://www.sqlalchemy.org/), [Alembic](https://alembic.sqlalchemy.org/), and [Pydantic](https://docs.pydantic.dev/)
- [Cloudinary](https://cloudinary.com/), [Google Auth](https://developers.google.com/identity), and [Neon](https://neon.tech/)
