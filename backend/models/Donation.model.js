const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donationId: {
    type: String,
    required: true,
    unique: true
  },
  donorId: {
    type: String,
    required: true
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Donor'
  },
  donationDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  bloodUnits: {
    type: Number,
    default: 1
  },
  hospital: {
    type: String
  },
  notes: {
    type: String
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

donationSchema.pre('save', async function(next) {
  if (!this.donationId) {
    const count = await mongoose.model('Donation').countDocuments();
    this.donationId = `DONATE${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Donation', donationSchema);