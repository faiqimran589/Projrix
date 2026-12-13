# Testing Guide — Projrix

## 1. Backend Tests (`pytest`)
The backend test suite is located in `backend/tests/` and uses `pytest` and `httpx`.
Run all backend tests from the repository root:
```bash
npm test
```
Or directly inside `backend/`:
```bash
.venv\Scripts\python.exe -m pytest -v
```

## 2. Frontend Build & Lint Verification
Run from `frontend/` or root:
```bash
npm run build
npm --prefix frontend run lint
```

## 3. Manual Verification Checklist
- **Admin Portal (`/portal-9x4k`):** Verify desktop and mobile table scrolling, student Block/Unblock/Remove, and project Feature/Approval controls.
- **Blocked Student:** Verify blocked student cannot log in (`403`) and cannot access authenticated endpoints.
- **Homepage (`/`):** Verify Featured Projects auto-slide, pink glow behind Featured Project, Spotlight (most viewed), Latest Projects, and Most Viewed Profiles.
- **Registration (`/register`):** Verify `NUTECH` shows `SEECS` and `NUSIT` suggestions, while other universities allow free-text department entry.
- **SEO:** Verify `/robots.txt` and `/sitemap.xml` responses.
