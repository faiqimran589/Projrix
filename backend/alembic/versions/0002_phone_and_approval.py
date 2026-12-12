"""Add phone_number to users and approval_status to projects

Revision ID: 0002_phone_and_approval
Revises: 0001_initial
Create Date: 2026-12-12 23:40:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_phone_and_approval"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("phone_number", sa.String(length=30), nullable=True))
    op.add_column(
        "projects",
        sa.Column(
            "approval_status",
            sa.String(length=20),
            nullable=False,
            server_default="approved",
        ),
    )
    op.create_index("ix_projects_approval_status", "projects", ["approval_status"])
    op.alter_column("projects", "category", type_=sa.String(length=80))


def downgrade() -> None:
    op.alter_column("projects", "category", type_=sa.String(length=40))
    op.drop_index("ix_projects_approval_status", table_name="projects")
    op.drop_column("projects", "approval_status")
    op.drop_column("users", "phone_number")
