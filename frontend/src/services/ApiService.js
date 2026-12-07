const API_BASE = (import.meta.env?.VITE_API_URL || '').replace(/\/+$/, '');

export class ApiService {
  constructor(baseUrl = API_BASE) {
    this.baseUrl = baseUrl;
  }

  isConfigured() {
    return Boolean(this.baseUrl);
  }

  async _request(path, options = {}) {
    if (!this.baseUrl) return null;
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`API ${res.status}`);
    }
    const json = await res.json();
    return json.data;
  }

  async ensurePlayer(progress) {
    if (!this.baseUrl) return null;
    if (progress.playerId && progress.playerToken) return progress;
    const data = await this._request('/api/players', {
      method: 'POST',
      body: JSON.stringify({ callsign: progress.callsign }),
    });
    if (!data?.player) return null;
    return {
      ...progress,
      playerId: data.player.id,
      playerToken: data.token,
    };
  }

  async syncPlayer(progress) {
    if (!this.baseUrl) return null;
    const data = await this._request('/api/players', {
      method: 'POST',
      body: JSON.stringify({ callsign: progress.callsign }),
    });
    return data;
  }

  async submitProgress(progress, result) {
    if (!this.baseUrl || !progress.playerId || !progress.playerToken) return null;
    return this._request('/api/progress', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${progress.playerToken}`,
      },
      body: JSON.stringify({
        playerId: progress.playerId,
        levelId: result.levelId,
        elapsedSeconds: result.elapsedSeconds,
        moves: result.moves,
        remainingEnergy: result.remainingEnergy,
        boardState: result.boardState,
      }),
    });
  }

  async getLeaderboard(limit = 10) {
    if (!this.baseUrl) return [];
    const data = await this._request(`/api/leaderboard?limit=${encodeURIComponent(limit)}`);
    return data?.leaderboard || [];
  }

  async createSession(levelId, callsign, token = null) {
    if (!this.baseUrl) return null;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const data = await this._request('/api/sessions', {
      method: 'POST',
      headers,
      body: JSON.stringify({ levelId, hostCallsign: callsign }),
    });
    return data?.session || null;
  }
}
