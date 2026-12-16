const express = require('express');
const User = require('../models/User');
const { protect, signToken } = require('../middleware/auth');

const router = express.Router();

const AVATAR_COLORS = ['#4f46e5', '#0d9488', '#ea580c', '#db2777', '#2563eb', '#7c3aed', '#059669'];

router.post('/register', async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      college,
      department,
      yearOfStudy,
      bio,
      availability,
      skillsOffered,
      skillsWanted,
    } = req.body;

    if (!name || !email || !password || !college) {
      return res.status(400).json({
        message: 'Name, email, password, and college are required.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await User.create({
      name,
      email,
      password,
      college,
      department: department || 'Computer Science',
      yearOfStudy: yearOfStudy || '2nd Year',
      bio: bio || '',
      avatarColor,
      availability: Array.isArray(availability) && availability.length > 0 ? availability : ['Weekends'],
      skillsOffered: Array.isArray(skillsOffered) ? skillsOffered : [],
      skillsWanted: Array.isArray(skillsWanted) ? skillsWanted : [],
    });

    const userObj = user.toObject();
    delete userObj.password;

    const token = signToken(user._id);
    res.status(201).json({ token, user: userObj });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const userObj = user.toObject();
    delete userObj.password;

    const token = signToken(user._id);
    res.json({ token, user: userObj });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

router.get('/demo-accounts', async (_req, res, next) => {
  try {
    const users = await User.find({})
      .select('name email college department yearOfStudy avatarColor skillsOffered skillsWanted')
      .limit(6)
      .sort({ createdAt: 1 });
    res.json({ accounts: users });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
