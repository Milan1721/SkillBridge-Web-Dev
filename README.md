# SkillBridge – AI-Powered Multi-College Skill Exchange & Learning Platform

SkillBridge is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) platform that connects students across different colleges to teach and learn skills through AI-powered partner matching, 4-week collaborative study roadmaps, active exchange workspaces, and real-time messaging.

## Tech Stack

- **Frontend:** React.js (Vite), HTML5, CSS3, JavaScript, React Router, Axios, Socket.io Client, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose (MongoDB), JWT Authentication, bcryptjs, Socket.io
- **AI Engine:** Custom bidirectional skill-complementarity & semantic matching engine (`backend/utils/aiMatcher.js`) + optional Google Gemini API integration for dynamic 4-week study roadmaps

## Key Features

1. **Multi-College Student Profiles & Auth:** Register or sign in with JWT authentication, manage offered skills (with proficiency & category), wanted skills, college/department details, and session availability.
2. **AI Smart Partner Matching (`/api/matches`):** Ranks peers across campuses using bidirectional skill swap scoring, semantic domain clustering, cross-college diversity synergy, and schedule overlap.
3. **AI 4-Week Study Roadmaps:** Automatically creates a 4-week collaborative curriculum whenever a skill swap or mentorship request is proposed.
4. **Explore & Directory (`/explore`):** Search students across partner colleges by skill, campus, or category.
5. **Skill Exchange Workspaces (`/exchanges`):** Accept/decline/complete requests, log shared session notes, attach study resources, earn Skill Credits (+30 on completion), and leave peer ratings.
6. **Real-Time Peer Messaging (`/messages`):** Instant Socket.io + MongoDB-backed direct chat between matched students.

## Project Structure

```text
├── package.json            # Root scripts (npm run dev, npm run build)
├── backend/
│   ├── config/db.js        # MongoDB connection (configured URI, local, or auto-embedded fallback)
│   ├── middleware/auth.js  # JWT protection middleware
│   ├── models/             # User, ExchangeRequest, Message schemas
│   ├── routes/             # authRoutes, userRoutes, matchRoutes, exchangeRoutes, messageRoutes
│   ├── utils/aiMatcher.js  # AI matching & roadmap generator
│   ├── utils/seed.js       # Multi-college seed data
│   └── server.js           # Express + Socket.io server entry point
└── frontend/
    ├── src/components/     # Navbar, StudentCard, ExchangeModal
    ├── src/context/        # AuthContext
    ├── src/pages/          # Landing, Auth, Dashboard, Matches, Explore, Exchanges, Messages, Profile
    └── src/styles/         # global.css design system
```

## Quick Start

1. **Install dependencies** (from project root):
   ```bash
   npm run install:all
   ```
2. **Configure environment (optional):**
   `backend/.env` works out of the box with an automatic embedded MongoDB server and pre-seeded multi-college student accounts.
   - To use your own MongoDB or MongoDB Atlas cluster, set `MONGO_URI` in `backend/.env`.
   - To use live Gemini LLM roadmaps, set `GEMINI_API_KEY` in `backend/.env`.
3. **Run development servers** (starts Express on `:5000` and Vite React on `:5173`):
   ```bash
   npm run dev
   ```
4. **Demo Login Credentials:**
   Click any **1-Click Demo Login** card on the landing/auth page, or sign in with:
   - Email: `aarav@iitd.ac.in` | Password: `password123`
   - Email: `diya@nitt.edu` | Password: `password123`
   - Email: `meera@iiit.ac.in` | Password: `password123`
