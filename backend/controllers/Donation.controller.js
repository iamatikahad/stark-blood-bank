const Donation = require('../models/Donation.model');
const Donor = require('../models/Donor.model');

// Record new donation
const recordDonation = async (req, res) => {
  try {
    const { donorId, donationDate, bloodUnits, hospital, notes } = req.body;

    // Find donor
    const donor = await Donor.findOne({ donorId: donorId });
    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Check eligibility
    if (donor.lastDonationDate) {
      const lastDonation = new Date(donor.lastDonationDate);
      const nextEligible = new Date(lastDonation);
      nextEligible.setDate(nextEligible.getDate() + 90);
      
      if (new Date() < nextEligible) {
        return res.status(400).json({ 
          message: 'Donor is not eligible yet. Must wait 90 days between donations.'
        });
      }
    }

    // Create donation record
    const donation = new Donation({
      donorId,
      donor: donor._id,
      donationDate: donationDate || new Date(),
      bloodUnits,
      hospital,
      notes,
      recordedBy: req.userId
    });

    await donation.save();

    // Update donor's last donation date
    donor.lastDonationDate = donation.donationDate;
    await donor.save();

    res.status(201).json({
      message: 'Donation recorded successfully',
      donation
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get donation history
const getDonationHistory = async (req, res) => {
  try {
    const { donorId } = req.params;
    const donations = await Donation.find({ donorId })
      .populate('donor', 'name bloodGroup')
      .sort({ donationDate: -1 });

    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all donations
const getAllDonations = async (req, res) => {
  try {
    const donations = await Donation.find()
      .populate('donor', 'name bloodGroup')
      .sort({ donationDate: -1 });

    res.json(donations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get monthly donation report
const getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.params;
    
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const donations = await Donation.find({
      donationDate: { $gte: startDate, $lte: endDate }
    }).populate('donor', 'name bloodGroup');

    // Group by blood group
    const bloodGroupStats = {};
    donations.forEach(donation => {
      const bloodGroup = donation.donor.bloodGroup;
      if (!bloodGroupStats[bloodGroup]) {
        bloodGroupStats[bloodGroup] = {
          count: 0,
          totalUnits: 0
        };
      }
      bloodGroupStats[bloodGroup].count++;
      bloodGroupStats[bloodGroup].totalUnits += donation.bloodUnits;
    });

    res.json({
      month,
      year,
      totalDonations: donations.length,
      totalUnits: donations.reduce((sum, d) => sum + d.bloodUnits, 0),
      bloodGroupStats,
      donations
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  recordDonation,
  getDonationHistory,
  getAllDonations,
  getMonthlyReport
};