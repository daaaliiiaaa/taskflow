import logging
import os
from datetime import date
from typing import Literal

import groq
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, select
from sqlalchemy.orm import Session

import ai
import models
import schemas
from database import Base, engine, get_db
from security import create_token, get_current_user, hash_password, verify_password

logger = logging.getLogger("taskflow")

Base.metadata.create_all(engine)

app = FastAPI(
    title="TaskFlow API",
    description="Task boards for student teams, with an AI that splits big tasks into small steps.",
    version="1.0.0",
)

origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "TaskFlow API. See /docs"}


@app.get("/health")
def health():
    return {"status": "ok"}


# ---------- Auth ----------


@app.post("/auth/register", status_code=201, response_model=schemas.UserOut, tags=["auth"])
def register(data: schemas.UserCreate, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.scalar(select(models.User).where(models.User.email == email)):
        raise HTTPException(409, "Email already used")
    user = models.User(name=data.name.strip(), email=email, password_hash=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/auth/login", response_model=schemas.Token, tags=["auth"])
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.scalar(select(models.User).where(models.User.email == form.username.lower()))
    if user is None or not verify_password(form.password, user.password_hash):
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": create_token(user.id), "token_type": "bearer"}


@app.get("/auth/me", response_model=schemas.UserOut, tags=["auth"])
def me(user: models.User = Depends(get_current_user)):
    return user


# ---------- Tasks ----------


def get_own_task(db: Session, task_id: int, user: models.User) -> models.Task:
    task = db.get(models.Task, task_id)
    if task is None or task.user_id != user.id:
        raise HTTPException(404, "Task not found")
    return task


@app.get("/tasks", response_model=list[schemas.Task], tags=["tasks"])
def list_tasks(
    status: Literal["todo", "doing", "done"] | None = None,
    priority: Literal["low", "medium", "high"] | None = None,
    q: str | None = Query(None, max_length=100),
    limit: int = Query(100, ge=1, le=200),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    stmt = select(models.Task).where(models.Task.user_id == user.id)
    if status:
        stmt = stmt.where(models.Task.status == status)
    if priority:
        stmt = stmt.where(models.Task.priority == priority)
    if q:
        stmt = stmt.where(models.Task.title.ilike(f"%{q}%"))
    stmt = stmt.order_by(models.Task.id.desc()).limit(limit)
    return db.scalars(stmt).all()


@app.get("/tasks/{task_id}", response_model=schemas.Task, tags=["tasks"])
def get_task(task_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return get_own_task(db, task_id, user)


@app.post("/tasks", status_code=201, response_model=schemas.Task, tags=["tasks"])
def create_task(
    data: schemas.TaskCreate, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)
):
    task = models.Task(**data.model_dump(), user_id=user.id)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@app.patch("/tasks/{task_id}", response_model=schemas.Task, tags=["tasks"])
def update_task(
    task_id: int,
    data: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    task = get_own_task(db, task_id, user)
    for key, value in data.model_dump(exclude_unset=True).items():
        if value is None and key in ("title", "priority", "status"):
            continue
        setattr(task, key, value)
    if task.start_date and task.end_date and task.end_date < task.start_date:
        raise HTTPException(422, "End date cannot be before start date")
    db.commit()
    db.refresh(task)
    return task


@app.delete("/tasks/{task_id}", status_code=204, tags=["tasks"])
def delete_task(task_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    db.delete(get_own_task(db, task_id, user))
    db.commit()


@app.get("/stats", response_model=schemas.Stats, tags=["tasks"])
def stats(db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    """Counts that match the board: late tasks are counted only as outdated."""
    is_late = (models.Task.status != "done") & (models.Task.end_date < date.today())
    rows = db.execute(
        select(models.Task.status, func.count())
        .where(models.Task.user_id == user.id, ~is_late | models.Task.end_date.is_(None))
        .group_by(models.Task.status)
    ).all()
    counts = {"todo": 0, "doing": 0, "done": 0}
    counts.update({status: n for status, n in rows})
    outdated = db.scalar(
        select(func.count()).select_from(models.Task).where(models.Task.user_id == user.id, is_late)
    )
    return {**counts, "outdated": outdated or 0}


# ---------- AI ----------


@app.post("/tasks/{task_id}/suggest", response_model=schemas.Task, tags=["ai"])
def suggest_steps(task_id: int, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    """Ask the AI to split a task into small steps, save them, and return the task."""
    task = get_own_task(db, task_id, user)
    try:
        plan = ai.suggest_steps({"title": task.title, "description": task.description})
    except groq.RateLimitError:
        raise HTTPException(429, "The AI is busy, try again in a minute")
    except (groq.APIError, ValueError) as e:
        logger.warning("AI failed for task %s: %s", task_id, e)
        raise HTTPException(502, "The AI couldn't answer, try again")

    task.steps.clear()
    for i, text in enumerate(plan.steps, start=1):
        task.steps.append(models.Step(position=i, text=text))
    db.commit()
    db.refresh(task)
    return task


@app.post("/ai/draft", response_model=schemas.DraftOut, tags=["ai"])
def draft_task(data: schemas.DraftIn, user: models.User = Depends(get_current_user)):
    """Turn one sentence into a task draft. Nothing is saved: the user checks it first."""
    today = date.today()
    try:
        draft = ai.draft_task(data.text.strip(), today)
    except groq.RateLimitError:
        raise HTTPException(429, "The AI is busy, try again in a minute")
    except (groq.APIError, ValueError) as e:
        logger.warning("AI draft failed: %s", e)
        raise HTTPException(502, "The AI couldn't answer, try again")

    try:
        end = date.fromisoformat(draft.end_date) if draft.end_date else None
    except ValueError:
        end = None
    if end and end < today:
        end = None
    priority = draft.priority if draft.priority in ("low", "medium", "high") else "medium"
    title = draft.title.strip()[:100] or data.text.strip()[:100]
    return {"title": title, "description": draft.description.strip()[:500], "priority": priority, "end_date": end}


@app.patch("/tasks/{task_id}/steps/{step_id}", response_model=schemas.StepOut, tags=["ai"])
def update_step(
    task_id: int,
    step_id: int,
    data: schemas.StepUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    task = get_own_task(db, task_id, user)
    step = db.get(models.Step, step_id)
    if step is None or step.task_id != task.id:
        raise HTTPException(404, "Step not found")
    step.done = data.done
    db.commit()
    db.refresh(step)
    return step
