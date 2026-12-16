const User = require('../models/User');
const ExchangeRequest = require('../models/ExchangeRequest');
const Message = require('../models/Message');
const { generateStudyRoadmap } = require('./aiMatcher');

const SEED_USERS = [
  {
    name: 'Aarav Sharma',
    email: 'aarav@iitd.ac.in',
    password: 'password123',
    college: 'IIT Delhi',
    department: 'Computer Science & Engineering',
    yearOfStudy: '3rd Year',
    bio: 'Full-stack MERN builder and open-source contributor. Looking to level up in UI/UX design and GenAI workflows.',
    avatarColor: '#4f46e5',
    availability: ['Weekday Evenings', 'Weekends'],
    links: { github: 'https://github.com/aarav-dev', linkedin: 'https://linkedin.com/in/aarav-sharma' },
    skillsOffered: [
      { name: 'React.js', category: 'Web Development', level: 'Expert', description: 'Hooks, state management, performance tuning, and custom component systems.' },
      { name: 'Node.js & Express', category: 'Web Development', level: 'Advanced', description: 'REST APIs, JWT auth, MongoDB aggregation, and Socket.io.' },
      { name: 'Data Structures & Algorithms', category: 'Core CS & DSA', level: 'Advanced', description: 'Graphs, DP, and interview problem patterns.' },
    ],
    skillsWanted: [
      { name: 'Figma & UI/UX Design', category: 'UI/UX Design', targetLevel: 'Intermediate' },
      { name: 'Machine Learning', category: 'AI & Data Science', targetLevel: 'Intermediate' },
      { name: 'Docker & Kubernetes', category: 'Cloud & DevOps', targetLevel: 'Beginner' },
    ],
    skillCredits: 180,
    exchangesCompleted: 4,
    rating: 4.9,
    reviewCount: 4,
  },
  {
    name: 'Diya Nair',
    email: 'diya@nitt.edu',
    password: 'password123',
    college: 'NIT Trichy',
    department: 'Information Technology',
    yearOfStudy: '3rd Year',
    bio: 'Product designer & ML enthusiast. Love crafting accessible interfaces and training vision models.',
    avatarColor: '#0d9488',
    availability: ['Weekends', 'Late Evenings'],
    links: { github: 'https://github.com/diya-designs', portfolio: 'https://diyanair.design' },
    skillsOffered: [
      { name: 'Figma & UI/UX Design', category: 'UI/UX Design', level: 'Expert', description: 'Design systems, wireframing, user flows, and high-fidelity prototyping.' },
      { name: 'Machine Learning', category: 'AI & Data Science', level: 'Advanced', description: 'Scikit-learn, PyTorch, feature engineering, and model evaluation.' },
      { name: 'CSS3 & Tailwind', category: 'Web Development', level: 'Advanced', description: 'Responsive layouts, Grid/Flexbox, and micro-interactions.' },
    ],
    skillsWanted: [
      { name: 'React.js', category: 'Web Development', targetLevel: 'Advanced' },
      { name: 'Node.js & Express', category: 'Web Development', targetLevel: 'Intermediate' },
    ],
    skillCredits: 210,
    exchangesCompleted: 5,
    rating: 4.95,
    reviewCount: 5,
  },
  {
    name: 'Rohan Verma',
    email: 'rohan@bits-pilani.ac.in',
    password: 'password123',
    college: 'BITS Pilani',
    department: 'Electrical & Electronics',
    yearOfStudy: '4th Year',
    bio: 'Cloud & DevOps lead at our campus tech club. Enjoy mentoring juniors on AWS, Docker, and system design.',
    avatarColor: '#ea580c',
    availability: ['Weekday Mornings', 'Weekends'],
    links: { github: 'https://github.com/rohan-cloud' },
    skillsOffered: [
      { name: 'Docker & Kubernetes', category: 'Cloud & DevOps', level: 'Expert', description: 'Containerizing MERN apps, CI/CD pipelines, and K8s deployments.' },
      { name: 'AWS Cloud', category: 'Cloud & DevOps', level: 'Advanced', description: 'EC2, S3, Lambda, IAM, and cloud architecture.' },
      { name: 'System Design', category: 'Core CS & DSA', level: 'Intermediate', description: 'Caching, load balancing, and scalable backend patterns.' },
    ],
    skillsWanted: [
      { name: 'React Native', category: 'Mobile Development', targetLevel: 'Intermediate' },
      { name: 'Data Structures & Algorithms', category: 'Core CS & DSA', targetLevel: 'Advanced' },
      { name: 'Public Speaking', category: 'Languages & Soft Skills', targetLevel: 'Intermediate' },
    ],
    skillCredits: 165,
    exchangesCompleted: 3,
    rating: 4.8,
    reviewCount: 3,
  },
  {
    name: 'Meera Krishnan',
    email: 'meera@iiit.ac.in',
    password: 'password123',
    college: 'IIIT Hyderabad',
    department: 'Computer Science (AI Track)',
    yearOfStudy: 'Postgraduate',
    bio: 'Researching NLP and LLM agents. Happy to swap Python & Deep Learning mentoring for mobile or frontend polish.',
    avatarColor: '#db2777',
    availability: ['Weekday Evenings', 'Weekends'],
    links: { github: 'https://github.com/meera-nlp' },
    skillsOffered: [
      { name: 'Python & Deep Learning', category: 'AI & Data Science', level: 'Expert', description: 'Transformers, LangChain, RAG pipelines, and fine-tuning.' },
      { name: 'Natural Language Processing', category: 'AI & Data Science', level: 'Expert', description: 'Embeddings, semantic search, and text classification.' },
      { name: 'MongoDB & Data Modeling', category: 'Web Development', level: 'Intermediate', description: 'Vector search, schema design, and indexing.' },
    ],
    skillsWanted: [
      { name: 'React.js', category: 'Web Development', targetLevel: 'Intermediate' },
      { name: 'Figma & UI/UX Design', category: 'UI/UX Design', targetLevel: 'Beginner' },
      { name: 'TypeScript', category: 'Web Development', targetLevel: 'Intermediate' },
    ],
    skillCredits: 240,
    exchangesCompleted: 6,
    rating: 5.0,
    reviewCount: 6,
  },
  {
    name: 'Kabir Malhotra',
    email: 'kabir@dtu.ac.in',
    password: 'password123',
    college: 'Delhi Technological University',
    department: 'Software Engineering',
    yearOfStudy: '2nd Year',
    bio: 'Mobile developer building cross-platform campus apps in Flutter and React Native.',
    avatarColor: '#2563eb',
    availability: ['Weekday Evenings', 'Late Evenings'],
    skillsOffered: [
      { name: 'React Native', category: 'Mobile Development', level: 'Advanced', description: 'Expo, navigation, offline storage, and native modules.' },
      { name: 'Flutter & Dart', category: 'Mobile Development', level: 'Intermediate', description: 'State management with Riverpod and custom animations.' },
      { name: 'Public Speaking', category: 'Languages & Soft Skills', level: 'Advanced', description: 'Hackathon pitching, storytelling, and technical demos.' },
    ],
    skillsWanted: [
      { name: 'Node.js & Express', category: 'Web Development', targetLevel: 'Intermediate' },
      { name: 'AWS Cloud', category: 'Cloud & DevOps', targetLevel: 'Beginner' },
      { name: 'Cybersecurity Basics', category: 'Cybersecurity', targetLevel: 'Beginner' },
    ],
    skillCredits: 145,
    exchangesCompleted: 2,
    rating: 4.7,
    reviewCount: 2,
  },
  {
    name: 'Ananya Sen',
    email: 'ananya@vit.ac.in',
    password: 'password123',
    college: 'VIT Vellore',
    department: 'Cybersecurity & Forensics',
    yearOfStudy: '3rd Year',
    bio: 'CTF player & AppSec enthusiast. Teaching ethical hacking & OWASP security in exchange for MERN & AI skills.',
    avatarColor: '#7c3aed',
    availability: ['Weekends'],
    skillsOffered: [
      { name: 'Cybersecurity Basics', category: 'Cybersecurity', level: 'Expert', description: 'OWASP Top 10, Burp Suite, API security, and Linux hardening.' },
      { name: 'Linux & Bash Scripting', category: 'Cloud & DevOps', level: 'Advanced', description: 'Shell automation, networking diagnostics, and permissions.' },
      { name: 'TypeScript', category: 'Web Development', level: 'Intermediate', description: 'Strict typing for Express and React apps.' },
    ],
    skillsWanted: [
      { name: 'Python & Deep Learning', category: 'AI & Data Science', targetLevel: 'Intermediate' },
      { name: 'Docker & Kubernetes', category: 'Cloud & DevOps', targetLevel: 'Intermediate' },
    ],
    skillCredits: 150,
    exchangesCompleted: 3,
    rating: 4.85,
    reviewCount: 3,
  },
];

async function seedDatabaseIfEmpty() {
  const count = await User.countDocuments();
  if (count > 0) return false;

  const createdUsers = [];
  for (const userData of SEED_USERS) {
    const user = new User(userData);
    await user.save();
    createdUsers.push(user);
  }

  const [aarav, diya, rohan, meera] = createdUsers;

  // Seed one accepted exchange between Aarav (IITD) & Diya (NITT)
  const roadmap1 = await generateStudyRoadmap({
    skillA: 'React.js',
    skillB: 'Figma & UI/UX Design',
    partnerAName: aarav.name,
    partnerBName: diya.name,
    exchangeType: 'Two-Way Swap',
  });

  const acceptedExchange = await ExchangeRequest.create({
    sender: aarav._id,
    recipient: diya._id,
    skillOfferedBySender: 'React.js',
    skillRequestedFromRecipient: 'Figma & UI/UX Design',
    exchangeType: 'Two-Way Swap',
    message: 'Hey Diya! Loved your design portfolio. Happy to walk you through React state patterns if you can teach me Figma auto-layout & design tokens!',
    proposedSchedule: 'Saturdays 5:00 PM IST (1 hr)',
    status: 'accepted',
    aiRoadmap: roadmap1,
    sessionNotes: [
      {
        authorId: aarav._id,
        authorName: aarav.name,
        content: 'Session 1 covered component composition in React and Figma auto-layout frames.',
      },
    ],
    sharedResources: [
      {
        title: 'React Official Hooks Guide',
        url: 'https://react.dev/reference/react',
        addedBy: aarav.name,
      },
      {
        title: 'Figma Design Tokens Starter Kit',
        url: 'https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma',
        addedBy: diya.name,
      },
    ],
  });

  // Seed one pending exchange request to Aarav from Meera (IIIT Hyderabad)
  const roadmap2 = await generateStudyRoadmap({
    skillA: 'Python & Deep Learning',
    skillB: 'React.js',
    partnerAName: meera.name,
    partnerBName: aarav.name,
    exchangeType: 'Two-Way Swap',
  });

  await ExchangeRequest.create({
    sender: meera._id,
    recipient: aarav._id,
    skillOfferedBySender: 'Python & Deep Learning',
    skillRequestedFromRecipient: 'React.js',
    exchangeType: 'Two-Way Swap',
    message: 'Hi Aarav! Saw your MERN skills from IIT Delhi. Would love to swap RAG/Deep Learning sessions for React dashboard architecture.',
    proposedSchedule: 'Sundays 11:00 AM IST',
    status: 'pending',
    aiRoadmap: roadmap2,
  });

  // Seed one completed exchange between Aarav & Rohan
  await ExchangeRequest.create({
    sender: rohan._id,
    recipient: aarav._id,
    skillOfferedBySender: 'Docker & Kubernetes',
    skillRequestedFromRecipient: 'Data Structures & Algorithms',
    exchangeType: 'Two-Way Swap',
    message: 'Let us do a weekend swap: Docker Compose for MERN + Graph DP patterns.',
    proposedSchedule: 'Wednesdays 8:00 PM IST',
    status: 'completed',
    aiRoadmap: await generateStudyRoadmap({
      skillA: 'Docker & Kubernetes',
      skillB: 'Data Structures & Algorithms',
      partnerAName: rohan.name,
      partnerBName: aarav.name,
      exchangeType: 'Two-Way Swap',
    }),
    reviews: [
      {
        reviewer: rohan._id,
        reviewerName: rohan.name,
        rating: 5,
        comment: 'Aarav explained graph traversal and DP transitions crystal clearly!',
      },
    ],
  });

  // Seed messages between Aarav and Diya
  const convKey = Message.makeKey(aarav._id, diya._id);
  await Message.create([
    {
      sender: aarav._id,
      recipient: diya._id,
      conversationKey: convKey,
      content: 'Hi Diya! Excited for our IITD x NITT React-Figma swap this weekend.',
      read: true,
    },
    {
      sender: diya._id,
      recipient: aarav._id,
      conversationKey: convKey,
      content: 'Same here Aarav! I prepared a Figma file with components we can translate straight into React.',
      read: false,
    },
  ]);

  console.log(`Seeded ${createdUsers.length} multi-college student profiles, exchanges (${acceptedExchange._id}), and sample messages.`);
  return true;
}

if (require.main === module) {
  require('dotenv').config();
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(() => seedDatabaseIfEmpty())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedDatabaseIfEmpty, SEED_USERS };
