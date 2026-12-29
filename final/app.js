require("dotenv").config({ quiet: true });
const path = require("path");
const express = require("express");
const connectDB = require("./config/db");

const app = express();

// Task 1: EJS views + static files
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// Task 1: routes
app.use("/", require("./routes/shop"));

// Task 2: connect to MongoDB first, then start listening
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
