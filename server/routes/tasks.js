import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Course from "../models/Course.js";
import HttpError from "../middleware/HttpError.js";

const router = express.Router();

router.get("/", async (req, res) => {
  const { status, course } = req.query;
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const filter = {};

  if (status !== undefined) {
    if (!["todo", "doing", "done"].includes(status)) {
      throw new HttpError(400, "Invalid status");
    }
    filter.status = status;
  }
  if (course !== undefined) {
    if (!mongoose.isObjectIdOrHexString(course)) {
      throw new HttpError(400, "Invalid course id");
    }
    filter.course = course;
  }
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new HttpError(400, "Invalid page");
  }
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    throw new HttpError(400, "Invalid limit");
  }

  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(skip)) {
    throw new HttpError(400, "Invalid page");
  }
  
  const items = await Task.find(filter) .populate("course", "name code") .sort({ createdAt: -1, _id: -1 }) .skip(skip) .limit(limit);
  const total = await Task.countDocuments(filter);

  res.json({ items, page, limit, total }); });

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
  if (!mongoose.isObjectIdOrHexString(course)) {
    throw new HttpError(400, "Invalid course id");
  }

  const existingCourse = await Course.findById(course);

  if (!existingCourse) {
    throw new HttpError(404, "Course does not exist");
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

router.delete("/:id", async (req, res) => { const task = await Task.findByIdAndDelete( req.params.id );

  if (!task) {
    throw new HttpError(404, "Task not found");
  }
  res.status(204).end();
});

export default router;