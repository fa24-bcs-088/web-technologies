const path = require("path");
const express = require("express");
const logger = require("./middleware/logger");
const { apiNotFound, errorHandler } = require("./middleware/errors");

const app = express();

app.use(logger);
app.use(express.json());

app.use("/api/products", require("./routes/products"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api", apiNotFound);

// Serve the frontend from the same server (no CORS problems, no file:// problems).
// Only these files are public. We do NOT use express.static on the project
// folder, because that would also expose the server/ source code and data.
const FRONTEND_DIR = path.join(__dirname, "..");
const PUBLIC_FILES = [
  "index.html",
  "product.html",
  "cart.html",
  "checkout.html",
  "login.html",
  "register.html",
  "style.css",
  "script.js",
];
app.get("/", (req, res) => res.sendFile(path.join(FRONTEND_DIR, "index.html")));
PUBLIC_FILES.forEach((file) => {
  app.get("/" + file, (req, res) =>
    res.sendFile(path.join(FRONTEND_DIR, file)),
  );
});

app.use(errorHandler);

module.exports = app;
