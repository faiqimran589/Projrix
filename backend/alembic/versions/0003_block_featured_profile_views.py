"""Add is_blocked and profile_view_count to users, and is_featured to projects

Revision ID: 0003_block_featured_profile_views
Revises: 0002_phone_and_approval
Create Date: 2026-12-13 12:15:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_block_featured_profile_views"
down_revision: Union[str, None] = "0002_phone_and_approval"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("is_blocked", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_index("ix_users_is_blocked", "users", ["is_blocked"])
    op.add_column(
        "users",
        sa.Column("profile_view_count", sa.Integer(), nullable=False, server_default="0"),
    )
    op.add_column(
        "projects",
        sa.Column("is_featured", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.create_index("ix_projects_is_featured", "projects", ["is_featured"])


def downgrade() -> None:
    op.drop_index("ix_projects_is_featured", table_name="projects")
    op.drop_column("projects", "is_featured")
    op.drop_column("users", "profile_view_count")
    op.drop_index("ix_users_is_blocked", table_name="users")
    op.drop_column("users", "is_blocked")
