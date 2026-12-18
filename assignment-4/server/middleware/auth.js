const jwt = require("jsonwebtoken");

// Custom middleware #2: protects a route. Expects  Authorization: Bearer <token>
module.exports = function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Login required." });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, name: payload.name, email: payload.email };
    next();
  } catch (e) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
};
