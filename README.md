# Sports AI Evaluator (MERN Stack)

A modern full-stack **MERN** application (MongoDB, Express, React, Node.js) featuring AI-powered biomechanical evaluation and certificate verification using Google Gemini & MediaPipe.

---

## Tech Stack Overview

- **M - MongoDB**: Document database for persisting athlete profiles, evaluation history, and analysis sessions.
- **E - Express.js**: REST API server running on Node.js (`server/index.js`), managing database endpoints and health checks.
- **R - React**: Interactive React 19 + TypeScript frontend with Tailwind CSS and glassmorphic UI.
- **N - Node.js**: Unified runtime powering both the Express backend and Vite development environment.

---

## Project Structure

```
├── server/                      # Express + Node.js Backend
│   ├── config/
│   │   └── db.js                # MongoDB connection handler (Mongoose)
│   ├── models/                  # Mongoose Schemas & Models
│   │   ├── AthleteProfile.js    # Athlete personal & biometric profile
│   │   ├── HistoryRecord.js     # Past evaluation scores and ranks
│   │   └── AnalysisState.js     # Physical, mental, and certificate state
│   ├── routes/                  # Express REST Routes
│   │   ├── profileRoutes.js     # /api/profile
│   │   ├── historyRoutes.js     # /api/history
│   │   └── analysisRoutes.js    # /api/analysis & /api/purge
│   └── index.js                 # Server entry point (Port 5000)
├── components/                  # React UI Components
├── services/
│   ├── databaseService.ts       # Unified API client with offline fallback
│   ├── geminiService.ts         # Google Gemini AI models
│   └── mediaPipeService.ts      # Computer vision pose detection
├── vite.config.ts               # Vite bundler with /api reverse proxy
└── package.json                 # Project scripts and dependencies
```

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (Local MongoDB instance or free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster)

### 2. Environment Variables
Create or edit your `.env.local` or `.env` file:
```env
# Server Port
PORT=5000

# MongoDB Connection String (Local or Cloud Atlas)
MONGODB_URI=mongodb://127.0.0.1:27017/sports_ai

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Running the Application

You can run both the **backend** and **frontend** simultaneously with a single command:
```bash
npm run dev:all
```

Or run them individually in separate terminals:
- **Backend API Server (Express + MongoDB)**:
  ```bash
  npm run server
  ```
  Runs on `http://localhost:5000`

- **Frontend Client (React + Vite)**:
  ```bash
  npm run dev
  ```
  Runs on `http://localhost:3000`
