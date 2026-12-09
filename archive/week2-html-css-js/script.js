const KEY = "taskflow.tasks";
const COLUMNS = ["to-do", "doing", "done", "out-dated"];
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const $ = (id) => document.getElementById(id);
const form = $("taskForm");
const formError = $("formError");
const summary = $("summary");

let tasks = load();

/* ---------- storage ---------- */

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

/* ---------- helpers ---------- */

function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function columnOf(task) {
  if (task.status !== "done" && task.endDate < todayString()) {
    return "out-dated";
  }
  return task.status;
}

function makeButton(text, className, action) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.dataset.action = action;
  btn.textContent = text;
  return btn;
}

/* ---------- one card ---------- */

function createTaskCard(task) {
  const card = document.createElement("li");
  card.className = `task priority-${task.priority}`;
  if (columnOf(task) === "out-dated") card.classList.add("is-outdated");
  card.dataset.id = task.id;

  const head = document.createElement("div");
  head.className = "task-head";
  const title = document.createElement("strong");
  title.textContent = task.title;
  const badge = document.createElement("span");
  badge.className = `badge badge-${task.priority}`;
  badge.textContent = task.priority;
  head.append(title, badge);
  card.append(head);

  if (task.description) {
    const desc = document.createElement("p");
    desc.className = "task-desc";
    desc.textContent = task.description;
    card.append(desc);
  }

  const dates = document.createElement("p");
  dates.className = "task-dates";
  dates.textContent = `${task.startDate} to ${task.endDate}`;
  card.append(dates);

  const actions = document.createElement("div");
  actions.className = "task-actions";
  if (task.status === "to-do") {
    actions.append(makeButton("Start", "step", "move"));
  } else if (task.status === "doing") {
    actions.append(makeButton("Finish", "step", "move"));
  } else {
    actions.append(makeButton("Reopen", "step", "move"));
  }
  actions.append(makeButton("Delete", "delete", "delete"));
  card.append(actions);

  return card;
}

/* ---------- draw everything from the tasks array ---------- */

function render() {
  for (const name of COLUMNS) {
    const items = tasks
      .filter((t) => columnOf(t) === name && matchesFilters(t))
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

    const list = $(name);
    list.replaceChildren(...items.map(createTaskCard));

    if (items.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "Nothing here yet";
      list.append(empty);
    }

    $(`count-${name}`).textContent = items.length;
  }
  summary.textContent = `${tasks.length} tasks`;
}

/* ---------- add a task ---------- */

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = $("title").value.trim();
  const startDate = $("startDate").value;
  const endDate = $("endDate").value;

  if (!title) {
    formError.textContent = "Please enter a task name.";
    return;
  }
  if (endDate < startDate) {
    formError.textContent = "End date cannot be before start date.";
    return;
  }
  formError.textContent = "";

  tasks.push({
    id: Date.now(),
    title,
    description: $("description").value.trim(),
    startDate,
    endDate,
    priority: $("priority").value,
    status: $("status").value,
  });

  save();
  render();
  form.reset();
  $("title").focus();
});

/* ---------- start ---------- */

$("today").textContent = new Date().toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

render();
/* ---------- move and delete (one listener for the whole board) ---------- */

const board = $("board");
const NEXT = { "to-do": "doing", doing: "done", done: "to-do" };

function moveTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, status: NEXT[t.status] } : t));
  save();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  save();
  render();
}

board.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn || !btn.dataset.action) return;

  const card = btn.closest(".task");
  if (!card) return;
  const id = Number(card.dataset.id);

  if (btn.dataset.action === "move") moveTask(id);
  if (btn.dataset.action === "delete") deleteTask(id);
});

/* ---------- search, filter, clear done ---------- */

function matchesFilters(task) {
  const text = $("search").value.trim().toLowerCase();
  const priority = $("filterPriority").value;
  const matchesText = `${task.title} ${task.description}`.toLowerCase().includes(text);
  const matchesPriority = priority === "all" || task.priority === priority;
  return matchesText && matchesPriority;
}

$("search").addEventListener("input", render);
$("filterPriority").addEventListener("change", render);

$("clearDone").addEventListener("click", () => {
  tasks = tasks.filter((t) => t.status !== "done");
  save();
  render();
});
