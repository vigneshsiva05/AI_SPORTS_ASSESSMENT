import express from 'express';
import { requireAuth } from '../utils/auth.js';
import { saveAssessment, getMyAssessments } from '../controllers/assessmentController.js';

const router = express.Router();

// POST /api/assessments - Save or update athlete assessment & final score in MongoDB
router.post('/', requireAuth, saveAssessment);

// GET /api/assessments/mine - List assessments for the logged-in user
router.get('/mine', requireAuth, getMyAssessments);

export default router;
