# Contributing to Projrix

## 1. Getting Started
1. Fork or clone the repository.
2. Follow [DEPLOYMENT.md](./DEPLOYMENT.md) to set up your local environment.
3. Create a feature branch from `main`.

## 2. Code Standards
- **Backend:** FastAPI + SQLAlchemy 2.0 + Pydantic v2. Add Alembic migrations for any model changes (`alembic revision --autogenerate`).
- **Frontend:** Next.js 15 App Router + TypeScript + Tailwind CSS. Keep components modular and responsive across mobile, tablet, and desktop.

## 3. Pull Request Process
1. Ensure `npm test` (backend) and `npm run build` (frontend) pass.
2. Never commit `.env` files, API keys, or database credentials.
3. Submit a clear PR describing the changes and any migration steps.
