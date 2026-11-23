const mongoose = require('mongoose');
const { ROLES } = require('../config/constants');

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    body: { type: String, required: true, trim: true, maxlength: 5000 },
    kind: { type: String, enum: ['notice', 'event'], default: 'notice' },
    eventDate: Date,
    // Empty arrays mean "everyone".
    audience: {
      roles: [{ type: String, enum: ROLES }],
      departments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
      years: [{ type: Number, min: 1, max: 5 }],
    },
    pinned: { type: Boolean, default: false },
    expiresAt: Date,
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

noticeSchema.index({ pinned: -1, createdAt: -1 });

module.exports = mongoose.model('Notice', noticeSchema);
