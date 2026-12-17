import { Routes, Route, Link, useParams } from "react-router-dom";
import TasksPage from "./pages/TasksPage.jsx";
import CoursePage from "./pages/CoursePage.jsx";

function CourseRoute() {
  const { id } = useParams();
  return <CoursePage key={id} />;
}

export default function App() {
  return (
    <>
      <header className="navbar"> <Link to="/" className="brand"> Study Tracker </Link> <Link to="/">My Tasks</Link> </header>
      <Routes>
        <Route path="/" element={<TasksPage />} />
        <Route path="/courses/:id" element={<CourseRoute />} />
        <Route path="*" element={ <main className="course-page"> <h2>Page not found</h2> <Link to="/">Return home</Link> </main> } /> </Routes>
    </>
  );
}