import { useCallback, useEffect, useRef, useState } from "react";
import { api, clearToken, getToken } from "./api";
import AuthForm from "./AuthForm";
import Board from "./Board";
import Header from "./Header";
import Overview from "./Overview";
import TaskDialog from "./TaskDialog";
import Toast from "./Toast";
import Toolbar from "./Toolbar";
import "./App.css";

const NEXT = { todo: "doing", doing: "done", done: "todo" };
const MOVED = { doing: "Started", done: "Done", todo: "Reopened" };

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");
  const [dialog, setDialog] = useState({ open: false, task: null });
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((text, options = {}) => {
    clearTimeout(toastTimer.current);
    setToast({ text, ...options });
    toastTimer.current = setTimeout(() => setToast(null), options.action ? 6000 : 3500);
  }, []);

  const refreshStats = useCallback(() => {
    api("/stats").then(setStats).catch(() => {});
  }, []);

  // Loads the user and their tasks. State is only set in the promise callbacks.
  const fetchBoard = useCallback(
    () =>
      Promise.all([api("/auth/me"), api("/tasks")])
        .then(([me, list]) => {
          setUser(me);
          setTasks(list);
          setError("");
          refreshStats();
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false)),
    [refreshStats],
  );

  useEffect(() => {
    if (loggedIn) fetchBoard();
  }, [loggedIn, fetchBoard]);

  useEffect(() => {
    const onLogout = () => {
      setLoggedIn(false);
      setUser(null);
      setTasks([]);
    };
    window.addEventListener("taskflow:logout", onLogout);
    return () => window.removeEventListener("taskflow:logout", onLogout);
  }, []);

  function logout() {
    clearToken();
    setLoggedIn(false);
    setUser(null);
    setTasks([]);
    setStats(null);
  }

  function retry() {
    setLoading(true);
    fetchBoard();
  }

  const replace = (updated) => setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));

  async function guarded(fn) {
    try {
      await fn();
      refreshStats();
    } catch (err) {
      notify(err.message, { error: true });
    }
  }

  async function restore(task) {
    const { title, description, priority, status, start_date, end_date } = task;
    await guarded(async () => {
      const copy = await api("/tasks", {
        method: "POST",
        body: { title, description, priority, status, start_date, end_date },
      });
      setTasks((ts) => [copy, ...ts]);
      setToast(null);
    });
  }

  const actions = {
    openEdit: (task) => setDialog({ open: true, task }),
    move: (task) =>
      guarded(async () => {
        const updated = await api(`/tasks/${task.id}`, { method: "PATCH", body: { status: NEXT[task.status] } });
        replace(updated);
        notify(`${MOVED[updated.status]}: ${updated.title}`);
      }),
    drop: (id, status) => {
      const task = tasks.find((t) => t.id === id);
      if (!task || task.status === status) return;
      setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)));
      guarded(async () => {
        try {
          replace(await api(`/tasks/${id}`, { method: "PATCH", body: { status } }));
          notify(`${MOVED[status]}: ${task.title}`);
        } catch (err) {
          replace(task);
          throw err;
        }
      });
    },
    remove: (task) =>
      guarded(async () => {
        await api(`/tasks/${task.id}`, { method: "DELETE" });
        setTasks((ts) => ts.filter((t) => t.id !== task.id));
        notify(`Deleted "${task.title}"`, { action: { label: "Undo", run: () => restore(task) } });
      }),
    suggest: async (id) => {
      const updated = await api(`/tasks/${id}/suggest`, { method: "POST" });
      replace(updated);
      notify(`AI planned ${updated.steps.length} steps`);
    },
    toggleStep: (taskId, stepId, done) =>
      guarded(async () => {
        const step = await api(`/tasks/${taskId}/steps/${stepId}`, { method: "PATCH", body: { done } });
        setTasks((ts) =>
          ts.map((t) =>
            t.id === taskId ? { ...t, steps: t.steps.map((s) => (s.id === step.id ? step : s)) } : t,
          ),
        );
      }),
  };

  async function saveTask(data) {
    if (dialog.task) {
      const updated = await api(`/tasks/${dialog.task.id}`, { method: "PATCH", body: data });
      replace(updated);
      notify("Changes saved");
    } else {
      const created = await api("/tasks", { method: "POST", body: data });
      setTasks((ts) => [created, ...ts]);
      notify("Task added");
    }
    refreshStats();
  }

  async function clearDone() {
    const done = tasks.filter((t) => t.status === "done");
    if (done.length === 0 || !window.confirm(`Delete ${done.length} finished task(s)?`)) return;
    await guarded(async () => {
      await Promise.all(done.map((t) => api(`/tasks/${t.id}`, { method: "DELETE" })));
      setTasks((ts) => ts.filter((t) => t.status !== "done"));
      notify(`Cleared ${done.length} finished task(s)`);
    });
  }

  if (!loggedIn) {
    return (
      <AuthForm
        onLogin={() => {
          setLoading(true);
          setLoggedIn(true);
        }}
      />
    );
  }

  const text = query.trim().toLowerCase();
  const visibleTasks = tasks.filter((t) => {
    const matchesText = `${t.title} ${t.description}`.toLowerCase().includes(text);
    const matchesPriority = priority === "all" || t.priority === priority;
    return matchesText && matchesPriority;
  });

  return (
    <>
      <a href="#board" className="skip-link">Skip to board</a>
      <Header user={user} onLogout={logout} />

      <main className="page">
        <Overview user={user} stats={stats} loading={loading} />

        <section id="board" className="board" aria-labelledby="board-title">
          <div className="section-head">
            <h2 id="board-title">Board</h2>
            <p className="muted">
              {loading ? "Loading your tasks" : `${visibleTasks.length} of ${tasks.length} tasks`}
            </p>
          </div>

          {error && (
            <div className="banner" role="alert">
              <span>{error}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={retry}>Try again</button>
            </div>
          )}

          <Toolbar
            query={query}
            priority={priority}
            onQueryChange={setQuery}
            onPriorityChange={setPriority}
            onClearDone={clearDone}
            onNew={() => setDialog({ open: true, task: null })}
            doneCount={tasks.filter((t) => t.status === "done").length}
          />

          <Board tasks={visibleTasks} actions={actions} loading={loading} />
        </section>
      </main>

      <footer id="about" className="footer">
        <div className="footer-inner">
          <div>
            <p className="footer-title">TaskFlow</p>
            <p className="muted">Built for the Full-Stack AI Bootcamp capstone. React, FastAPI, PostgreSQL and Groq.</p>
          </div>
          <ul className="team" aria-label="Team">
            <li>Dalia Obeidat</li>
            <li>Deema Hammouri</li>
            <li>Feras Harb</li>
          </ul>
        </div>
      </footer>

      <TaskDialog
        open={dialog.open}
        task={dialog.task}
        onClose={() => setDialog({ open: false, task: null })}
        onSave={saveTask}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}

export default App;
