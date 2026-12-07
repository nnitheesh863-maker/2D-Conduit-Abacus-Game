import { EVENTS } from '../utils/constants.js';

const SOCKET_URL = (import.meta.env?.VITE_SOCKET_URL || '').replace(/\/+$/, '');

export class SocketService {
  constructor(eventBus, url = SOCKET_URL) {
    this.eventBus = eventBus;
    this.url = url;
    this.socket = null;
    this.connected = false;
    this.callsign = 'OP-GUEST';
  }

  async connect(callsign) {
    this.callsign = callsign || this.callsign;
    if (!this.url) {
      this.connected = false;
      return;
    }

    try {
      const { io } = await import('socket.io-client');
      this.socket = io(this.url, {
        auth: { callsign: this.callsign },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
        timeout: 4000,
      });

      this.socket.on('connect', () => {
        this.connected = true;
      });

      this.socket.on('disconnect', () => {
        this.connected = false;
      });

      this.socket.on('connect_error', () => {
        this.connected = false;
      });

      this.socket.on('session:updated', (update) => {
        this.activeParticipants = update?.participants?.length || 1;
      });

      this.socket.on('progress:notification', (note) => {
        if (note?.callsign && note.callsign !== this.callsign) {
          this.eventBus?.emit(EVENTS.TOAST, {
            message: `${note.callsign} stabilized Sector 0${note.levelId} (${note.score} pts)`,
            tone: 'success',
          });
        }
      });
    } catch {
      this.connected = false;
    }
  }

  joinSector(levelId, callsign) {
    if (!this.socket || !this.connected) return;
    this.socket.emit('session:join', {
      sessionCode: `sector-${levelId}`,
      levelId,
      callsign: callsign || this.callsign,
    });
  }

  emitProgress(result) {
    if (!this.socket || !this.connected) return;
    this.socket.emit('progress:completed', {
      callsign: this.callsign,
      levelId: result.levelId,
      score: result.score,
      stars: result.stars,
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.connected = false;
  }
}
