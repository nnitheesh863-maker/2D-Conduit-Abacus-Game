import mongoose from 'mongoose';

const completedLevelSchema = new mongoose.Schema(
  {
    score: { type: Number, required: true, min: 0 },
    stars: { type: Number, required: true, min: 1, max: 3 },
    elapsedSeconds: { type: Number, required: true, min: 0 },
    moves: { type: Number, required: true, min: 1 },
    clearedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const playerProgressSchema = new mongoose.Schema(
  {
    playerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
      required: true,
      unique: true,
    },
    unlockedLevel: {
      type: Number,
      default: 1,
      min: 1,
      max: 6,
    },
    completedLevels: {
      type: Map,
      of: completedLevelSchema,
      default: {},
    },
    totalScore: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

playerProgressSchema.index({ playerId: 1 }, { unique: true });
playerProgressSchema.index({ totalScore: -1 });

export const PlayerProgress =
  mongoose.models.PlayerProgress || mongoose.model('PlayerProgress', playerProgressSchema);
