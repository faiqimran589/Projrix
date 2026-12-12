from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field


class ReportCreateRequest(BaseModel):
    reason: str = Field(..., min_length=3, max_length=120)
    details: Optional[str] = Field(default=None, max_length=2000)


class ReportPatchRequest(BaseModel):
    status: Literal["open", "resolved", "dismissed"]
    remove_project: bool = False


class ReportOut(BaseModel):
    id: int
    project_id: int
    project_title: str
    reporter_id: int
    reporter_name: str
    reporter_email: str
    reason: str
    details: Optional[str] = None
    status: str
    created_at: datetime
