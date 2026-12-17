import mongoose from "mongoose";
import config from "./config.js";
import Course from "./models/Course.js";
import Task from "./models/Task.js";

async function seed() {
  try {
    await mongoose.connect(config.mongoUri);

    const courses = [
      {
        name: "Web Programming",
        code: "WEB301"
      },
      {
        name: "Database Management",
        code: "DB301"
      },
      {
        name: "Software Engineering",
        code: "SE301"
      }
    ];

    const tasks = [
      { title: "Study React hooks", courseCode: "WEB301", status: "todo" },
      { title: "Practice REST API", courseCode: "WEB301", status: "doing" },
      { title: "Review MongoDB", courseCode: "DB301", status: "done" },
      { title: "Practice database queries", courseCode: "DB301", status: "todo" }, 
      { title: "Review software design", courseCode: "SE301", status: "doing" },
      { title: "Prepare project report", courseCode: "SE301", status: "todo" }
    ];

    for (const course of courses) {
      await Course.findOneAndUpdate(
        { code: course.code },
        { $setOnInsert: course },
        { upsert: true, runValidators: true }
      );
    }

    for (const task of tasks) {
      const course = await Course.findOne({ code: task.courseCode });

      await Task.findOneAndUpdate( { title: task.title, course: course._id }, { $setOnInsert: { title: task.title, course: course._id, status: task.status } },
         { upsert: true, runValidators: true }
      );
    }

    console.log("Database seeded successfully");

    console.log( "Courses:", await Course.countDocuments() );

    console.log( "Tasks:", await Task.countDocuments() );
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();