import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCourses, createCourse, deleteCourse } from "../api/courses.js";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasks.js";
import TaskList from "../components/TaskList.jsx";
import Pagination from "../components/Pagination.jsx";

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [status, setStatus] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const limit = 10;

  useEffect(() => {
    let ignore = false;

    getCourses().then(data => { if (!ignore) setCourses(data); })
      .catch(err => { if (!ignore) setError(err.message); });

    return () => { ignore = true; }; }, [revision]);

  // Load filtered tasks
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getTasks({ status, course: courseFilter, page, limit }) .then(data => { if (ignore) return;

        const lastPage = Math.max( 1, Math.ceil(data.total / limit) );
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setTasks(data.items);
        setTotal(data.total);
      })
      .catch(err => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => { ignore = true; }; }, [status, courseFilter, page, revision]);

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

  function handleCreateCourse(event) {
    event.preventDefault();

    performAction(async () => {
      await createCourse({ name: courseName, code: courseCode });
      setCourseName("");
      setCourseCode("");
    });
  }

  function handleDeleteCourse(id) {
    performAction(async () => {
      await deleteCourse(id);

      if (courseFilter === id) {
        setCourseFilter("");
        setPage(1);
      }
      if (courseId === id) {
        setCourseId("");
      }
    });
  }

  function handleCreateTask(event) {
    event.preventDefault();

    performAction(async () => { await createTask({ title, course: courseId, status: "todo", dueDate: dueDate || undefined });
      setTitle("");
      setDueDate("");
      setPage(1);
    });
  }

  function handleStatusChange(id, newStatus) {
    performAction(() =>
      updateTask(id, { status: newStatus })
    );
  }

  function handleDeleteTask(id) {
    performAction(() => deleteTask(id));
  }

  return (
    <main className="dashboard">
      <aside className="panel">
        <h2>Courses</h2>

        <form onSubmit={handleCreateCourse}>
          <label>Course name</label>
          <input placeholder="Web Programming" value={courseName} onChange={event => setCourseName(event.target.value) } minLength={2} maxLength={80} required />
          <label>Course code</label>
          <input placeholder="WEB301" value={courseCode} onChange={event => setCourseCode(event.target.value) } required />
          <button disabled={busy}> Add course </button>
        </form>

        <div className="course-list">
          {courses.map(course => (
            <div className="course" key={course.id}>
              <Link to={`/courses/${course.id}`}>
                <strong>{course.name}</strong>
                <small>{course.code}</small>
              </Link>

              <button className="danger" disabled={busy} onClick={() => handleDeleteCourse(course.id) } > Delete </button>
            </div>
          ))}

          {courses.length === 0 && ( <p className="empty">No courses yet.</p> )}
        </div>
      </aside>

      <section className="main-content">
        <div className="panel">
          <h2>Create task</h2>

          <form onSubmit={handleCreateTask}>
            <label>Task title</label>
            <input placeholder="Enter a task" value={title} onChange={event => setTitle(event.target.value) } maxLength={120} required />
            <label>Course</label>

            <select value={courseId} onChange={event => setCourseId(event.target.value) } required >
              <option value="">Select course</option>
              {courses.map(course => ( <option key={course.id} value={course.id} > {course.name} </option> ))}
            </select>

            <label>Due date (optional)</label>
            <input type="date" value={dueDate} onChange={event => setDueDate(event.target.value) } />

            <button disabled={busy || !courseId}>
              Add task
            </button>
          </form>
        </div>

        {error && ( <p className="error" role="alert"> {error} </p> )}

        <div className="panel">
          <div className="section-heading">
            <h2>My tasks</h2>
            <span>{total} tasks</span>
          </div>

          <div className="filters">
            <select value={status} onChange={event => { setStatus(event.target.value); setPage(1); setError(""); }} >
              <option value="">All statuses</option>
              <option value="todo">To do</option>
              <option value="doing">Doing</option>
              <option value="done">Done</option>
            </select>

            <select value={courseFilter} onChange={event => { setCourseFilter(event.target.value); setPage(1); setError(""); }} >
              <option value="">All courses</option>
              {courses.map(course => ( <option key={course.id} value={course.id} > {course.name} </option> ))}
            </select>
          </div>

          {loading ? ( <p>Loading tasks...</p> ) : ( <TaskList tasks={tasks} onStatusChange={handleStatusChange} onDelete={handleDeleteTask} disabled={busy} /> )}

          <Pagination page={page} limit={limit} total={total} onPageChange={setPage} disabled={loading || busy} />
        </div>
      </section>
    </main>
  );
}