export class SocketSessionManager {
  constructor() {
    this.rooms = new Map();
    this.socketToPlayer = new Map();
  }

  registerPlayer(socketId, callsign) {
    this.socketToPlayer.set(socketId, {
      socketId,
      callsign: callsign || 'OP-GUEST',
      roomCode: null,
      connectedAt: new Date().toISOString(),
    });
  }

  joinSession(socketId, roomCode, levelId = 1) {
    const player = this.socketToPlayer.get(socketId) || { socketId, callsign: 'OP-GUEST' };
    if (player.roomCode && this.rooms.has(player.roomCode)) {
      this.rooms.get(player.roomCode).delete(socketId);
    }

    if (!this.rooms.has(roomCode)) {
      this.rooms.set(roomCode, new Map());
    }
    this.rooms.get(roomCode).set(socketId, {
      callsign: player.callsign,
      levelId,
      joinedAt: new Date().toISOString(),
    });
    player.roomCode = roomCode;
    this.socketToPlayer.set(socketId, player);

    return this.getRoomParticipants(roomCode);
  }

  getRoomParticipants(roomCode) {
    const room = this.rooms.get(roomCode);
    if (!room) return [];
    return Array.from(room.values());
  }

  handleDisconnect(socketId) {
    const player = this.socketToPlayer.get(socketId);
    if (!player) return null;
    const roomCode = player.roomCode;
    if (roomCode && this.rooms.has(roomCode)) {
      this.rooms.get(roomCode).delete(socketId);
      if (this.rooms.get(roomCode).size === 0) {
        this.rooms.delete(roomCode);
      }
    }
    this.socketToPlayer.delete(socketId);
    return { roomCode, callsign: player.callsign };
  }
}
