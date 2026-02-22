const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/Donor.controller');
const { authenticate, isAdmin, isDonor } = require('../middleware/Auth.middleware');

// Admin routes
router.post('/', authenticate, isAdmin, addDonor);
router.put('/:id', authenticate, isAdmin, updateDonor);
router.delete('/:id', authenticate, isAdmin, deleteDonor);
router.patch('/:id/status', authenticate, isAdmin, updateStatus);

// Public routes (accessible to both admin and donors)
router.get('/', authenticate, getAllDonors);
router.get('/search/blood-group/:bloodGroup', authenticate, searchByBloodGroup);
router.get('/emergency', authenticate, emergencySearch);
router.get('/area/:area', authenticate, getDonorsByArea);
router.get('/upcoming-eligible', authenticate, getUpcomingEligible);
router.get('/:id', authenticate, getDonorById);
router.get('/:id/eligibility', authenticate, checkEligibility);

module.exports = router;