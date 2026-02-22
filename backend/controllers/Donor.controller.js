const Donor = require('../models/Donor.model');
const Donation = require('../models/Donation.model');

// Add new donor
const addDonor = async (req, res) => {
  try {
    const donorData = req.body;
    donorData.registeredBy = req.userId;

    const donor = new Donor(donorData);
    await donor.save();

    res.status(201).json({
      message: 'Donor added successfully',
      donor
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all donors
const getAllDonors = async (req, res) => {
  try {
    const donors = await Donor.find().sort({ createdAt: -1 });
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get donor by ID
const getDonorById = async (req, res) => {
  try {
    const donor = await Donor.findOne({ 
      $or: [
        { _id: req.params.id },
        { donorId: req.params.id }
      ]
    });

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Get donation history
    const donations = await Donation.find({ donorId: donor.donorId })
      .sort({ donationDate: -1 });

    res.json({ donor, donations });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Update donor
const updateDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: Date.now() },
      { new: true }
    );

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    res.json({ message: 'Donor updated successfully', donor });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete donor
const deleteDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndDelete(req.params.id);

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    // Also delete associated donations
    await Donation.deleteMany({ donorId: donor.donorId });

    res.json({ message: 'Donor deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Search by blood group
const searchByBloodGroup = async (req, res) => {
  try {
    const { bloodGroup } = req.params;
    const donors = await Donor.find({ 
      bloodGroup: bloodGroup,
      status: 'active'
    });
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Check eligibility (90-day rule)
const checkEligibility = async (req, res) => {
  try {
    const donorId = req.params.id;
    const donor = await Donor.findById(donorId);

    if (!donor) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    if (!donor.lastDonationDate) {
      return res.json({ 
        eligible: true, 
        message: 'Donor has never donated before',
        nextEligibleDate: new Date()
      });
    }

    const lastDonation = new Date(donor.lastDonationDate);
    const nextEligibleDate = new Date(lastDonation);
    nextEligibleDate.setDate(nextEligibleDate.getDate() + 90);

    const today = new Date();
    const daysLeft = Math.ceil((nextEligibleDate - today) / (1000 * 60 * 60 * 24));

    res.json({
      eligible: today >= nextEligibleDate,
      lastDonationDate: lastDonation,
      nextEligibleDate: nextEligibleDate,
      daysLeft: daysLeft > 0 ? daysLeft : 0,
      message: today >= nextEligibleDate ? 
        'Donor is eligible to donate' : 
        `Donor will be eligible in ${daysLeft} days`
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Emergency donor search (eligible only)
const emergencySearch = async (req, res) => {
  try {
    const { bloodGroup } = req.query;
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    let query = {
      status: 'active',
      $or: [
        { lastDonationDate: { $lte: ninetyDaysAgo } },
        { lastDonationDate: null }
      ]
    };

    if (bloodGroup) {
      query.bloodGroup = bloodGroup;
    }

    const donors = await Donor.find(query);
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Area-wise donor listing
const getDonorsByArea = async (req, res) => {
  try {
    const { area } = req.params;
    const donors = await Donor.find({ 'address.area': area });
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Update donor status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const donor = await Donor.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({ message: 'Status updated successfully', donor });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get upcoming eligible donors
const getUpcomingEligible = async (req, res) => {
  try {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const donors = await Donor.find({
      lastDonationDate: { $ne: null },
      status: 'active'
    });

    const upcomingEligible = donors.filter(donor => {
      const lastDonation = new Date(donor.lastDonationDate);
      const eligibleDate = new Date(lastDonation);
      eligibleDate.setDate(eligibleDate.getDate() + 90);
      return eligibleDate >= today && eligibleDate <= nextWeek;
    });

    res.json(upcomingEligible);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  addDonor,
  getAllDonors,
  getDonorById,
  updateDonor,
  deleteDonor,
  searchByBloodGroup,
  checkEligibility,
  emergencySearch,
  getDonorsByArea,
  updateStatus,
  getUpcomingEligible
};