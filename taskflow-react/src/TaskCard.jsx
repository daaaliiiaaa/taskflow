import { useState } from "react";

const MOVE_LABEL = { "to-do": "Start", doing: "Finish", done: "Reopen" };

function TaskCard({ task, onMove, onDelete, onEdit, outdated }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  function startEdit() {
    setDraft(task.title);
    setEditing(true);
  }

  function finishEdit() {
    const title = draft.trim();
    if (title && title !== task.title) onEdit(task.id, title);
    setEditing(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") finishEdit();
  }

  return (
    <li
      className={`task priority-${task.priority}${outdated ? " is-outdated" : ""}`}
    >
      <div className="task-head">
        {editing ? (
          <input
            aria-label="Edit task title"
            maxLength="60"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={finishEdit}
            onKeyDown={handleKeyDown}
          />
        ) : (
          <strong title="Double-click to edit" onDoubleClick={startEdit}>
            {task.title}
          </strong>
        )}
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
