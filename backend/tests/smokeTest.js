const assert = require('assert');
const { connectDB, disconnectDB } = require('../config/db');
const { seedDatabaseIfEmpty } = require('../utils/seed');
const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');
const Message = require('../models/Message');
const { app } = require('../server');

async function cleanupTestUser() {
  const testUser = await User.findOne({ email: 'vikram@nitk.edu.in' });
  if (testUser) {
    await ExchangeRequest.deleteMany({ $or: [{ sender: testUser._id }, { recipient: testUser._id }] });
    await Message.deleteMany({ $or: [{ sender: testUser._id }, { recipient: testUser._id }] });
    await User.deleteOne({ _id: testUser._id });
  }
}

async function runSmokeTests() {
  await connectDB();
  await seedDatabaseIfEmpty();
  await cleanupTestUser();

  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.strictEqual(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.strictEqual(healthData.status, 'ok');

    // 2. Demo accounts
    const demoRes = await fetch(`${baseUrl}/auth/demo-accounts`);
    assert.strictEqual(demoRes.status, 200);
    const demoData = await demoRes.json();
    assert.ok(demoData.accounts.length >= 4, 'Expected seeded demo accounts');

    // 3. Register new student
    const regRes = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Vikram Rao',
        email: 'vikram@nitk.edu.in',
        password: 'password123',
        college: 'NIT Surathkal',
        department: 'Computer Science',
        yearOfStudy: '3rd Year',
        skillsOffered: [{ name: 'Node.js & Express', category: 'Web Development', level: 'Advanced' }],
        skillsWanted: [{ name: 'Figma & UI/UX Design', category: 'UI/UX Design', targetLevel: 'Intermediate' }],
      }),
    });
    assert.strictEqual(regRes.status, 201);
    const regData = await regRes.json();
    assert.ok(regData.token);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${regData.token}`,
    };

    // 4. AI Matches
    const matchRes = await fetch(`${baseUrl}/matches`, { headers: authHeaders });
    assert.strictEqual(matchRes.status, 200);
    const matchData = await matchRes.json();
    assert.ok(matchData.matches.length >= 4);
    assert.ok(matchData.matches[0].matchScore >= 50);
    const topPartner = matchData.matches[0].student;

    // 5. Propose exchange + AI roadmap
    const exRes = await fetch(`${baseUrl}/exchanges`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        recipientId: topPartner._id,
        skillOfferedBySender: 'Node.js & Express',
        skillRequestedFromRecipient: topPartner.skillsOffered[0].name,
        exchangeType: 'Two-Way Swap',
        message: 'Let us swap skills!',
      }),
    });
    assert.strictEqual(exRes.status, 201);
    const exData = await exRes.json();
    assert.strictEqual(exData.exchange.aiRoadmap.weeks.length, 4);

    // 6. Add note & send message
    const noteRes = await fetch(`${baseUrl}/exchanges/${exData.exchange._id}/notes`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ content: 'Prepared starter repo for Session 1.' }),
    });
    assert.strictEqual(noteRes.status, 200);

    const msgRes = await fetch(`${baseUrl}/messages/${topPartner._id}`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({ content: 'Hey, excited to collaborate!' }),
    });
    assert.strictEqual(msgRes.status, 201);

    console.log('ALL SMOKE TESTS PASSED:', {
      demoAccounts: demoData.accounts.length,
      topMatch: `${topPartner.name} (${topPartner.college}) - ${matchData.matches[0].matchScore}%`,
      roadmapWeeks: exData.exchange.aiRoadmap.weeks.length,
    });
  } finally {
    await cleanupTestUser();
    server.close();
    await disconnectDB();
  }
}

runSmokeTests().catch((err) => {
  console.error('SMOKE TEST FAILED:', err);
  process.exit(1);
});
