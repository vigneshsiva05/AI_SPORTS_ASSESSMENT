import mongoose from 'mongoose';

const videoSubmissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    username: { type: String, required: true },
    email: { type: String, required: true },
    athleteName: { type: String, default: '' },
    sportId: { type: String, required: true },
    sportName: { type: String, required: true },
    taskId: { type: String, required: true },
    taskName: { type: String, required: true },
    assessmentType: { type: String, default: 'Physical Assessment' },
    fileName: { type: String, required: true },
    mimeType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    videoUrl: { type: String, required: true },
    storageProvider: {
      type: String,
      enum: ['cloudinary', 's3', 'gridfs'],
      default: 'gridfs',
    },
    gridFsFileId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    result: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    logic: { type: String, default: '' },
    subMetrics: {
      speed: { type: Number, default: 0 },
      stamina: { type: Number, default: 0 },
      strength: { type: Number, default: 0 },
      rpm: { type: Number, default: 0 },
      speedCategory: { type: String, default: '' },
      staminaLevel: { type: String, default: '' },
      strengthLevel: { type: String, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

videoSubmissionSchema.index({ userId: 1, sportId: 1, taskId: 1 }, { unique: true });

export const VideoSubmission = mongoose.model('VideoSubmission', videoSubmissionSchema);
