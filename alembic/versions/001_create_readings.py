from alembic import op
import sqlalchemy as sa

revision = "001_create_readings"
down_revision = None


def upgrade():
    op.create_table(
        "readings",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("cpu_percent", sa.Float(), nullable=False),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("recorded_at", sa.DateTime(), nullable=False),
    )


def downgrade():
    op.drop_table("readings")
