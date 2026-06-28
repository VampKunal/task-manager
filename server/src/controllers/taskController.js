const Task = require("../models/Task");
const asyncHandler = require("../middleware/asyncHandler");

exports.createTask = asyncHandler(async (req, res) => {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title || title.trim() === "") {
        res.status(400);
        throw new Error("Task title is required");
    }

    const validStatuses = ["Pending", "In Progress", "Completed"];
    if (status && !validStatuses.includes(status)) {
        res.status(400);
        throw new Error("Invalid status value");
    }

    const validPriorities = ["Low", "Medium", "High"];
    if (priority && !validPriorities.includes(priority)) {
        res.status(400);
        throw new Error("Invalid priority value");
    }

    const newTask = new Task({
        title,
        description,
        status,
        priority,
        dueDate,
    });

    const savedTask = await newTask.save();
    res.status(201).json(savedTask);
});

exports.getAllTasks = asyncHandler(async (req, res) => {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tasks);
});

exports.getTaskById = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        res.status(404);
        throw new Error("Task not found");
    }

    res.status(200).json(task);
});

exports.updateTask = asyncHandler(async (req, res) => {
    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined && title.trim() === "") {
        res.status(400);
        throw new Error("Task title cannot be empty");
    }

    const validStatuses = ["Pending", "In Progress", "Completed"];
    if (status && !validStatuses.includes(status)) {
        res.status(400);
        throw new Error("Invalid status value");
    }

    const validPriorities = ["Low", "Medium", "High"];
    if (priority && !validPriorities.includes(priority)) {
        res.status(400);
        throw new Error("Invalid priority value");
    }

    const updatedTask = await Task.findByIdAndUpdate(
        req.params.id,
        { title, description, status, priority, dueDate },
        { new: true, runValidators: true }
    );

    if (!updatedTask) {
        res.status(404);
        throw new Error("Task not found");
    }

    res.status(200).json(updatedTask);
});


exports.deleteTask = asyncHandler(async (req, res) => {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
        res.status(404);
        throw new Error("Task not found");
    }

    res.status(200).json({ message: "Task deleted successfully" });
});
