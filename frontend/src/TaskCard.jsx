import { useState } from "react";

const MOVE_LABEL = { todo: "Start", doing: "Finish", done: "Reopen" };

function TaskCard({ task, actions, outdated }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [aiError, setAiError] = useState("");

  async function run(fn) {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  }

  function startEdit() {
    setDraft(task.title);
    setEditing(true);
  }

  function finishEdit() {
    const title = draft.trim();
    setEditing(false);
    if (title && title !== task.title) run(() => actions.edit(task.id, title));
  }

  async function suggest() {
    setAiError("");
    setThinking(true);
    try {
      await actions.suggest(task.id);
    } catch (err) {
      setAiError(err.message);
    } finally {
      setThinking(false);
    }
  }

  const doneSteps = task.steps.filter((s) => s.done).length;

  return (
    <li className={`task priority-${task.priority}${outdated ? " is-outdated" : ""}`}>
      <div className="task-head">
        {editing ? (
          <input
            aria-label="Edit task title"
            maxLength="100"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={finishEdit}
            onKeyDown={(e) => e.key === "Enter" && finishEdit()}
          />
        ) : (
          <strong title="Double-click to edit" onDoubleClick={startEdit}>
            {task.title}
          </strong>
        )}
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </div>
      {task.description && <p className="task-desc">{task.description}</p>}
      {(task.start_date || task.end_date) && (
        <p className="task-dates">
          {task.start_date || "…"} → {task.end_date || "…"}
        </p>
      )}

      {task.steps.length > 0 && (
        <div className="steps">
          <p className="steps-title">
            AI steps <span>{doneSteps}/{task.steps.length}</span>
          </p>
          <ol>
            {task.steps.map((step) => (
              <li key={step.id}>
                <label className={step.done ? "step-done" : ""}>
                  <input
                    type="checkbox"
                    checked={step.done}
                    onChange={() => actions.toggleStep(task.id, step.id, !step.done)}
                  />
                  {step.text}
                </label>
              </li>
            ))}
          </ol>
        </div>
      )}

      {aiError && <p className="ai-error" role="alert">{aiError}</p>}

      <div className="task-actions">
        <button type="button" className="step" disabled={busy}
          onClick={() => run(() => actions.move(task))}>
          {MOVE_LABEL[task.status]}
        </button>
        {task.status !== "done" && (
          <button type="button" className="ai" disabled={thinking} onClick={suggest}>
            {thinking ? "Thinking…" : task.steps.length ? "✨ New steps" : "✨ Break into steps"}
          </button>
        )}
        <button type="button" className="delete" disabled={busy}
          onClick={() => window.confirm(`Delete "${task.title}"?`) && run(() => actions.remove(task.id))}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskCard;
