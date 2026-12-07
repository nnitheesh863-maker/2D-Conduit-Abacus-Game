import crypto from 'node:crypto';
import { ApiError } from '../utils/ApiError.js';

const memorySessions = new Map();

export class GameSessionService {
  constructor(models = null) {
    this.models = models;
  }

  _useDb() {
    return Boolean(this.models?.isDbConnected?.());
  }

  async create({ levelId = 1, hostCallsign = 'OP-HOST', playerId = null }) {
    const sessionCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    if (this._useDb()) {
      const { GameSession } = this.models;
      const doc = await GameSession.create({
        sessionCode,
        levelId,
        hostCallsign,
        hostPlayerId: playerId || undefined,
        status: 'active',
        participants: [{ callsign: hostCallsign, joinedAt: new Date() }],
      });
      return this._format(doc);
    }

    const id = crypto.randomUUID();
    const session = {
      id,
      sessionCode,
      levelId,
      hostCallsign,
      hostPlayerId: playerId,
      status: 'active',
      participants: [{ callsign: hostCallsign, joinedAt: new Date().toISOString() }],
      createdAt: new Date().toISOString(),
    };
    memorySessions.set(id, session);
    return session;
  }

  async getById(id) {
    if (this._useDb()) {
      const { GameSession } = this.models;
      const doc = await GameSession.findById(id).lean();
      if (!doc) throw new ApiError(404, 'Game session not found.');
      return this._format(doc);
    }

    const found = memorySessions.get(id);
    if (!found) throw new ApiError(404, 'Game session not found.');
    return found;
  }

  _format(doc) {
    return {
      id: String(doc._id || doc.id),
      sessionCode: doc.sessionCode,
      levelId: doc.levelId,
      hostCallsign: doc.hostCallsign,
      status: doc.status,
      participants: doc.participants || [],
      createdAt: doc.createdAt,
    };
  }
}
