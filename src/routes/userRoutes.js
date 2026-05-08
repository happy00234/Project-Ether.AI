const express = require("express");

const User = require("../models/User");

const protect = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Get All Members
router.get(
  "/members",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {

    try {

      const members = await User.find({
        role: "member",
      }).select("-password");

      res.status(200).json(members);

    } catch (error) {

      res.status(500).json({
        message: "Server Error",
      });

    }

  }
);

module.exports = router;