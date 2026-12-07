import mongoose from 'mongoose';

const participantSchema = new mongoose.Schema(
  {
    callsign: { type: String, required: true, trim: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const gameSessionSchema = new mongoose.Schema(
  {
    sessionCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    levelId: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 1,
    },
    hostCallsign: {
      type: String,
      required: true,
      trim: true,
    },
    hostPlayerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Player',
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'closed'],
      default: 'active',
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

gameSessionSchema.index({ sessionCode: 1 }, { unique: true });
gameSessionSchema.index({ status: 1, createdAt: -1 });

export const GameSession =
  mongoose.models.GameSession || mongoose.model('GameSession', gameSessionSchema);
