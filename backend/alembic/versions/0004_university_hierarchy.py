"""Add campuses, faculties, degree_programs, and extended university/department fields

Revision ID: 0004_university_hierarchy
Revises: 0003_block_featured_profile_views
Create Date: 2026-12-13 17:45:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004_university_hierarchy"
down_revision: Union[str, None] = "0003_block_featured_profile_views"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("universities", sa.Column("short_description", sa.String(length=300), nullable=True))
    op.add_column("universities", sa.Column("full_description", sa.Text(), nullable=True))
    op.add_column("universities", sa.Column("website", sa.String(length=300), nullable=True))
    op.add_column("universities", sa.Column("contact_email", sa.String(length=160), nullable=True))
    op.add_column("universities", sa.Column("contact_number", sa.String(length=40), nullable=True))
    op.add_column("universities", sa.Column("main_address", sa.String(length=300), nullable=True))
    op.add_column("universities", sa.Column("province", sa.String(length=100), nullable=True))
    op.add_column("universities", sa.Column("country", sa.String(length=100), nullable=False, server_default="Pakistan"))
    op.add_column("universities", sa.Column("university_type", sa.String(length=30), nullable=False, server_default="Public"))
    op.add_column("universities", sa.Column("established_year", sa.Integer(), nullable=True))
    op.add_column("universities", sa.Column("status", sa.String(length=20), nullable=False, server_default="active"))
    op.create_index("ix_universities_status", "universities", ["status"])

    op.create_table(
        "campuses",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("university_id", sa.Integer(), sa.ForeignKey("universities.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("short_description", sa.String(length=300), nullable=True),
        sa.Column("detailed_description", sa.Text(), nullable=True),
        sa.Column("address", sa.String(length=300), nullable=True),
        sa.Column("city", sa.String(length=100), nullable=False),
        sa.Column("province", sa.String(length=100), nullable=True),
        sa.Column("contact_number", sa.String(length=40), nullable=True),
        sa.Column("contact_email", sa.String(length=160), nullable=True),
        sa.Column("status", sa.String(length=20), nullable=False, server_default="active"),
    )
    op.create_index("ix_campuses_university_id", "campuses", ["university_id"])
    op.create_index("ix_campuses_status", "campuses", ["status"])

    op.create_table(
        "faculties",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("university_id", sa.Integer(), sa.ForeignKey("universities.id", ondelete="CASCADE"), nullable=False),
        sa.Column("campus_id", sa.Integer(), sa.ForeignKey("campuses.id", ondelete="SET NULL"), nullable=True),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
    )
    op.create_index("ix_faculties_university_id", "faculties", ["university_id"])

    op.add_column("departments", sa.Column("discipline", sa.String(length=160), nullable=True))
    op.add_column("departments", sa.Column("campus_id", sa.Integer(), sa.ForeignKey("campuses.id", ondelete="SET NULL"), nullable=True))
    op.add_column("departments", sa.Column("faculty_id", sa.Integer(), sa.ForeignKey("faculties.id", ondelete="SET NULL"), nullable=True))

    op.create_table(
        "degree_programs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("university_id", sa.Integer(), sa.ForeignKey("universities.id", ondelete="CASCADE"), nullable=False),
        sa.Column("campus_id", sa.Integer(), sa.ForeignKey("campuses.id", ondelete="SET NULL"), nullable=True),
        sa.Column("department_id", sa.Integer(), sa.ForeignKey("departments.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("level", sa.String(length=40), nullable=False, server_default="BS"),
    )
    op.create_index("ix_degree_programs_university_id", "degree_programs", ["university_id"])
    op.create_index("ix_degree_programs_department_id", "degree_programs", ["department_id"])


def downgrade() -> None:
    op.drop_table("degree_programs")
    op.drop_column("departments", "faculty_id")
    op.drop_column("departments", "campus_id")
    op.drop_column("departments", "discipline")
    op.drop_table("faculties")
    op.drop_table("campuses")
    op.drop_index("ix_universities_status", table_name="universities")
    for col in [
        "status", "established_year", "university_type", "country",
        "province", "main_address", "contact_number", "contact_email",
        "website", "full_description", "short_description",
    ]:
        op.drop_column("universities", col)
