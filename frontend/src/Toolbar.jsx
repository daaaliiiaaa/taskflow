import Icon from "./Icon";

const OPTIONS = [
  { value: "all", label: "All" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

function Toolbar({ query, priority, onQueryChange, onPriorityChange, onClearDone, onNew, doneCount }) {
  return (
    <div className="toolbar">
      <div className="search-field">
        <Icon name="search" size={16} />
        <label htmlFor="search" className="sr-only">Search tasks</label>
        <input
          type="search"
          id="search"
          placeholder="Search tasks"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
        />
      </div>

      <div className="segmented" role="radiogroup" aria-label="Filter by priority">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={priority === o.value}
            className={priority === o.value ? "is-selected" : ""}
            onClick={() => onPriorityChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="toolbar-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClearDone} disabled={doneCount === 0}>
          <Icon name="trash" size={16} /> Clear done
        </button>
        <button type="button" className="btn btn-primary" onClick={onNew}>
          <Icon name="plus" size={18} /> New task
        </button>
      </div>
    </div>
  );
}

export default Toolbar;
