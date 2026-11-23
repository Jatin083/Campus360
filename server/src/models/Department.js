const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    // "service" departments handle requests; "academic" ones group students and faculty.
    type: { type: String, enum: ['service', 'academic'], default: 'service' },
    head: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    // Request categories routed to this department automatically.
    categories: [{ type: String, enum: CATEGORIES }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
