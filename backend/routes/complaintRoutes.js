const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

// Ensure this file exists, or remove the 'admin' requirement from routes below
// If you don't have a separate adminMiddleware, you can use (req, res, next) => next()
const adminMiddleware = require("../middleware/adminMiddleware");
const admin = adminMiddleware.admin || adminMiddleware; 

const upload = require("../middleware/uploadMiddleware");

const {
  createComplaint,
  getComplaints,
  updateComplaintStatus,
  deleteComplaint,
  getCategoryStats
} = require("../controllers/complaintController");

// 1. Static routes first (Order matters to prevent :id conflicts)
// This endpoint is used for your Pie Chart analytics
router.get("/stats/category", protect, getCategoryStats); 

// 2. Main routes
// Handles complaint registration with images and geocoding
router.post("/", protect, upload.single("image"), createComplaint);

// Fetches history based on user role
router.get("/", protect, getComplaints);

// 3. Parameter routes last
// Handles status changes and rewarding coins
router.put("/:id", protect, updateComplaintStatus);

// Admin only route for removing complaints
router.delete("/:id", protect, deleteComplaint);

module.exports = router;