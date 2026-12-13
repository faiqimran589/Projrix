from typing import List, Optional
from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class University(Base):
    __tablename__ = "universities"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), unique=True, nullable=False, index=True)
    short_description: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    full_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    website: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    contact_email: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    contact_number: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    main_address: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    city: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    province: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    country: Mapped[str] = mapped_column(String(100), nullable=False, default="Pakistan")
    university_type: Mapped[str] = mapped_column(String(30), nullable=False, default="Public")
    established_year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active", index=True)
    email_domain: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)

    campuses: Mapped[List["Campus"]] = relationship(
        "Campus", back_populates="university", cascade="all, delete-orphan"
    )
    faculties: Mapped[List["Faculty"]] = relationship(
        "Faculty", back_populates="university", cascade="all, delete-orphan"
    )
    departments: Mapped[List["Department"]] = relationship(
        "Department", back_populates="university", cascade="all, delete-orphan"
    )
    degree_programs: Mapped[List["DegreeProgram"]] = relationship(
        "DegreeProgram", back_populates="university", cascade="all, delete-orphan"
    )
    users: Mapped[List["User"]] = relationship("User", back_populates="university")
    projects: Mapped[List["Project"]] = relationship("Project", back_populates="university")


class Campus(Base):
    __tablename__ = "campuses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    university_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("universities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    short_description: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    detailed_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    address: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    province: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    contact_number: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    contact_email: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active", index=True)

    university: Mapped["University"] = relationship("University", back_populates="campuses")
    faculties: Mapped[List["Faculty"]] = relationship("Faculty", back_populates="campus")
    departments: Mapped[List["Department"]] = relationship("Department", back_populates="campus")
    degree_programs: Mapped[List["DegreeProgram"]] = relationship("DegreeProgram", back_populates="campus")


class Faculty(Base):
    __tablename__ = "faculties"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    university_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("universities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    campus_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("campuses.id", ondelete="SET NULL"), nullable=True, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    university: Mapped["University"] = relationship("University", back_populates="faculties")
    campus: Mapped[Optional["Campus"]] = relationship("Campus", back_populates="faculties")
    departments: Mapped[List["Department"]] = relationship("Department", back_populates="faculty")


class Department(Base):
    __tablename__ = "departments"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    discipline: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    university_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("universities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    campus_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("campuses.id", ondelete="SET NULL"), nullable=True, index=True
    )
    faculty_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("faculties.id", ondelete="SET NULL"), nullable=True, index=True
    )

    university: Mapped["University"] = relationship("University", back_populates="departments")
    campus: Mapped[Optional["Campus"]] = relationship("Campus", back_populates="departments")
    faculty: Mapped[Optional["Faculty"]] = relationship("Faculty", back_populates="departments")
    degree_programs: Mapped[List["DegreeProgram"]] = relationship(
        "DegreeProgram", back_populates="department", cascade="all, delete-orphan"
    )
    users: Mapped[List["User"]] = relationship("User", back_populates="department")
    projects: Mapped[List["Project"]] = relationship("Project", back_populates="department")


class DegreeProgram(Base):
    __tablename__ = "degree_programs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    university_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("universities.id", ondelete="CASCADE"), nullable=False, index=True
    )
    campus_id: Mapped[Optional[int]] = mapped_column(
        Integer, ForeignKey("campuses.id", ondelete="SET NULL"), nullable=True, index=True
    )
    department_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("departments.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    level: Mapped[str] = mapped_column(String(40), nullable=False, default="BS")

    university: Mapped["University"] = relationship("University", back_populates="degree_programs")
    campus: Mapped[Optional["Campus"]] = relationship("Campus", back_populates="degree_programs")
    department: Mapped["Department"] = relationship("Department", back_populates="degree_programs")
