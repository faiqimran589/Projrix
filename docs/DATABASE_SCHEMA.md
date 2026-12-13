# Database Schema — Projrix

Projrix uses **PostgreSQL** (Neon PostgreSQL in production, PostgreSQL 16 in local Docker) managed via **SQLAlchemy 2.0** ORM models and **Alembic** migrations (`0001_initial`, `0002_phone_and_approval`, `0003_block_featured_profile_views`).

## 1. Tables Overview

### `users`
| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | PK, indexed | |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL, indexed | |
| `password_hash` | `VARCHAR(255)` | NULL | Argon2 hash |
| `google_sub` | `VARCHAR(255)` | UNIQUE, NULL, indexed | Google OAuth subject |
| `auth_provider` | `VARCHAR(20)` | NOT NULL, default `"password"` | `"password"` or `"google"` |
| `full_name` | `VARCHAR(160)` | NOT NULL | |
| `phone_number` | `VARCHAR(30)` | NULL | |
| `avatar_url` | `VARCHAR(500)` | NULL | |
| `university_id` | `INTEGER` | FK `universities.id` (`SET NULL`), indexed | |
| `department_id` | `INTEGER` | FK `departments.id` (`SET NULL`), indexed | |
| `degree_program` | `VARCHAR(160)` | NULL, indexed | |
| `semester` | `INTEGER` | NULL, indexed | |
| `section` | `VARCHAR(20)` | NULL, indexed | |
| `bio` | `TEXT` | NULL | |
| `skills` | `TEXT` | NULL | |
| `github_url` | `VARCHAR(500)` | NULL | |
| `linkedin_url` | `VARCHAR(500)` | NULL | |
| `portfolio_url` | `VARCHAR(500)` | NULL | |
| `is_university_email_verified` | `BOOLEAN` | NOT NULL, default `false` | |
| `is_blocked` | `BOOLEAN` | NOT NULL, default `false`, indexed | Admin block flag |
| `profile_view_count` | `INTEGER` | NOT NULL, default `0` | Profile view counter |
| `role` | `VARCHAR(20)` | NOT NULL, default `"student"`, indexed | `"student"` or `"admin"` |
| `profile_completed` | `BOOLEAN` | NOT NULL, default `false` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `utcnow` | |

### `projects`
| Column | Type | Constraints / Default | Notes |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | PK, indexed | |
| `owner_id` | `INTEGER` | FK `users.id` (`CASCADE`), NOT NULL, indexed | |
| `title` | `VARCHAR(200)` | NOT NULL, indexed | |
| `short_description` | `VARCHAR(160)` | NOT NULL | |
| `description` | `TEXT` | NOT NULL | |
| `problem_statement` | `TEXT` | NULL | |
| `objectives` | `TEXT` | NULL | |
| `challenges` | `TEXT` | NULL | |
| `learnings` | `TEXT` | NULL | |
| `status` | `VARCHAR(20)` | NOT NULL, default `"in_progress"`, indexed | `idea`, `in_progress`, `completed` |
| `approval_status` | `VARCHAR(20)` | NOT NULL, default `"approved"`, indexed | `pending`, `approved`, `rejected` |
| `is_featured` | `BOOLEAN` | NOT NULL, default `false`, indexed | Admin-selected featured flag |
| `category` | `VARCHAR(80)` | NOT NULL, default `"Other"`, indexed | |
| `university_id` | `INTEGER` | FK `universities.id` (`RESTRICT`), NOT NULL, indexed | |
| `department_id` | `INTEGER` | FK `departments.id` (`RESTRICT`), NOT NULL, indexed | |
| `degree_program` | `VARCHAR(160)` | NOT NULL, indexed | |
| `semester` | `INTEGER` | NOT NULL, indexed | |
| `section` | `VARCHAR(20)` | NULL, indexed | |
| `course_name` | `VARCHAR(160)` | NULL | |
| `academic_year` | `VARCHAR(40)` | NULL | |
| `cover_image_url` | `VARCHAR(500)` | NULL | |
| `view_count` | `INTEGER` | NOT NULL, default `0` | |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `utcnow` | |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `utcnow` | |

### Supporting & Engagement Tables
- `universities`: `id`, `name` (UNIQUE), `short_name`, `city`, `website`, `created_at`.
- `departments`: `id`, `university_id` (FK `universities.id`), `name`, `short_name`.
- `technologies`: `id`, `name` (UNIQUE, indexed).
- `project_technologies`: `project_id` (PK, FK `projects.id`), `technology_id` (PK, FK `technologies.id`).
- `project_images`, `project_links`, `project_contributors`: child tables linked to `projects.id` (`CASCADE`).
- `bookmarks`: `id`, `user_id` (FK `users.id`), `project_id` (FK `projects.id`), `created_at`.
- `reports`: `id`, `project_id` (FK `projects.id`), `reporter_id` (FK `users.id`), `reason`, `details`, `status` (`open`, `resolved`, `dismissed`), `created_at`.
