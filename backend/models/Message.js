const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    conversationKey: { type: String, required: true, index: true },
    content: { type: String, required: true, trim: true },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

messageSchema.statics.makeKey = function makeKey(idA, idB) {
  return [String(idA), String(idB)].sort().join('_');
};

module.exports = mongoose.model('Message', messageSchema);
