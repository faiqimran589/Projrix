# Software Requirements Specification (SRS) — Projrix

## 1. Introduction
### 1.1 Purpose
This document specifies the software requirements for **Projrix**, a web-based national student project archive and discovery platform.

### 1.2 Scope
Projrix consists of:
- **Frontend:** Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS, Framer Motion, Radix UI).
- **Backend:** FastAPI (Python, SQLAlchemy 2.0, Alembic, Pydantic v2).
- **Database:** PostgreSQL (Neon PostgreSQL in production; Docker PostgreSQL 16 locally).
- **Object Storage:** Cloudinary for project and profile image uploads.

## 2. System Interfaces
- **Web UI:** Served on port `6001` in development (`npm run dev`), proxying `/api/*` to the FastAPI backend via `BACKEND_URL`.
- **REST API:** FastAPI service on port `8080` in development (`uvicorn app.main:app`).
- **External Services:**
  - Google OAuth 2.0 (`@react-oauth/google` + `google-auth`).
  - Cloudinary (`cloudinary` Python SDK).

## 3. Specific Requirements
### 3.1 User Accounts & Access Control
- Passwords must be hashed using Argon2 (`argon2-cffi`).
- Blocked users (`users.is_blocked = true`) must be rejected at `/auth/login`, `/auth/google`, and `get_current_user` with HTTP `403`.
- Admin endpoints under `/admin/*` must require `role == "admin"` via `require_admin`.

### 3.2 Data & Persistence
- All project counts, view counts (`projects.view_count`), and student profile views (`users.profile_view_count`) must be persisted in PostgreSQL.
- Schema changes must be versioned using Alembic migrations in `backend/alembic/versions/`.

## 4. Use Case Diagram
```mermaid
flowchart LR
    Visitor(["Visitor"])
    Student(["Student"])
    Admin(["Administrator"])

    UC1["Browse & Search Projects"]
    UC2["View Project & Student Profiles"]
    UC3["Register / Login / Google OAuth"]
    UC4["Submit, Edit & Delete Own Projects"]
    UC5["Bookmark & Report Projects"]
    UC6["Manage Students (Block / Unblock / Remove)"]
    UC7["Approve / Feature / Remove Projects"]
    UC8["Manage Universities & Reports"]

    Visitor --> UC1
    Visitor --> UC2
    Visitor --> UC3
    Student --> UC1
    Student --> UC2
    Student --> UC4
    Student --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
```
