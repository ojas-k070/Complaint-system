const Complaint = require("../models/Complaint");

// @desc    Create new complaint
const createComplaint = async (req, res) => {
  try {
    // 1. Destructure title, description, category, and NEW lat/lng from req.body
    const { title, description, category, lat, lng } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    // 2. Create the complaint with the location object
    const complaint = new Complaint({
      title,
      description,
      category,
      user: req.user._id, 
      image: req.file ? req.file.filename : null,
      location: {
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null
      }
    });

    const savedComplaint = await complaint.save();
    res.status(201).json(savedComplaint);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error creating complaint" });
  }
};

// @desc    Get all complaints (Admin sees all, User sees own)
const getComplaints = async (req, res) => {
  try {
    let complaints;
    if (req.user.role === "admin") {
      complaints = await Complaint.find().populate("user", "name email");
    } else {
      complaints = await Complaint.find({ user: req.user._id });
    }
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: "Error fetching complaints" });
  }
};

// @desc    Update status
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: "Update failed" });
  }
};

// @desc    Delete complaint
const deleteComplaint = async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: "Complaint removed" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
};

// @desc    Get count of complaints grouped by Category
const getCategoryStats = async (req, res) => {
  try {
    const stats = await Complaint.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          name: "$_id",
          value: "$count",
          _id: 0
        }
      }
    ]);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: "Error fetching category stats" });
  }
};

module.exports = {
  createComplaint,
  getComplaints,
  updateComplaintStatus,
  deleteComplaint,
  getCategoryStats
};