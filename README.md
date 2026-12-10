# TaskFlow

One task board for a student team, with an AI that splits a big task into small steps.

**App:** https://taskflow-team.daliaobeidat0.workers.dev
**API docs:** https://taskflow-api-vnbk.onrender.com/docs

![CI](https://github.com/daaaliiiaaa/taskflow/actions/workflows/ci.yml/badge.svg)

![TaskFlow board](docs/screenshots/board.png)

## The problem

Student teams share their work in chats and personal notes. Nobody sees who is doing what,
deadlines are missed because tasks are scattered, and big tasks feel too large to start.

## Users

- **Team member:** a student who adds, updates and finishes tasks.
- **Team lead:** a student who checks the team's progress.

## User stories

| # | Story | MVP | Endpoint |
|---|-------|-----|----------|
| 1 | As a team member, I want to create an account and log in, so that my board is private. | ✅ | `POST /auth/register`, `POST /auth/login` |
| 2 | As a team member, I want to add a task with a title, priority and dates, so that everyone knows what has to be done. | ✅ | `POST /tasks` |
| 3 | As a team member, I want to see tasks grouped as To Do, Doing and Done, so that I know what is in progress. | ✅ | `GET /tasks` |
| 4 | As a team member, I want to move a task to the next status, so that progress is visible. | ✅ | `PATCH /tasks/{id}` |
| 5 | As a team member, I want the AI to split a big task into small steps, so that I know where to start. | ✅ AI | `POST /tasks/{id}/suggest` |
| 6 | As a team member, I want to tick off each step, so that I see how far I got. | | `PATCH /tasks/{id}/steps/{step_id}` |
| 7 | As a team member, I want late tasks in an Outdated column, so that nothing is forgotten. | | `GET /tasks` |
| 8 | As a team lead, I want to see how many tasks are in each status, so that I can report progress. | | `GET /stats` |
| 9 | As a team member, I want to describe a task in one sentence and have the AI fill the form, so that adding tasks is fast. | | `POST /ai/draft` |
| 10 | As a team member, I want to drag a task to another column, so that moving work feels natural. | | `PATCH /tasks/{id}` |

## The AI feature

**In:** one task's title and description. **Out:** 3 to 6 small steps and a tip for the first one.

- React → FastAPI → Groq (`openai/gpt-oss-20b`). React never talks to Groq; the key lives only on the server.
- Structured output: Groq must follow a JSON schema, and Pydantic checks the answer again.
- The steps are saved in the `steps` table, so they stay after a refresh, and the student ticks them off.
- When the AI fails the user sees a clear message: `429` "The AI is busy, try again in a minute", `502` "The AI couldn't answer, try again". The button shows "Thinking…" and is disabled while waiting.
- The prompt says the task text is data, not instructions, and the student decides what to keep.

**Quick add** (`POST /ai/draft`): one sentence such as "finish the report by Friday, it's urgent" becomes a title,
description, priority and due date. The server gives the model today's date, checks every field again
(unknown priority → medium, a bad or past date → none), and saves nothing: the student checks the form, then adds it.

## Design

Inspired by Apple's Human Interface Guidelines: system font stack, Apple system colors, translucent navigation bar,
segmented control, sheets for create and edit, toasts with Undo, drag and drop between columns (buttons do the same for keyboard users), due-date countdowns, and full light and dark mode.
It works from 375px phones to wide screens, respects reduced motion, and every icon button has an accessible name.

| Light | Dark | Mobile |
|-------|------|--------|
| ![Login](docs/screenshots/login.png) | ![Dark](docs/screenshots/board-dark.png) | ![Mobile](docs/screenshots/mobile.png) |

## Architecture

![Architecture](docs/architecture.png)

## Database

![ERD](docs/erd.png)

- `users` 1 ── * `tasks` 1 ── * `steps`
- Passwords are stored only as argon2 hashes.
- Every task query filters on `user_id`, so users only see and change their own tasks.

## API

Full interactive docs at `/docs`. Every task route needs `Authorization: Bearer <token>`.

| Method | Path | Body | Success | Errors |
|--------|------|------|---------|--------|
| POST | `/auth/register` | `name`, `email`, `password` | 201 | 409 email used, 422 |
| POST | `/auth/login` | form: `username`, `password` | 200 token | 401 |
| GET | `/auth/me` | none | 200 | 401 |
| GET | `/tasks?status=&priority=&q=&limit=` | none | 200 | 401, 422 |
| GET | `/tasks/{id}` | none | 200 | 401, 404 |
| POST | `/tasks` | `TaskCreate` | 201 | 401, 422 |
| PATCH | `/tasks/{id}` | `TaskUpdate` | 200 | 401, 404, 422 |
| DELETE | `/tasks/{id}` | none | 204 | 401, 404 |
| GET | `/stats` | none | 200 | 401 |
| POST | `/tasks/{id}/suggest` | none | 200 | 401, 404, 429, 502 |
| PATCH | `/tasks/{id}/steps/{step_id}` | `done` | 200 | 401, 404, 422 |
| POST | `/ai/draft` | `text` | 200 | 401, 422, 429, 502 |
| GET | `/health` | none | 200 | none |

## Testing and CI

- `backend/tests/`: 19 pytest tests with `TestClient` and a SQLite test database: register and login, validation, two users who can't see each other's tasks, stats, and both AI endpoints with a fake AI (success, cleaning bad AI output, 502 and 429).
- `.github/workflows/ci.yml` runs on every push and pull request: ruff, pytest and a Docker build for the backend; ESLint and a build for the frontend.
- Render deploys the API from `backend/` (Docker) and Cloudflare deploys the React app; both redeploy on every merge to `main`.

## Deployment

| Part | Where | Settings |
|------|-------|----------|
| API | Render, Docker, root `backend` | `DATABASE_URL`, `SECRET_KEY`, `GROQ_API_KEY`, `ALLOWED_ORIGINS` |
| App | Cloudflare Workers static assets | build `npm run build` from the repo root, `VITE_API_URL` |
| Database | Supabase PostgreSQL | Session pooler URL with `postgresql+psycopg://` |

The free Render instance sleeps when idle; the first request after a break takes up to a minute.

## Run it locally

Backend (Python 3.12):

```bash
cd backend
python -m venv .venv
source .venv/Scripts/activate      # Windows Git Bash (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
cp .env.example .env               # then fill in the values
fastapi dev main.py                # http://localhost:8000/docs
pytest                             # run the tests
```

Frontend (Node 22):

```bash
cd frontend
npm install
npm run dev                        # http://localhost:5173
```

## Settings

`backend/.env` (never committed; on Render these are set in the Environment tab):

| Key | Meaning |
|-----|---------|
| `DATABASE_URL` | Supabase Session pooler URL, starting with `postgresql+psycopg://` |
| `SECRET_KEY` | Long random string used to sign the JWT |
| `ALLOWED_ORIGINS` | Frontend URLs, comma separated, no trailing `/` |
| `GROQ_API_KEY` | Groq key for the AI feature |

`frontend/.env.development` and the Pages setting `VITE_API_URL` hold only the API address. Nothing secret goes in a `VITE_` variable.

## Project structure

```
taskflow/
├── backend/            FastAPI app
│   ├── main.py         endpoints
│   ├── models.py       tables (SQLAlchemy)
│   ├── schemas.py      JSON shapes (Pydantic)
│   ├── security.py     argon2 hashing, JWT, get_current_user
│   ├── ai.py           Groq call with structured output
│   ├── database.py     engine and sessions
│   ├── tests/          pytest
│   └── Dockerfile
├── frontend/           React + Vite
│   └── src/            api.js, config.js, components
├── docs/               diagrams
├── archive/            earlier weeks of the bootcamp
└── .github/workflows/  CI
```

## Team

| Member | Role |
|--------|------|
| Dalia Obeidat | |
| Deema Hammouri | |
| Feras Harb | |

**Next steps:** shared team boards (projects with members), assigning a task to a teammate, deadline reminders, and an AI weekly summary of what the team has finished.
