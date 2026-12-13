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
    query = db.query(University).filter(University.status == "active")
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


from app.models import Campus, DegreeProgram, Faculty


@router.get("/campuses")
def get_public_campuses(university_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Campus).filter(Campus.status == "active")
    if university_id:
        q = q.filter(Campus.university_id == university_id)
    return [
        {"id": c.id, "university_id": c.university_id, "name": c.name, "city": c.city}
        for c in q.order_by(Campus.name.asc()).all()
    ]


@router.get("/faculties")
def get_public_faculties(university_id: Optional[int] = None, db: Session = Depends(get_db)):
    q = db.query(Faculty)
    if university_id:
        q = q.filter(Faculty.university_id == university_id)
    return [
        {"id": f.id, "university_id": f.university_id, "campus_id": f.campus_id, "name": f.name}
        for f in q.order_by(Faculty.name.asc()).all()
    ]


@router.get("/degree-programs")
def get_public_degree_programs(
    university_id: Optional[int] = None,
    department_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    q = db.query(DegreeProgram)
    if university_id:
        q = q.filter(DegreeProgram.university_id == university_id)
    if department_id:
        q = q.filter(DegreeProgram.department_id == department_id)
    return [
        {
            "id": p.id,
            "university_id": p.university_id,
            "campus_id": p.campus_id,
            "department_id": p.department_id,
            "name": p.name,
            "level": p.level,
        }
        for p in q.order_by(DegreeProgram.name.asc()).all()
    ]
