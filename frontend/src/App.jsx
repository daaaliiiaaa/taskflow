import { useCallback, useEffect, useState } from "react";
import { api, clearToken, getToken } from "./api";
import AuthForm from "./AuthForm";
import Board from "./Board";
import Header from "./Header";
import TaskForm from "./TaskForm";
import Toolbar from "./Toolbar";
import "./App.css";

const NEXT = { todo: "doing", doing: "done", done: "todo" };

function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(getToken()));
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");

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

  function retry() {
    setLoading(true);
    fetchBoard();
  }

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

  const replace = (updated) => setTasks((ts) => ts.map((t) => (t.id === updated.id ? updated : t)));

  async function guarded(fn) {
    setError("");
    try {
      await fn();
      refreshStats();
    } catch (err) {
      setError(err.message);
    }
  }

  const actions = {
    add: async (data) => {
      const task = await api("/tasks", { method: "POST", body: data });
      setTasks((ts) => [task, ...ts]);
      refreshStats();
    },
    move: (task) =>
      guarded(async () => replace(await api(`/tasks/${task.id}`, { method: "PATCH", body: { status: NEXT[task.status] } }))),
    edit: (id, title) =>
      guarded(async () => replace(await api(`/tasks/${id}`, { method: "PATCH", body: { title } }))),
    remove: (id) =>
      guarded(async () => {
        await api(`/tasks/${id}`, { method: "DELETE" });
        setTasks((ts) => ts.filter((t) => t.id !== id));
      }),
    suggest: async (id) => replace(await api(`/tasks/${id}/suggest`, { method: "POST" })),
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

  async function clearDone() {
    const done = tasks.filter((t) => t.status === "done");
    if (done.length === 0 || !window.confirm(`Delete ${done.length} done tasks?`)) return;
    await guarded(async () => {
      await Promise.all(done.map((t) => api(`/tasks/${t.id}`, { method: "DELETE" })));
      setTasks((ts) => ts.filter((t) => t.status !== "done"));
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
      <Header user={user} stats={stats} onLogout={logout} />
      <TaskForm onAdd={actions.add} />

      <main id="board">
        <h2>All Tasks</h2>
        <p id="summary">{loading ? "Loading your board…" : `${tasks.length} tasks`}</p>
        {error && (
          <p className="banner-error" role="alert">
            {error} <button type="button" className="link" onClick={retry}>Retry</button>
          </p>
        )}

        <Toolbar
          query={query}
          priority={priority}
          onQueryChange={setQuery}
          onPriorityChange={setPriority}
          onClearDone={clearDone}
        />

        <Board tasks={visibleTasks} actions={actions} />
      </main>

      <footer id="about">
        <p className="team-title">Built by</p>
        <ul className="team">
          <li>Dalia Obeidat</li>
          <li>Deema Hammouri</li>
          <li>Feras</li>
        </ul>
      </footer>
    </>
  );
}

export default App;
