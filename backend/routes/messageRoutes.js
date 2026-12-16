const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/conversations', protect, async (req, res, next) => {
  try {
    const myId = req.user._id;
    const messages = await Message.find({
      $or: [{ sender: myId }, { recipient: myId }],
    })
      .populate('sender', 'name college avatarColor yearOfStudy')
      .populate('recipient', 'name college avatarColor yearOfStudy')
      .sort({ createdAt: -1 });

    const threadMap = new Map();
    for (const msg of messages) {
      const isMeSender = String(msg.sender._id) === String(myId);
      const partner = isMeSender ? msg.recipient : msg.sender;
      const partnerId = String(partner._id);

      if (!threadMap.has(partnerId)) {
        threadMap.set(partnerId, {
          partner,
          lastMessage: msg.content,
          lastMessageAt: msg.createdAt,
          unreadCount: !isMeSender && !msg.read ? 1 : 0,
        });
      } else if (!isMeSender && !msg.read) {
        threadMap.get(partnerId).unreadCount += 1;
      }
    }

    res.json({ conversations: Array.from(threadMap.values()) });
  } catch (err) {
    next(err);
  }
});

router.get('/:partnerId', protect, async (req, res, next) => {
  try {
    const { partnerId } = req.params;
    const partner = await User.findById(partnerId).select(
      'name college department yearOfStudy avatarColor skillsOffered'
    );
    if (!partner) {
      return res.status(404).json({ message: 'Student not found.' });
    }

    const conversationKey = Message.makeKey(req.user._id, partnerId);

    await Message.updateMany(
      { conversationKey, recipient: req.user._id, read: false },
      { $set: { read: true } }
    );

    const messages = await Message.find({ conversationKey }).sort({ createdAt: 1 });
    res.json({ partner, messages });
  } catch (err) {
    next(err);
  }
});

router.post('/:partnerId', protect, async (req, res, next) => {
  try {
    const { partnerId } = req.params;
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content cannot be empty.' });
    }

    const partner = await User.findById(partnerId).select('_id');
    if (!partner) {
      return res.status(404).json({ message: 'Recipient not found.' });
    }

    const conversationKey = Message.makeKey(req.user._id, partnerId);
    const message = await Message.create({
      sender: req.user._id,
      recipient: partnerId,
      conversationKey,
      content: content.trim(),
    });

    const io = req.app.get('io');
    if (io) {
      io.to(String(partnerId)).emit('new_message', {
        message,
        senderId: String(req.user._id),
      });
    }

    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
