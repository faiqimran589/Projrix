# Security — Projrix

## 1. Authentication & Session Security
- **Password Hashing:** Argon2 (`argon2-cffi`) with per-password salts.
- **JWT Cookies:** Signed with `HS256` (`JWT_SECRET_KEY`) and stored in `HttpOnly` cookies (`COOKIE_SECURE`, `COOKIE_SAMESITE`).
- **Google OAuth:** Server-side ID token verification via `google-auth`.

## 2. Access Control
- **Role-Based Access Control:** `require_admin` enforces `role == "admin"` on `/admin/*`.
- **Account Blocking:** `is_blocked` is checked on login, Google OAuth, and `get_current_user` (`403 Forbidden`).

## 3. API & Infrastructure Hardening
- **Rate Limiting:** `slowapi` rate limits sensitive auth endpoints (e.g., `POST /auth/google` at `15/minute`).
- **CORS:** Restricted to `CORS_ORIGINS` configured in `backend/.env`.
- **Input Validation:** Strict Pydantic v2 schemas on the backend and `zod` schemas on the frontend.
- **Secrets Management:** Credentials are never committed; `.env` files are gitignored and documented via `.env.example`.
