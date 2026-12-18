// 404 for unknown /api routes
function apiNotFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler (4 arguments = Express error middleware)
function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Malformed JSON body." });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
}

module.exports = { apiNotFound, errorHandler };
