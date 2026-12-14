import express from 'express';
import { AnalysisState } from '../models/AnalysisState.js';
import { AthleteProfile } from '../models/AthleteProfile.js';
import { HistoryRecord } from '../models/HistoryRecord.js';
import { VideoSubmission } from '../models/VideoSubmission.js';
import { CertificateSubmission } from '../models/CertificateSubmission.js';
import { LeaderboardEntry } from '../models/LeaderboardEntry.js';
import { Assessment } from '../models/Assessment.js';
import { isDbReady } from '../config/db.js';
import { optionalAuth } from '../utils/auth.js';

const router = express.Router();
router.use(optionalAuth);

// GET /api/analysis - Get latest analysis state
router.get('/', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const filter = req.user ? { userId: req.user.userId } : {};
    const analysis = await AnalysisState.findOne(filter).sort({ updatedAt: -1 });
    if (!analysis) {
      return res.status(200).json(null);
    }
    res.status(200).json({
      physical: analysis.physical || { tasks: {}, totalScore: 0 },
      mental: analysis.mental || { reactionTimeScore: 0, quizScore: 0, totalScore: 0 },
      certificate: analysis.certificate || { score: 0, certificates: [], verified: false },
    });
  } catch (error) {
    console.error('Error fetching analysis:', error);
    res.status(500).json({ error: 'Failed to fetch analysis' });
  }
});

// POST /api/analysis - Save/update current analysis state
router.post('/', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const { physical, mental, certificate } = req.body;
    const filter = req.user ? { userId: req.user.userId } : {};

    let analysis = await AnalysisState.findOne(filter).sort({ updatedAt: -1 });
    if (analysis) {
      if (req.user) analysis.userId = req.user.userId;
      if (physical) analysis.physical = physical;
      if (mental) analysis.mental = mental;
      if (certificate) analysis.certificate = certificate;
      await analysis.save();
    } else {
      analysis = await AnalysisState.create({
        ...(req.user ? { userId: req.user.userId } : {}),
        physical: physical || { tasks: {}, totalScore: 0 },
        mental: mental || { reactionTimeScore: 0, quizScore: 0, totalScore: 0 },
        certificate: certificate || { score: 0, certificates: [], verified: false },
      });
    }

    res.status(200).json(analysis);
  } catch (error) {
    console.error('Error saving analysis:', error);
    res.status(500).json({ error: 'Failed to save analysis' });
  }
});

// DELETE /api/purge - Purge athlete data, history, and analysis records
router.delete('/purge', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const filter = req.user ? { userId: req.user.userId } : {};
    await Promise.all([
      AthleteProfile.deleteMany(filter),
      HistoryRecord.deleteMany(filter),
      AnalysisState.deleteMany(filter),
      VideoSubmission.deleteMany(filter),
      CertificateSubmission.deleteMany(filter),
      LeaderboardEntry.deleteMany(filter),
      Assessment.deleteMany(filter),
    ]);
    res.status(200).json({ message: 'All biometric data and history purged successfully' });
  } catch (error) {
    console.error('Error purging data:', error);
    res.status(500).json({ error: 'Failed to purge data' });
  }
});

export default router;
