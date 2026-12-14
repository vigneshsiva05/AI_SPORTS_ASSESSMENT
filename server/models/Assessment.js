import mongoose from 'mongoose';

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    athleteName: {
      type: String,
      required: true,
      trim: true,
    },
    sportId: {
      type: String,
      required: true,
      trim: true,
    },
    sport: {
      type: String,
      required: true,
      trim: true,
    },
    assessmentType: {
      type: String,
      default: 'Combined Assessment',
    },
    videoUrl: {
      type: String,
      default: '',
    },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 's3', 'gridfs', ''],
      default: '',
    },
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    physicalScore: {
      type: Number,
      default: 0,
    },
    mentalScore: {
      type: Number,
      default: 0,
    },
    certificateScore: {
      type: Number,
      default: 0,
    },
    finalScore: {
      type: Number,
      required: true,
      default: 0,
    },
    category: {
      type: String,
      enum: ['ELITE', 'ADVANCED', 'EMERGING', 'DEVELOPMENT'],
      default: 'DEVELOPMENT',
    },
    district: {
      type: String,
      default: '',
    },
    state: {
      type: String,
      default: '',
    },
    hasNationalCert: {
      type: Boolean,
      default: false,
    },
    tasks: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

assessmentSchema.index({ userId: 1, sportId: 1 }, { unique: true });
assessmentSchema.index({ sportId: 1, finalScore: -1 });
assessmentSchema.index({ finalScore: -1 });

export const Assessment = mongoose.model('Assessment', assessmentSchema);
