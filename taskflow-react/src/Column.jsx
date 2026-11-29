import TaskCard from "./TaskCard";

function Column({ title, tasks, onMove, onDelete, onEdit, outdated = false }) {
  return (
    <section className="column">
      <h3>
        {title} <span className="count">{tasks.length}</span>
      </h3>
      <ul>
        {tasks.length === 0 && <li className="empty">Nothing here yet</li>}
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onMove={onMove}
            onDelete={onDelete}
            onEdit={onEdit}
            outdated={outdated}
          />
        ))}
      </ul>
    </section>
  );
}

export default Column;
