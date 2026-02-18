const express = require("express");
const router = express.Router();

// Ensure these names match the function names in userController.js exactly
const {
  registerUser,
  loginUser,
  getProfile
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Private route - Used by App.js to check if the user is an Admin
router.get("/profile", protect, getProfile);

module.exports = router;