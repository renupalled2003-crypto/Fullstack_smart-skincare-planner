require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const routineRoutes = require("./routes/routineRoutes");
const authRoutes = require("./routes/authRoutes");
const skinProfileRoutes = require("./routes/skinProfileRoutes");
const productRoutes = require("./routes/productRoutes");

const app = express();
const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_URL || "").split(",").map(origin => origin.trim()).filter(Boolean)
]);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("Frontend origin is not allowed"));
  }
}));
app.use(express.json({ limit: "20kb" }));

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be set to a random value of at least 32 characters in backend/.env.");
  process.exit(1);
}

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", database: "connected", message: "Smart Skincare Planner API is running" });
});

app.use("/api/routines", routineRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/skin-profile", skinProfileRoutes);
app.use("/api/profile", skinProfileRoutes);
app.use("/api/products", productRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

app.use((error, req, res, next) => {
  console.error("Request failed:", error.message);
  res.status(error.status || 500).json({ message: error.status ? error.message : "An unexpected server error occurred" });
});

const PORT = Number(process.env.PORT) || 3000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  });
