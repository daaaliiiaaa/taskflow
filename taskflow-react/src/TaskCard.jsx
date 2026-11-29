const MOVE_LABEL = { "to-do": "Start", doing: "Finish", done: "Reopen" };

function TaskCard({ task, onMove, onDelete, outdated }) {
  return (
    <li
      className={`task priority-${task.priority}${outdated ? " is-outdated" : ""}`}
    >
      <div className="task-head">
        <strong>{task.title}</strong>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </div>
      {task.description && <p className="task-desc">{task.description}</p>}
      <p className="task-dates">
        {task.startDate} → {task.endDate}
      </p>
      <div className="task-actions">
        <button type="button" className="step" onClick={() => onMove(task.id)}>
          {MOVE_LABEL[task.status]}
        </button>
        <button type="button" className="delete" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskCard;
