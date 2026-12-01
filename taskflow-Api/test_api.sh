#!/bin/bash
# Calls every TaskFlow API endpoint once with curl.exe.
# Usage: bash test_api.sh > curl-output.txt 2>&1

BASE=http://127.0.0.1:8000
JSON="Content-Type: application/json"

printf '{"title":"Learn FastAPI","priority":"high"}' > .tmp-create.json
printf '{"title":"Learn FastAPI well","priority":"medium"}' > .tmp-replace.json
printf '{"status":"doing"}' > .tmp-patch.json
printf '{"title":"","priority":"urgent"}' > .tmp-bad.json

run() {
  echo "\$ $*"
  "$@"
  echo
  echo
}

echo "=== The six endpoints ==="
run curl.exe -s -i "$BASE/tasks"
run curl.exe -s -i "$BASE/tasks/2"
run curl.exe -s -i -X POST "$BASE/tasks" -H "$JSON" -d "@.tmp-create.json"
run curl.exe -s -i -X PUT "$BASE/tasks/4" -H "$JSON" -d "@.tmp-replace.json"
run curl.exe -s -i -X PATCH "$BASE/tasks/4" -H "$JSON" -d "@.tmp-patch.json"
run curl.exe -s -i -X DELETE "$BASE/tasks/4"

echo "=== Errors ==="
run curl.exe -s -i "$BASE/tasks/99"
run curl.exe -s -i -X POST "$BASE/tasks" -H "$JSON" -d "@.tmp-bad.json"

rm -f .tmp-create.json .tmp-replace.json .tmp-patch.json .tmp-bad.json
