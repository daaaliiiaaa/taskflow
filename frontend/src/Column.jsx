import { useState } from "react";
import TaskCard from "./TaskCard";

function Column({ status, title, tone, empty, tasks, actions, loading, late }) {
  const [over, setOver] = useState(false);
  const droppable = Boolean(status);

  return (
    <section
      className={`column tone-${tone}${over ? " is-over" : ""}`}
      aria-label={`${title}, ${tasks.length} tasks`}
      onDragOver={(e) => {
        if (!droppable) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDrop={(e) => {
        if (!droppable) return;
        e.preventDefault();
        setOver(false);
        const id = Number(e.dataTransfer.getData("text/plain"));
        if (id) actions.drop(id, status);
      }}
    >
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
