const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/auth");
const rules = require("../middleware/validators");

const router = express.Router();

function makeToken(user) {
  return jwt.sign(
    { id: user._id.toString(), name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const errors = {};
    if (typeof name !== "string" || !rules.name.test(name.trim()))
      errors.name = "Enter your full name (letters and spaces only).";
    if (typeof email !== "string" || !rules.email.test(email.trim()))
      errors.email = "Enter a valid email.";
    if (typeof password !== "string" || password.length < 8)
      errors.password = "Password must be at least 8 characters.";
    if (Object.keys(errors).length) {
      return res.status(400).json({ error: "Validation failed.", errors });
    }

    const exists = await User.findOne({ email: email.trim().toLowerCase() });
    if (exists) return res.status(409).json({ error: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email, passwordHash });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (e) {
    next(e);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    // same message for "no such user" and "wrong password"
    if (!ok) return res.status(401).json({ error: "Invalid email or password." });

    res.status(200).json({ token: makeToken(user), user: publicUser(user) });
  } catch (e) {
    next(e);
  }
});

// GET /api/auth/me - who am I? (protected)
router.get("/me", requireAuth, (req, res) => {
  res.status(200).json({ user: req.user });
});

module.exports = router;
