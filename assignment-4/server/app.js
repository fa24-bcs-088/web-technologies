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

// serve the frontend from the same server (no CORS problems, no file:// problems)
app.use(express.static(path.join(__dirname, "..")));

app.use(errorHandler);

module.exports = app;
