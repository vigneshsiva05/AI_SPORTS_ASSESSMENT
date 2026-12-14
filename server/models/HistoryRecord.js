import mongoose from 'mongoose';

const historyRecordSchema = new mongoose.Schema(
  {
    sportName: { type: String, required: true },
    date: { type: String, required: true },
    score: { type: Number, required: true },
    category: {
      type: String,
      enum: ['ELITE', 'ADVANCED', 'EMERGING', 'DEVELOPMENT'],
      required: true,
    },
    athleteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AthleteProfile',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const HistoryRecord = mongoose.model('HistoryRecord', historyRecordSchema);
