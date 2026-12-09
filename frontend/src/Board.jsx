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

function Board({ tasks, actions }) {
  const outdated = tasks.filter(isOutdated);
  const active = tasks.filter((t) => !isOutdated(t));
  const withStatus = (status) => active.filter((t) => t.status === status);

  return (
    <div className="columns">
      <Column title="To Do" tasks={withStatus("todo")} actions={actions} />
      <Column title="Doing" tasks={withStatus("doing")} actions={actions} />
      <Column title="Done" tasks={withStatus("done")} actions={actions} />
      <Column title="Outdated" tasks={outdated} actions={actions} outdated />
    </div>
  );
}

export default Board;
