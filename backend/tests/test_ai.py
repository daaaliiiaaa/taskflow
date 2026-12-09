import groq
import httpx
from conftest import make_user

import ai


def fake_plan(task):
    return ai.StepPlan(steps=["Read the brief", "Write an outline", "Draft section 1"], first_step_tip="Start now.")


def test_suggest_saves_steps(client, auth, monkeypatch):
    monkeypatch.setattr(ai, "suggest_steps", fake_plan)
    tid = client.post("/tasks", json={"title": "Write report"}, headers=auth).json()["id"]

    r = client.post(f"/tasks/{tid}/suggest", headers=auth)
    assert r.status_code == 200
    steps = r.json()["steps"]
    assert [s["text"] for s in steps] == ["Read the brief", "Write an outline", "Draft section 1"]

    r = client.patch(f"/tasks/{tid}/steps/{steps[0]['id']}", json={"done": True}, headers=auth)
    assert r.json()["done"] is True

    # asking again replaces the old steps
    assert len(client.post(f"/tasks/{tid}/suggest", headers=auth).json()["steps"]) == 3


def test_suggest_when_ai_fails(client, auth, monkeypatch):
    def broken(task):
        request = httpx.Request("POST", "https://api.groq.com")
        raise groq.APIConnectionError(request=request)

    monkeypatch.setattr(ai, "suggest_steps", broken)
    tid = client.post("/tasks", json={"title": "Write report"}, headers=auth).json()["id"]
    r = client.post(f"/tasks/{tid}/suggest", headers=auth)
    assert r.status_code == 502
    assert r.json()["detail"] == "The AI couldn't answer, try again"


def test_suggest_rate_limited(client, auth, monkeypatch):
    def busy(task):
        response = httpx.Response(429, request=httpx.Request("POST", "https://api.groq.com"))
        raise groq.RateLimitError("busy", response=response, body=None)

    monkeypatch.setattr(ai, "suggest_steps", busy)
    tid = client.post("/tasks", json={"title": "Write report"}, headers=auth).json()["id"]
    assert client.post(f"/tasks/{tid}/suggest", headers=auth).status_code == 429


def test_cannot_suggest_for_other_users_task(client, auth, monkeypatch):
    monkeypatch.setattr(ai, "suggest_steps", fake_plan)
    tid = client.post("/tasks", json={"title": "Write report"}, headers=auth).json()["id"]
    other = make_user(client, email="omar@example.com", name="Omar")
    assert client.post(f"/tasks/{tid}/suggest", headers=other).status_code == 404
