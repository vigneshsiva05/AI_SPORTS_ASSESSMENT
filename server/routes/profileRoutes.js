import express from 'express';
import { AthleteProfile } from '../models/AthleteProfile.js';
import { isDbReady } from '../config/db.js';
import { optionalAuth } from '../utils/auth.js';

const router = express.Router();
router.use(optionalAuth);

// GET /api/profile - Fetch the active athlete profile
router.get('/', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const filter = req.user ? { userId: req.user.userId } : {};
    const profile = await AthleteProfile.findOne(filter).sort({ updatedAt: -1 });
    if (!profile) {
      return res.status(200).json(null);
    }
    res.status(200).json({
      name: profile.name,
      age: profile.age,
      gender: profile.gender,
      height: profile.height,
      weight: profile.weight,
      state: profile.state,
      district: profile.district,
      email: profile.email,
      _id: profile._id,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch athlete profile' });
  }
});

// POST /api/profile - Create or update the athlete profile
router.post('/', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB not connected' });
  }
  try {
    const { name, age, gender, height, weight, state, district } = req.body;

    if (!name || !age || !gender || !height || !weight || !state || !district) {
      return res.status(400).json({ error: 'All profile fields are required' });
    }

    const filter = req.user ? { userId: req.user.userId } : {};
    let profile = await AthleteProfile.findOne(filter).sort({ updatedAt: -1 });

    if (profile) {
      if (req.user) {
        profile.userId = req.user.userId;
        profile.email = req.user.email;
      }
      profile.name = name;
      profile.age = age;
      profile.gender = gender;
      profile.height = height;
      profile.weight = weight;
      profile.state = state;
      profile.district = district;
      await profile.save();
    } else {
      profile = await AthleteProfile.create({
        ...(req.user ? { userId: req.user.userId, email: req.user.email } : {}),
        name,
        age,
        gender,
        height,
        weight,
        state,
        district,
      });
    }

    res.status(200).json(profile);
  } catch (error) {
    console.error('Error saving profile:', error);
    res.status(500).json({ error: 'Failed to save athlete profile' });
  }
});

export default router;
