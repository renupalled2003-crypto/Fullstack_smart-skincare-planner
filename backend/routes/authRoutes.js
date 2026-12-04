const express = require("express");
const User = require("../models/User");
const { requireAuth, signToken } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 60 ||
        typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Enter a name (2-60 characters), a valid email, and a password of at least 8 characters" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return res.status(400).json({ message: "Email already registered" });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    const token = signToken(user);
    res.status(201).json({ token, user: { name: user.name, email: user.email } });
  } catch (e) {
    const status = e.code === 11000 ? 409 : 400;
    res.status(status).json({ message: status === 409 ? "Email already registered" : "Could not create account" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    const ok = await user.comparePassword(password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });
    const token = signToken(user);
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (e) {
    console.error("Login failed:", e.message);
    res.status(500).json({ message: "Could not sign in right now" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("name email");
    if (!user) return res.status(404).json({ message: "Account not found" });
    res.json({ user: { name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Could not load your account" });
  }
});

router.put("/me", requireAuth, async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ message: "Name must be between 2 and 60 characters" });
  }

  try {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name },
      { new: true, runValidators: true, select: "name email" }
    );
    if (!user) return res.status(404).json({ message: "Account not found" });
    res.json({ user: { name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: "Could not update your account" });
  }
});

module.exports = router;
