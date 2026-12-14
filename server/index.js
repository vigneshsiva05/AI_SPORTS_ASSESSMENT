import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, isDbReady, getDbError } from './config/db.js';
import { isEmailConfigured } from './utils/mailer.js';
import profileRoutes from './routes/profileRoutes.js';
import historyRoutes from './routes/historyRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';
import authRoutes from './routes/authRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';

// Load environment variables from .env or .env.local
dotenv.config({ path: '.env.local' });
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const distIndexPath = path.join(distDir, 'index.html');

// Trust reverse proxy headers (Render, Railway, Nginx, etc.)
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health and DB connection status check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    dbConnected: isDbReady(),
    dbError: isDbReady() ? '' : getDbError(),
    emailConfigured: isEmailConfigured(),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/health/reconnect', async (req, res) => {
  const connected = await connectDB();
  res.json({
    status: 'online',
    dbConnected: connected,
    dbError: connected ? '' : getDbError(),
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/assessments', assessmentRoutes);
app.delete('/api/purge', (req, res, next) => {
  // Delegate purge directly
  req.url = '/purge';
  analysisRoutes(req, res, next);
});

// Serve built frontend in production when dist/ exists
if (fs.existsSync(distIndexPath)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
    res.sendFile(distIndexPath);
  });
} else {
  // Root check before frontend build
  app.get('/', (req, res) => {
    res.send('Sports AI Evaluator Backend API is running.');
  });
}

// Start HTTP server immediately for fast deploy health checks, then connect to MongoDB
const startServer = () => {
  app.listen(PORT, () => {
    console.log(`[Server] Express API running on http://localhost:${PORT}`);
  });

  void connectDB();
};

startServer();
