const Task = require("../models/Task");


// ================= DASHBOARD STATS =================

const getDashboardStats = async (req, res) => {
  try {

    let tasks;

    // Admin sees all tasks
    if (req.user.role === "admin") {

      tasks = await Task.find()
        .populate("assignedTo", "name email");

    } else {

      // Member sees assigned tasks only
      tasks = await Task.find({
        assignedTo: req.user._id,
      }).populate("assignedTo", "name email");
    }

    // Total Tasks
    const totalTasks = tasks.length;

    // Status Counts
    const todoTasks = tasks.filter(
      task => task.status === "To Do"
    ).length;

    const inProgressTasks = tasks.filter(
      task => task.status === "In Progress"
    ).length;

    const doneTasks = tasks.filter(
      task => task.status === "Done"
    ).length;

    // Overdue Tasks
    const overdueTasks = tasks.filter(task =>
      new Date(task.dueDate) < new Date() &&
      task.status !== "Done"
    ).length;

    // Tasks Per User
    const tasksPerUser = {};

    tasks.forEach(task => {

      const userName = task.assignedTo.name;

      if (!tasksPerUser[userName]) {
        tasksPerUser[userName] = 0;
      }

      tasksPerUser[userName]++;

    });

    res.status(200).json({
      totalTasks,

      tasksByStatus: {
        todoTasks,
        inProgressTasks,
        doneTasks,
      },

      overdueTasks,

      tasksPerUser,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

module.exports = {
  getDashboardStats,
};