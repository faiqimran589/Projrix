from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.rate_limit import limiter
from app.db.session import get_db
from app.models import Project, Report, User
from app.schemas import ReportCreateRequest

router = APIRouter(tags=["reports"])


@router.post("/projects/{project_id}/report", status_code=status.HTTP_201_CREATED)
@limiter.limit("10/minute")
def report_project(
    request: Request,
    project_id: int,
    payload: ReportCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not db.get(Project, project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    report = Report(
        project_id=project_id,
        reporter_id=current_user.id,
        reason=payload.reason.strip(),
        details=payload.details.strip() if payload.details else None,
        status="open",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return {"id": report.id, "status": report.status, "message": "Report submitted"}
