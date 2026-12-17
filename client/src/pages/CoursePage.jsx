import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCourse } from "../api/courses.js";
import { getTasks, updateTask, deleteTask } from "../api/tasks.js";
import TaskList from "../components/TaskList.jsx";
import Pagination from "../components/Pagination.jsx";

export default function CoursePage() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const limit = 10;

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    Promise.all([ getCourse(id), getTasks({ course: id, page, limit }) ]) .then(([courseData, taskData]) => {
        if (ignore) return;
        setCourse(courseData);
        const lastPage = Math.max( 1, Math.ceil(taskData.total / limit) );

        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setTasks(taskData.items);
        setTotal(taskData.total);
      })
      .catch(err => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => { ignore = true; }; }, [id, page, revision]);

  async function performAction(action) {
    setBusy(true);
    setError("");

    try {
      await action();
      setRevision(previous => previous + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="course-page">
      <Link to="/">← Back to all tasks</Link>
      {error && ( <p className="error" role="alert"> {error} </p> )}

      {loading ? (
        <p>Loading course...</p>
      ) : course && (
        <section className="panel">
          <h1>{course.name}</h1>
          <p>{course.code}</p>

          <div className="section-heading">
            <h2>Course tasks</h2>
            <span>{total} tasks</span>
          </div>

          <TaskList tasks={tasks} disabled={busy} onStatusChange={(taskId, status) => performAction(() => updateTask(taskId, { status }) ) } onDelete={taskId => performAction(() => deleteTask(taskId)) } />

          <Pagination page={page} limit={limit} total={total} onPageChange={setPage} disabled={busy || loading} />
        </section>
      )}
    </main>
  );
}