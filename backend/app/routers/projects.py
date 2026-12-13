import hashlib
import math
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_current_user, get_current_user_optional
from app.core.rate_limit import limiter
from app.db.session import get_db
from app.models import (
    Bookmark,
    Department,
    Project,
    ProjectContributor,
    ProjectImage,
    ProjectUpdate,
    ProjectView,
    Technology,
    University,
    User,
)
from app.schemas import (
    PaginatedProjectsOut,
    ProjectContributorIn,
    ProjectContributorOut,
    ProjectCreateRequest,
    ProjectDetailOut,
    ProjectImageIn,
    ProjectImageOut,
    ProjectListItem,
    ProjectPatchRequest,
    ProjectUpdateIn,
    ProjectUpdateOut,
)
from app.services.university_resolver import resolve_university_and_department

router = APIRouter(prefix="/projects", tags=["projects"])


def _base_project_query(db: Session):
    return db.query(Project).options(
        joinedload(Project.university),
        joinedload(Project.department),
        joinedload(Project.owner).joinedload(User.university),
        joinedload(Project.owner).joinedload(User.department),
        joinedload(Project.technologies),
        joinedload(Project.images),
        joinedload(Project.contributors),
    )


def _sync_technologies(db: Session, project: Project, tech_names: List[str]) -> None:
    cleaned = []
    seen = set()
    for raw in tech_names:
        name = raw.strip()
        if not name or name.lower() in seen:
            continue
        seen.add(name.lower())
        cleaned.append(name[:80])

    tech_objs = []
    for name in cleaned:
        tech = db.query(Technology).filter(Technology.name.ilike(name)).first()
        if not tech:
            tech = Technology(name=name)
            db.add(tech)
            db.flush()
        tech_objs.append(tech)
    project.technologies = tech_objs


def _require_project_owner(project: Optional[Project], user: User) -> Project:
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if project.owner_id != user.id and user.role != "admin":
        raise HTTPException(status_code=403, detail="You can only modify your own projects")
    return project


@router.get("", response_model=PaginatedProjectsOut)
def list_projects(
    q: Optional[str] = Query(default=None, max_length=120),
    university_id: Optional[int] = None,
    department_id: Optional[int] = None,
    degree_program: Optional[str] = None,
    semester: Optional[int] = Query(default=None, ge=1, le=8),
    section: Optional[str] = None,
    status_filter: Optional[str] = Query(default=None, alias="status"),
    category: Optional[str] = None,
    technology: Optional[str] = None,
    sort: str = Query(default="latest", pattern="^(latest|oldest|most_viewed)$"),
    exclude_university_id: Optional[int] = None,
    owner_id: Optional[int] = None,
    featured: Optional[bool] = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=12, ge=1, le=48),
    db: Session = Depends(get_db),
):
    query = _base_project_query(db).filter(Project.approval_status == "approved")
    if featured is True:
        query = query.filter(Project.is_featured.is_(True))

    if q:
        term = f"%{q.strip()}%"
        query = (
            query.outerjoin(Project.university)
            .outerjoin(Project.technologies)
            .filter(
                or_(
                    Project.title.ilike(term),
                    Project.short_description.ilike(term),
                    Project.description.ilike(term),
                    Project.category.ilike(term),
                    Project.degree_program.ilike(term),
                    University.name.ilike(term),
                    Technology.name.ilike(term),
                )
            )
        )
    if university_id is not None:
        query = query.filter(Project.university_id == university_id)
    if department_id is not None:
        query = query.filter(Project.department_id == department_id)
    if degree_program:
        query = query.filter(Project.degree_program.ilike(f"%{degree_program.strip()}%"))
    if semester is not None:
        query = query.filter(Project.semester == semester)
    if section:
        query = query.filter(Project.section.ilike(section.strip()))
    if status_filter:
        query = query.filter(Project.status == status_filter)
    if category:
        query = query.filter(Project.category == category)
    if exclude_university_id is not None:
        query = query.filter(Project.university_id != exclude_university_id)
    if owner_id is not None:
        query = query.filter(Project.owner_id == owner_id)
    if technology:
        query = query.join(Project.technologies).filter(Technology.name.ilike(technology.strip()))

    if sort == "oldest":
        query = query.order_by(Project.created_at.asc())
    elif sort == "most_viewed":
        query = query.order_by(Project.view_count.desc(), Project.created_at.desc())
    else:
        query = query.order_by(Project.created_at.desc())

    total = query.distinct().count()
    items = (
        query.distinct()
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    total_pages = max(1, math.ceil(total / page_size))

    return PaginatedProjectsOut(
        items=[ProjectListItem.model_validate(p) for p in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/mine", response_model=List[ProjectListItem])
def get_my_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    items = (
        _base_project_query(db)
        .filter(
            or_(
                Project.owner_id == current_user.id,
                Project.id.in_(
                    db.query(ProjectContributor.project_id).filter(
                        ProjectContributor.user_id == current_user.id
                    )
                ),
            )
        )
        .order_by(Project.created_at.desc())
        .all()
    )
    return [ProjectListItem.model_validate(p) for p in items]


@router.get("/{project_id}", response_model=ProjectDetailOut)
def get_project_detail(
    project_id: int,
    request: Request,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    project = (
        _base_project_query(db)
        .options(joinedload(Project.updates))
        .filter(Project.id == project_id)
        .first()
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Record at most one unique view per authenticated user or anonymous visitor
    try:
        with db.begin_nested():
            if current_user:
                db.add(ProjectView(project_id=project.id, user_id=current_user.id))
            else:
                ip = request.client.host if request.client else "unknown"
                ua = request.headers.get("user-agent", "")
                vkey = hashlib.sha256(f"{ip}:{ua}".encode("utf-8")).hexdigest()[:64]
                db.add(ProjectView(project_id=project.id, visitor_key=vkey))
            db.flush()
        project.view_count += 1
        db.commit()
        db.refresh(project)
    except (IntegrityError, SQLAlchemyError):
        pass

    is_bookmarked = False
    if current_user:
        is_bookmarked = (
            db.query(Bookmark)
            .filter(Bookmark.user_id == current_user.id, Bookmark.project_id == project.id)
            .first()
            is not None
        )

    out = ProjectDetailOut.model_validate(project)
    out.is_bookmarked = is_bookmarked
    return out


@router.get("/{project_id}/similar", response_model=List[ProjectListItem])
def get_similar_projects(project_id: int, db: Session = Depends(get_db)):
    target = (
        db.query(Project)
        .options(joinedload(Project.technologies))
        .filter(Project.id == project_id)
        .first()
    )
    if not target:
        raise HTTPException(status_code=404, detail="Project not found")

    target_tech_ids = {t.id for t in target.technologies}
    candidates = (
        _base_project_query(db)
        .filter(Project.id != project_id)
        .limit(80)
        .all()
    )

    scored = []
    for cand in candidates:
        cand_tech_ids = {t.id for t in cand.technologies}
        overlap = len(target_tech_ids & cand_tech_ids)
        score = overlap * 3 + (2 if cand.category == target.category else 0) + (1 if cand.semester == target.semester else 0)
        if score > 0:
            scored.append((score, cand.view_count, cand))

    scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
    top = [item[2] for item in scored[:3]]
    if len(top) < 3:
        existing_ids = {p.id for p in top} | {project_id}
        for cand in candidates:
            if cand.id not in existing_ids:
                top.append(cand)
                existing_ids.add(cand.id)
            if len(top) == 3:
                break

    return [ProjectListItem.model_validate(p) for p in top]


@router.post("", response_model=ProjectDetailOut, status_code=status.HTTP_201_CREATED)
@limiter.limit("20/minute")
def create_project(
    request: Request,
    payload: ProjectCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resolved_uni_id, resolved_dept_id = resolve_university_and_department(
        db,
        university_id=payload.university_id,
        university_name=payload.university_name,
        university_city=payload.university_city,
        department_id=payload.department_id,
        department_name=payload.department_name,
    )
    if not resolved_uni_id or not resolved_dept_id:
        raise HTTPException(status_code=400, detail="University and department are required")

    project = Project(
        owner_id=current_user.id,
        title=payload.title.strip(),
        short_description=payload.short_description.strip(),
        description=payload.description.strip(),
        problem_statement=payload.problem_statement.strip() if payload.problem_statement else None,
        objectives=payload.objectives.strip() if payload.objectives else None,
        challenges=payload.challenges.strip() if payload.challenges else None,
        learnings=payload.learnings.strip() if payload.learnings else None,
        status=payload.status,
        approval_status="approved",
        category=payload.category,
        university_id=resolved_uni_id,
        department_id=resolved_dept_id,
        degree_program=payload.degree_program.strip(),
        semester=payload.semester,
        section=payload.section.strip() if payload.section else None,
        github_url=payload.github_url.strip() if payload.github_url else None,
        demo_video_url=payload.demo_video_url.strip() if payload.demo_video_url else None,
    )
    db.add(project)
    db.flush()

    if payload.technologies:
        _sync_technologies(db, project, payload.technologies)

    for idx, img in enumerate(payload.images[:5]):
        db.add(
            ProjectImage(
                project_id=project.id,
                url=img.url.strip(),
                caption=img.caption.strip() if img.caption else None,
                position=img.position if img.position is not None else idx,
            )
        )

    for contrib in payload.contributors:
        db.add(
            ProjectContributor(
                project_id=project.id,
                user_id=contrib.user_id,
                name=contrib.name.strip(),
                role=contrib.role.strip(),
            )
        )

    db.commit()
    loaded = (
        _base_project_query(db)
        .options(joinedload(Project.updates))
        .filter(Project.id == project.id)
        .first()
    )
    return ProjectDetailOut.model_validate(loaded)


@router.put("/{project_id}", response_model=ProjectDetailOut)
@limiter.limit("30/minute")
def update_project(
    request: Request,
    project_id: int,
    payload: ProjectPatchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = _require_project_owner(db.get(Project, project_id), current_user)
    data = payload.model_dump(exclude_unset=True)
    uni_name = data.pop("university_name", None)
    dept_name = data.pop("department_name", None)

    resolved_uni_id, resolved_dept_id = resolve_university_and_department(
        db,
        university_id=data.get("university_id"),
        university_name=uni_name,
        department_id=data.get("department_id"),
        department_name=dept_name,
    )
    if resolved_uni_id is not None:
        data["university_id"] = resolved_uni_id
    if resolved_dept_id is not None:
        data["department_id"] = resolved_dept_id

    techs = data.pop("technologies", None)
    contribs = data.pop("contributors", None)
    for key, val in data.items():
        if isinstance(val, str):
            val = val.strip() or None
        setattr(project, key, val)

    if contribs is not None:
        db.query(ProjectContributor).filter(ProjectContributor.project_id == project.id).delete(
            synchronize_session=False
        )
        db.flush()
        for c in contribs:
            raw_uid = c.get("user_id")
            uid = int(raw_uid) if raw_uid not in (None, "", 0) else None
            name = (c.get("name") or "").strip()
            if not name:
                continue
            db.add(
                ProjectContributor(
                    project_id=project.id,
                    user_id=uid,
                    name=name,
                    role=(c.get("role") or "").strip(),
                )
            )

    if techs is not None:
        _sync_technologies(db, project, techs)

    db.commit()
    loaded = (
        _base_project_query(db)
        .options(joinedload(Project.updates))
        .filter(Project.id == project.id)
        .first()
    )
    return ProjectDetailOut.model_validate(loaded)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
@limiter.limit("20/minute")
def delete_project(
    request: Request,
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = _require_project_owner(db.get(Project, project_id), current_user)
    db.delete(project)
    db.commit()


# --- Images ---
@router.post("/{project_id}/images", response_model=ProjectImageOut, status_code=status.HTTP_201_CREATED)
def add_project_image(
    project_id: int,
    payload: ProjectImageIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = _require_project_owner(db.get(Project, project_id), current_user)
    if len(project.images) >= 5:
        raise HTTPException(status_code=400, detail="Maximum 5 images allowed per project")
    img = ProjectImage(
        project_id=project.id,
        url=payload.url.strip(),
        caption=payload.caption.strip() if payload.caption else None,
        position=payload.position,
    )
    db.add(img)
    db.commit()
    db.refresh(img)
    return img


@router.delete("/{project_id}/images/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project_image(
    project_id: int,
    image_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _require_project_owner(db.get(Project, project_id), current_user)
    img = db.get(ProjectImage, image_id)
    if not img or img.project_id != project_id:
        raise HTTPException(status_code=404, detail="Image not found")
    db.delete(img)
    db.commit()


# --- Contributors ---
@router.post("/{project_id}/contributors", response_model=ProjectContributorOut, status_code=status.HTTP_201_CREATED)
def add_project_contributor(
    project_id: int,
    payload: ProjectContributorIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _require_project_owner(db.get(Project, project_id), current_user)
    contrib = ProjectContributor(
        project_id=project_id,
        user_id=payload.user_id,
        name=payload.name.strip(),
        role=payload.role.strip(),
    )
    db.add(contrib)
    db.commit()
    db.refresh(contrib)
    return contrib


@router.delete("/{project_id}/contributors/{contributor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project_contributor(
    project_id: int,
    contributor_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _require_project_owner(db.get(Project, project_id), current_user)
    contrib = db.get(ProjectContributor, contributor_id)
    if not contrib or contrib.project_id != project_id:
        raise HTTPException(status_code=404, detail="Contributor not found")
    db.delete(contrib)
    db.commit()


# --- Updates Timeline ---
@router.post("/{project_id}/updates", response_model=ProjectUpdateOut, status_code=status.HTTP_201_CREATED)
def add_project_update(
    project_id: int,
    payload: ProjectUpdateIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _require_project_owner(db.get(Project, project_id), current_user)
    upd = ProjectUpdate(
        project_id=project_id,
        title=payload.title.strip(),
        body=payload.body.strip(),
        image_url=payload.image_url.strip() if payload.image_url else None,
    )
    db.add(upd)
    db.commit()
    db.refresh(upd)
    return upd


@router.delete("/{project_id}/updates/{update_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project_update(
    project_id: int,
    update_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _require_project_owner(db.get(Project, project_id), current_user)
    upd = db.get(ProjectUpdate, update_id)
    if not upd or upd.project_id != project_id:
        raise HTTPException(status_code=404, detail="Update not found")
    db.delete(upd)
    db.commit()
