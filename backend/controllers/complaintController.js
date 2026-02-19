const Complaint = require("../models/Complaint");
const axios = require("axios"); // Added for Geocoding API calls

// @desc    Create new complaint with Reverse Geocoding
const createComplaint = async (req, res) => {
  try {
    const { title, description, category, lat, lng } = req.body;
    if (!title || !description || !category) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    let address = "";

    // NEW: Convert coordinates to address name using OpenStreetMap (Nominatim)
    if (lat && lng) {
      try {
        const geoRes = await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
          { headers: { "User-Agent": "ComplaintSystem/1.0" } }
        );
        address = geoRes.data.display_name || "Address not found";
      } catch (err) {
        console.error("Geocoding Error:", err);
        address = "Location captured, but address lookup failed";
      }
    }

    const complaint = new Complaint({
      title,
      description,
      category,
      user: req.user._id,
      image: req.file ? req.file.filename : null,
      location: {
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
        address: address // Saving the exact location name here
      }
    });

    const savedComplaint = await complaint.save();
    res.status(201).json(savedComplaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error creating complaint" });
  }
};

// @desc    Get complaints (Admin sees all, User sees own)
const getComplaints = async (req, res) => {
  try {
    let complaints;
    if (req.user.role === "admin") {
      complaints = await Complaint.find().sort({ createdAt: -1 }).populate("user", "name email");
    } else {
      complaints = await Complaint.find({ user: req.user._id }).sort({ createdAt: -1 });
    }
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: "Error fetching complaints" });
  }
};

// @desc    Update status and add Admin Remark
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, adminRemark } = req.body; 
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, adminRemark },
      { new: true } 
    );
    if (!complaint) return res.status(404).json({ message: "Not found" });
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
};

// @desc    Delete a complaint
const deleteComplaint = async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Complaint removed" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
};

// @desc    Get stats for the Admin Chart
const getCategoryStats = async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $project: { name: "$_id", value: "$count", _id: 0 } }
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching category stats" });
  }
};

module.exports = { createComplaint, getComplaints, updateComplaintStatus, deleteComplaint, getCategoryStats };