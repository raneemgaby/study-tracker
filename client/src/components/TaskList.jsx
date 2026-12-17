import { Link } from "react-router-dom";

export default function TaskList({ tasks, onStatusChange, onDelete, disabled }) {
  if (tasks.length === 0) {
    return <p className="empty">No tasks found.</p>;
  }

  return (
    <div className="task-list">
      {tasks.map(task => (
        <article className="task" key={task.id}>
          <div className="task-info">
            <h3>{task.title}</h3>
            {task.course && ( <Link to={`/courses/${task.course.id}`}> {task.course.name} </Link> )}
            <p> Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not specified"} </p>
          </div>

          <div className="task-actions">
            <select className={`status-${task.status}`} value={task.status} disabled={disabled} onChange={event => onStatusChange(task.id, event.target.value) } >
              <option value="todo">To do</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>

            <button className="danger" disabled={disabled} onClick={() => onDelete(task.id)} > Delete </button>
          </div>
        </article>
      ))}
    </div>
  );
}