# Authentication & Authorization — Projrix

## 1. Authentication Mechanisms
1. **Email & Password:**
   - Passwords are hashed using **Argon2** (`argon2-cffi`).
   - Verified on `POST /auth/login`.
2. **Google OAuth 2.0:**
   - Frontend uses `@react-oauth/google` to obtain a Google ID token.
   - Backend verifies the token via `google.oauth2.id_token.verify_oauth2_token` against `GOOGLE_CLIENT_ID`.
   - Matches existing user by `google_sub` or `email`, or creates a new student account with `profile_completed = false`.

## 2. Session Management
- Upon successful login/registration, the backend signs a **JWT** (`HS256`, `JWT_SECRET_KEY`, `JWT_EXPIRE_MINUTES`) containing `sub = str(user.id)` and sets it in an **`HttpOnly` cookie** (`COOKIE_SECURE`, `COOKIE_SAMESITE`).
- `get_current_user_optional` also accepts `Authorization: Bearer <token>` headers.

## 3. Authorization & Account Blocking
- **Student (`role = "student"`):** Standard authenticated access.
- **Blocked Student (`is_blocked = true`):**
  - Rejected at `POST /auth/login` and `POST /auth/google` with `403 Forbidden`.
  - Rejected by `get_current_user` with `403 Forbidden` on any authenticated endpoint.
- **Administrator (`role = "admin"`):**
  - Enforced by `require_admin` dependency on `/admin/*` routes.
  - Frontend `/portal-9x4k` redirects non-admin users to `/`.

## 4. Authentication Sequence Diagram
```mermaid
sequenceDiagram
    actor User
    participant UI as Next.js (/login)
    participant API as FastAPI (/auth/login)
    participant DB as PostgreSQL

    User->>UI: Enter email & password
    UI->>API: POST /api/auth/login
    API->>DB: Query User by email
    DB-->>API: User record
    API->>API: Verify Argon2 password hash
    alt User is blocked (is_blocked == true)
        API-->>UI: 403 Forbidden ("Your account has been blocked...")
    else Valid & Active
        API->>API: Sign HS256 JWT
        API-->>UI: 200 OK + Set-Cookie (HttpOnly JWT)
        UI-->>User: Redirect to / (or /complete-profile)
    end
```
