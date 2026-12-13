from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models import Campus, DegreeProgram, Department, Faculty, Project, University, User

router = APIRouter(prefix="/universities", tags=["universities"])


@router.get("/{university_id}")
def get_university_detail(university_id: int, db: Session = Depends(get_db)):
    uni = db.get(University, university_id)
    if not uni or uni.status != "active":
        raise HTTPException(status_code=404, detail="University not found")

    campuses = (
        db.query(Campus)
        .filter(Campus.university_id == university_id, Campus.status == "active")
        .order_by((Campus.name == "Main Campus").desc(), Campus.name.asc())
        .all()
    )
    faculties = (
        db.query(Faculty)
        .filter(Faculty.university_id == university_id)
        .order_by(Faculty.name.asc())
        .all()
    )
    departments = (
        db.query(Department)
        .filter(Department.university_id == university_id)
        .order_by(Department.name.asc())
        .all()
    )
    programs = (
        db.query(DegreeProgram)
        .filter(DegreeProgram.university_id == university_id)
        .order_by(DegreeProgram.name.asc())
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

    return {
        "id": uni.id,
        "name": uni.name,
        "short_description": uni.short_description,
        "full_description": uni.full_description,
        "website": uni.website,
        "contact_email": uni.contact_email,
        "contact_number": uni.contact_number,
        "main_address": uni.main_address,
        "city": uni.city,
        "province": uni.province,
        "country": uni.country,
        "university_type": uni.university_type,
        "established_year": uni.established_year,
        "status": uni.status,
        "email_domain": uni.email_domain,
        "project_count": proj_count,
        "student_count": stud_count,
        "department_count": len(departments),
        "campuses": [
            {
                "id": c.id,
                "name": c.name,
                "short_description": c.short_description,
                "detailed_description": c.detailed_description,
                "address": c.address,
                "city": c.city,
                "province": c.province,
                "contact_number": c.contact_number,
                "status": c.status,
                "is_primary": c.name == "Main Campus",
            }
            for c in campuses
        ],
        "faculties": [
            {
                "id": f.id,
                "name": f.name,
                "description": f.description,
                "campus_id": f.campus_id,
            }
            for f in faculties
        ],
        "departments": [
            {
                "id": d.id,
                "name": d.name,
                "discipline": d.discipline,
                "university_id": d.university_id,
                "campus_id": d.campus_id,
                "faculty_id": d.faculty_id,
            }
            for d in departments
        ],
        "degree_programs": [
            {
                "id": p.id,
                "name": p.name,
                "level": p.level,
                "campus_id": p.campus_id,
                "department_id": p.department_id,
            }
            for p in programs
        ],
    }
