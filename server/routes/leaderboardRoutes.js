import express from 'express';
import { requireAuth } from '../utils/auth.js';
import { saveAssessment } from '../controllers/assessmentController.js';
import { getLeaderboard } from '../controllers/leaderboardController.js';

const router = express.Router();

// GET /api/leaderboard - Fetch dynamic MongoDB leaderboard sorted by finalScore descending
router.get('/', getLeaderboard);

// POST /api/leaderboard - Upsert authenticated athlete's assessment & leaderboard score
router.post('/', requireAuth, saveAssessment);

export default router;
