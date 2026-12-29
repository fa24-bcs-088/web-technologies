const mongoose = require("mongoose");

// Connects to MongoDB. On failure: print a clear message and stop the process.
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is missing. Create a .env file (see .env.example).");
    process.exit(1);
  }
  try {
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
