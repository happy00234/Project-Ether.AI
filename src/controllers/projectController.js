const Project = require("../models/Project");
const User = require("../models/User");


// ================= CREATE PROJECT =================

const createProject = async (req, res) => {
  try {

    const { title, description, members } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    const project = await Project.create({
      title,
      description,

      createdBy: req.user._id,

      members: [...(members || []), req.user._id],
    });

    res.status(201).json({
      message: "Project created successfully",
      project,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


// ================= GET PROJECTS =================

const getProjects = async (req, res) => {
  try {

    const projects = await Project.find({
      members: req.user._id,
    })
      .populate("createdBy", "name email")
      .populate("members", "name email role");

    res.status(200).json(projects);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


// ================= ADD MEMBER =================

const addMemberToProject = async (req, res) => {
  try {

    const { projectId } = req.params;

    const { userId } = req.body;

    // Find project
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // Check user exists
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Prevent duplicate members
    if (project.members.includes(userId)) {
      return res.status(400).json({
        message: "User already a member",
      });
    }

    // Add member
    project.members.push(userId);

    await project.save();

    res.status(200).json({
      message: "Member added successfully",
      project,
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

const deleteProject = async (req, res) => {
  try {

    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // Only creator admin can delete
    if (
      project.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    await project.deleteOne();

    res.status(200).json({
      message: "Project deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};


module.exports = {
  createProject,
  getProjects,
  deleteProject,
  addMemberToProject,
};