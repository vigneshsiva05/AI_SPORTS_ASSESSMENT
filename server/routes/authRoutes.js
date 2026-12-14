import crypto from 'crypto';
import express from 'express';
import { User } from '../models/User.js';
import { AthleteProfile } from '../models/AthleteProfile.js';
import { isDbReady } from '../config/db.js';
import {
  hashPassword,
  verifyPassword,
  hashValue,
  verifyHashedValue,
  createToken,
  requireAuth,
} from '../utils/auth.js';
import { isEmailConfigured, sendOtpEmail } from '../utils/mailer.js';

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

// POST /api/auth/check-email - Check whether a Gmail/email is already registered
router.post('/check-email', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check MONGODB_URI in .env.local.' });
  }

  try {
    const email = normalizeEmail(req.body?.email);
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail/email address.' });
    }

    const existing = await User.findOne({ email }).select('_id email');
    return res.status(200).json({ exists: !!existing, email });
  } catch (error) {
    console.error('Error checking email:', error);
    return res.status(500).json({ error: 'Failed to check email.' });
  }
});

// POST /api/auth/signup - Create a new account + AthleteProfile (Identity Initiation)
router.post('/signup', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check MONGODB_URI in .env.local.' });
  }

  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password || '';
    const { age, gender, height, weight, state, district } = req.body || {};

    if (!name) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail/email address.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'This Gmail is already registered. Please log in with your password.' });
    }

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      lastLoginAt: new Date(),
    });

    let profile = null;
    if (age && gender && height && weight && state && district) {
      profile = await AthleteProfile.create({
        userId: user._id,
        email: user.email,
        name,
        age: Number(age),
        gender,
        height: Number(height),
        weight: Number(weight),
        state,
        district,
      });
    }

    const token = createToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
      profile: profile
        ? {
            name: profile.name,
            age: profile.age,
            gender: profile.gender,
            height: profile.height,
            weight: profile.weight,
            state: profile.state,
            district: profile.district,
            email: profile.email,
            _id: profile._id,
          }
        : null,
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ error: 'Failed to create account.' });
  }
});

// POST /api/auth/login - Sign in with Gmail + created password
router.post('/login', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check MONGODB_URI in .env.local.' });
  }

  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password || '';

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({ error: 'Gmail and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found for this Gmail. Please register first.' });
    }

    if (!verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect password. Please try again.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const profile = await AthleteProfile.findOne({ userId: user._id }).sort({ updatedAt: -1 });
    const token = createToken(user);
    return res.status(200).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name || '',
        email: user.email,
      },
      profile: profile
        ? {
            name: profile.name,
            age: profile.age,
            gender: profile.gender,
            height: profile.height,
            weight: profile.weight,
            state: profile.state,
            district: profile.district,
            email: profile.email,
            _id: profile._id,
          }
        : null,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Failed to log in.' });
  }
});

// POST /api/auth/forgot-password/send-otp - Generate & send 6-digit OTP to user's Gmail
router.post('/forgot-password/send-otp', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check MONGODB_URI in .env.local.' });
  }

  try {
    const email = normalizeEmail(req.body?.email);
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail/email address.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found for this Gmail. Please register first.' });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    user.resetOtpHash = hashValue(otp);
    user.resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.resetOtpAttempts = 0;
    user.resetTokenHash = null;
    await user.save();

    if (!isEmailConfigured()) {
      console.log(`[Auth OTP] Password reset OTP for ${user.email}: ${otp}`);
      return res.status(200).json({
        ok: true,
        deliveryMode: 'dev',
        devOtp: otp,
        message: 'OTP generated. Configure GMAIL_USER and GMAIL_APP_PASSWORD in .env.local for real Gmail delivery.',
      });
    }

    try {
      await sendOtpEmail({ to: user.email, otp, name: user.name });
      return res.status(200).json({
        ok: true,
        deliveryMode: 'email',
        message: `6-digit OTP sent to ${user.email}.`,
      });
    } catch (mailError) {
      console.error('Failed to send OTP email:', mailError);
      user.resetOtpHash = null;
      user.resetOtpExpiresAt = null;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(500).json({
        error: 'Failed to send OTP email. Verify GMAIL_USER and GMAIL_APP_PASSWORD in .env.local.',
      });
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    return res.status(500).json({ error: 'Failed to send OTP.' });
  }
});

// POST /api/auth/forgot-password/verify-otp - Verify 6-digit Gmail OTP
router.post('/forgot-password/verify-otp', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check MONGODB_URI in .env.local.' });
  }

  try {
    const email = normalizeEmail(req.body?.email);
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail/email address.' });
    }
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ error: 'Please enter a valid 6-digit OTP.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found for this Gmail. Please register first.' });
    }

    if (!user.resetOtpHash || !user.resetOtpExpiresAt || user.resetOtpExpiresAt.getTime() < Date.now()) {
      user.resetOtpHash = null;
      user.resetOtpExpiresAt = null;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(400).json({ error: 'OTP has expired or was not requested. Please send a new OTP.' });
    }

    if ((user.resetOtpAttempts || 0) >= 5) {
      user.resetOtpHash = null;
      user.resetOtpExpiresAt = null;
      user.resetOtpAttempts = 0;
      await user.save();
      return res.status(429).json({ error: 'Too many incorrect OTP attempts. Please request a new OTP.' });
    }

    if (!verifyHashedValue(otp, user.resetOtpHash)) {
      user.resetOtpAttempts = (user.resetOtpAttempts || 0) + 1;
      await user.save();
      const remaining = Math.max(0, 5 - user.resetOtpAttempts);
      return res.status(400).json({
        error: `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = hashValue(resetToken);
    user.resetOtpHash = null;
    user.resetOtpAttempts = 0;
    user.resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    return res.status(200).json({
      ok: true,
      resetToken,
      message: 'OTP verified successfully. Enter your new password.',
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({ error: 'Failed to verify OTP.' });
  }
});

// POST /api/auth/forgot-password/reset-password - Update password after OTP verification
router.post('/forgot-password/reset-password', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected. Check MONGODB_URI in .env.local.' });
  }

  try {
    const email = normalizeEmail(req.body?.email);
    const resetToken = typeof req.body?.resetToken === 'string' ? req.body.resetToken.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid Gmail/email address.' });
    }
    if (!resetToken) {
      return res.status(400).json({ error: 'OTP verification is required before resetting password.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found for this Gmail.' });
    }

    if (
      !user.resetTokenHash ||
      !user.resetOtpExpiresAt ||
      user.resetOtpExpiresAt.getTime() < Date.now() ||
      !verifyHashedValue(resetToken, user.resetTokenHash)
    ) {
      return res.status(400).json({ error: 'Reset session expired or invalid. Please verify OTP again.' });
    }

    user.passwordHash = hashPassword(newPassword);
    user.resetOtpHash = null;
    user.resetOtpExpiresAt = null;
    user.resetOtpAttempts = 0;
    user.resetTokenHash = null;
    await user.save();

    return res.status(200).json({
      ok: true,
      message: 'Password updated successfully. Please log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return res.status(500).json({ error: 'Failed to update password.' });
  }
});

// GET /api/auth/me - Return current authenticated user
router.get('/me', requireAuth, async (req, res) => {
  return res.status(200).json({
    user: {
      id: req.user.userId,
      name: req.user.name || '',
      email: req.user.email,
    },
  });
});

export default router;
