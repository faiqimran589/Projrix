from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_current_user
from app.core.rate_limit import limiter
from app.db.session import get_db
from app.models import Project, User
from app.schemas import ProfileUpdateRequest, PublicStudentDetail, PublicStudentSummary, UserMeResponse
from app.services.university_resolver import resolve_university_and_department

router = APIRouter(tags=["profiles"])


@router.put("/profiles/me", response_model=UserMeResponse)
@limiter.limit("30/minute")
def update_my_profile(
    request: Request,
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = payload.model_dump(exclude_unset=True)
    uni_name = data.pop("university_name", None)
    uni_city = data.pop("university_city", None)
    dept_name = data.pop("department_name", None)

    resolved_uni_id, resolved_dept_id = resolve_university_and_department(
        db,
        university_id=data.get("university_id"),
        university_name=uni_name,
        university_city=uni_city,
        department_id=data.get("department_id"),
        department_name=dept_name,
    )
    if resolved_uni_id is not None:
        data["university_id"] = resolved_uni_id
    if resolved_dept_id is not None:
        data["department_id"] = resolved_dept_id

    for key, value in data.items():
        if isinstance(value, str):
            value = value.strip() or None
        setattr(current_user, key, value)

    if (
        current_user.university_id
        and current_user.department_id
        and current_user.degree_program
        and current_user.semester
    ):
        current_user.profile_completed = True

    db.commit()
    return (
        db.query(User)
        .options(joinedload(User.university), joinedload(User.department))
        .filter(User.id == current_user.id)
        .first()
    )


@router.get("/students", response_model=List[PublicStudentSummary])
def list_students(
    q: Optional[str] = Query(default=None, max_length=100),
    university_id: Optional[int] = None,
    department_id: Optional[int] = None,
    semester: Optional[int] = Query(default=None, ge=1, le=8),
    sort: str = Query(default="most_viewed", pattern="^(name|most_viewed)$"),
    limit: int = Query(default=60, ge=1, le=60),
    db: Session = Depends(get_db),
):
    query = (
        db.query(User)
        .options(joinedload(User.university), joinedload(User.department))
        .filter(User.role == "student")
    )
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(User.full_name.ilike(term) | User.skills.ilike(term))
    if university_id:
        query = query.filter(User.university_id == university_id)
    if department_id:
        query = query.filter(User.department_id == department_id)
    if semester:
        query = query.filter(User.semester == semester)
    if sort == "most_viewed":
        query = query.order_by(User.profile_view_count.desc(), User.full_name.asc())
    else:
        query = query.order_by(User.full_name.asc())
    return query.limit(limit).all()


@router.get("/students/{student_id}", response_model=PublicStudentDetail)
def get_student_profile(student_id: int, db: Session = Depends(get_db)):
    student = (
        db.query(User)
        .options(joinedload(User.university), joinedload(User.department))
        .filter(User.id == student_id)
        .first()
    )
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student.profile_view_count = (student.profile_view_count or 0) + 1
    db.commit()

    from app.models import ProjectContributor
    from sqlalchemy import or_

    contributed_ids = db.query(ProjectContributor.project_id).filter(
        ProjectContributor.user_id == student.id
    )
    projects = (
        db.query(Project)
        .options(joinedload(Project.university), joinedload(Project.department))
        .filter(
            Project.approval_status == "approved",
            or_(Project.owner_id == student.id, Project.id.in_(contributed_ids)),
        )
        .order_by(Project.created_at.desc())
        .all()
    )

    project_list = [
        {
            "id": p.id,
            "title": p.title,
            "short_description": p.short_description,
            "status": p.status,
            "category": p.category,
            "semester": p.semester,
            "university_name": p.university.name if p.university else "",
            "department_name": p.department.name if p.department else "",
            "view_count": p.view_count,
        }
        for p in projects
    ]

    return PublicStudentDetail(
        id=student.id,
        full_name=student.full_name,
        avatar_url=student.avatar_url,
        university=student.university,
        department=student.department,
        degree_program=student.degree_program,
        semester=student.semester,
        section=student.section,
        is_university_email_verified=student.is_university_email_verified,
        bio=student.bio,
        skills=student.skills,
        github_url=student.github_url,
        linkedin_url=student.linkedin_url,
        portfolio_url=student.portfolio_url,
        created_at=student.created_at,
        projects=project_list,
    )
