from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class UniversityMini(BaseModel):
    id: int
    name: str
    city: str

    model_config = {"from_attributes": True}


class DepartmentMini(BaseModel):
    id: int
    name: str

    model_config = {"from_attributes": True}


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=160)
    phone_number: Optional[str] = Field(default=None, max_length=30)
    university_id: Optional[int] = None
    university_name: Optional[str] = Field(default=None, max_length=200)
    university_city: Optional[str] = Field(default=None, max_length=100)
    department_id: Optional[int] = None
    department_name: Optional[str] = Field(default=None, max_length=200)
    degree_program: Optional[str] = Field(default=None, max_length=160)
    semester: Optional[int] = Field(default=None, ge=1, le=8)
    section: Optional[str] = Field(default=None, max_length=20)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class GoogleLoginRequest(BaseModel):
    id_token: str = Field(..., min_length=10)


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=160)
    phone_number: Optional[str] = Field(default=None, max_length=30)
    avatar_url: Optional[str] = Field(default=None, max_length=500)
    university_id: Optional[int] = None
    university_name: Optional[str] = Field(default=None, max_length=200)
    university_city: Optional[str] = Field(default=None, max_length=100)
    department_id: Optional[int] = None
    department_name: Optional[str] = Field(default=None, max_length=200)
    degree_program: Optional[str] = Field(default=None, max_length=160)
    semester: Optional[int] = Field(default=None, ge=1, le=8)
    section: Optional[str] = Field(default=None, max_length=20)
    bio: Optional[str] = Field(default=None, max_length=2000)
    skills: Optional[str] = Field(default=None, max_length=500)
    github_url: Optional[str] = Field(default=None, max_length=500)
    linkedin_url: Optional[str] = Field(default=None, max_length=500)
    portfolio_url: Optional[str] = Field(default=None, max_length=500)


class UserMeResponse(BaseModel):
    id: int
    email: EmailStr
    auth_provider: str
    full_name: str
    phone_number: Optional[str] = None
    avatar_url: Optional[str] = None
    university_id: Optional[int] = None
    department_id: Optional[int] = None
    university: Optional[UniversityMini] = None
    department: Optional[DepartmentMini] = None
    degree_program: Optional[str] = None
    semester: Optional[int] = None
    section: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    is_university_email_verified: bool
    profile_view_count: int = 0
    role: str
    profile_completed: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class PublicStudentSummary(BaseModel):
    id: int
    full_name: str
    avatar_url: Optional[str] = None
    university: Optional[UniversityMini] = None
    department: Optional[DepartmentMini] = None
    degree_program: Optional[str] = None
    semester: Optional[int] = None
    section: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[str] = None
    is_university_email_verified: bool
    profile_view_count: int = 0

    model_config = {"from_attributes": True}


class PublicStudentDetail(PublicStudentSummary):
    bio: Optional[str] = None
    skills: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    created_at: datetime
    projects: List[dict] = []
