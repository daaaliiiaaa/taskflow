import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

load_dotenv()
APP_NAME = os.getenv("APP_NAME", "TaskFlow API")
DEBUG = os.getenv("DEBUG") == "true"

app = FastAPI(title=APP_NAME, debug=DEBUG)


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    priority: Literal["low", "medium", "high"] = "medium"


class TaskUpdate(BaseModel):
    title: str | None = Field(None, min_length=1, max_length=100)
    priority: Literal["low", "medium", "high"] | None = None
    status: Literal["todo", "doing", "done"] | None = None


class Task(TaskCreate):
    id: int
    status: Literal["todo", "doing", "done"]


TASKS = [
    {"id": 1, "title": "Plan sprint", "priority": "high", "status": "todo"},
    {"id": 2, "title": "Write tests", "priority": "medium", "status": "doing"},
    {"id": 3, "title": "Deploy app", "priority": "low", "status": "done"},
]


def next_id() -> int:
    return max((t["id"] for t in TASKS), default=0) + 1


def find_task(task_id: int) -> dict:
    for task in TASKS:
        if task["id"] == task_id:
            return task
    raise HTTPException(status_code=404, detail="Task not found")


@app.get("/")
def root():
    return {"message": "Hello, TaskFlow"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/tasks", response_model=list[Task])
def list_tasks(
    status: Literal["todo", "doing", "done"] | None = None,
    priority: Literal["low", "medium", "high"] | None = None,
    q: str | None = None,
    limit: int = 20,
):
    result = [
        t
        for t in TASKS
        if (status is None or t["status"] == status)
        and (priority is None or t["priority"] == priority)
        and (q is None or q.lower() in t["title"].lower())
    ]
    return result[:limit]


@app.get("/tasks/{task_id}", response_model=Task)
def get_task(task_id: int):
    return find_task(task_id)


@app.post("/tasks", status_code=201, response_model=Task)
def create_task(data: TaskCreate):
    task = {**data.model_dump(), "id": next_id(), "status": "todo"}
    TASKS.append(task)
    return task


@app.put("/tasks/{task_id}", response_model=Task)
def replace_task(task_id: int, data: TaskCreate):
    task = find_task(task_id)
    task.update(data.model_dump())
    return task


@app.patch("/tasks/{task_id}", response_model=Task)
def update_task(task_id: int, data: TaskUpdate):
    task = find_task(task_id)
    changes = data.model_dump(exclude_unset=True)
    task.update({k: v for k, v in changes.items() if v is not None})
    return task


@app.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int):
    TASKS.remove(find_task(task_id))


NEXT_STATUS = {"todo": "doing", "doing": "done"}


@app.post("/tasks/{task_id}/move", response_model=Task)
def move_task(task_id: int):
    task = find_task(task_id)
    if task["status"] not in NEXT_STATUS:
        raise HTTPException(status_code=409, detail="Task is already done")
    task["status"] = NEXT_STATUS[task["status"]]
    return task


@app.get("/stats")
def stats():
    return {s: sum(1 for t in TASKS if t["status"] == s) for s in ("todo", "doing", "done")}
