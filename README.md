# SkillBridge – AI-Powered Multi-College Skill Exchange & Learning Platform

![MERN Stack](https://img.shields.io/badge/Stack-MERN-4f46e5?style=for-the-badge)
![React](https://img.shields.io/badge/Frontend-React.js%20%2B%20Vite-0d9488?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express.js-339933?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge)

**SkillBridge** is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) platform that connects students across different colleges to teach and learn skills. Students can create campus profiles, list skills they offer and want to learn, discover ideal learning partners through AI smart matching, follow structured 4-week study roadmaps, and coordinate in real time.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js (Vite), HTML5, CSS3, JavaScript, React Router, Axios, Socket.io Client, Lucide Icons |
| **Backend** | Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Socket.io |
| **Database** | MongoDB (supports `MONGO_URI`, local MongoDB, or automatic embedded `MongoMemoryServer` fallback) |
| **AI Matching & Roadmaps** | Bidirectional skill-swap & semantic cluster matcher (`backend/utils/aiMatcher.js`) + optional Google Gemini API integration |

---

## Key Features

1. **Multi-College Student Profiles & JWT Auth:** Register or sign in with college, department, year of study, session availability, offered skills (with proficiency levels), and wanted skills.
2. **AI Smart Partner Matching (`/matches`):** Ranks peers across campuses using bidirectional skill complementarity (`Two-Way Swap`, `Mentor Match`, `Learner Match`), semantic skill clustering, cross-college diversity synergy, and schedule overlap.
3. **AI 4-Week Study Roadmaps:** Automatically generates a structured 4-week collaborative study plan whenever an exchange or mentorship proposal is created.
4. **Multi-College Directory (`/explore`):** Search and filter students across partner campuses by skill keyword, college, and domain category.
5. **Skill Exchange Workspaces (`/exchanges`):** Accept, decline, cancel, or complete swaps; add session notes and shared resource links; earn `+30` Skill Credits on completion; and leave peer ratings/reviews.
6. **Real-Time Peer Messaging (`/messages`):** Direct chat backed by MongoDB and Socket.io for live schedule coordination.

---

## Project Structure

```text
├── package.json                  # Root scripts (npm run install:all, dev, build)
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example              # Environment template
│   ├── config/db.js              # MongoDB connection (MONGO_URI -> local -> embedded fallback)
│   ├── middleware/auth.js        # JWT auth middleware
│   ├── models/                   # User, ExchangeRequest, Message Mongoose schemas
│   ├── routes/                   # authRoutes, userRoutes, matchRoutes, exchangeRoutes, messageRoutes
│   ├── tests/smokeTest.js        # End-to-end API smoke test suite
│   ├── utils/aiMatcher.js        # AI matching & 4-week roadmap generator
│   ├── utils/seed.js             # Pre-seeded multi-college student dataset
│   └── server.js                 # Express + Socket.io server entry point
└── frontend/
    ├── index.html
    ├── vite.config.js            # Vite config with /api and /socket.io proxy to :5000
    └── src/
        ├── components/           # Navbar, StudentCard, ExchangeModal
        ├── context/              # AuthContext
        ├── pages/                # LandingPage, AuthPage, DashboardPage, MatchesPage, ExplorePage, ExchangesPage, MessagesPage, ProfilePage
        ├── services/api.js       # Axios instance with JWT interceptor
        └── styles/global.css     # Custom CSS3 design system
```

---

## Quick Start

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Milan1721/SkillBridge-Web-Dev.git
cd SkillBridge-Web-Dev
npm run install:all
```

### 2. Environment Configuration (`backend/.env`)
Create `backend/.env` from `backend/.env.example` (or run directly—defaults work out of the box):

| Variable | Description | Default / Requirement |
| --- | --- | --- |
| `PORT` | Backend API port | `5000` |
| `JWT_SECRET` | Secret key for signing JWTs | Set a strong secret in production |
| `CLIENT_URL` | Frontend origin for CORS/Socket.io | `http://localhost:5173` |
| `MONGO_URI` | MongoDB Atlas or local connection string | Optional (falls back to local `127.0.0.1:27017` or embedded MongoDB) |
| `GEMINI_API_KEY` | Google Gemini API key for live LLM roadmaps | Optional (uses built-in roadmap generator if empty) |

### 3. Run the Application

**Run both Backend & Frontend together (from root):**
```bash
npm run dev
```

**Or run separately:**
```bash
# Terminal 1 – Backend (http://localhost:5000)
npm --prefix backend run dev

# Terminal 2 – Frontend (http://localhost:5173)
npm --prefix frontend run dev
```

---

## API Overview

| Prefix | Endpoints | Purpose |
| --- | --- | --- |
| `/api/health` | `GET /` | API health check |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `GET /demo-accounts` | Authentication & demo accounts |
| `/api/users` | `GET /`, `GET /colleges`, `GET /:id`, `PUT /profile` | Multi-college student directory & profile updates |
| `/api/matches` | `GET /`, `POST /roadmap` | AI partner matching & roadmap preview |
| `/api/exchanges` | `GET /`, `POST /`, `PATCH /:id/status`, `POST /:id/notes`, `POST /:id/resources`, `POST /:id/review` | Skill swap requests, workspaces & reviews |
| `/api/messages` | `GET /conversations`, `GET /:partnerId`, `POST /:partnerId` | Peer chat threads & messaging |

---

## Verification & Testing

- **Backend API Smoke Test:**
  ```bash
  node backend/tests/smokeTest.js
  ```
- **Frontend Production Build:**
  ```bash
  npm run build
  ```

---

## Pre-Seeded Demo Accounts

Use the **1-Click Demo Login** buttons on the Landing/Auth page or sign in manually (password for all seeded accounts: `password123`):

| Student | College | Offers | Wants to Learn |
| --- | --- | --- | --- |
| Aarav Sharma | IIT Delhi | React.js, Node.js & Express, DSA | Figma & UI/UX Design, Machine Learning |
| Diya Nair | NIT Trichy | Figma & UI/UX Design, Machine Learning, CSS3 | React.js, Node.js & Express |
| Rohan Verma | BITS Pilani | Docker & Kubernetes, AWS Cloud, System Design | React Native, DSA, Public Speaking |
| Meera Krishnan | IIIT Hyderabad | Python & Deep Learning, NLP, MongoDB | React.js, Figma & UI/UX Design, TypeScript |
| Kabir Malhotra | DTU | React Native, Flutter & Dart, Public Speaking | Node.js & Express, AWS Cloud, Cybersecurity |
| Ananya Sen | VIT Vellore | Cybersecurity Basics, Linux & Bash, TypeScript | Python & Deep Learning, Docker & Kubernetes |
