import mongoose from "mongoose";
import app from "./app.js";
import config from "./config.js";

async function startServer() {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("Connected to MongoDB");
    app.listen(config.port, "0.0.0.0",()=> {
      console.log(`Server running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();