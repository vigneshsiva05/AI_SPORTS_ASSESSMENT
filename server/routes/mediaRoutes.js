import express from 'express';
import mongoose from 'mongoose';
import { isDbReady } from '../config/db.js';
import { requireAuth } from '../utils/auth.js';
import { VideoSubmission } from '../models/VideoSubmission.js';
import { CertificateSubmission } from '../models/CertificateSubmission.js';
import { AthleteProfile } from '../models/AthleteProfile.js';
import { Assessment } from '../models/Assessment.js';
import { User } from '../models/User.js';
import { storeAssessmentVideo, uploadBufferToGridFS } from '../utils/cloudStorage.js';

const router = express.Router();

// POST /api/media/video - Upload assessment video to Cloudinary / AWS S3 (or GridFS fallback) & save URL in MongoDB
router.post(
  '/video',
  requireAuth,
  express.raw({ type: '*/*', limit: '50mb' }),
  async (req, res) => {
    if (!isDbReady()) {
      return res.status(503).json({ error: 'MongoDB is not connected.' });
    }

    try {
      const videoBuffer = req.body;
      if (!Buffer.isBuffer(videoBuffer) || videoBuffer.length === 0) {
        return res.status(400).json({ error: 'Empty video payload.' });
      }

      const rawMeta = req.headers['x-video-meta'];
      let meta = {};
      if (typeof rawMeta === 'string' && rawMeta.length > 0) {
        meta = JSON.parse(decodeURIComponent(rawMeta));
      }

      const fileName = meta.fileName || 'workout-video.mp4';
      const mimeType = meta.mimeType || 'video/mp4';
      const sportId = meta.sportId || 'unknown';
      const sportName = meta.sportName || 'Unknown Sport';
      const taskId = meta.taskId || 'unknown';
      const taskName = meta.taskName || 'Unknown Task';

      const [user, profile] = await Promise.all([
        User.findById(req.user.userId).select('email name'),
        AthleteProfile.findOne({ userId: req.user.userId }).sort({ updatedAt: -1 }),
      ]);

      const username = (user?.email || req.user.email || '').toLowerCase();
      const athleteName = profile?.name || user?.name || username.split('@')[0];
      const baseUrl = `${req.protocol}://${req.get('host')}`;

      const stored = await storeAssessmentVideo({
        buffer: videoBuffer,
        fileName,
        mimeType,
        userId: req.user.userId,
        email: username,
        sportId,
        taskId,
        baseUrl,
      });

      const uploadDate = new Date();

      const submission = await VideoSubmission.findOneAndUpdate(
        { userId: req.user.userId, sportId, taskId },
        {
          userId: req.user.userId,
          username,
          email: username,
          athleteName,
          sportId,
          sportName,
          taskId,
          taskName,
          assessmentType: meta.assessmentType || `Physical: ${taskName}`,
          fileName,
          mimeType,
          fileSize: videoBuffer.length,
          videoUrl: stored.videoUrl,
          storageProvider: stored.storageProvider,
          ...(stored.gridFsFileId ? { gridFsFileId: stored.gridFsFileId } : {}),
          uploadDate,
          result: Number(meta.result) || 0,
          score: Number(meta.score) || 0,
          logic: meta.logic || '',
          subMetrics: meta.subMetrics || {},
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      await Assessment.findOneAndUpdate(
        { userId: req.user.userId, sportId },
        {
          $set: {
            userId: req.user.userId,
            username,
            athleteName,
            sportId,
            sport: sportName,
            assessmentType: 'Physical + Mental Assessment',
            videoUrl: stored.videoUrl,
            storageProvider: stored.storageProvider,
            uploadDate,
            district: profile?.district || '',
            state: profile?.state || '',
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      return res.status(201).json({
        submissionId: submission._id,
        videoUrl: stored.videoUrl,
        storageProvider: stored.storageProvider,
        uploadDate,
        gridFsFileId: stored.gridFsFileId,
      });
    } catch (error) {
      console.error('Video upload error:', error);
      return res.status(500).json({ error: error.message || 'Failed to store video.' });
    }
  }
);

// GET /api/media/videos - List authenticated user's stored videos
router.get('/videos', requireAuth, async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const videos = await VideoSubmission.find({ userId: req.user.userId })
      .sort({ uploadDate: -1 })
      .limit(20);
    return res.status(200).json(videos);
  } catch (error) {
    console.error('Fetch videos error:', error);
    return res.status(500).json({ error: 'Failed to fetch video submissions.' });
  }
});

// GET /api/media/video/:fileId - Stream video file from MongoDB GridFS
router.get('/video/:fileId', async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const fileId = new mongoose.Types.ObjectId(req.params.fileId);
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: 'videos' });
    const files = await bucket.find({ _id: fileId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'Video file not found.' });
    }

    res.setHeader('Content-Type', files[0].contentType || 'video/mp4');
    bucket.openDownloadStream(fileId).pipe(res);
  } catch (error) {
    console.error('Stream video error:', error);
    return res.status(400).json({ error: 'Invalid video file ID.' });
  }
});

// POST /api/media/certificate - Store certificate image in GridFS + metadata in MongoDB
router.post('/certificate', requireAuth, async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const {
      sportId,
      sportName,
      level,
      year,
      event,
      certNumber,
      authority,
      verified,
      confidence,
      logic,
      fileName,
      mimeType,
      imageBase64,
    } = req.body;

    let gridFsFileId;
    if (imageBase64 && typeof imageBase64 === 'string') {
      const buffer = Buffer.from(imageBase64, 'base64');
      gridFsFileId = await uploadBufferToGridFS(
        'certificates',
        fileName || 'certificate.png',
        buffer,
        mimeType || 'image/png',
        { userId: req.user.userId, email: req.user.email, sportId: sportId || '' }
      );
    }

    const record = await CertificateSubmission.create({
      userId: req.user.userId,
      email: req.user.email,
      sportId: sportId || 'unknown',
      sportName: sportName || 'Unknown Sport',
      level: level || 'District',
      year: Number(year) || new Date().getFullYear(),
      event: event || '',
      certNumber: certNumber || '',
      authority: authority || '',
      verified: !!verified,
      confidence: Number(confidence) || 0,
      logic: logic || '',
      fileName: fileName || '',
      mimeType: mimeType || '',
      gridFsFileId,
    });

    return res.status(201).json(record);
  } catch (error) {
    console.error('Certificate upload error:', error);
    return res.status(500).json({ error: 'Failed to store certificate in MongoDB.' });
  }
});

// GET /api/media/certificates - List authenticated user's stored certificates
router.get('/certificates', requireAuth, async (req, res) => {
  if (!isDbReady()) {
    return res.status(503).json({ error: 'MongoDB is not connected.' });
  }

  try {
    const certs = await CertificateSubmission.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(20);
    return res.status(200).json(certs);
  } catch (error) {
    console.error('Fetch certificates error:', error);
    return res.status(500).json({ error: 'Failed to fetch certificates.' });
  }
});

export default router;
