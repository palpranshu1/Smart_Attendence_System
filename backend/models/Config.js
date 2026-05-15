import mongoose from 'mongoose';

const configSchema = new mongoose.Schema({
  targetPercentage: {
    type: Number,
    required: true,
    default: 75
  }
}, { timestamps: true });

const Config = mongoose.model('Config', configSchema);
export default Config;
