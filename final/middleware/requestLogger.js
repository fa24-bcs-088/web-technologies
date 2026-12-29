// Our own request logger (not morgan).
// Prints: METHOD URL STATUS TIMEms  - once the response has finished.
function requestLogger(req, res, next) {
  const start = Date.now();

  // "finish" fires after the response has been sent, so the status code is known
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });

  next(); // let the request continue to the next middleware
}

module.exports = requestLogger;
