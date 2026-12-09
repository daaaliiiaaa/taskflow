from conftest import make_user


def add(client, auth, **fields):
    body = {"title": "Write report", **fields}
    return client.post("/tasks", json=body, headers=auth)


def test_create_and_list(client, auth):
    r = add(client, auth, priority="high", start_date="2026-12-01", end_date="2026-12-10")
    assert r.status_code == 201
    task = r.json()
    assert task["status"] == "todo" and task["priority"] == "high" and task["steps"] == []
    assert [t["title"] for t in client.get("/tasks", headers=auth).json()] == ["Write report"]


def test_validation(client, auth):
    assert add(client, auth, title="").status_code == 422
    assert add(client, auth, priority="urgent").status_code == 422
    assert add(client, auth, start_date="2026-12-10", end_date="2026-12-01").status_code == 422


def test_move_edit_delete(client, auth):
    tid = add(client, auth).json()["id"]
    r = client.patch(f"/tasks/{tid}", json={"status": "doing", "title": "Final report"}, headers=auth)
    assert r.json()["status"] == "doing" and r.json()["title"] == "Final report"
    assert client.patch(f"/tasks/{tid}", json={"status": "late"}, headers=auth).status_code == 422
    assert client.delete(f"/tasks/{tid}", headers=auth).status_code == 204
    assert client.get(f"/tasks/{tid}", headers=auth).status_code == 404


def test_filters(client, auth):
    add(client, auth, title="Design slides", priority="high")
    add(client, auth, title="Write tests", priority="low")
    assert len(client.get("/tasks?priority=high", headers=auth).json()) == 1
    assert client.get("/tasks?q=TEST", headers=auth).json()[0]["title"] == "Write tests"


def test_users_only_see_their_own_tasks(client, auth):
    tid = add(client, auth).json()["id"]
    other = make_user(client, email="omar@example.com", name="Omar")
    assert client.get("/tasks", headers=other).json() == []
    assert client.get(f"/tasks/{tid}", headers=other).status_code == 404
    assert client.patch(f"/tasks/{tid}", json={"status": "done"}, headers=other).status_code == 404
    assert client.delete(f"/tasks/{tid}", headers=other).status_code == 404


def test_stats(client, auth):
    add(client, auth)
    add(client, auth, status="done")
    add(client, auth, end_date="2020-01-01")
    add(client, auth, status="done", end_date="2020-01-01")  # done tasks are never late
    assert client.get("/stats", headers=auth).json() == {"todo": 1, "doing": 0, "done": 2, "outdated": 1}
