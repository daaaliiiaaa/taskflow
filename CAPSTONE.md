# TaskFlow - Capstone Draft

> Draft. Edit it with your team before sharing.

## Problem

Student teams share their work in chats and personal notes. Nobody sees who is
doing what, and deadlines are missed because tasks are scattered.

## Users

- **Team member**: a student who needs to see and update the team's tasks.
- **Team lead**: a student who checks the progress of the whole team.

## User stories

| # | Story | MVP | Endpoints |
|---|-------|-----|-----------|
| 1 | As a team member, I want to add a task with a title, priority and dates, so that everyone knows what has to be done. | Yes | `POST /tasks` |
| 2 | As a team member, I want to see all tasks grouped as To Do, Doing and Done, so that I know what the team is working on. | Yes | `GET /tasks` |
| 3 | As a team member, I want to move a task to the next status, so that progress is visible to everyone. | Yes | `PATCH /tasks/{id}` |
| 4 | As a team member, I want to edit or delete a task, so that the board stays correct. | No | `PUT /tasks/{id}`, `DELETE /tasks/{id}` |
| 5 | As a team member, I want to filter by priority and search by title, so that I can find my work quickly. | No | `GET /tasks?priority=&q=` |
| 6 | As a team member, I want late tasks to appear in an Outdated column, so that nothing is forgotten. | No | `GET /tasks` |
| 7 | As a team member, I want an AI assistant to split a big task into small steps, so that I know where to start. (AI feature, Day 11) | No | `POST /tasks/{id}/suggest` |
| 8 | As a team lead, I want to see how many tasks are in each status, so that I can report the progress. | No | `GET /stats` |

**MVP = stories 1, 2 and 3**: add a task, see the board, move a task. This is
the smallest version worth a demo.

## API

Built and working (see `taskflow-Api/`):

| Method | Path | Body | Success | Errors |
|--------|------|------|---------|--------|
| GET | `/tasks?status=&priority=&limit=` | none | 200 | 422 |
| GET | `/tasks/{id}` | none | 200 | 404 |
| POST | `/tasks` | `TaskCreate` | 201 | 422 |
| PUT | `/tasks/{id}` | `TaskCreate` | 200 | 404, 422 |
| PATCH | `/tasks/{id}` | `TaskUpdate` | 200 | 404, 422 |
| DELETE | `/tasks/{id}` | none | 204 | 404 |

Planned:

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/tasks?q=` | Search task titles |
| GET | `/stats` | Count of tasks per status |
| POST | `/tasks/{id}/suggest` | AI: suggest small steps for a task |

## Team

- Dalia Obeidat
- Deema Hammouri
- Feras
