from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models import Bookmark, Project, User
from app.schemas import ProjectListItem

router = APIRouter(tags=["bookmarks"])


@router.post("/projects/{project_id}/bookmark", status_code=status.HTTP_201_CREATED)
def bookmark_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not db.get(Project, project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    existing = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id, Bookmark.project_id == project_id)
        .first()
    )
    if not existing:
        db.add(Bookmark(user_id=current_user.id, project_id=project_id))
        db.commit()
    return {"bookmarked": True}


@router.delete("/projects/{project_id}/bookmark")
def unbookmark_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing = (
        db.query(Bookmark)
        .filter(Bookmark.user_id == current_user.id, Bookmark.project_id == project_id)
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
    return {"bookmarked": False}


@router.get("/bookmarks", response_model=List[ProjectListItem])
def list_bookmarks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    projects = (
        db.query(Project)
        .join(Bookmark, Bookmark.project_id == Project.id)
        .options(
            joinedload(Project.university),
            joinedload(Project.department),
            joinedload(Project.owner).joinedload(User.university),
            joinedload(Project.owner).joinedload(User.department),
            joinedload(Project.technologies),
            joinedload(Project.images),
            joinedload(Project.contributors),
        )
        .filter(Bookmark.user_id == current_user.id)
        .order_by(Bookmark.created_at.desc())
        .all()
    )
    return [ProjectListItem.model_validate(p) for p in projects]
