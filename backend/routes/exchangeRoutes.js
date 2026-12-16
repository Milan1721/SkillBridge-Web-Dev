const express = require('express');
const ExchangeRequest = require('../models/ExchangeRequest');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { generateStudyRoadmap } = require('../utils/aiMatcher');

const router = express.Router();

const USER_POPULATE = 'name email college department yearOfStudy avatarColor rating exchangesCompleted';

router.get('/', protect, async (req, res, next) => {
  try {
    const exchanges = await ExchangeRequest.find({
      $or: [{ sender: req.user._id }, { recipient: req.user._id }],
    })
      .populate('sender', USER_POPULATE)
      .populate('recipient', USER_POPULATE)
      .sort({ updatedAt: -1 });

    res.json({ exchanges });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const {
      recipientId,
      skillOfferedBySender,
      skillRequestedFromRecipient,
      exchangeType = 'Two-Way Swap',
      message = '',
      proposedSchedule = 'Weekends, 1 hour/session',
    } = req.body;

    if (!recipientId || !skillOfferedBySender || !skillRequestedFromRecipient) {
      return res.status(400).json({
        message: 'Recipient, offered skill, and requested skill are required.',
      });
    }

    if (String(recipientId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot send an exchange request to yourself.' });
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({ message: 'Recipient student not found.' });
    }

    const aiRoadmap = await generateStudyRoadmap({
      skillA: skillOfferedBySender,
      skillB: skillRequestedFromRecipient,
      partnerAName: req.user.name,
      partnerBName: recipient.name,
      exchangeType,
    });

    const created = await ExchangeRequest.create({
      sender: req.user._id,
      recipient: recipient._id,
      skillOfferedBySender,
      skillRequestedFromRecipient,
      exchangeType,
      message,
      proposedSchedule,
      aiRoadmap,
    });

    const populated = await ExchangeRequest.findById(created._id)
      .populate('sender', USER_POPULATE)
      .populate('recipient', USER_POPULATE);

    res.status(201).json({ exchange: populated });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['accepted', 'declined', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status update.' });
    }

    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange request not found.' });
    }

    const isSender = String(exchange.sender) === String(req.user._id);
    const isRecipient = String(exchange.recipient) === String(req.user._id);
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized to modify this exchange.' });
    }

    if ((status === 'accepted' || status === 'declined') && !isRecipient) {
      return res.status(403).json({ message: 'Only the recipient can accept or decline.' });
    }
    if (status === 'cancelled' && !isSender) {
      return res.status(403).json({ message: 'Only the sender can cancel this request.' });
    }

    const prevStatus = exchange.status;
    exchange.status = status;
    await exchange.save();

    if (status === 'completed' && prevStatus !== 'completed') {
      await User.updateMany(
        { _id: { $in: [exchange.sender, exchange.recipient] } },
        { $inc: { exchangesCompleted: 1, skillCredits: 30 } }
      );
    }

    const populated = await ExchangeRequest.findById(exchange._id)
      .populate('sender', USER_POPULATE)
      .populate('recipient', USER_POPULATE);

    res.json({ exchange: populated });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/notes', protect, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Note content is required.' });
    }

    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found.' });
    }

    const isMember =
      String(exchange.sender) === String(req.user._id) ||
      String(exchange.recipient) === String(req.user._id);
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    exchange.sessionNotes.push({
      authorId: req.user._id,
      authorName: req.user.name,
      content: content.trim(),
    });
    await exchange.save();

    const populated = await ExchangeRequest.findById(exchange._id)
      .populate('sender', USER_POPULATE)
      .populate('recipient', USER_POPULATE);

    res.json({ exchange: populated });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/resources', protect, async (req, res, next) => {
  try {
    const { title, url } = req.body;
    if (!title || !url) {
      return res.status(400).json({ message: 'Resource title and URL are required.' });
    }

    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found.' });
    }

    const isMember =
      String(exchange.sender) === String(req.user._id) ||
      String(exchange.recipient) === String(req.user._id);
    if (!isMember) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    exchange.sharedResources.push({
      title: title.trim(),
      url: url.trim(),
      addedBy: req.user.name,
    });
    await exchange.save();

    const populated = await ExchangeRequest.findById(exchange._id)
      .populate('sender', USER_POPULATE)
      .populate('recipient', USER_POPULATE);

    res.json({ exchange: populated });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/review', protect, async (req, res, next) => {
  try {
    const { rating, comment = '' } = req.body;
    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    const exchange = await ExchangeRequest.findById(req.params.id);
    if (!exchange) {
      return res.status(404).json({ message: 'Exchange not found.' });
    }

    const isSender = String(exchange.sender) === String(req.user._id);
    const isRecipient = String(exchange.recipient) === String(req.user._id);
    if (!isSender && !isRecipient) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    const alreadyReviewed = exchange.reviews.some(
      (r) => String(r.reviewer) === String(req.user._id)
    );
    if (alreadyReviewed) {
      return res.status(400).json({ message: 'You have already reviewed this exchange.' });
    }

    exchange.reviews.push({
      reviewer: req.user._id,
      reviewerName: req.user.name,
      rating: numericRating,
      comment: comment.trim(),
    });
    await exchange.save();

    const partnerId = isSender ? exchange.recipient : exchange.sender;
    const partner = await User.findById(partnerId);
    if (partner) {
      const totalScore = partner.rating * partner.reviewCount + numericRating;
      const newCount = partner.reviewCount + 1;
      partner.rating = Number((totalScore / newCount).toFixed(2));
      partner.reviewCount = newCount;
      await partner.save();
    }

    const populated = await ExchangeRequest.findById(exchange._id)
      .populate('sender', USER_POPULATE)
      .populate('recipient', USER_POPULATE);

    res.json({ exchange: populated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
