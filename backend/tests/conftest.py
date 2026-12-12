import os
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.rate_limit import limiter
from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.models import Department, University


@pytest.fixture(scope="function")
def db_session():
    test_url = os.environ.get("TEST_DATABASE_URL")
    if test_url:
        engine = create_engine(test_url, future=True)
    else:
        engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
            future=True,
        )

    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
    db = TestingSessionLocal()

    # Seed minimal reference data
    nust = University(name="NUST", city="Islamabad", email_domain="nust.edu.pk")
    nutech = University(name="NUTECH", city="Islamabad", email_domain="nutech.edu.pk")
    db.add_all([nust, nutech])
    db.flush()

    seecs = Department(name="SEECS", university_id=nust.id)
    cs = Department(name="CS Dept.", university_id=nutech.id)
    db.add_all([seecs, cs])
    db.commit()

    try:
        yield db
    finally:
        db.close()
        Base.metadata.drop_all(bind=engine)


@pytest.fixture(scope="function")
def client(db_session):
    limiter.enabled = False

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
