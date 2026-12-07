import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    callsign: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 24,
    },
    passwordHash: {
      type: String,
      select: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Player = mongoose.models.Player || mongoose.model('Player', playerSchema);
