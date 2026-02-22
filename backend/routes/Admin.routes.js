const express = require('express');
const router = express.Router();
const User = require('../models/User.model');
const Donor = require('../models/Donor.model');
const Donation = require('../models/Donation.model');
const { authenticate, isAdmin } = require('../middleware/Auth.middleware');

// Get dashboard stats
router.get('/dashboard', authenticate, isAdmin, async (req, res) => {
  try {
    const totalDonors = await Donor.countDocuments();
    const totalDonations = await Donation.countDocuments();
    const activeDonors = await Donor.countDocuments({ status: 'active' });
    const totalUsers = await User.countDocuments({ role: 'donor' });

    // Get today's donations
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayDonations = await Donation.countDocuments({
      donationDate: { $gte: today }
    });

    // Blood group distribution
    const bloodGroups = await Donor.aggregate([
      { $group: { _id: '$bloodGroup', count: { $sum: 1 } } }
    ]);

    res.json({
      totalDonors,
      totalDonations,
      activeDonors,
      totalUsers,
      todayDonations,
      bloodGroups
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', authenticate, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user role
router.patch('/users/:id/role', authenticate, isAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    res.json({ message: 'User role updated', user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;