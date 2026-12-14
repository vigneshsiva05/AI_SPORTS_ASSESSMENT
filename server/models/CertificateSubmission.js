import mongoose from 'mongoose';

const certificateSubmissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    email: { type: String, required: true },
    sportId: { type: String, required: true },
    sportName: { type: String, required: true },
    level: {
      type: String,
      enum: ['National', 'State', 'Division', 'District'],
      required: true,
    },
    year: { type: Number, required: true },
    event: { type: String, default: '' },
    certNumber: { type: String, default: '' },
    authority: { type: String, default: '' },
    verified: { type: Boolean, default: false },
    confidence: { type: Number, default: 0 },
    logic: { type: String, default: '' },
    fileName: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    gridFsFileId: {
      type: mongoose.Schema.Types.ObjectId,
    },
  },
  {
    timestamps: true,
  }
);

export const CertificateSubmission = mongoose.model('CertificateSubmission', certificateSubmissionSchema);
