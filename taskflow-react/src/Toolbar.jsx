function Toolbar({ query, priority, onQueryChange, onPriorityChange, onClearDone }) {
  return (
    <div className="toolbar">
      <label htmlFor="search">Search:</label>
      <input
        type="search"
        id="search"
        placeholder="Search by name or description"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />

      <label htmlFor="filterPriority">Priority:</label>
      <select
        id="filterPriority"
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value)}
      >
        <option value="all">All</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <button type="button" id="clearDone" onClick={onClearDone}>
        Clear Done
      </button>
    </div>
  );
}

export default Toolbar;
