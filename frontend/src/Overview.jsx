function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const CARDS = [
  { key: "todo", label: "To Do", tone: "blue" },
  { key: "doing", label: "Doing", tone: "orange" },
  { key: "done", label: "Done", tone: "green" },
  { key: "outdated", label: "Late", tone: "red" },
];

function Overview({ user, stats, loading }) {
  const total = stats ? stats.todo + stats.doing + stats.done : 0;
  const percent = total ? Math.round((stats.done / total) * 100) : 0;
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <section className="overview" aria-labelledby="greeting">
      <div className="overview-head">
        <div>
          <p className="eyebrow">{today}</p>
          <h1 id="greeting">
            {greeting()}{user ? `, ${user.name.split(" ")[0]}` : ""}.
          </h1>
        </div>
        <div className="progress-block" aria-label={`${percent}% of tasks done`}>
          <div className="progress-label">
            <span>Team progress</span>
            <strong>{percent}%</strong>
          </div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>

      <ul className="stat-grid">
        {CARDS.map((c) => (
          <li key={c.key} className={`stat-card tone-${c.tone}`}>
            <span className="stat-label"><span className="dot" aria-hidden="true" />{c.label}</span>
            <span className="stat-value">{loading || !stats ? "–" : stats[c.key]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Overview;
