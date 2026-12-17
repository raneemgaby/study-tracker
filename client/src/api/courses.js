import { request } from "./request.js";

export function getCourses() {
  return request("/courses");
}

export function getCourse(id) {
  return request(`/courses/${id}`);
}

export function createCourse(data) {
  return request("/courses", { method: "POST", body: JSON.stringify(data) });
}

export function updateCourse(id, data) {
  return request(`/courses/${id}`, { method: "PATCH", body: JSON.stringify(data) });
}

export function deleteCourse(id) {
  return request(`/courses/${id}`, { method: "DELETE" });
}