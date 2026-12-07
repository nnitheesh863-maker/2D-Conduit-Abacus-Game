import { logger } from '../utils/logger.js';

export function registerGameEvents(io, socket, sessionManager) {
  const initialCallsign = String(socket.handshake.auth?.callsign || 'OP-GUEST').slice(0, 24);
  sessionManager.registerPlayer(socket.id, initialCallsign);

  socket.emit('player:connected', {
    socketId: socket.id,
    callsign: initialCallsign,
    timestamp: new Date().toISOString(),
  });

  socket.on('session:create', (payload = {}, ack) => {
    const roomCode = payload.sessionCode || `SECTOR-${Math.floor(1000 + Math.random() * 9000)}`;
    const levelId = Number(payload.levelId || 1);
    socket.join(roomCode);
    const participants = sessionManager.joinSession(socket.id, roomCode, levelId);
    const response = { sessionCode: roomCode, levelId, participants };
    socket.emit('session:updated', response);
    if (typeof ack === 'function') ack({ status: 'ok', data: response });
  });

  socket.on('session:join', (payload = {}, ack) => {
    const roomCode = String(payload.sessionCode || `sector-${payload.levelId || 1}`);
    const levelId = Number(payload.levelId || 1);
    if (payload.callsign) {
      sessionManager.registerPlayer(socket.id, String(payload.callsign).slice(0, 24));
    }
    socket.join(roomCode);
    const participants = sessionManager.joinSession(socket.id, roomCode, levelId);
    const update = { sessionCode: roomCode, levelId, participants };
    io.to(roomCode).emit('session:updated', update);
    if (typeof ack === 'function') ack({ status: 'ok', data: update });
  });

  socket.on('progress:completed', (payload = {}) => {
    const notification = {
      callsign: String(payload.callsign || initialCallsign).slice(0, 24),
      levelId: Number(payload.levelId || 1),
      score: Number(payload.score || 0),
      stars: Number(payload.stars || 1),
      timestamp: new Date().toISOString(),
    };
    socket.broadcast.emit('progress:notification', notification);
    io.emit('leaderboard:updated', notification);
  });

  socket.on('disconnect', (reason) => {
    const info = sessionManager.handleDisconnect(socket.id);
    if (info?.roomCode) {
      io.to(info.roomCode).emit('session:updated', {
        sessionCode: info.roomCode,
        participants: sessionManager.getRoomParticipants(info.roomCode),
      });
    }
    logger.info('Socket disconnected', { socketId: socket.id, reason });
  });
}
