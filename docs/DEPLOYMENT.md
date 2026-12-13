# Deployment Guide — Projrix

## 1. Local Development Setup
### Prerequisites
- Node.js 20+ & npm
- Python 3.11+ with virtual environment (`backend/.venv`)
- Docker Desktop (for local PostgreSQL)

### Steps
1. Start local PostgreSQL:
   ```bash
   docker compose up -d
   ```
2. Configure environment variables:
   - Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET_KEY`, `GOOGLE_CLIENT_ID`, and `CLOUDINARY_*` values.
   - Copy `frontend/.env.example` to `frontend/.env.local` and set `BACKEND_URL=http://127.0.0.1:8080` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
3. Run database migrations and seed data:
   ```bash
   npm run setup
   ```
4. Start both backend (`:8080`) and frontend (`:6001`):
   ```bash
   npm run dev
   ```

## 2. Production Deployment
- **Database (Neon PostgreSQL):** Provision a Neon PostgreSQL database and set `DATABASE_URL` in the backend environment (`postgresql+psycopg://...`). Run `alembic upgrade head` against the production database.
- **Object Storage (Cloudinary):** Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the backend environment.
- **Backend (FastAPI):** Deploy `backend/` with `uvicorn app.main:app --host 0.0.0.0 --port 8080`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=lax` (or `none` if cross-domain), and `CORS_ORIGINS` set to your frontend URL.
- **Frontend (Next.js):** Deploy `frontend/` (e.g. Vercel) with `BACKEND_URL` pointing to the deployed FastAPI URL, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, and `NEXT_PUBLIC_SITE_URL` for `robots.txt` and `sitemap.xml`.
