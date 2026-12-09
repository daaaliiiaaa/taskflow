import { useEffect, useRef, useState } from "react";
import { api } from "./api";
import Icon from "./Icon";

const EMPTY = { title: "", description: "", start_date: "", end_date: "", priority: "medium", status: "todo" };

function toForm(task) {
  if (!task) return EMPTY;
  return {
    title: task.title,
    description: task.description || "",
    start_date: task.start_date || "",
    end_date: task.end_date || "",
    priority: task.priority,
    status: task.status,
  };
}

// Apple-style sheet for creating or editing a task. The native <dialog> traps focus and closes on Esc.
function TaskDialog({ open, task, onClose, onSave }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {open && <SheetForm key={task ? task.id : "new"} task={task} onClose={onClose} onSave={onSave} />}
    </dialog>
  );
}

function SheetForm({ task, onClose, onSave }) {
  const [form, setForm] = useState(() => toForm(task));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const editing = Boolean(task);
  const [idea, setIdea] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [filled, setFilled] = useState(false);

  async function fillWithAI(e) {
    e.preventDefault();
    if (idea.trim().length < 3) return;
    setError("");
    setDrafting(true);
    try {
      const d = await api("/ai/draft", { method: "POST", body: { text: idea.trim() } });
      setForm((f) => ({
        ...f,
        title: d.title,
        description: d.description,
        priority: d.priority,
        end_date: d.end_date || f.end_date,
      }));
      setFilled(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setDrafting(false);
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (form.start_date && form.end_date && form.end_date < form.start_date) {
      setError("End date cannot be before start date.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        status: form.status,
        start_date: form.start_date || null,
        end_date: form.end_date || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="sheet-body" onSubmit={handleSubmit}>
      <div className="sheet-head">
        <h2 id="sheet-title">{editing ? "Edit task" : "New task"}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          <Icon name="x" size={18} />
        </button>
      </div>

      {!editing && (
        <div className="quick-add">
          <label htmlFor="idea">
            <Icon name="sparkles" size={16} /> Describe it, and AI fills the form
          </label>
          <div className="quick-add-row">
            <input
              id="idea"
              maxLength="300"
              placeholder="e.g. Finish the report by Friday, it's urgent"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fillWithAI(e)}
            />
            <button type="button" className="btn btn-ai btn-sm" onClick={fillWithAI}
              disabled={drafting || idea.trim().length < 3}>
              {drafting ? <span className="spinner" aria-hidden="true" /> : <Icon name="sparkles" size={15} />}
              {drafting ? "Thinking" : "Fill"}
            </button>
          </div>
          {filled && <p className="hint" role="status">Filled by AI. Check it, then add the task.</p>}
        </div>
      )}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" name="title" required maxLength="100" autoFocus={editing}
          placeholder="e.g. Write the project report" value={form.title} onChange={handleChange} />
      </div>

      <div className="field">
        <label htmlFor="description">Description <span className="optional">Optional</span></label>
        <textarea id="description" name="description" rows="3" maxLength="500"
          placeholder="What does done look like? The AI uses this to plan the steps."
          value={form.description} onChange={handleChange} />
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="start_date">Start</label>
          <input id="start_date" name="start_date" type="date" value={form.start_date} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="end_date">Due</label>
          <input id="end_date" name="end_date" type="date" value={form.end_date} onChange={handleChange} />
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="priority">Priority</label>
          <select id="priority" name="priority" value={form.priority} onChange={handleChange}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            <option value="todo">To Do</option>
            <option value="doing">Doing</option>
            <option value="done">Done</option>
          </select>
        </div>
      </div>

      {error && (
        <p className="inline-error" role="alert"><Icon name="alert" size={16} /> {error}</p>
      )}

      <div className="sheet-actions">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy && <span className="spinner" aria-hidden="true" />}
          {editing ? "Save changes" : "Add task"}
        </button>
      </div>
    </form>
  );
}

export default TaskDialog;
