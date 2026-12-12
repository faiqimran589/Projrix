from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Department, Project, University, User

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("")
def get_platform_stats(db: Session = Depends(get_db)):
    total_projects = db.query(func.count(Project.id)).scalar() or 0
    total_universities = db.query(func.count(University.id)).scalar() or 0
    total_departments = db.query(func.count(Department.id)).scalar() or 0
    total_students = db.query(func.count(User.id)).filter(User.role == "student").scalar() or 0
    completed_projects = (
        db.query(func.count(Project.id)).filter(Project.status == "completed").scalar() or 0
    )
    in_progress_projects = (
        db.query(func.count(Project.id)).filter(Project.status == "in_progress").scalar() or 0
    )
    idea_projects = (
        db.query(func.count(Project.id)).filter(Project.status == "idea").scalar() or 0
    )

    return {
        "total_projects": total_projects,
        "total_universities": total_universities,
        "total_departments": total_departments,
        "total_students": total_students,
        "completed_projects": completed_projects,
        "in_progress_projects": in_progress_projects,
        "idea_projects": idea_projects,
    }
