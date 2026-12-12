from typing import List, Optional
from pydantic import BaseModel


class DepartmentOut(BaseModel):
    id: int
    name: str
    university_id: int

    model_config = {"from_attributes": True}


class UniversityOut(BaseModel):
    id: int
    name: str
    city: str
    email_domain: Optional[str] = None
    project_count: int = 0
    student_count: int = 0
    department_count: int = 0

    model_config = {"from_attributes": True}


class UniversityDetailOut(UniversityOut):
    departments: List[DepartmentOut] = []
