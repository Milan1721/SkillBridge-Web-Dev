const mongoose = require('mongoose');

const roadmapWeekSchema = new mongoose.Schema(
  {
    week: { type: Number, required: true },
    title: { type: String, required: true },
    tasks: [{ type: String }],
  },
  { _id: false }
);

const exchangeRequestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    skillOfferedBySender: { type: String, required: true, trim: true },
    skillRequestedFromRecipient: { type: String, required: true, trim: true },
    exchangeType: {
      type: String,
      enum: ['Two-Way Swap', 'Mentorship'],
      default: 'Two-Way Swap',
    },
    message: { type: String, default: '', trim: true },
    proposedSchedule: { type: String, default: 'Weekends, 1 hour/session', trim: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'completed', 'cancelled'],
      default: 'pending',
    },
    aiRoadmap: {
      summary: { type: String, default: '' },
      weeks: { type: [roadmapWeekSchema], default: [] },
    },
    sessionNotes: [
      {
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        authorName: { type: String },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    sharedResources: [
      {
        title: { type: String, required: true },
        url: { type: String, required: true },
        addedBy: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    reviews: [
      {
        reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        reviewerName: { type: String },
        rating: { type: Number, min: 1, max: 5, required: true },
        comment: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
