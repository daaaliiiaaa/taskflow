import { useState, useEffect } from "react";
import Header from "./Header";
import TaskForm from "./TaskForm";
import Toolbar from "./Toolbar";
import Board from "./Board";
import "./App.css";

const KEY = "taskflow.tasks";
const NEXT = { "to-do": "doing", doing: "done", done: "to-do" };

const SAMPLE = [
  { id: 1, title: "Design board", description: "Sketch the layout",
    startDate: "2026-11-20", endDate: "2026-12-05", priority: "high", status: "to-do" },
  { id: 2, title: "Build form", description: "",
    startDate: "2026-11-22", endDate: "2026-12-10", priority: "medium", status: "doing" },
  { id: 3, title: "Setup Vite", description: "npm create vite",
    startDate: "2026-11-24", endDate: "2026-11-26", priority: "low", status: "done" },
  { id: 4, title: "Old task", description: "Past its end date",
    startDate: "2026-10-01", endDate: "2026-11-01", priority: "high", status: "to-do" },
];

function loadTasks() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return SAMPLE;
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : SAMPLE;
  } catch {
    return SAMPLE;
  }
}

function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (data) => setTasks([...tasks, { id: Date.now(), ...data }]);

  const moveTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: NEXT[t.status] } : t)));

  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const editTask = (id, title) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, title } : t)));

  const clearDone = () => setTasks(tasks.filter((t) => t.status !== "done"));

  const text = query.trim().toLowerCase();
  const visibleTasks = tasks.filter((t) => {
    const matchesText = `${t.title} ${t.description}`.toLowerCase().includes(text);
    const matchesPriority = priority === "all" || t.priority === priority;
    return matchesText && matchesPriority;
  });

  return (
    <>
      <Header count={tasks.length} />
      <TaskForm onAdd={addTask} />

      <main id="board">
        <h2>All Tasks</h2>
        <p id="summary">{tasks.length} tasks</p>

        <Toolbar
          query={query}
          priority={priority}
          onQueryChange={setQuery}
          onPriorityChange={setPriority}
          onClearDone={clearDone}
        />

        <Board tasks={visibleTasks} onMove={moveTask} onDelete={deleteTask} onEdit={editTask} />
      </main>

      <footer id="about">
        <p className="team-title">Built by</p>
        <ul className="team">
          <li>Deema Hammouri</li>
          <li>Dalia Obidat</li>
          <li>Feras</li>
        </ul>
      </footer>
    </>
  );
}

export default App;
