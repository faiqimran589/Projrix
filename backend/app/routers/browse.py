from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.db.session import get_db
from app.models import Department, Project, University
from app.schemas import ProjectListItem

router = APIRouter(prefix="/browse", tags=["browse"])


@router.get("")
def browse_hierarchy(
    university_id: Optional[int] = None,
    department_id: Optional[int] = None,
    degree_program: Optional[str] = None,
    semester: Optional[int] = Query(default=None, ge=1, le=8),
    section: Optional[str] = None,
    db: Session = Depends(get_db),
):
    if university_id is None:
        rows = (
            db.query(University.id, University.name, University.city, func.count(Project.id))
            .outerjoin(Project, Project.university_id == University.id)
            .group_by(University.id)
            .order_by(University.name.asc())
            .all()
        )
        return {
            "level": "university",
            "items": [
                {"id": r[0], "name": r[1], "meta": r[2], "project_count": r[3]}
                for r in rows
            ],
            "projects": [],
        }

    if department_id is None:
        rows = (
            db.query(Department.id, Department.name, func.count(Project.id))
            .outerjoin(Project, Project.department_id == Department.id)
            .filter(Department.university_id == university_id)
            .group_by(Department.id)
            .order_by(Department.name.asc())
            .all()
        )
        return {
            "level": "department",
            "items": [
                {"id": r[0], "name": r[1], "meta": None, "project_count": r[2]}
                for r in rows
            ],
            "projects": [],
        }

    if not degree_program:
        rows = (
            db.query(Project.degree_program, func.count(Project.id))
            .filter(
                Project.university_id == university_id,
                Project.department_id == department_id,
            )
            .group_by(Project.degree_program)
            .order_by(Project.degree_program.asc())
            .all()
        )
        return {
            "level": "degree_program",
            "items": [
                {"id": r[0], "name": r[0], "meta": None, "project_count": r[1]}
                for r in rows
            ],
            "projects": [],
        }

    if semester is None:
        rows = (
            db.query(Project.semester, func.count(Project.id))
            .filter(
                Project.university_id == university_id,
                Project.department_id == department_id,
                Project.degree_program == degree_program,
            )
            .group_by(Project.semester)
            .order_by(Project.semester.asc())
            .all()
        )
        return {
            "level": "semester",
            "items": [
                {"id": r[0], "name": f"Semester {r[0]}", "meta": None, "project_count": r[1]}
                for r in rows
            ],
            "projects": [],
        }

    if not section:
        rows = (
            db.query(Project.section, func.count(Project.id))
            .filter(
                Project.university_id == university_id,
                Project.department_id == department_id,
                Project.degree_program == degree_program,
                Project.semester == semester,
            )
            .group_by(Project.section)
            .order_by(Project.section.asc())
            .all()
        )
        items = [
            {
                "id": r[0] or "General",
                "name": f"Section {r[0]}" if r[0] else "All Sections",
                "meta": None,
                "project_count": r[1],
            }
            for r in rows
        ]
        # Also include projects if there are no distinct sections or user wants immediate preview
        projects = (
            db.query(Project)
            .options(
                joinedload(Project.university),
                joinedload(Project.department),
                joinedload(Project.owner),
                joinedload(Project.technologies),
                joinedload(Project.images),
                joinedload(Project.contributors),
            )
            .filter(
                Project.university_id == university_id,
                Project.department_id == department_id,
                Project.degree_program == degree_program,
                Project.semester == semester,
            )
            .order_by(Project.created_at.desc())
            .all()
        )
        return {
            "level": "section",
            "items": items,
            "projects": [ProjectListItem.model_validate(p).model_dump() for p in projects],
        }

    query = (
        db.query(Project)
        .options(
            joinedload(Project.university),
            joinedload(Project.department),
            joinedload(Project.owner),
            joinedload(Project.technologies),
            joinedload(Project.images),
            joinedload(Project.contributors),
        )
        .filter(
            Project.university_id == university_id,
            Project.department_id == department_id,
            Project.degree_program == degree_program,
            Project.semester == semester,
        )
    )
    if section != "General":
        query = query.filter(Project.section == section)

    projects = query.order_by(Project.created_at.desc()).all()
    return {
        "level": "projects",
        "items": [],
        "projects": [ProjectListItem.model_validate(p).model_dump() for p in projects],
    }
