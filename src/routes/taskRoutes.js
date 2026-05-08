const express = require("express");

const {
  createTask,
  getTasks,
  updateTaskStatus,
  deleteTask,
} = require("../controllers/taskController");

const protect = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Admin Only - Create Task
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createTask
);
router.get("/", protect, getTasks);
router.put(
  "/:taskId/status",
  protect,
  updateTaskStatus
);
router.delete(
  "/:taskId",
  protect,
  authorizeRoles("admin"),
  deleteTask
);

module.exports = router;