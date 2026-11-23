const mongoose = require('mongoose');
const { FACILITY_TYPES } = require('../config/constants');

const facilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    type: { type: String, enum: FACILITY_TYPES, required: true },
    capacity: { type: Number, min: 1, required: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    // Hours the facility can be booked, "HH:MM".
    openTime: { type: String, default: '08:00' },
    closeTime: { type: String, default: '20:00' },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Facility', facilitySchema);
