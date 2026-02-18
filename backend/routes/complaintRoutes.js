// backend/routes/complaintRoutes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  createComplaint,
  getComplaints,
  updateComplaintStatus,
  deleteComplaint,
  getCategoryStats // Ensure this is exported in the controller!
} = require("../controllers/complaintController");

// 1. Static routes first
router.get("/stats/category", protect, admin, getCategoryStats); 

// 2. Main routes
router.post("/", protect, upload.single("image"), createComplaint);
router.get("/", protect, getComplaints);

// 3. Parameter routes last
router.put("/:id", protect, updateComplaintStatus);
router.delete("/:id", protect, admin, deleteComplaint);

module.exports = router;