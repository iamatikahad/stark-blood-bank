const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  donorId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  contactNumber: {
    type: String,
    required: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    area: String
  },
  email: {
    type: String,
    required: true
  },
  lastDonationDate: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'temporarily_ineligible'],
    default: 'active'
  },
  registeredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Generate unique donor ID
donorSchema.pre('save', async function(next) {
  if (!this.donorId) {
    const count = await mongoose.model('Donor').countDocuments();
    this.donorId = `DON${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Donor', donorSchema);