const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialization: { type: String, required: [true, 'Specialization is required'], trim: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
    qualifications: [String],
    experience: { type: Number, default: 0 },
    consultationFee: { type: Number, default: 0 },
    bio: { type: String },
    availableDays: [
      {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      },
    ],
    slotDuration: { type: Number, default: 30 },
    maxPatientsPerSlot: { type: Number, default: 1 },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
