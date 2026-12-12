from unittest.mock import patch

from app.core.security import hash_password
from app.models import Department, University, User


def _register_user(client, email="ali@nust.edu.pk", name="Ali Khan", password="Password123!"):
    unis = client.get("/meta/universities").json()
    uni_id = unis[0]["id"]
    depts = client.get(f"/meta/departments?university_id={uni_id}").json()
    dept_id = depts[0]["id"]
    return client.post(
        "/auth/register",
        json={
            "email": email,
            "password": password,
            "full_name": name,
            "university_id": uni_id,
            "department_id": dept_id,
            "degree_program": "BS Computer Science",
            "semester": 6,
            "section": "A",
        },
    )


def test_register_login_and_verified_badge(client):
    res = _register_user(client, email="hamza@nutech.edu.pk", name="Hamza Siddiqui")
    assert res.status_code == 201, res.text
    data = res.json()
    assert data["email"] == "hamza@nutech.edu.pk"
    assert data["profile_completed"] is True
    assert "password_hash" not in data

    # Logout & login
    client.post("/auth/logout")
    me_unauth = client.get("/auth/me")
    assert me_unauth.status_code == 401

    login_res = client.post(
        "/auth/login",
        json={"email": "hamza@nutech.edu.pk", "password": "Password123!"},
    )
    assert login_res.status_code == 200
    assert login_res.json()["full_name"] == "Hamza Siddiqui"

    # Bad password returns generic error
    bad = client.post(
        "/auth/login",
        json={"email": "hamza@nutech.edu.pk", "password": "WrongPassword!"},
    )
    assert bad.status_code == 401
    assert bad.json()["detail"] == "Invalid email or password"


def test_google_token_verification_mocked(client, monkeypatch):
    from app.core import config

    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-google-client-id")
    config.get_settings.cache_clear()

    fake_claims = {
        "sub": "google-sub-12345",
        "email": "student@gmail.com",
        "email_verified": True,
        "name": "Google Student",
        "picture": "https://example.com/avatar.png",
    }

    with patch("app.routers.auth.google_id_token.verify_oauth2_token", return_value=fake_claims):
        res = client.post("/auth/google", json={"id_token": "fake.jwt.token.value"})
        assert res.status_code == 200, res.text
        data = res.json()
        assert data["email"] == "student@gmail.com"
        assert data["auth_provider"] == "google"
        assert data["profile_completed"] is False
        assert data["is_university_email_verified"] is False

    config.get_settings.cache_clear()


def test_create_project_requires_auth_and_ownership(client):
    unis = client.get("/meta/universities").json()
    uni_id = unis[0]["id"]
    depts = client.get(f"/meta/departments?university_id={uni_id}").json()
    dept_id = depts[0]["id"]

    payload = {
        "title": "Smart Attendance System",
        "short_description": "AI face recognition attendance tracker for university classrooms.",
        "description": "Full architectural breakdown of RetinaFace and ArcFace embeddings for campus roll-call.",
        "status": "completed",
        "category": "AI",
        "university_id": uni_id,
        "department_id": dept_id,
        "degree_program": "BS Computer Science",
        "semester": 8,
        "section": "A",
        "technologies": ["Python", "OpenCV", "FastAPI"],
    }

    # Unauthenticated create fails
    unauth = client.post("/projects", json=payload)
    assert unauth.status_code == 401

    # User A creates project
    _register_user(client, email="owner@nust.edu.pk", name="Owner User")
    created = client.post("/projects", json=payload)
    assert created.status_code == 201, created.text
    project_id = created.json()["id"]

    # User B cannot edit or delete User A's project
    client.post("/auth/logout")
    _register_user(client, email="other@nust.edu.pk", name="Other User")
    forbidden_edit = client.put(f"/projects/{project_id}", json={"title": "Hacked Title"})
    assert forbidden_edit.status_code == 403
    forbidden_del = client.delete(f"/projects/{project_id}")
    assert forbidden_del.status_code == 403


def test_public_listing_and_filters(client):
    _register_user(client, email="builder@nust.edu.pk", name="Builder")
    unis = client.get("/meta/universities").json()
    nust = next(u for u in unis if u["name"] == "NUST")
    nutech = next(u for u in unis if u["name"] == "NUTECH")
    nust_dept = client.get(f"/meta/departments?university_id={nust['id']}").json()[0]
    nutech_dept = client.get(f"/meta/departments?university_id={nutech['id']}").json()[0]

    client.post("/projects", json={
        "title": "Solar Microgrid Monitor",
        "short_description": "IoT telemetry for campus solar arrays and battery banks.",
        "description": "ESP32 and MQTT pipeline collecting DC bus voltage and current in real time.",
        "status": "in_progress",
        "category": "IoT",
        "university_id": nust["id"],
        "department_id": nust_dept["id"],
        "degree_program": "BE Electrical",
        "semester": 6,
        "technologies": ["ESP32", "MQTT"],
    })
    client.post("/projects", json={
        "title": "Urdu OCR Engine",
        "short_description": "Deep learning Nastaliq OCR for historical manuscripts.",
        "description": "Transformer-based line recognition trained on synthetic Urdu ligatures.",
        "status": "completed",
        "category": "AI",
        "university_id": nutech["id"],
        "department_id": nutech_dept["id"],
        "degree_program": "BS Computer Science",
        "semester": 8,
        "technologies": ["Python", "PyTorch"],
    })

    # Logout to verify public access without auth
    client.post("/auth/logout")
    all_res = client.get("/projects")
    assert all_res.status_code == 200
    assert all_res.json()["total"] == 2

    # Filter by university, semester, category, technology, search
    assert client.get(f"/projects?university_id={nutech['id']}").json()["total"] == 1
    assert client.get("/projects?semester=6").json()["total"] == 1
    assert client.get("/projects?category=AI").json()["total"] == 1
    assert client.get("/projects?technology=ESP32").json()["total"] == 1
    assert client.get("/projects?q=Nastaliq").json()["total"] == 1

    # View counter increments on detail
    pid = all_res.json()["items"][0]["id"]
    detail = client.get(f"/projects/{pid}")
    assert detail.status_code == 200
    assert detail.json()["view_count"] == 1


def test_bookmarks_reports_and_admin_moderation(client, db_session):
    _register_user(client, email="student1@nust.edu.pk", name="Student One")
    unis = client.get("/meta/universities").json()
    depts = client.get(f"/meta/departments?university_id={unis[0]['id']}").json()

    proj = client.post("/projects", json={
        "title": "Campus Bus Tracker",
        "short_description": "Live shuttle tracking with LoRaWAN beacons.",
        "description": "Tracks university buses along Islamabad routes using 433MHz LoRa.",
        "status": "completed",
        "category": "IoT",
        "university_id": unis[0]["id"],
        "department_id": depts[0]["id"],
        "degree_program": "BS CS",
        "semester": 7,
        "technologies": ["LoRa", "FastAPI"],
    }).json()
    pid = proj["id"]

    # Bookmark flow
    assert client.post(f"/projects/{pid}/bookmark").status_code == 201
    bms = client.get("/bookmarks").json()
    assert len(bms) == 1 and bms[0]["id"] == pid
    assert client.delete(f"/projects/{pid}/bookmark").status_code == 200
    assert client.get("/bookmarks").json() == []

    # Report flow
    rep = client.post(
        f"/projects/{pid}/report",
        json={"reason": "Duplicate submission", "details": "Appears twice"},
    )
    assert rep.status_code == 201
    report_id = rep.json()["id"]

    # Student cannot access admin routes
    assert client.get("/admin/reports").status_code == 403

    # Create admin user and test admin moderation
    admin = User(
        email="admin@projrix.edu.pk",
        password_hash=hash_password("AdminPass123!"),
        auth_provider="password",
        full_name="Admin User",
        role="admin",
        is_university_email_verified=True,
        profile_completed=True,
    )
    db_session.add(admin)
    db_session.commit()

    client.post("/auth/logout")
    client.post("/auth/login", json={"email": "admin@projrix.edu.pk", "password": "AdminPass123!"})

    reports = client.get("/admin/reports").json()
    assert len(reports) == 1
    assert reports[0]["id"] == report_id

    patch_res = client.patch(
        f"/admin/reports/{report_id}",
        json={"status": "resolved", "remove_project": False},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["status"] == "resolved"
