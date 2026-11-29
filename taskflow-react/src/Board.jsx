import Column from "./Column";

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function isOutdated(task) {
  return task.status !== "done" && task.endDate < todayString();
}

function Board({ tasks, onMove, onDelete, onEdit }) {
  const outdated = tasks.filter(isOutdated);
  const active = tasks.filter((t) => !isOutdated(t));
  const withStatus = (status) => active.filter((t) => t.status === status);

  return (
    <div className="columns">
      <Column title="To Do" tasks={withStatus("to-do")} onMove={onMove} onDelete={onDelete} onEdit={onEdit} />
      <Column title="Doing" tasks={withStatus("doing")} onMove={onMove} onDelete={onDelete} onEdit={onEdit} />
      <Column title="Done" tasks={withStatus("done")} onMove={onMove} onDelete={onDelete} onEdit={onEdit} />
      <Column title="Outdated" tasks={outdated} onMove={onMove} onDelete={onDelete} onEdit={onEdit} outdated />
    </div>
  );
}

export default Board;
