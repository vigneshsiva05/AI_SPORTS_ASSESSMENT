import mongoose from 'mongoose';

const analysisStateSchema = new mongoose.Schema(
  {
    athleteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AthleteProfile',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    physical: {
      tasks: { type: mongoose.Schema.Types.Mixed, default: {} },
      totalScore: { type: Number, default: 0 },
    },
    mental: {
      reactionTimeScore: { type: Number, default: 0 },
      quizScore: { type: Number, default: 0 },
      totalScore: { type: Number, default: 0 },
    },
    certificate: {
      score: { type: Number, default: 0 },
      certificates: { type: Array, default: [] },
      verified: { type: Boolean, default: false },
    },
  },
  {
    timestamps: true,
  }
);

export const AnalysisState = mongoose.model('AnalysisState', analysisStateSchema);
