const ENV_API_URL = import.meta.env?.VITE_API_URL;
const HAS_VITE_ENV = Boolean(typeof import.meta !== 'undefined' && import.meta.env);

export class ApiService {
  constructor(baseUrl = ENV_API_URL) {
    // On Vercel Services (unified domain) or vercel dev, default to same-origin ('')
    // when VITE_API_URL is unset; disable remote calls on standalone static servers.
    this.baseUrl = baseUrl !== undefined ? String(baseUrl).replace(/\/+$/, '') : '';
    this.enabled = Boolean(baseUrl) || HAS_VITE_ENV;
    this.unavailable = false;
  }

  isConfigured() {
    return this.enabled && !this.unavailable;
  }

  async _request(path, options = {}) {
    if (!this.isConfigured()) return null;
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      if (res.status === 404 || !contentType.includes('application/json')) {
        this.unavailable = true;
      }
      throw new Error(`API ${res.status}`);
    }

    const json = await res.json();
    return json.data;
  }

  async ensurePlayer(progress) {
    if (!this.isConfigured()) return null;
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
    if (!this.isConfigured()) return null;
    const data = await this._request('/api/players', {
      method: 'POST',
      body: JSON.stringify({ callsign: progress.callsign }),
    });
    return data;
  }

  async submitProgress(progress, result) {
    if (!this.isConfigured() || !progress.playerId || !progress.playerToken) return null;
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
    if (!this.isConfigured()) return [];
    const data = await this._request(`/api/leaderboard?limit=${encodeURIComponent(limit)}`);
    return data?.leaderboard || [];
  }

  async createSession(levelId, callsign, token = null) {
    if (!this.isConfigured()) return null;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const data = await this._request('/api/sessions', {
      method: 'POST',
      headers,
      body: JSON.stringify({ levelId, hostCallsign: callsign }),
    });
    return data?.session || null;
  }
}
