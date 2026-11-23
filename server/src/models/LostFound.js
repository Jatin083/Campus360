const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema(
  {
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, trim: true, maxlength: 500 },
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const lostFoundSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['lost', 'found'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000 },
    itemType: {
      type: String,
      enum: ['electronics', 'id_card', 'books', 'clothing', 'keys', 'wallet', 'bottle', 'other'],
      default: 'other',
    },
    location: { type: String, required: true, trim: true },
    date: { type: Date, default: Date.now },
    image: String,
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['open', 'claimed', 'returned'], default: 'open' },
    claims: [claimSchema],
  },
  { timestamps: true }
);

lostFoundSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('LostFound', lostFoundSchema);
