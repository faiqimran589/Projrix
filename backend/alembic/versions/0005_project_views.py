"""Add project_views table for unique per-user/visitor project view counting

Revision ID: 0005_project_views
Revises: 0004_university_hierarchy
Create Date: 2026-12-13 21:25:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0005_project_views"
down_revision: Union[str, None] = "0004_university_hierarchy"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "project_views",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("project_id", sa.Integer(), sa.ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=True, index=True),
        sa.Column("visitor_key", sa.String(120), nullable=True, index=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("project_id", "user_id", name="uq_project_views_project_user"),
        sa.UniqueConstraint("project_id", "visitor_key", name="uq_project_views_project_visitor"),
    )


def downgrade() -> None:
    op.drop_table("project_views")
