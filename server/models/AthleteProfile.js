import mongoose from 'mongoose';

const athleteProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    email: { type: String, lowercase: true, trim: true },
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { 
      type: String, 
      enum: ['Male', 'Female', 'Other'], 
      required: true 
    },
    height: { type: Number, required: true },
    weight: { type: Number, required: true },
    state: { type: String, required: true },
    district: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

export const AthleteProfile = mongoose.model('AthleteProfile', athleteProfileSchema);
