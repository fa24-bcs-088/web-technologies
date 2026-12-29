require("dotenv").config({ quiet: true });
const path = require("path");
const express = require("express");
const connectDB = require("./config/db");

const app = express();

// Task 1: EJS views + static files
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

// Task 3: price formatter available in every view -> "Rs. 4,500.00"
app.locals.formatPrice = (n) =>
  "Rs. " + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Task 1: routes
app.use("/", require("./routes/shop"));

// Task 3: catch-all 404 for unknown URLs (after every route)
app.use((req, res) => {
  res.status(404).render("404", {
    title: "Page not found",
    heading: "Page not found",
    message: "Sorry, the page you asked for does not exist.",
  });
});

// Task 3: error-handling middleware - four parameters, registered last
app.use((err, req, res, next) => {
  console.error(err); // technical details stay on the server
  if (res.headersSent) return next(err);
  res.status(500).render("500", { title: "Something went wrong" });
});

// Task 2: connect to MongoDB first, then start listening
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});
