# Projrix — Project Requirements

## 1. Overview
Projrix is a national academic project discovery platform for university students across Pakistan. It enables students to publish, showcase, and discover academic, engineering, research, business, healthcare, and creative projects, while providing administrators with moderation and platform management controls.

## 2. User Roles & Permissions
| Role | Description | Capabilities |
| :--- | :--- | :--- |
| **Visitor (Unauthenticated)** | Public user browsing the platform | View homepage, discover/filter projects, browse universities and student profiles, view project details, and read About Us. |
| **Student (`role = "student"`)** | Registered, unblocked student | All visitor capabilities plus: submit/edit/delete own projects, manage own profile, bookmark/save projects, submit project reports, and upload project images. |
| **Blocked Student (`is_blocked = true`)** | Student restricted by an administrator | Cannot log in (password or Google OAuth) and receives `403 Forbidden` on authenticated API requests until unblocked. |
| **Administrator (`role = "admin"`)** | Platform administrator | Access `/portal-9x4k` Control Center; view platform overview metrics; manage registered students (block/unblock/remove); manage projects (approve/reject/pending, feature/unfeature, edit, remove); manage universities; resolve/dismiss reports. Separated from student-only flows in navigation. |

## 3. Functional Requirements
### 3.1 Implemented Features
- **Authentication & Onboarding:** Email/password registration and login, Google OAuth 2.0 sign-in, HTTP-only JWT cookie sessions, and profile completion flow (`/complete-profile`).
- **Project Management:** Create, edit, and delete projects with title, short/full description, problem statement, objectives, challenges, learnings, status (`idea`, `in_progress`, `completed`), category, semester, technologies, contributors, external links, and cover/gallery images.
- **Discovery & Search:** Full-text filtering by query, university, department, degree program, semester, section, status, category, technology, and sorting (`latest`, `oldest`, `most_viewed`).
- **Dynamic Homepage:**
  - **Featured Projects:** Auto-sliding carousel of admin-selected featured projects (`is_featured = true`).
  - **The Spotlight:** Automatically displays the project with the highest `view_count`.
  - **Latest Projects:** Automatically displays the most recently submitted approved projects.
  - **Most Viewed Profiles:** Automatically displays top student profiles ordered by `profile_view_count`.
- **University & Student Directories:** Browse universities (`/universities`, `/universities/[id]`) and student profiles (`/students`, `/students/[id]`) with real database-backed profile view tracking.
- **Engagement:** Bookmark/save projects (`/saved`), report inappropriate projects, and track project views.
- **Registration Department Suggestions:** Manual department entry for all universities, with automatic `SEECS` and `NUSIT` suggestions when `NUTECH` is entered.
- **Admin Portal (`/portal-9x4k`):** Mobile-responsive Control Center for managing students (Block/Unblock/Remove), projects (Approval status, Feature toggle, Edit, Remove), universities, and reports.
- **SEO:** Native Next.js `/robots.txt` and `/sitemap.xml` excluding private, auth, and admin routes.

### 3.2 Planned / Not Yet Implemented
- Email verification delivery (SMTP/transactional email service) for `is_university_email_verified`.
- Automated CI/CD pipeline configuration in `.github/workflows/`.
- Real-time notifications or in-app messaging between students.

## 4. Non-Functional Requirements
- **Security:** Argon2 password hashing, HS256 JWT in `HttpOnly` cookies, SlowAPI rate limiting on auth endpoints, CORS origin allowlisting, and role-based access control.
- **Responsiveness:** Mobile, tablet, and desktop support across public pages, Admin Portal tables, and the Footer.
- **Performance:** Server-side pagination (`page`, `page_size`), SQLAlchemy `joinedload` for eager relation loading, and Next.js App Router optimization.
