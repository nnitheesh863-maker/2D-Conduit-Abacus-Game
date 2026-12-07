import mongoose from 'mongoose';

const leaderboardSchema = new mongoose.Schema(
  {
    playerId: {
      type: String,
      required: true,
      unique: true,
    },
    callsign: {
      type: String,
      required: true,
      trim: true,
      maxlength: 24,
    },
    totalScore: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    highestLevel: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 1,
    },
  },
  {
    timestamps: true,
  }
);

leaderboardSchema.index({ totalScore: -1, updatedAt: 1 });
leaderboardSchema.index({ playerId: 1 }, { unique: true });

export const Leaderboard =
  mongoose.models.Leaderboard || mongoose.model('Leaderboard', leaderboardSchema);
