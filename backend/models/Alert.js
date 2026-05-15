import mongoose from 'mongoose';

const AlertSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  attendancePercentage: {
    type: Number,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  isResolved: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

export default mongoose.model('Alert', AlertSchema);
