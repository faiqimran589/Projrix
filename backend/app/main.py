from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded

from app.core.config import get_settings
from app.core.rate_limit import limiter
from app.routers import (
    admin,
    auth,
    bookmarks,
    browse,
    meta,
    profiles,
    projects,
    reports,
    stats,
    universities,
    uploads,
)

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="National student academic project discovery platform for universities across Pakistan.",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(profiles.router)
app.include_router(meta.router)
app.include_router(universities.router)
app.include_router(stats.router)
app.include_router(browse.router)
app.include_router(projects.router)
app.include_router(bookmarks.router)
app.include_router(reports.router)
app.include_router(uploads.router)
app.include_router(admin.router)
