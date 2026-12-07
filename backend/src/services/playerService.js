import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { signPlayerToken } from '../middleware/authMiddleware.js';
import { ApiError } from '../utils/ApiError.js';

const memoryPlayers = new Map();

export class PlayerService {
  constructor(models = null) {
    this.models = models;
  }

  _useDb() {
    return Boolean(this.models?.isDbConnected?.());
  }

  async createOrAuthenticate({ callsign, password }) {
    if (this._useDb()) {
      const { Player } = this.models;
      let existing = await Player.findOne({ callsign });
      if (existing) {
        if (existing.passwordHash) {
          if (!password) {
            throw new ApiError(401, 'Password required for this operator callsign.');
          }
          const valid = await bcrypt.compare(password, existing.passwordHash);
          if (!valid) {
            throw new ApiError(401, 'Invalid credentials.');
          }
        }
        const safe = this._sanitize(existing);
        return { player: safe, token: signPlayerToken(safe) };
      }

      const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;
      const created = await Player.create({ callsign, passwordHash });
      const safe = this._sanitize(created);
      return { player: safe, token: signPlayerToken(safe) };
    }

    for (const p of memoryPlayers.values()) {
      if (p.callsign.toLowerCase() === callsign.toLowerCase()) {
        if (p.passwordHash) {
          if (!password) throw new ApiError(401, 'Password required for this operator callsign.');
          const valid = await bcrypt.compare(password, p.passwordHash);
          if (!valid) throw new ApiError(401, 'Invalid credentials.');
        }
        const safe = this._sanitize(p);
        return { player: safe, token: signPlayerToken(safe) };
      }
    }

    const id = crypto.randomUUID();
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;
    const player = {
      id,
      callsign,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    memoryPlayers.set(id, player);
    const safe = this._sanitize(player);
    return { player: safe, token: signPlayerToken(safe) };
  }

  async getById(id) {
    if (this._useDb()) {
      const { Player } = this.models;
      const doc = await Player.findById(id);
      if (!doc) throw new ApiError(404, 'Player not found.');
      return this._sanitize(doc);
    }

    const found = memoryPlayers.get(id);
    if (!found) throw new ApiError(404, 'Player not found.');
    return this._sanitize(found);
  }

  _sanitize(doc) {
    return {
      id: String(doc._id || doc.id),
      callsign: doc.callsign,
      createdAt: doc.createdAt,
    };
  }
}

export { memoryPlayers };
