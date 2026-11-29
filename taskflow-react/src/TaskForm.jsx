import { useState } from "react";

const empty = {
  title: "",
  description: "",
  startDate: "",
  endDate: "",
  priority: "medium",
  status: "to-do",
};

function TaskForm({ onAdd }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.id]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date");
      return;
    }
    setError("");
    onAdd({ ...form, title: form.title.trim() });
    setForm(empty);
  }

  return (
    <section className="add-task">
      <h2>Add Task</h2>
      <form id="taskForm" onSubmit={handleSubmit}>
        <label htmlFor="title">Task Name:</label>
        <input type="text" id="title" maxLength="60" required
          value={form.title} onChange={handleChange} />

        <label htmlFor="description">Description:</label>
        <textarea id="description" rows="3" maxLength="200"
          value={form.description} onChange={handleChange} />

        <label htmlFor="startDate">Start Date:</label>
        <input type="date" id="startDate" required
          value={form.startDate} onChange={handleChange} />

        <label htmlFor="endDate">End Date:</label>
        <input type="date" id="endDate" required
          value={form.endDate} onChange={handleChange} />

        <label htmlFor="priority">Priority:</label>
        <select id="priority" value={form.priority} onChange={handleChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <label htmlFor="status">Status:</label>
        <select id="status" value={form.status} onChange={handleChange}>
          <option value="to-do">To Do</option>
          <option value="doing">Doing</option>
          <option value="done">Done</option>
        </select>

        <p id="formError">{error}</p>

        <button type="submit">Add Task</button>
      </form>
    </section>
  );
}

export default TaskForm;