const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");


// ================= CREATE TASK =================

const createTask = async (req, res) => {
  try {

    const {
      title,
      description,
      dueDate,
      priority,
      project,
      assignedTo,
    } = req.body;

    // Validation
    if (
      !title ||
      !description ||
      !dueDate ||
      !project ||
      !assignedTo
    ) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    // Check project exists
    const existingProject = await Project.findById(project);

    if (!existingProject) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // Check assigned user exists
    const existingUser = await User.findById(assignedTo);

    if (!existingUser) {
      return res.status(404).json({
        message: "Assigned user not found",
      });
    }

    // Check user is member of project
    const isMember = existingProject.members.some(
  (memberId) => memberId.toString() === assignedTo
);

if (!isMember) {
      return res.status(400).json({
        message: "User is not a project member",
      });
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      dueDate,
      priority,

      project,

      assignedTo,

      createdBy: req.user._id,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};
const getTasks = async (req, res) => {
  try {

    let tasks;

    // Admin can see all tasks
    if (req.user.role === "admin") {

      tasks = await Task.find()
        .populate("project", "title")
        .populate("assignedTo", "name email")
        .populate("createdBy", "name");

    } else {

      // Members see only assigned tasks
      tasks = await Task.find({
        assignedTo: req.user._id,
      })
        .populate("project", "title")
        .populate("assignedTo", "name email")
        .populate("createdBy", "name");
    }

    res.status(200).json(tasks);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

const updateTaskStatus = async (req, res) => {
  try {

    const { taskId } = req.params;

    const { status } = req.body;

    // Find task
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Member can update only own tasks
    if (
      req.user.role === "member" &&
      task.assignedTo.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    // Update status
    task.status = status;

    await task.save();

    res.status(200).json({
      message: "Task status updated",
      task,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};
const deleteTask = async (req, res) => {
  try {

    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    await task.deleteOne();

    res.status(200).json({
      message: "Task deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

module.exports = {
  createTask,
  getTasks,
  updateTaskStatus,
  deleteTask,
};