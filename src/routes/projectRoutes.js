const express = require("express");

const {
  createProject,
  getProjects,
  addMemberToProject,
  deleteProject,
} = require("../controllers/projectController");

const protect = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Admin Only - Create Project
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createProject
);
router.get("/", protect, getProjects);
router.put(
  "/:projectId/add-member",
  protect,
  authorizeRoles("admin"),
  addMemberToProject
);
// Delete project
router.delete(
  "/:projectId",
  protect,
  authorizeRoles("admin"),
  deleteProject
);

module.exports = router;