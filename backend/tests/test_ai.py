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


def test_draft_fills_the_form(client, auth, monkeypatch):
    def fake_draft(text, today):
        return ai.TaskDraft(
            title="Finish the report", description="Final version.", priority="high", end_date="2099-01-02"
        )

    monkeypatch.setattr(ai, "draft_task", fake_draft)
    r = client.post("/ai/draft", json={"text": "finish the report by friday, urgent"}, headers=auth)
    assert r.status_code == 200
    assert r.json() == {"title": "Finish the report", "description": "Final version.",
                        "priority": "high", "end_date": "2099-01-02"}
    # nothing is saved until the user adds it
    assert client.get("/tasks", headers=auth).json() == []


def test_draft_cleans_bad_ai_output(client, auth, monkeypatch):
    def messy(text, today):
        return ai.TaskDraft(title="  ", description="", priority="urgent!!", end_date="last tuesday")

    monkeypatch.setattr(ai, "draft_task", messy)
    r = client.post("/ai/draft", json={"text": "call the client"}, headers=auth)
    assert r.json() == {"title": "call the client", "description": "", "priority": "medium", "end_date": None}


def test_draft_needs_login_and_text(client, auth):
    assert client.post("/ai/draft", json={"text": "hello"}).status_code == 401
    assert client.post("/ai/draft", json={"text": "hi"}, headers=auth).status_code == 422
