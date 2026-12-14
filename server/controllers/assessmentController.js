import { isDbReady } from '../config/db.js';
import { Assessment } from '../models/Assessment.js';
import { AthleteProfile } from '../models/AthleteProfile.js';
import { LeaderboardEntry } from '../models/LeaderboardEntry.js';
import { User } from '../models/User.js';
import { VideoSubmission } from '../models/VideoSubmission.js';

const computeCategory = (finalScore) => {
  if (finalScore >= 85) return 'ELITE';
  if (finalScore >= 70) return 'ADVANCED';
  if (finalScore >= 50) return 'EMERGING';
  return 'DEVELOPMENT';
};

export const saveAssessment = async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const userId = req.user.userId;
    const {
      sportId,
      sport,
      sportName,
      assessmentType,
      videoUrl,
      storageProvider,
      uploadDate,
      physicalScore = 0,
      mentalScore = 0,
      certificateScore = 0,
      hasNationalCert = false,
      tasks,
    } = req.body || {};

    const resolvedSportName = sport || sportName;
    if (!sportId || !resolvedSportName) {
      return res.status(400).json({ error: 'sportId and sport are required.' });
    }

    const [user, profile, latestVideo] = await Promise.all([
      User.findById(userId).select('email name'),
      AthleteProfile.findOne({ userId }).sort({ updatedAt: -1 }),
      VideoSubmission.findOne({ userId, sportId }).sort({ updatedAt: -1 }),
    ]);

    const username = (user?.email || req.user.email || '').toLowerCase();
    const athleteName = profile?.name || user?.name || req.body?.name || username.split('@')[0];
    const district = profile?.district || req.body?.district || 'N/A';
    const state = profile?.state || req.body?.state || 'N/A';

    const pScore = Number(physicalScore) || 0;
    const mScore = Number(mentalScore) || 0;
    const cScore = Number(certificateScore) || 0;
    const finalScore = Number((pScore * 0.45 + mScore * 0.35 + cScore * 0.2).toFixed(2));
    const category = computeCategory(finalScore);

    const resolvedVideoUrl = videoUrl || latestVideo?.videoUrl || '';
    const resolvedProvider = storageProvider || latestVideo?.storageProvider || '';
    const resolvedUploadDate = uploadDate
      ? new Date(uploadDate)
      : latestVideo?.uploadDate || new Date();

    const assessment = await Assessment.findOneAndUpdate(
      { userId, sportId },
      {
        userId,
        username,
        athleteName,
        sportId,
        sport: resolvedSportName,
        assessmentType: assessmentType || 'Physical + Mental Assessment',
        videoUrl: resolvedVideoUrl,
        storageProvider: resolvedProvider,
        uploadDate: resolvedUploadDate,
        physicalScore: pScore,
        mentalScore: mScore,
        certificateScore: cScore,
        finalScore,
        category,
        district,
        state,
        hasNationalCert: !!hasNationalCert,
        ...(tasks ? { tasks } : {}),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await LeaderboardEntry.findOneAndUpdate(
      { userId, sportId },
      {
        userId,
        username,
        email: username,
        sportId,
        sportName: resolvedSportName,
        name: athleteName,
        district,
        state,
        score: finalScore,
        physicalScore: pScore,
        mentalScore: mScore,
        certificateScore: cScore,
        videoUrl: resolvedVideoUrl,
        uploadDate: resolvedUploadDate,
        category,
        hasNationalCert: !!hasNationalCert,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json(assessment);
  } catch (error) {
    console.error('Error saving assessment:', error);
    return res.status(500).json({ error: 'Failed to save assessment.' });
  }
};

export const getMyAssessments = async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const assessments = await Assessment.find({ userId: req.user.userId })
      .sort({ updatedAt: -1 })
      .lean();
    return res.status(200).json(assessments);
  } catch (error) {
    console.error('Error fetching user assessments:', error);
    return res.status(500).json({ error: 'Failed to fetch assessments.' });
  }
};
