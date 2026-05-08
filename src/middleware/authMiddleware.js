const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {

      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user
      const user = await User.findById(decoded.id).select("-password");

      // If user not found
      if (!user) {
        return res.status(401).json({
          message: "User not found",
        });
      }

      // Attach user to request
      req.user = user;

      next();

    } else {

      return res.status(401).json({
        message: "Not authorized, no token",
      });

    }

  } catch (error) {

    return res.status(401).json({
      message: "Token failed",
    });

  }
};

module.exports = protect;