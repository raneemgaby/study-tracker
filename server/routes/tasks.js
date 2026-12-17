import express from "express";
import Task from "../models/Task.js";
import Course from "../models/Course.js";
import HttpError from "../middleware/HttpError.js";

const router = express.Router();

// Get all tasks
router.get("/", async (req, res) => {
  const tasks = await Task.find() .populate("course", "name code") .sort({ createdAt: -1 });
  res.json(tasks);
});


router.get("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id) .populate("course", "name code");
  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.json(task);
});


router.post("/", async (req, res) => {
  const { title, course, status, dueDate } = req.body ?? {};
  if (!course) {
    throw new HttpError(400, "Course is required");
  }

  const existingCourse = await Course.findById(course);
  if (!existingCourse) {
    throw new HttpError(400, "Course does not exist");
  }
  const task = await Task.create({ title, course, status, dueDate });
  await task.populate("course", "name code");
  res.status(201).json(task);
});


router.patch("/:id", async (req, res) => {
  const { title, status, dueDate } = req.body ?? {};
  const updates = {};
  if (title !== undefined) {
    updates.title = title;
  }
  if (status !== undefined) {
    updates.status = status;
  }
  if (dueDate !== undefined) {
    updates.dueDate = dueDate;
  }

  const task = await Task.findByIdAndUpdate( req.params.id, updates, { new: true, runValidators: true } ).populate("course", "name code");
  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.json(task);
});


router.delete("/:id", async (req, res) => {
  const task = await Task.findByIdAndDelete( req.params.id );
  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.status(204).end();
});

export default router;