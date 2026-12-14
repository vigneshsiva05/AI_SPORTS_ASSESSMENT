import { isDbReady } from '../config/db.js';
import { Assessment } from '../models/Assessment.js';

export const getLeaderboard = async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const { sportId } = req.query;
    const filter =
      sportId && String(sportId) !== 'all'
        ? { sportId: String(sportId), finalScore: { $gt: 0 } }
        : { finalScore: { $gt: 0 } };

    const records = await Assessment.find(filter)
      .sort({ finalScore: -1, hasNationalCert: -1, updatedAt: 1 })
      .limit(100)
      .lean();

    const ranked = records.map((doc, idx) => ({
      rank: idx + 1,
      userId: doc.userId?.toString(),
      username: doc.username,
      athleteName: doc.athleteName,
      name: doc.athleteName,
      district: doc.district || '',
      state: doc.state || '',
      sportId: doc.sportId,
      sport: doc.sport,
      sportName: doc.sport,
      finalScore: doc.finalScore,
      score: doc.finalScore,
      physicalScore: doc.physicalScore,
      mentalScore: doc.mentalScore,
      certificateScore: doc.certificateScore,
      videoUrl: doc.videoUrl || '',
      uploadDate: doc.uploadDate || doc.updatedAt,
      category: doc.category,
      hasNationalCert: !!doc.hasNationalCert,
    }));

    return res.status(200).json(ranked);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return res.status(500).json({ error: 'Failed to fetch leaderboard.' });
  }
};
