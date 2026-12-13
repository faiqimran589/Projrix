# System Architecture — Projrix

## 1. High-Level Architecture
Projrix follows a decoupled client-server architecture:
- **Client / Frontend:** Next.js 15 App Router application (`frontend/`) handling SSR/CSR rendering, routing, forms (`react-hook-form` + `zod`), and UI components.
- **API / Backend:** FastAPI application (`backend/app/`) exposing RESTful JSON endpoints, business logic, authentication, and database access.
- **Database:** PostgreSQL (Neon PostgreSQL for production, `postgres:16-alpine` via `docker-compose.yml` for local development).
- **Media Storage:** Cloudinary for uploaded project images.

## 2. Overall System Architecture Diagram
```mermaid
flowchart TB
    User["User Browser (Desktop / Mobile)"]
    Next["Next.js 15 Frontend (Port 6001)"]
    API["FastAPI Backend (Port 8080)"]
    DB[("PostgreSQL / Neon DB")]
    Cloud["Cloudinary Object Storage"]
    Google["Google OAuth 2.0"]

    User -->|HTTPS / HTTP| Next
    Next -->|"/api/* Proxy (BACKEND_URL)"| API
    User -->|Google Sign-In Token| Google
    API -->|Verify ID Token| Google
    API -->|SQLAlchemy 2.0 + psycopg| DB
    API -->|Upload Images| Cloud
```

## 3. Repository Structure
```text
Projrix/
├── backend/
│   ├── alembic/              # Database migrations (0001..0003)
│   ├── app/
│   │   ├── core/             # Config, security (JWT/Argon2), dependencies, rate_limit
│   │   ├── db/               # SQLAlchemy Base and session management
│   │   ├── models/           # ORM models (User, Project, University, Engagement)
│   │   ├── routers/          # FastAPI route handlers
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── services/         # University/department resolution & helpers
│   │   └── main.py           # FastAPI app initialization & router registration
│   ├── tests/                # Pytest test suite
│   ├── requirements.txt
│   └── seed.py               # Database seeding script
├── frontend/
│   ├── app/                  # Next.js App Router pages & metadata routes (robots.ts, sitemap.ts)
│   ├── components/           # Reusable UI components (Navbar, Footer, AuthPortal, ProjectCard, etc.)
│   ├── lib/                  # API client (apiFetch), auth-context, constants, utils
│   └── package.json
├── docs/                     # Technical documentation
├── docker-compose.yml        # Local PostgreSQL 16 container
└── package.json              # Root scripts (setup, dev, build, test)
```
