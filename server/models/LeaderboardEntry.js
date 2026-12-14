import mongoose from 'mongoose';

const leaderboardEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: { type: String, required: true, lowercase: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    sportId: { type: String, required: true, index: true },
    sportName: { type: String, required: true },
    name: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, required: true },
    score: { type: Number, required: true, default: 0 },
    physicalScore: { type: Number, default: 0 },
    mentalScore: { type: Number, default: 0 },
    certificateScore: { type: Number, default: 0 },
    videoUrl: { type: String, default: '' },
    uploadDate: { type: Date },
    category: {
      type: String,
      enum: ['ELITE', 'ADVANCED', 'EMERGING', 'DEVELOPMENT'],
      default: 'DEVELOPMENT',
    },
    hasNationalCert: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

leaderboardEntrySchema.index({ userId: 1, sportId: 1 }, { unique: true });
leaderboardEntrySchema.index({ sportId: 1, score: -1 });

export const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema);
