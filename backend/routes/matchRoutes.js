const express = require('express');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { computeAIMatch, generateStudyRoadmap } = require('../utils/aiMatcher');

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const { minScore = 0, matchType = 'All', crossCollegeOnly = 'false' } = req.query;
    const candidates = await User.find({ _id: { $ne: req.user._id } });

    let matches = candidates.map((candidate) => {
      const analysis = computeAIMatch(req.user, candidate);
      return {
        student: candidate,
        ...analysis,
      };
    });

    if (Number(minScore) > 0) {
      matches = matches.filter((m) => m.matchScore >= Number(minScore));
    }
    if (matchType && matchType !== 'All') {
      matches = matches.filter((m) => m.matchType === matchType);
    }
    if (crossCollegeOnly === 'true') {
      matches = matches.filter((m) => m.crossCollege);
    }

    matches.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      matches,
      meta: {
        totalEvaluated: candidates.length,
        twoWaySwaps: matches.filter((m) => m.matchType === 'Two-Way Swap').length,
        crossCollegeMatches: matches.filter((m) => m.crossCollege).length,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/roadmap', protect, async (req, res, next) => {
  try {
    const { partnerId, skillA, skillB, exchangeType = 'Two-Way Swap' } = req.body;
    let partnerName = 'Your Partner';
    if (partnerId) {
      const partner = await User.findById(partnerId).select('name');
      if (partner) partnerName = partner.name;
    }

    const roadmap = await generateStudyRoadmap({
      skillA: skillA || req.user.skillsOffered?.[0]?.name || 'Core Skill',
      skillB: skillB || req.user.skillsWanted?.[0]?.name || 'Target Skill',
      partnerAName: req.user.name,
      partnerBName: partnerName,
      exchangeType,
    });

    res.json({ roadmap });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
