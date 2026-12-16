const SKILL_CLUSTERS = [
  ['react', 'reactjs', 'react.js', 'frontend', 'mern', 'javascript', 'jsx', 'next', 'nextjs'],
  ['node', 'nodejs', 'node.js', 'express', 'expressjs', 'backend', 'api', 'mern', 'rest'],
  ['mongodb', 'mongo', 'database', 'nosql', 'mongoose', 'sql', 'postgres'],
  ['python', 'ml', 'machine learning', 'deep learning', 'ai', 'nlp', 'data science', 'pytorch', 'tensorflow'],
  ['figma', 'ui', 'ux', 'ui/ux', 'design', 'prototyping', 'wireframe', 'css', 'tailwind'],
  ['docker', 'kubernetes', 'k8s', 'devops', 'ci/cd', 'aws', 'cloud', 'linux'],
  ['dsa', 'data structures', 'algorithms', 'competitive programming', 'system design', 'leetcode'],
  ['react native', 'flutter', 'dart', 'mobile', 'android', 'ios'],
  ['cybersecurity', 'security', 'owasp', 'ethical hacking', 'linux', 'networking'],
  ['public speaking', 'communication', 'pitching', 'soft skills', 'leadership'],
  ['typescript', 'ts', 'javascript', 'js'],
];

function normalizeTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/\.js\b/g, '')
    .replace(/[^a-z0-9+#/]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 1 && !['and', 'with', 'for', 'the', 'basics'].includes(t));
}

function getClusterIndices(skillName) {
  const lower = String(skillName || '').toLowerCase();
  const tokens = normalizeTokens(skillName);
  const indices = new Set();

  SKILL_CLUSTERS.forEach((cluster, idx) => {
    const matched = cluster.some(
      (kw) => lower.includes(kw) || tokens.some((tok) => tok === kw || kw.includes(tok))
    );
    if (matched) indices.add(idx);
  });
  return indices;
}

function skillSimilarity(skillA, skillB) {
  const aLower = String(skillA || '').trim().toLowerCase();
  const bLower = String(skillB || '').trim().toLowerCase();
  if (!aLower || !bLower) return 0;
  if (aLower === bLower) return 1.0;
  if (aLower.includes(bLower) || bLower.includes(aLower)) return 0.9;

  const tokensA = new Set(normalizeTokens(skillA));
  const tokensB = new Set(normalizeTokens(skillB));
  let overlap = 0;
  tokensA.forEach((t) => {
    if (tokensB.has(t)) overlap += 1;
  });
  if (overlap > 0) {
    const jaccard = overlap / (tokensA.size + tokensB.size - overlap);
    return Math.min(0.88, 0.55 + jaccard * 0.4);
  }

  const clustersA = getClusterIndices(skillA);
  const clustersB = getClusterIndices(skillB);
  for (const idx of clustersA) {
    if (clustersB.has(idx)) return 0.55;
  }

  return 0;
}

function findBestSkillMatches(offeredList = [], wantedList = []) {
  const matches = [];
  for (const offered of offeredList) {
    for (const wanted of wantedList) {
      const score = skillSimilarity(offered.name, wanted.name);
      if (score >= 0.5) {
        matches.push({
          offeredSkill: offered.name,
          offeredLevel: offered.level || 'Intermediate',
          wantedSkill: wanted.name,
          score,
        });
      }
    }
  }
  matches.sort((a, b) => b.score - a.score);
  return matches;
}

function computeAIMatch(currentUser, candidate) {
  const theyTeachMe = findBestSkillMatches(candidate.skillsOffered, currentUser.skillsWanted);
  const iTeachThem = findBestSkillMatches(currentUser.skillsOffered, candidate.skillsWanted);

  const bestLearn = theyTeachMe[0] || null;
  const bestTeach = iTeachThem[0] || null;

  const learnScore = bestLearn ? bestLearn.score * 38 : 0;
  const teachScore = bestTeach ? bestTeach.score * 38 : 0;
  const twoWaySynergy = bestLearn && bestTeach ? 14 : 0;

  const crossCollege =
    currentUser.college &&
    candidate.college &&
    currentUser.college.trim().toLowerCase() !== candidate.college.trim().toLowerCase();
  const collegeBonus = crossCollege ? 7 : 2;

  const myAvail = new Set((currentUser.availability || []).map((a) => a.toLowerCase()));
  const sharedAvailability = (candidate.availability || []).filter((a) =>
    myAvail.has(a.toLowerCase())
  );
  const availBonus = Math.min(6, sharedAvailability.length * 3);

  const ratingBonus = Math.min(5, ((candidate.rating || 4.5) - 3.5) * 3.3);

  // Baseline relevance if skills share categories even without direct offer/want match
  let categoryScore = 0;
  if (!bestLearn && !bestTeach) {
    const myCats = new Set([
      ...(currentUser.skillsWanted || []).map((s) => s.category),
      ...(currentUser.skillsOffered || []).map((s) => s.category),
    ]);
    const sharedCats = (candidate.skillsOffered || []).filter((s) => myCats.has(s.category));
    categoryScore = Math.min(25, sharedCats.length * 12);
  }

  const rawScore =
    learnScore +
    teachScore +
    twoWaySynergy +
    collegeBonus +
    availBonus +
    ratingBonus +
    categoryScore;

  const matchScore = Math.max(18, Math.min(99, Math.round(rawScore)));

  let matchType = 'Peer Discovery';
  if (bestLearn && bestTeach) {
    matchType = 'Two-Way Swap';
  } else if (bestLearn) {
    matchType = 'Mentor Match';
  } else if (bestTeach) {
    matchType = 'Learner Match';
  }

  const insights = [];
  if (bestLearn && bestTeach) {
    insights.push(
      `Mutual skill swap: ${candidate.name.split(' ')[0]} teaches ${bestLearn.offeredSkill} (${bestLearn.offeredLevel}) and wants ${bestTeach.wantedSkill}, matching your ${bestTeach.offeredSkill}.`
    );
  } else if (bestLearn) {
    insights.push(
      `Strong mentor fit: ${candidate.name.split(' ')[0]} offers ${bestLearn.offeredSkill} (${bestLearn.offeredLevel}), directly aligned with your goal to learn ${bestLearn.wantedSkill}.`
    );
  } else if (bestTeach) {
    insights.push(
      `Great teaching opportunity: ${candidate.name.split(' ')[0]} is looking to learn ${bestTeach.wantedSkill}, which matches your ${bestTeach.offeredSkill}.`
    );
  } else {
    insights.push(
      `Cross-disciplinary peer in ${candidate.department || 'Tech'} offering ${(candidate.skillsOffered || [])
        .slice(0, 2)
        .map((s) => s.name)
        .join(' & ')}.`
    );
  }

  if (crossCollege) {
    insights.push(`Cross-college collaboration (${currentUser.college} × ${candidate.college}).`);
  }
  if (sharedAvailability.length > 0) {
    insights.push(`Shared availability: ${sharedAvailability.join(', ')}.`);
  }

  return {
    matchScore,
    matchType,
    crossCollege,
    sharedAvailability,
    youLearn: bestLearn ? bestLearn.offeredSkill : candidate.skillsOffered?.[0]?.name || '',
    youTeach: bestTeach ? bestTeach.offeredSkill : currentUser.skillsOffered?.[0]?.name || '',
    theyTeachMeMatches: theyTeachMe.slice(0, 3),
    iTeachThemMatches: iTeachThem.slice(0, 3),
    aiInsight: insights.join(' '),
  };
}

function buildFallbackRoadmap({ skillA, skillB, partnerAName, partnerBName, exchangeType }) {
  const isSwap = exchangeType === 'Two-Way Swap';
  return {
    summary: isSwap
      ? `4-Week Bidirectional Skill Exchange between ${partnerAName} (${skillA}) and ${partnerBName} (${skillB}). Each weekly 60-minute session splits 30 mins per skill with hands-on mini-tasks.`
      : `4-Week Guided Mentorship Track on ${skillB} led by ${partnerBName} for ${partnerAName}, combining concept walkthroughs and real project milestones.`,
    weeks: [
      {
        week: 1,
        title: 'Foundations, Environment & Goal Alignment',
        tasks: isSwap
          ? [
              `Set up starter workspace & learning goals for ${skillA} and ${skillB}`,
              `${partnerAName} introduces core principles of ${skillA} (30 mins)`,
              `${partnerBName} walks through fundamentals of ${skillB} (30 mins)`,
            ]
          : [
              `Assess baseline familiarity and set target project scope for ${skillB}`,
              `Review core concepts, mental models, and essential tooling`,
              `Complete a 30-minute starter exercise together`,
            ],
      },
      {
        week: 2,
        title: 'Core Patterns & Guided Practice',
        tasks: isSwap
          ? [
              `Deep dive into practical patterns for ${skillA} with live exercises`,
              `Apply core workflows in ${skillB} on a real campus use-case`,
              `Exchange curated cheat-sheets and starter repositories`,
            ]
          : [
              `Work through intermediate patterns and common pitfalls in ${skillB}`,
              `Live pair-practice / critique session`,
              `Assign a focused mid-week mini-challenge`,
            ],
      },
      {
        week: 3,
        title: 'Mini-Project Integration & Peer Review',
        tasks: isSwap
          ? [
              `Build a joint mini-artifact combining ${skillA} and ${skillB}`,
              `Conduct peer review & debugging feedback in both domains`,
              `Refine architecture, edge cases, and best practices`,
            ]
          : [
              `Build a portfolio-worthy mini-project applying ${skillB}`,
              `Detailed code/design review and iterative improvements`,
              `Prepare demo checklist for final week`,
            ],
      },
      {
        week: 4,
        title: 'Capstone Demo, Retrospective & Next Steps',
        tasks: [
          `Demo completed mini-projects and summarize key takeaways`,
          `Document shared resources and portfolio highlights`,
          `Submit mutual feedback & earn SkillBridge exchange credits`,
        ],
      },
    ],
  };
}

async function generateStudyRoadmap(params) {
  const apiKey = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim();
  if (!apiKey) {
    return buildFallbackRoadmap(params);
  }

  try {
    const prompt = `Create a concise 4-week collaborative study roadmap in JSON format for two college students on SkillBridge.
Partner A: ${params.partnerAName} (teaching: ${params.skillA})
Partner B: ${params.partnerBName} (teaching: ${params.skillB})
Exchange Type: ${params.exchangeType}
Return ONLY valid JSON matching:
{"summary":"string","weeks":[{"week":1,"title":"string","tasks":["string","string","string"]}]}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!res.ok) {
      return buildFallbackRoadmap(params);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return buildFallbackRoadmap(params);
    const parsed = JSON.parse(rawText);
    if (parsed && parsed.summary && Array.isArray(parsed.weeks) && parsed.weeks.length > 0) {
      return parsed;
    }
    return buildFallbackRoadmap(params);
  } catch {
    return buildFallbackRoadmap(params);
  }
}

module.exports = {
  computeAIMatch,
  generateStudyRoadmap,
  skillSimilarity,
};
