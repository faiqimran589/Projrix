from datetime import datetime
from typing import List, Literal, Optional
from pydantic import BaseModel, Field

from app.schemas.auth import DepartmentMini, PublicStudentSummary, UniversityMini

ProjectStatus = Literal["idea", "in_progress", "completed"]
ProjectCategory = str


class TechnologyOut(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class ProjectImageIn(BaseModel):
    url: str = Field(..., min_length=1, max_length=500)
    caption: Optional[str] = Field(default=None, max_length=200)
    position: int = Field(default=0, ge=0, le=20)


class ProjectImageOut(ProjectImageIn):
    id: int
    project_id: int

    model_config = {"from_attributes": True}


class ProjectContributorIn(BaseModel):
    user_id: Optional[int] = None
    name: str = Field(..., min_length=1, max_length=160)
    role: str = Field(..., min_length=1, max_length=120)


class ProjectContributorOut(ProjectContributorIn):
    id: int
    project_id: int

    model_config = {"from_attributes": True}


class ProjectUpdateIn(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    body: str = Field(..., min_length=2, max_length=5000)
    image_url: Optional[str] = Field(default=None, max_length=500)


class ProjectUpdateOut(ProjectUpdateIn):
    id: int
    project_id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ProjectCreateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    short_description: str = Field(..., min_length=10, max_length=160)
    description: str = Field(..., min_length=20, max_length=15000)
    problem_statement: Optional[str] = Field(default=None, max_length=5000)
    objectives: Optional[str] = Field(default=None, max_length=5000)
    challenges: Optional[str] = Field(default=None, max_length=5000)
    learnings: Optional[str] = Field(default=None, max_length=5000)
    status: ProjectStatus = "in_progress"
    category: str = Field(default="Other", min_length=2, max_length=80)
    university_id: Optional[int] = None
    university_name: Optional[str] = Field(default=None, max_length=200)
    university_city: Optional[str] = Field(default=None, max_length=100)
    department_id: Optional[int] = None
    department_name: Optional[str] = Field(default=None, max_length=200)
    degree_program: str = Field(..., min_length=2, max_length=160)
    semester: int = Field(..., ge=1, le=8)
    section: Optional[str] = Field(default=None, max_length=20)
    github_url: Optional[str] = Field(default=None, max_length=500)
    demo_video_url: Optional[str] = Field(default=None, max_length=500)
    technologies: List[str] = Field(default_factory=list, max_length=15)
    images: List[ProjectImageIn] = Field(default_factory=list, max_length=5)
    contributors: List[ProjectContributorIn] = Field(default_factory=list, max_length=15)


class ProjectPatchRequest(BaseModel):
    title: Optional[str] = Field(default=None, min_length=3, max_length=200)
    short_description: Optional[str] = Field(default=None, min_length=10, max_length=160)
    description: Optional[str] = Field(default=None, min_length=20, max_length=15000)
    problem_statement: Optional[str] = Field(default=None, max_length=5000)
    objectives: Optional[str] = Field(default=None, max_length=5000)
    challenges: Optional[str] = Field(default=None, max_length=5000)
    learnings: Optional[str] = Field(default=None, max_length=5000)
    status: Optional[ProjectStatus] = None
    category: Optional[str] = Field(default=None, min_length=2, max_length=80)
    university_id: Optional[int] = None
    university_name: Optional[str] = Field(default=None, max_length=200)
    department_id: Optional[int] = None
    department_name: Optional[str] = Field(default=None, max_length=200)
    degree_program: Optional[str] = Field(default=None, min_length=2, max_length=160)
    semester: Optional[int] = Field(default=None, ge=1, le=8)
    contributors: Optional[List[dict]] = None
    section: Optional[str] = Field(default=None, max_length=20)
    github_url: Optional[str] = Field(default=None, max_length=500)
    demo_video_url: Optional[str] = Field(default=None, max_length=500)
    technologies: Optional[List[str]] = Field(default=None, max_length=15)


class ProjectListItem(BaseModel):
    id: int
    owner_id: int
    title: str
    short_description: str
    status: str
    approval_status: str = "approved"
    category: str
    degree_program: str
    semester: int
    section: Optional[str] = None
    view_count: int
    created_at: datetime
    updated_at: datetime
    university: UniversityMini
    department: DepartmentMini
    owner: PublicStudentSummary
    technologies: List[TechnologyOut] = []
    images: List[ProjectImageOut] = []
    contributors: List[ProjectContributorOut] = []

    model_config = {"from_attributes": True}


class ProjectDetailOut(ProjectListItem):
    description: str
    problem_statement: Optional[str] = None
    objectives: Optional[str] = None
    challenges: Optional[str] = None
    learnings: Optional[str] = None
    github_url: Optional[str] = None
    demo_video_url: Optional[str] = None
    updates: List[ProjectUpdateOut] = []
    is_bookmarked: bool = False


class PaginatedProjectsOut(BaseModel):
    items: List[ProjectListItem]
    total: int
    page: int
    page_size: int
    total_pages: int
