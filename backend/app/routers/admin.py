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
    department_name: Optional[str] = Field(default=None, max_length=200)
    degree_program: Optional[str] = Field(default=None, max_length=160)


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
    if user.role == "admin":
        if payload.is_blocked:
            raise HTTPException(status_code=403, detail="Protected administrator account cannot be blocked")
        if payload.role is not None and payload.role != "admin":
            raise HTTPException(status_code=403, detail="Protected administrator role cannot be modified")
    data = payload.model_dump(exclude_unset=True)
    dept_name = data.pop("department_name", None)
    if dept_name is not None and dept_name.strip() and user.university_id:
        _, resolved_dept_id = resolve_university_and_department(
            db,
            university_id=user.university_id,
            department_name=dept_name.strip(),
        )
        if resolved_dept_id is not None:
            user.department_id = resolved_dept_id
    for k, v in data.items():
        setattr(user, k, v.strip() if isinstance(v, str) else v)

    # Sync existing projects owned by this student if department or degree changed
    proj_updates = {}
    if dept_name is not None and user.department_id is not None:
        proj_updates["department_id"] = user.department_id
    if "degree_program" in data and user.degree_program is not None:
        proj_updates["degree_program"] = user.degree_program
    if proj_updates:
        db.query(Project).filter(Project.owner_id == user.id).update(
            proj_updates, synchronize_session=False
        )
    db.commit()
    return {"id": user.id, "full_name": user.full_name, "role": user.role, "is_blocked": user.is_blocked}


@router.delete("/students/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_student(
    student_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.get(User, student_id)
    if not user:
        raise HTTPException(status_code=404, detail="Student not found")
    if student_id == admin_user.id or user.role == "admin":
        raise HTTPException(status_code=403, detail="Protected administrator account cannot be deleted")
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
    campus_counts = dict(
        db.query(Campus.university_id, func.count(Campus.id)).group_by(Campus.university_id).all()
    )
    dept_counts = dict(
        db.query(Department.university_id, func.count(Department.id)).group_by(Department.university_id).all()
    )
    stud_counts = dict(
        db.query(User.university_id, func.count(User.id))
        .filter(User.university_id.isnot(None))
        .group_by(User.university_id)
        .all()
    )
    return [
        {
            "id": u.id,
            "name": u.name,
            "city": u.city,
            "province": u.province,
            "country": u.country,
            "university_type": u.university_type,
            "established_year": u.established_year,
            "status": u.status,
            "short_description": u.short_description,
            "full_description": u.full_description,
            "website": u.website,
            "contact_email": u.contact_email,
            "contact_number": u.contact_number,
            "main_address": u.main_address,
            "email_domain": u.email_domain,
            "campus_count": campus_counts.get(u.id, 0),
            "department_count": dept_counts.get(u.id, 0),
            "student_count": stud_counts.get(u.id, 0),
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


# --- Extended University, Campus, Faculty, Department, Degree Program & Admin Account Management ---

from app.models import Campus, DegreeProgram, Faculty
from app.core.security import hash_password, verify_password


class AdminUniversityFullCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    short_description: Optional[str] = Field(default=None, max_length=300)
    full_description: Optional[str] = None
    website: Optional[str] = Field(default=None, max_length=300)
    contact_email: Optional[str] = Field(default=None, max_length=160)
    contact_number: Optional[str] = Field(default=None, max_length=40)
    main_address: Optional[str] = Field(default=None, max_length=300)
    city: str = Field(default="Pakistan", min_length=2, max_length=100)
    province: Optional[str] = Field(default=None, max_length=100)
    country: str = Field(default="Pakistan", max_length=100)
    university_type: Literal["Public", "Private", "Government", "Other"] = "Public"
    established_year: Optional[int] = Field(default=None, ge=1800, le=2100)
    status: Literal["active", "inactive"] = "active"


class AdminUniversityPatch(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    short_description: Optional[str] = Field(default=None, max_length=300)
    full_description: Optional[str] = None
    website: Optional[str] = Field(default=None, max_length=300)
    contact_email: Optional[str] = Field(default=None, max_length=160)
    contact_number: Optional[str] = Field(default=None, max_length=40)
    main_address: Optional[str] = Field(default=None, max_length=300)
    city: Optional[str] = Field(default=None, min_length=2, max_length=100)
    province: Optional[str] = Field(default=None, max_length=100)
    country: Optional[str] = Field(default=None, max_length=100)
    university_type: Optional[Literal["Public", "Private", "Government", "Other"]] = None
    established_year: Optional[int] = Field(default=None, ge=1800, le=2100)
    status: Optional[Literal["active", "inactive"]] = None


@router.post("/universities/full", status_code=status.HTTP_201_CREATED)
def create_full_university(
    payload: AdminUniversityFullCreate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(University).filter(University.name.ilike(payload.name.strip())).first()
    if existing:
        raise HTTPException(status_code=409, detail="University already exists")
    uni = University(**payload.model_dump())
    uni.name = uni.name.strip()
    db.add(uni)
    db.flush()

    # Automatically create exactly one Main Campus in the same transaction
    main_campus = Campus(
        university_id=uni.id,
        name="Main Campus",
        address=uni.main_address,
        city=uni.city,
        province=uni.province,
        contact_number=uni.contact_number,
        contact_email=uni.contact_email,
        status=uni.status,
    )
    db.add(main_campus)
    db.commit()
    db.refresh(uni)
    return {
        "id": uni.id,
        "name": uni.name,
        "city": uni.city,
        "province": uni.province,
        "country": uni.country,
        "university_type": uni.university_type,
        "established_year": uni.established_year,
        "status": uni.status,
        "short_description": uni.short_description,
        "full_description": uni.full_description,
        "website": uni.website,
        "contact_email": uni.contact_email,
        "contact_number": uni.contact_number,
        "main_address": uni.main_address,
    }


@router.patch("/universities/{university_id}")
def update_university(
    university_id: int,
    payload: AdminUniversityPatch,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    uni = db.get(University, university_id)
    if not uni:
        raise HTTPException(status_code=404, detail="University not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(uni, k, v.strip() if isinstance(v, str) else v)

    # Sync existing Main Campus without creating duplicates
    main_campus = (
        db.query(Campus)
        .filter(Campus.university_id == uni.id, Campus.name == "Main Campus")
        .first()
    )
    if main_campus:
        main_campus.address = uni.main_address
        main_campus.city = uni.city
        main_campus.province = uni.province
        main_campus.contact_number = uni.contact_number
        main_campus.contact_email = uni.contact_email
        main_campus.status = uni.status
    elif uni.main_address:
        db.add(
            Campus(
                university_id=uni.id,
                name="Main Campus",
                address=uni.main_address,
                city=uni.city,
                province=uni.province,
                contact_number=uni.contact_number,
                contact_email=uni.contact_email,
                status=uni.status,
            )
        )

    db.commit()
    db.refresh(uni)
    return {
        "id": uni.id,
        "name": uni.name,
        "city": uni.city,
        "province": uni.province,
        "country": uni.country,
        "university_type": uni.university_type,
        "established_year": uni.established_year,
        "status": uni.status,
        "short_description": uni.short_description,
        "full_description": uni.full_description,
        "website": uni.website,
        "contact_email": uni.contact_email,
        "contact_number": uni.contact_number,
        "main_address": uni.main_address,
    }


class AdminCampusCreate(BaseModel):
    university_id: int
    name: str = Field(..., min_length=2, max_length=200)
    short_description: Optional[str] = Field(default=None, max_length=300)
    detailed_description: Optional[str] = None
    address: Optional[str] = Field(default=None, max_length=300)
    city: str = Field(..., min_length=2, max_length=100)
    province: Optional[str] = Field(default=None, max_length=100)
    contact_number: Optional[str] = Field(default=None, max_length=40)
    contact_email: Optional[str] = Field(default=None, max_length=160)
    status: Literal["active", "inactive"] = "active"


@router.get("/campuses")
def list_admin_campuses(
    university_id: Optional[int] = None,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(Campus)
    if university_id:
        q = q.filter(Campus.university_id == university_id)
    return [
        {
            "id": c.id,
            "university_id": c.university_id,
            "name": c.name,
            "short_description": c.short_description,
            "detailed_description": c.detailed_description,
            "address": c.address,
            "city": c.city,
            "province": c.province,
            "contact_number": c.contact_number,
            "contact_email": c.contact_email,
            "status": c.status,
        }
        for c in q.order_by(Campus.name.asc()).all()
    ]


@router.post("/campuses", status_code=status.HTTP_201_CREATED)
def create_admin_campus(
    payload: AdminCampusCreate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not db.get(University, payload.university_id):
        raise HTTPException(status_code=404, detail="Parent university not found")
    campus = Campus(**payload.model_dump())
    db.add(campus)
    db.commit()
    db.refresh(campus)
    return {"id": campus.id, "name": campus.name, "university_id": campus.university_id, "status": campus.status}


@router.patch("/campuses/{campus_id}")
def update_admin_campus(
    campus_id: int,
    payload: dict,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    campus = db.get(Campus, campus_id)
    if not campus:
        raise HTTPException(status_code=404, detail="Campus not found")
    allowed = {
        "name", "short_description", "detailed_description", "address",
        "city", "province", "contact_number", "contact_email", "status",
    }
    for k, v in payload.items():
        if k in allowed:
            setattr(campus, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    db.refresh(campus)
    return {"id": campus.id, "name": campus.name, "status": campus.status}


@router.delete("/campuses/{campus_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_campus(
    campus_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    campus = db.get(Campus, campus_id)
    if not campus:
        raise HTTPException(status_code=404, detail="Campus not found")
    db.delete(campus)
    db.commit()


class AdminFacultyCreate(BaseModel):
    university_id: int
    campus_id: Optional[int] = None
    name: str = Field(..., min_length=2, max_length=200)
    description: Optional[str] = None


@router.get("/faculties")
def list_admin_faculties(
    university_id: Optional[int] = None,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(Faculty)
    if university_id:
        q = q.filter(Faculty.university_id == university_id)
    return [
        {"id": f.id, "university_id": f.university_id, "campus_id": f.campus_id, "name": f.name, "description": f.description}
        for f in q.order_by(Faculty.name.asc()).all()
    ]


@router.post("/faculties", status_code=status.HTTP_201_CREATED)
def create_admin_faculty(
    payload: AdminFacultyCreate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    faculty = Faculty(**payload.model_dump())
    db.add(faculty)
    db.commit()
    db.refresh(faculty)
    return {"id": faculty.id, "name": faculty.name}


@router.patch("/faculties/{faculty_id}")
def update_admin_faculty(
    faculty_id: int,
    payload: dict,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    faculty = db.get(Faculty, faculty_id)
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    for k in ("name", "description", "campus_id"):
        if k in payload:
            v = payload[k]
            setattr(faculty, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    db.refresh(faculty)
    return {"id": faculty.id, "name": faculty.name}


@router.delete("/faculties/{faculty_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_faculty(
    faculty_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    faculty = db.get(Faculty, faculty_id)
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    db.delete(faculty)
    db.commit()


class AdminDepartmentCreate(BaseModel):
    university_id: int
    campus_id: Optional[int] = None
    faculty_id: Optional[int] = None
    name: str = Field(..., min_length=2, max_length=200)
    discipline: Optional[str] = Field(default=None, max_length=160)


@router.get("/departments")
def list_admin_departments(
    university_id: Optional[int] = None,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(Department)
    if university_id:
        q = q.filter(Department.university_id == university_id)
    return [
        {
            "id": d.id,
            "university_id": d.university_id,
            "campus_id": d.campus_id,
            "faculty_id": d.faculty_id,
            "name": d.name,
            "discipline": d.discipline,
        }
        for d in q.order_by(Department.name.asc()).all()
    ]


@router.post("/departments", status_code=status.HTTP_201_CREATED)
def create_admin_department(
    payload: AdminDepartmentCreate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    dept = Department(**payload.model_dump())
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return {"id": dept.id, "name": dept.name}


@router.patch("/departments/{department_id}")
def update_admin_department(
    department_id: int,
    payload: dict,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    dept = db.get(Department, department_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    for k in ("name", "discipline", "campus_id", "faculty_id"):
        if k in payload:
            v = payload[k]
            setattr(dept, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    db.refresh(dept)
    return {"id": dept.id, "name": dept.name, "discipline": dept.discipline}


@router.delete("/departments/{department_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_department(
    department_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    dept = db.get(Department, department_id)
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    db.delete(dept)
    db.commit()


class AdminDegreeProgramCreate(BaseModel):
    university_id: int
    campus_id: Optional[int] = None
    department_id: int
    name: str = Field(..., min_length=2, max_length=200)
    level: str = Field(default="BS", max_length=40)


@router.get("/degree-programs")
def list_admin_degree_programs(
    university_id: Optional[int] = None,
    department_id: Optional[int] = None,
    admin_user: User = Depends(require_admin),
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


@router.post("/degree-programs", status_code=status.HTTP_201_CREATED)
def create_admin_degree_program(
    payload: AdminDegreeProgramCreate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    prog = DegreeProgram(**payload.model_dump())
    db.add(prog)
    db.commit()
    db.refresh(prog)
    return {"id": prog.id, "name": prog.name, "level": prog.level}


@router.patch("/degree-programs/{program_id}")
def update_admin_degree_program(
    program_id: int,
    payload: dict,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    prog = db.get(DegreeProgram, program_id)
    if not prog:
        raise HTTPException(status_code=404, detail="Degree program not found")
    for k in ("name", "level", "campus_id", "department_id"):
        if k in payload:
            v = payload[k]
            setattr(prog, k, v.strip() if isinstance(v, str) else v)
    db.commit()
    db.refresh(prog)
    return {"id": prog.id, "name": prog.name, "level": prog.level}


@router.delete("/degree-programs/{program_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_degree_program(
    program_id: int,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    prog = db.get(DegreeProgram, program_id)
    if not prog:
        raise HTTPException(status_code=404, detail="Degree program not found")
    db.delete(prog)
    db.commit()


class AdminCredentialsUpdate(BaseModel):
    current_password: str
    new_email: Optional[str] = None
    new_password: Optional[str] = Field(default=None, min_length=8)


@router.patch("/account/credentials")
def update_admin_credentials(
    payload: AdminCredentialsUpdate,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not admin_user.password_hash or not verify_password(payload.current_password, admin_user.password_hash):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    if payload.new_email:
        admin_user.email = payload.new_email.strip().lower()
    if payload.new_password:
        admin_user.password_hash = hash_password(payload.new_password)
    db.commit()
    return {"message": "Admin credentials updated", "email": admin_user.email}
