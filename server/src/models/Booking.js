const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Date as "YYYY-MM-DD" and times as "HH:MM", so string comparison is correct.
    date: { type: String, required: true },
    start: { type: String, required: true },
    end: { type: String, required: true },
    purpose: { type: String, required: true, trim: true, maxlength: 200 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  },
  { timestamps: true }
);

bookingSchema.index({ facility: 1, date: 1, status: 1 });
bookingSchema.index({ bookedBy: 1, date: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
