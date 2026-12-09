from conftest import make_user


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_register_and_login(client):
    r = client.post("/auth/register", json={"name": "Sara", "email": "Sara@Example.com", "password": "secret123"})
    assert r.status_code == 201
    assert r.json()["email"] == "sara@example.com"
    assert "password" not in r.json() and "password_hash" not in r.json()

    r = client.post("/auth/login", data={"username": "sara@example.com", "password": "secret123"})
    assert r.status_code == 200
    token = r.json()["access_token"]
    me = client.get("/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.json()["name"] == "Sara"


def test_duplicate_email(client):
    make_user(client)
    r = client.post("/auth/register", json={"name": "X", "email": "sara@example.com", "password": "secret123"})
    assert r.status_code == 409
    assert r.json()["detail"] == "Email already used"


def test_wrong_password(client):
    make_user(client)
    r = client.post("/auth/login", data={"username": "sara@example.com", "password": "nope12345"})
    assert r.status_code == 401


def test_short_password(client):
    r = client.post("/auth/register", json={"name": "X", "email": "x@example.com", "password": "123"})
    assert r.status_code == 422


def test_tasks_need_login(client):
    assert client.get("/tasks").status_code == 401
    assert client.get("/tasks", headers={"Authorization": "Bearer bad"}).status_code == 401
