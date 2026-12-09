import { useState } from "react";
import Icon from "./Icon";

const MOVE = {
  todo: { label: "Start", icon: "arrowRight" },
  doing: { label: "Finish", icon: "check" },
  done: { label: "Reopen", icon: "rotate" },
};

function formatDate(value) {
  if (!value) return "";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function dueLabel(value) {
  if (!value) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(`${value}T00:00:00`) - today) / 86400000);
  if (days < 0) return { text: `${-days} day${days === -1 ? "" : "s"} late`, tone: "late" };
  if (days === 0) return { text: "Due today", tone: "soon" };
  if (days === 1) return { text: "Due tomorrow", tone: "soon" };
  if (days <= 7) return { text: `${days} days left`, tone: "week" };
  return null;
}

function Ring({ done, total }) {
  const r = 8;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r={r} className="ring-track" />
      <circle cx="11" cy="11" r={r} className="ring-fill"
        strokeDasharray={c} strokeDashoffset={c - (total ? done / total : 0) * c} />
    </svg>
  );
}

function TaskCard({ task, actions, late }) {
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
  const move = MOVE[task.status];
  const due = task.status === "done" ? null : dueLabel(task.end_date);

  return (
    <li
      className={`card${late ? " is-late" : ""}${task.status === "done" ? " is-done" : ""}`}
      draggable="true"
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(task.id));
        e.dataTransfer.effectAllowed = "move";
        e.currentTarget.classList.add("is-dragging");
      }}
      onDragEnd={(e) => e.currentTarget.classList.remove("is-dragging")}
    >
      <div className="card-top">
        <span className={`chip chip-${task.priority}`}>{task.priority}</span>
        <div className="card-tools">
          <button type="button" className="icon-btn" aria-label={`Edit ${task.title}`} onClick={() => actions.openEdit(task)}>
            <Icon name="pencil" size={15} />
          </button>
          <button type="button" className="icon-btn danger" aria-label={`Delete ${task.title}`} disabled={busy}
            onClick={() => run(() => actions.remove(task))}>
            <Icon name="trash" size={15} />
          </button>
        </div>
      </div>

      <h4 className="card-title">{task.title}</h4>
      {task.description && <p className="card-desc">{task.description}</p>}

      {(task.start_date || task.end_date) && (
        <p className={`card-date${late ? " late" : ""}`}>
          <Icon name="calendar" size={14} />
          {task.start_date && formatDate(task.start_date)}
          {task.start_date && task.end_date && " – "}
          {task.end_date && formatDate(task.end_date)}
          {due && <span className={`due-tag due-${due.tone}`}>{due.text}</span>}
        </p>
      )}

      {task.steps.length > 0 && (
        <div className="steps">
          <p className="steps-head">
            <Ring done={doneSteps} total={task.steps.length} />
            <span>Steps</span>
            <span className="steps-count">{doneSteps} of {task.steps.length}</span>
          </p>
          <ol>
            {task.steps.map((step) => (
              <li key={step.id}>
                <label className={step.done ? "is-checked" : ""}>
                  <input type="checkbox" checked={step.done}
                    onChange={() => actions.toggleStep(task.id, step.id, !step.done)} />
                  <span className="checkbox" aria-hidden="true"><Icon name="check" size={12} /></span>
                  <span>{step.text}</span>
                </label>
              </li>
            ))}
          </ol>
        </div>
      )}

      {aiError && <p className="inline-error small" role="alert"><Icon name="alert" size={14} /> {aiError}</p>}

      <div className="card-actions">
        {task.status !== "done" && (
          <button type="button" className="btn btn-ai btn-sm" disabled={thinking} onClick={suggest}>
            {thinking ? <span className="spinner" aria-hidden="true" /> : <Icon name="sparkles" size={15} />}
            {thinking ? "Thinking" : task.steps.length ? "New steps" : "Break into steps"}
          </button>
        )}
        <button type="button" className="btn btn-secondary btn-sm" disabled={busy}
          onClick={() => run(() => actions.move(task))}>
          <Icon name={move.icon} size={15} /> {move.label}
        </button>
      </div>
    </li>
  );
}

export default TaskCard;
