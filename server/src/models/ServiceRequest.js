const mongoose = require('mongoose');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../config/constants');

const historySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    note: { type: String, trim: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const serviceRequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, enum: CATEGORIES, required: true },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    // Numeric copy of priority (high = 3) so lists can sort by it.
    priorityRank: { type: Number, default: 2 },
    location: { type: String, required: true, trim: true },
    images: [{ type: String }],
    status: { type: String, enum: STATUSES, default: 'raised' },

    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // SLA
    dueAt: { type: Date, required: true },
    overdue: { type: Boolean, default: false },
    escalated: { type: Boolean, default: false },

    resolutionNote: { type: String, trim: true },
    assignedAt: Date,
    resolvedAt: Date,
    closedAt: Date,

    history: [historySchema],

    // Feedback, set once when the student closes the request.
    rating: {
      stars: { type: Number, min: 1, max: 5 },
      comment: { type: String, trim: true, maxlength: 500 },
      at: Date,
      flagged: { type: Boolean, default: false },
      reviewed: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

serviceRequestSchema.pre('validate', function setPriorityRank(next) {
  this.priorityRank = { low: 1, medium: 2, high: 3 }[this.priority] || 2;
  next();
});

// Indexes on the fields queried most.
serviceRequestSchema.index({ status: 1 });
serviceRequestSchema.index({ assignedTo: 1, status: 1 });
serviceRequestSchema.index({ raisedBy: 1, createdAt: -1 });
serviceRequestSchema.index({ department: 1, status: 1 });
serviceRequestSchema.index({ dueAt: 1, overdue: 1 });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
