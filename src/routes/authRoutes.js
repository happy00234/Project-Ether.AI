const express = require("express");

const {
  signupUser,
  loginUser,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// Public Routes
router.post("/signup", signupUser);

router.post("/login", loginUser);


// Protected Route Test
router.get("/me", protect, (req, res) => {
  res.status(200).json(req.user);
});


// Admin Only Route
router.get(
  "/admin",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome Admin",
    });
  }
);


module.exports = router;