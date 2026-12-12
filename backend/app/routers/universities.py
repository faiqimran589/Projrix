from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Department, Project, University, User
from app.schemas import DepartmentOut, UniversityDetailOut

router = APIRouter(prefix="/universities", tags=["universities"])


@router.get("/{university_id}", response_model=UniversityDetailOut)
def get_university_detail(university_id: int, db: Session = Depends(get_db)):
    uni = db.get(University, university_id)
    if not uni:
        raise HTTPException(status_code=404, detail="University not found")

    departments = (
        db.query(Department)
        .filter(Department.university_id == university_id)
        .order_by(Department.name.asc())
        .all()
    )
    proj_count = (
        db.query(func.count(Project.id))
        .filter(Project.university_id == university_id)
        .scalar()
        or 0
    )
    stud_count = (
        db.query(func.count(User.id))
        .filter(User.university_id == university_id)
        .scalar()
        or 0
    )

    return UniversityDetailOut(
        id=uni.id,
        name=uni.name,
        city=uni.city,
        email_domain=uni.email_domain,
        project_count=proj_count,
        student_count=stud_count,
        department_count=len(departments),
        departments=[DepartmentOut.model_validate(d) for d in departments],
    )
