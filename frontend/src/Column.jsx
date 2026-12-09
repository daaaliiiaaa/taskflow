import TaskCard from "./TaskCard";

function Column({ title, tone, empty, tasks, actions, loading, late }) {
  return (
    <section className={`column tone-${tone}`} aria-label={`${title}, ${tasks.length} tasks`}>
      <h3 className="column-head">
        <span className="dot" aria-hidden="true" />
        {title}
        <span className="count">{tasks.length}</span>
      </h3>
      <ul className="task-list">
        {loading && (
          <>
            <li className="skeleton" aria-hidden="true" />
            <li className="skeleton short" aria-hidden="true" />
          </>
        )}
        {!loading && tasks.length === 0 && <li className="empty">{empty}</li>}
        {!loading && tasks.map((task) => <TaskCard key={task.id} task={task} actions={actions} late={late} />)}
      </ul>
    </section>
  );
}

export default Column;
