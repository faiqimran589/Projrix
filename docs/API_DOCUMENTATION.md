# API Documentation — Projrix

Base URL in development: `http://127.0.0.1:8080` (proxied via Next.js `/api/*`).

## 1. Health
- `GET /health` — Returns `{"status": "ok"}`.

## 2. Authentication (`/auth`)
- `POST /auth/register` — Register a new student account (rate-limited).
- `POST /auth/login` — Authenticate with email and password; sets `HttpOnly` JWT cookie. Returns `403` if `is_blocked` is `true`.
- `POST /auth/google` — Authenticate with Google ID token; sets `HttpOnly` JWT cookie. Returns `403` if `is_blocked` is `true`.
- `POST /auth/logout` — Clears auth cookie.
- `GET /auth/me` — Returns current authenticated user profile (`401` if unauthenticated, `403` if blocked).

## 3. Projects (`/projects`)
- `GET /projects` — List approved projects with filtering (`q`, `university_id`, `department_id`, `degree_program`, `semester`, `section`, `status`, `category`, `technology`, `featured`, `owner_id`, `exclude_university_id`), sorting (`latest`, `oldest`, `most_viewed`), and pagination (`page`, `page_size`).
- `GET /projects/{project_id}` — Get full project details and increment `view_count`.
- `POST /projects` — Create a new project (authenticated).
- `PATCH /projects/{project_id}` — Update a project (owner or admin).
- `DELETE /projects/{project_id}` — Delete a project (owner or admin).

## 4. Profiles & Students
- `GET /students` — List student profiles with filtering (`q`, `university_id`, `department_id`, `semester`), sorting (`name`, `most_viewed`), and `limit`.
- `GET /students/{student_id}` — Get public student profile and projects; increments `profile_view_count`.
- `PATCH /profiles/me` — Update current user's profile and complete onboarding.

## 5. Universities, Meta, Stats & Browse
- `GET /universities`, `GET /universities/{id}` — List/detail universities.
- `GET /meta/universities`, `GET /meta/departments`, `GET /meta/technologies` — Metadata lists.
- `GET /stats` — Platform-wide counts (projects, students, universities).
- `GET /browse/*` — Curated browse endpoints.

## 6. Engagement & Uploads
- `GET /bookmarks`, `POST /bookmarks/{project_id}`, `DELETE /bookmarks/{project_id}` — Manage saved projects (authenticated).
- `POST /reports` — Report a project (authenticated).
- `POST /uploads` — Upload image to Cloudinary (authenticated).

## 7. Admin (`/admin`) — Requires `role == "admin"`
- `GET /admin/overview` — Platform summary counts.
- `GET /admin/students` — List registered students (`role == "student"`), including `is_blocked` and `project_count`.
- `PATCH /admin/students/{student_id}` — Update student (`full_name`, `role`, `phone_number`, `is_blocked`).
- `DELETE /admin/students/{student_id}` — Permanently delete student account.
- `GET /admin/projects` — List all projects with `approval_status` and `is_featured`.
- `PATCH /admin/projects/{project_id}` — Update project (`title`, `status`, `approval_status`, `category`, `is_featured`).
- `DELETE /admin/projects/{project_id}` — Permanently delete project.
- `GET /admin/universities`, `POST /admin/universities`, `DELETE /admin/universities/{id}` — Manage universities.
- `GET /admin/reports`, `PATCH /admin/reports/{id}` — Review/resolve reports.
