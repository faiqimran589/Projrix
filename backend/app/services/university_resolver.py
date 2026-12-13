import re
from typing import Optional, Tuple
from fastapi import HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models import Department, University


def _normalize_name(raw: str) -> str:
    return re.sub(r"\s+", " ", raw.strip())


def resolve_university_and_department(
    db: Session,
    university_id: Optional[int] = None,
    university_name: Optional[str] = None,
    university_city: Optional[str] = None,
    department_id: Optional[int] = None,
    department_name: Optional[str] = None,
) -> Tuple[Optional[int], Optional[int]]:
    """
    Resolve university and department IDs.
    If university_name is provided, match case-insensitively against existing universities
    before creating a new entry to prevent duplicates.
    """
    resolved_uni_id = university_id

    if university_name and _normalize_name(university_name):
        clean_uni = _normalize_name(university_name)
        existing_uni = (
            db.query(University)
            .filter(func.lower(University.name) == clean_uni.lower())
            .first()
        )
        if existing_uni:
            resolved_uni_id = existing_uni.id
        else:
            new_uni = University(
                name=clean_uni,
                city=_normalize_name(university_city) if university_city else "Pakistan",
                email_domain=None,
            )
            db.add(new_uni)
            db.flush()
            resolved_uni_id = new_uni.id
    elif resolved_uni_id is not None:
        if not db.get(University, resolved_uni_id):
            raise HTTPException(status_code=400, detail="Invalid university_id")

    resolved_dept_id = department_id
    if department_name and _normalize_name(department_name) and resolved_uni_id is not None:
        clean_dept = _normalize_name(department_name)
        existing_dept = (
            db.query(Department)
            .filter(
                Department.university_id == resolved_uni_id,
                func.lower(Department.name) == clean_dept.lower(),
            )
            .first()
        )
        if existing_dept:
            resolved_dept_id = existing_dept.id
        else:
            raise HTTPException(
                status_code=400,
                detail="Selected department does not exist for this university. Please choose an admin-configured department.",
            )
    elif resolved_dept_id is not None:
        dept = db.get(Department, resolved_dept_id)
        if not dept or (resolved_uni_id is not None and dept.university_id != resolved_uni_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid department_id for the selected university",
            )

    return resolved_uni_id, resolved_dept_id
