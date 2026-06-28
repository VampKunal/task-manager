const express = require("express");
const cors = require("cors");
const taskRoutes = require("./routes/taskRoutes");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  credentials: true
}));
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({ message: "OK" });
});

// Mount Routes
app.use("/api/tasks", taskRoutes);

// Error Handler Middleware
app.use(errorHandler);

module.exports = app;