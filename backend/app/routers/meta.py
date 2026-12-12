from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Department, Project, Technology, University, User
from app.schemas import DepartmentOut, TechnologyOut, UniversityOut

router = APIRouter(prefix="/meta", tags=["meta"])

CATEGORIES = [
    "Computer Science & IT",
    "Engineering",
    "Business & Management",
    "Medical & Healthcare",
    "Arts & Design",
    "Social Sciences",
    "Natural Sciences",
    "Other",
]


@router.get("/universities", response_model=List[UniversityOut])
def get_universities(
    q: Optional[str] = Query(default=None, max_length=100),
    city: Optional[str] = Query(default=None, max_length=100),
    db: Session = Depends(get_db),
):
    query = db.query(University)
    if q:
        term = f"%{q.strip()}%"
        query = query.filter(University.name.ilike(term) | University.city.ilike(term))
    if city:
        query = query.filter(University.city.ilike(city.strip()))
    universities = query.order_by(University.name.asc()).all()

    proj_counts = dict(
        db.query(Project.university_id, func.count(Project.id))
        .group_by(Project.university_id)
        .all()
    )
    stud_counts = dict(
        db.query(User.university_id, func.count(User.id))
        .filter(User.university_id.isnot(None))
        .group_by(User.university_id)
        .all()
    )
    dept_counts = dict(
        db.query(Department.university_id, func.count(Department.id))
        .group_by(Department.university_id)
        .all()
    )

    return [
        UniversityOut(
            id=u.id,
            name=u.name,
            city=u.city,
            email_domain=u.email_domain,
            project_count=proj_counts.get(u.id, 0),
            student_count=stud_counts.get(u.id, 0),
            department_count=dept_counts.get(u.id, 0),
        )
        for u in universities
    ]


@router.get("/departments", response_model=List[DepartmentOut])
def get_departments(
    university_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Department)
    if university_id is not None:
        query = query.filter(Department.university_id == university_id)
    return query.order_by(Department.name.asc()).all()


@router.get("/technologies", response_model=List[TechnologyOut])
def get_technologies(db: Session = Depends(get_db)):
    return db.query(Technology).order_by(Technology.name.asc()).all()


@router.get("/categories", response_model=List[str])
def get_categories():
    return CATEGORIES
