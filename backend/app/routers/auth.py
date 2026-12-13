from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from sqlalchemy.orm import Session, joinedload

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.rate_limit import limiter
from app.core.security import create_access_token, hash_password, verify_password
from app.db.session import get_db
from app.models import User
from app.schemas import GoogleLoginRequest, LoginRequest, RegisterRequest, UserMeResponse
from app.services.university_resolver import resolve_university_and_department

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_auth_cookie(response: Response, user: User) -> None:
    settings = get_settings()
    token = create_access_token(subject=str(user.id), role=user.role)
    response.set_cookie(
        key=settings.COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.JWT_EXPIRE_MINUTES * 60,
        path="/",
    )


def _load_user_full(db: Session, user_id: int) -> User:
    return (
        db.query(User)
        .options(joinedload(User.university), joinedload(User.department))
        .filter(User.id == user_id)
        .first()
    )


@router.post("/register", response_model=UserMeResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
def register(
    request: Request,
    response: Response,
    payload: RegisterRequest,
    db: Session = Depends(get_db),
):
    email = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    uni_id, dept_id = resolve_university_and_department(
        db,
        university_id=payload.university_id,
        university_name=payload.university_name,
        university_city=payload.university_city,
        department_id=payload.department_id,
        department_name=payload.department_name,
    )

    profile_completed = bool(
        uni_id
        and dept_id
        and payload.degree_program
        and payload.semester
    )

    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        auth_provider="password",
        full_name=payload.full_name.strip(),
        phone_number=payload.phone_number.strip() if payload.phone_number else None,
        university_id=uni_id,
        department_id=dept_id,
        degree_program=payload.degree_program.strip() if payload.degree_program else None,
        semester=payload.semester,
        section=payload.section.strip() if payload.section else None,
        is_university_email_verified=False,
        role="student",
        profile_completed=profile_completed,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    _set_auth_cookie(response, user)
    return _load_user_full(db, user.id)


@router.post("/login", response_model=UserMeResponse)
@limiter.limit("15/minute")
def login(
    request: Request,
    response: Response,
    payload: LoginRequest,
    db: Session = Depends(get_db),
):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not user.password_hash or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if user.is_blocked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been blocked by an administrator.",
        )
    _set_auth_cookie(response, user)
    return _load_user_full(db, user.id)


@router.post("/logout")
def logout(response: Response):
    settings = get_settings()
    response.delete_cookie(key=settings.COOKIE_NAME, path="/")
    return {"message": "Logged out"}


@router.post("/google", response_model=UserMeResponse)
@limiter.limit("15/minute")
def google_login(
    request: Request,
    response: Response,
    payload: GoogleLoginRequest,
    db: Session = Depends(get_db),
):
    settings = get_settings()
    if not settings.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google sign-in is not configured",
        )
    try:
        idinfo = google_id_token.verify_oauth2_token(
            payload.id_token,
            google_requests.Request(),
            settings.GOOGLE_CLIENT_ID,
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token",
        )

    if not idinfo.get("email_verified"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google account email is not verified",
        )

    sub = idinfo.get("sub")
    email = (idinfo.get("email") or "").strip().lower()
    if not sub or not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token claims",
        )

    user = db.query(User).filter(User.google_sub == sub).first()
    if not user:
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.google_sub = sub
            if not user.avatar_url and idinfo.get("picture"):
                user.avatar_url = idinfo.get("picture")
            db.commit()
            db.refresh(user)
        else:
            user = User(
                email=email,
                google_sub=sub,
                auth_provider="google",
                full_name=idinfo.get("name") or email.split("@")[0],
                avatar_url=idinfo.get("picture"),
                is_university_email_verified=False,
                role="student",
                profile_completed=False,
            )
            db.add(user)
            db.commit()
            db.refresh(user)

    if user.is_blocked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been blocked by an administrator.",
        )

    _set_auth_cookie(response, user)
    return _load_user_full(db, user.id)


@router.get("/me", response_model=UserMeResponse)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _load_user_full(db, current_user.id)
