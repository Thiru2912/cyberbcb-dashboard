require("dotenv").config();
const express = require("express");
const cors = require("cors");

// Import routes
const studentAuthRoutes = require("./routes/auth");
const adminAuthRoutes = require("./routes/adminAuth");
const assessmentRoutes = require("./routes/assessments");
const preAssessmentRoutes = require("./routes/preAssessment");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "CyberBCB API is running" });
});

// Student routes
app.use("/api/auth", studentAuthRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/pre-assessment", preAssessmentRoutes);

// Admin routes
app.use("/api/admin/auth", adminAuthRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error", error: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});

