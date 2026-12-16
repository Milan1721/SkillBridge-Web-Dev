const express = require('express');
const User = require('../models/User');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/colleges', async (_req, res, next) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: '$college',
          studentCount: { $sum: 1 },
          totalExchanges: { $sum: '$exchangesCompleted' },
        },
      },
      { $sort: { studentCount: -1, _id: 1 } },
    ]);

    const colleges = stats.map((c) => ({
      name: c._id,
      studentCount: c.studentCount,
      totalExchanges: c.totalExchanges,
    }));

    res.json({ colleges });
  } catch (err) {
    next(err);
  }
});

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { search, college, category } = req.query;
    const filter = {};

    if (req.user) {
      filter._id = { $ne: req.user._id };
    }

    if (college && college !== 'All') {
      filter.college = college;
    }

    if (category && category !== 'All') {
      filter.$or = [
        { 'skillsOffered.category': category },
        { 'skillsWanted.category': category },
      ];
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const searchConditions = [
        { name: regex },
        { college: regex },
        { department: regex },
        { 'skillsOffered.name': regex },
        { 'skillsWanted.name': regex },
      ];

      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchConditions }];
        delete filter.$or;
      } else {
        filter.$or = searchConditions;
      }
    }

    const users = await User.find(filter).sort({ rating: -1, exchangesCompleted: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowedFields = [
      'name',
      'college',
      'department',
      'yearOfStudy',
      'bio',
      'availability',
      'links',
      'skillsOffered',
      'skillsWanted',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    });

    await req.user.save();
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
