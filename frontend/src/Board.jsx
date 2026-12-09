import Column from "./Column";

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function isOutdated(task) {
  return task.status !== "done" && task.end_date && task.end_date < todayString();
}

const COLUMNS = [
  { key: "todo", status: "todo", title: "To Do", tone: "blue", empty: "Add a task to get started." },
  { key: "doing", status: "doing", title: "Doing", tone: "orange", empty: "Start a task to see it here." },
  { key: "done", status: "done", title: "Done", tone: "green", empty: "Finished tasks land here." },
  { key: "late", title: "Late", tone: "red", empty: "Nothing late. Nice work." },
];

function Board({ tasks, actions, loading }) {
  const late = tasks.filter(isOutdated);
  const active = tasks.filter((t) => !isOutdated(t));
  const byKey = {
    todo: active.filter((t) => t.status === "todo"),
    doing: active.filter((t) => t.status === "doing"),
    done: active.filter((t) => t.status === "done"),
    late,
  };

  return (
    <div className="columns">
      {COLUMNS.map((c) => (
        <Column key={c.key} {...c} tasks={byKey[c.key]} actions={actions} loading={loading} late={c.key === "late"} />
      ))}
    </div>
  );
}

export default Board;
