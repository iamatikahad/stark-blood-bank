const express = require('express');
const router = express.Router();
const {
  recordDonation,
  getDonationHistory,
  getAllDonations,
  getMonthlyReport
} = require('../controllers/Donation.controller');
const { authenticate, isAdmin } = require('../middleware/Auth.middleware');

router.post('/', authenticate, isAdmin, recordDonation);
router.get('/', authenticate, getAllDonations);
router.get('/history/:donorId', authenticate, getDonationHistory);
router.get('/report/:year/:month', authenticate, isAdmin, getMonthlyReport);

module.exports = router;