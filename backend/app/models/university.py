from typing import List, Optional
from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class University(Base):
    __tablename__ = "universities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), unique=True, nullable=False, index=True)
    city: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    email_domain: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)

    departments: Mapped[List["Department"]] = relationship(
        "Department", back_populates="university", cascade="all, delete-orphan"
    )
    users: Mapped[List["User"]] = relationship("User", back_populates="university")
    projects: Mapped[List["Project"]] = relationship("Project", back_populates="university")


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    university_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("universities.id", ondelete="CASCADE"), nullable=False, index=True
    )

    university: Mapped["University"] = relationship("University", back_populates="departments")
    users: Mapped[List["User"]] = relationship("User", back_populates="department")
    projects: Mapped[List["Project"]] = relationship("Project", back_populates="department")
