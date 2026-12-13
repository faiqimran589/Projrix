# System Design — Projrix

## 1. Backend Design
The FastAPI backend is organized into modular layers:
- **Routers (`app/routers/`):**
  - `auth.py`: Registration, login, logout, Google OAuth, current user (`/auth/me`).
  - `profiles.py`: Student directory (`/students`), public student profile (`/students/{id}` with `profile_view_count` increment), and profile updates.
  - `projects.py`: Project CRUD, search/filtering, `featured` filtering, `most_viewed` sorting, and view counting.
  - `admin.py`: Admin-only endpoints (`/admin/overview`, `/admin/students`, `/admin/projects`, `/admin/universities`, `/admin/reports`).
  - `universities.py`, `meta.py`, `stats.py`, `browse.py`, `bookmarks.py`, `reports.py`, `uploads.py`.
- **Dependencies (`app/core/dependencies.py`):**
  - `get_current_user_optional`: Extracts JWT from `HttpOnly` cookie or `Authorization: Bearer` header; returns `None` if missing, invalid, or `user.is_blocked` is `True`.
  - `get_current_user`: Enforces authentication (`401`) and non-blocked status (`403`).
  - `require_admin`: Enforces `current_user.role == "admin"` (`403`).

## 2. Frontend Design
- **Routing:** Next.js App Router (`frontend/app/`) with public pages (`/`, `/discover`, `/universities`, `/students`, `/projects/[id]`, `/about`), student pages (`/my-projects`, `/saved`, `/projects/new`, `/settings/profile`), auth pages (`/login`, `/register`, `/complete-profile`), and the Admin Portal (`/portal-9x4k`).
- **State & Auth:** `AuthProvider` in `lib/auth-context.tsx` hydrates the current user via `/api/auth/me` and exposes `user`, `loading`, and `refreshUser`.
- **Styling:** Tailwind CSS with custom editorial design tokens (`surface`, `dark-surface`, `primary`, `primary-tint`, `on-surface`, `divider-line`) and Framer Motion for Featured Project transitions.

## 3. Project Submission Sequence Diagram
```mermaid
sequenceDiagram
    actor Student
    participant UI as Next.js (/projects/new)
    participant API as FastAPI (/projects & /uploads)
    participant Cloud as Cloudinary
    participant DB as PostgreSQL

    Student->>UI: Fill project details & select images
    UI->>API: POST /api/uploads (multipart/form-data)
    API->>Cloud: Upload image
    Cloud-->>API: Return secure_url
    API-->>UI: Image URL
    Student->>UI: Submit project form
    UI->>API: POST /api/projects (JSON + JWT cookie)
    API->>API: get_current_user() & validate payload
    API->>DB: Insert Project, ProjectTechnologies, ProjectLinks, ProjectImages
    DB-->>API: Created Project
    API-->>UI: 201 Created (ProjectDetail)
    UI-->>Student: Redirect to /projects/{id}
```
