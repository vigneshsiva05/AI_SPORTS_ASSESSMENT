import express from 'express';
import { HistoryRecord } from '../models/HistoryRecord.js';
import { isDbReady } from '../config/db.js';
import { optionalAuth } from '../utils/auth.js';

const router = express.Router();
router.use(optionalAuth);

// GET /api/history - Fetch sports evaluation history records
router.get('/', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const filter = req.user ? { userId: req.user.userId } : {};
    const history = await HistoryRecord.find(filter).sort({ createdAt: -1 }).limit(20);
    res.status(200).json(
      history.map((record) => ({
        sportName: record.sportName,
        date: record.date,
        score: record.score,
        category: record.category,
        _id: record._id,
      }))
    );
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// POST /api/history - Add history record(s)
router.post('/', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const data = req.body;
    const userScope = req.user ? { userId: req.user.userId } : {};

    if (Array.isArray(data)) {
      await HistoryRecord.deleteMany(userScope);
      const docs = data.map((item) => ({ ...item, ...userScope }));
      const created = await HistoryRecord.insertMany(docs);
      return res.status(200).json(created);
    }

    const { sportName, date, score, category } = data;
    if (!sportName || score === undefined || !category) {
      return res.status(400).json({ error: 'Missing required history fields' });
    }

    const newRecord = await HistoryRecord.create({
      ...userScope,
      sportName,
      date: date || new Date().toLocaleDateString(),
      score,
      category,
    });

    res.status(201).json(newRecord);
  } catch (error) {
    console.error('Error saving history:', error);
    res.status(500).json({ error: 'Failed to save history' });
  }
});

export default router;
