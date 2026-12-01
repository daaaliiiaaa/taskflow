# TaskFlow API

A FastAPI backend for TaskFlow. Tasks are kept in a Python list, so they reset
when the server restarts (PostgreSQL comes next).

## How to run

Requires Python 3.10 or newer.

~~~bash
cd taskflow-Api
python -m venv .venv
source .venv/Scripts/activate     # Windows Git Bash (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
cp .env.example .env
fastapi dev
~~~

Then open http://127.0.0.1:8000/docs for the interactive documentation.

## Settings (.env)

| Key | Meaning | Example |
|-----|---------|---------|
| `APP_NAME` | Title shown in /docs | `TaskFlow API` |
| `DEBUG` | `true` turns on debug mode | `true` |

`.env` is never committed. `.env.example` shows which keys are needed.

## Endpoints

| Method | Path | Body | Success | Errors |
|--------|------|------|---------|--------|
| GET | `/tasks?status=&priority=&limit=` | none | 200 | 422 |
| GET | `/tasks/{id}` | none | 200 | 404 |
| POST | `/tasks` | `TaskCreate` | 201 | 422 |
| PUT | `/tasks/{id}` | `TaskCreate` | 200 | 404, 422 |
| PATCH | `/tasks/{id}` | `TaskUpdate` | 200 | 404, 422 |
| DELETE | `/tasks/{id}` | none | 204 | 404 |
| GET | `/tasks?q=` | none | 200 | 422 |
| POST | `/tasks/{id}/move` | none | 200 | 404, 409 |
| GET | `/stats` | none | 200 | none |

Models:
- `TaskCreate`: `title` (1 to 100 characters), `priority` (`low`, `medium` or `high`, default `medium`)
- `TaskUpdate`: optional `title`, `priority` and `status` (`todo`, `doing` or `done`)
- `Task`: `id`, `title`, `priority`, `status`

## Team

- Dalia Obeidat
- Deema Hammouri

-feras 
## Test from the terminal

Every endpoint called once with `curl.exe` (run `bash test_api.sh`):

~~~text
=== The six endpoints ===
$ curl.exe -s -i http://127.0.0.1:8000/tasks
HTTP/1.1 200 OK
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-length: 197
content-type: application/json

[{"title":"Plan sprint","priority":"high","id":1,"status":"todo"},{"title":"Write tests","priority":"medium","id":2,"status":"doing"},{"title":"Deploy app","priority":"low","id":3,"status":"done"}]

$ curl.exe -s -i http://127.0.0.1:8000/tasks/2
HTTP/1.1 200 OK
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-length: 67
content-type: application/json

{"title":"Write tests","priority":"medium","id":2,"status":"doing"}

$ curl.exe -s -i -X POST http://127.0.0.1:8000/tasks -H Content-Type: application/json -d @.tmp-create.json
HTTP/1.1 201 Created
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-length: 66
content-type: application/json

{"title":"Learn FastAPI","priority":"high","id":4,"status":"todo"}

$ curl.exe -s -i -X PUT http://127.0.0.1:8000/tasks/4 -H Content-Type: application/json -d @.tmp-replace.json
HTTP/1.1 200 OK
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-length: 73
content-type: application/json

{"title":"Learn FastAPI well","priority":"medium","id":4,"status":"todo"}

$ curl.exe -s -i -X PATCH http://127.0.0.1:8000/tasks/4 -H Content-Type: application/json -d @.tmp-patch.json
HTTP/1.1 200 OK
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-length: 74
content-type: application/json

{"title":"Learn FastAPI well","priority":"medium","id":4,"status":"doing"}

$ curl.exe -s -i -X DELETE http://127.0.0.1:8000/tasks/4
HTTP/1.1 204 No Content
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-type: application/json



=== Errors ===
$ curl.exe -s -i http://127.0.0.1:8000/tasks/99
HTTP/1.1 404 Not Found
date: Tue, 01 Dec 2026 14:17:39 GMT
server: uvicorn
content-length: 27
content-type: application/json

{"detail":"Task not found"}

$ curl.exe -s -i -X POST http://127.0.0.1:8000/tasks -H Content-Type: application/json -d @.tmp-bad.json
HTTP/1.1 422 Unprocessable Content
date: Tue, 01 Dec 2026 14:17:40 GMT
server: uvicorn
content-length: 310
content-type: application/json

{"detail":[{"type":"string_too_short","loc":["body","title"],"msg":"String should have at least 1 character","input":"","ctx":{"min_length":1}},{"type":"literal_error","loc":["body","priority"],"msg":"Input should be 'low', 'medium' or 'high'","input":"urgent","ctx":{"expected":"'low', 'medium' or 'high'"}}]}

~~~
