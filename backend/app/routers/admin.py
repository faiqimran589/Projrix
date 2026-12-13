from typing import List, Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import require_admin
from app.db.session import get_db
from app.models import Department, Project, Report, University, User
from app.schemas import ReportOut, ReportPatchRequest
from app.services.university_resolver import resolve_university_and_department

router = APIRouter(prefix="/admin", tags=["admin"])


class AdminProjectPatch(BaseModel):
    title: Optional[str] = Field(default=None, min_length=3, max_length=200)
    status: Optional[Literal["idea", "in_progress", "completed"]] = None
    approval_status: Optional[Literal["pending", "approved", "rejected"]] = None
    category: Optional[str] = Field(default=None, max_length=80)
    is_featured: Optional[bool] = None


class AdminStudentPatch(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    role: Optional[Literal["student", "admin"]] = None
    phone_number: Optional[str] = Field(default=None, max_length=30)
    is_blocked: Optional[bool] = None


class AdminUniversityCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    city: str = Field(default="Pakistan", min_length=2, max_length=100)


@router.get("/overview")
def get_admin_overview(
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return {
        "total_students": db.query(func.count(User.id)).filter(User.role == "student").scalar() or 0,
        "total_projects": db.query(func.count(Project.id)).scalar() or 0,
        "approved_projects": db.query(func.count(Project.id)).filter(Project.approval_status == "approved").scalar() or 0,
        "pending_projects": db.query(func.count(Project.id)).filter(Project.approval_status == "pending").scalar() or 0,
        "rejected_projects": db.query(func.count(Project.id)).filter(Project.approval_status == "rejected").scalar() or 0,
        "completed_projects": db.query(func.count(Project.id)).filter(Project.status == "completed").scalar() or 0,
        "in_progress_projects": db.query(func.count(Project.id)).filter(Project.status == "in_progress").scalar() or 0,
        "total_universities": db.query(func.count(University.id)).scalar() or 0,
        "total_departments": db.query(func.count(Department.id)).scalar() or 0,
        "open_reports": db.query(func.count(Report.id)).filter(Report.status == "open").scalar() or 0,
    }


@router.get("/students")
def list_admin_students(
    q: Optional[str] = Query(default=None, max_length=100),
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(User).options(
        joinedload(User.university),
        joinedload(User.department),
    ).filter(User.role == "student")
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(User.full_name.ilike(term) | User.email.ilike(term))
    users = query.order_by(User.created_at.desc()).all()

    proj_counts = dict(
        db.query(Project.owner_id, func.count(Project.id)).group_by(Project.owner_id).all()
    )

    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "phone_number": u.phone_number,
            "role": u.role,
            "is_blocked": u.is_blocked,
            "university_name": u.university.name if u.university else None,
            "department_name": u.department.name if u.department else None,
            "degree_program": u.degree_program,
            "semester": u.semester,
            "project_count": proj_counts.get(u.id, 0),
            "created_at": u.created_at,
        }
        for u in users
    ]


@router.patch("/students/{student_id}")
def update_admin_student(
    student_id: int,
    payload: AdminStudentPatch,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.get(User, student_id)
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")
    if student_id == admin_user.id and payload.is_blocked:
        raise HTTPException(status_code=400, detail="Cannot block your own admin account")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(user, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    return {"id": user.id, "full_name": user.full_name, "role": user.role, "is_blocked": user.is_blocked}


@router.delete("/students/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_student(
    student_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if student_id == admin_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")
    user = db.get(User, student_id)
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")
    db.delete(user)
    db.commit()


@router.get("/projects")
def list_admin_projects(
    q: Optional[str] = Query(default=None, max_length=100),
    approval_status: Optional[str] = None,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Project).options(
        joinedload(Project.university),
        joinedload(Project.department),
        joinedload(Project.owner),
    )
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(Project.title.ilike(term) | Project.short_description.ilike(term))
    if approval_status:
        query = query.filter(Project.approval_status == approval_status)
    projects = query.order_by(Project.created_at.desc()).all()

    return [
        {
            "id": p.id,
            "title": p.title,
            "status": p.status,
            "approval_status": p.approval_status,
            "is_featured": p.is_featured,
            "category": p.category,
            "semester": p.semester,
            "view_count": p.view_count,
            "university_name": p.university.name if p.university else "",
            "department_name": p.department.name if p.department else "",
            "owner_name": p.owner.full_name if p.owner else "",
            "owner_email": p.owner.email if p.owner else "",
            "created_at": p.created_at,
        }
        for p in projects
    ]


@router.patch("/projects/{project_id}")
def update_admin_project(
    project_id: int,
    payload: AdminProjectPatch,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(project, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    return {
        "id": project.id,
        "title": project.title,
        "status": project.status,
        "approval_status": project.approval_status,
    }


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_project(
    project_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    project = db.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(project)
    db.commit()


@router.get("/universities")
def list_admin_universities(
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    unis = db.query(University).order_by(University.name.asc()).all()
    proj_counts = dict(
        db.query(Project.university_id, func.count(Project.id)).group_by(Project.university_id).all()
    )
    return [
        {
            "id": u.id,
            "name": u.name,
            "city": u.city,
            "project_count": proj_counts.get(u.id, 0),
        }
        for u in unis
    ]


@router.post("/universities", status_code=status.HTTP_201_CREATED)
def create_admin_university(
    payload: AdminUniversityCreate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    uni_id, _ = resolve_university_and_department(
        db,
        university_name=payload.name,
        university_city=payload.city,
    )
    db.commit()
    uni = db.get(University, uni_id)
    return {"id": uni.id, "name": uni.name, "city": uni.city}


@router.delete("/universities/{university_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_university(
    university_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    uni = db.get(University, university_id)
    if not uni:
        raise HTTPException(status_code=404, detail="University not found")
    if db.query(Project).filter(Project.university_id == university_id).count() > 0:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a university that still has published projects",
        )
    db.delete(uni)
    db.commit()


@router.get("/reports", response_model=List[ReportOut])
def list_reports(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Report).options(
        joinedload(Report.project),
        joinedload(Report.reporter),
    )
    if status_filter:
        query = query.filter(Report.status == status_filter)
    reports = query.order_by(Report.created_at.desc()).all()

    return [
        ReportOut(
            id=r.id,
            project_id=r.project_id,
            project_title=r.project.title if r.project else "Deleted Project",
            reporter_id=r.reporter_id,
            reporter_name=r.reporter.full_name if r.reporter else "Unknown",
            reporter_email=r.reporter.email if r.reporter else "",
            reason=r.reason,
            details=r.details,
            status=r.status,
            created_at=r.created_at,
        )
        for r in reports
    ]


@router.patch("/reports/{report_id}")
def update_report(
    report_id: int,
    payload: ReportPatchRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    if payload.remove_project:
        project = db.get(Project, report.project_id)
        if project:
            db.delete(project)
            db.commit()
            return {"id": report_id, "status": "resolved", "project_removed": True}

    report.status = payload.status
    db.commit()
    return {"id": report.id, "status": report.status, "project_removed": False}
