import { Server } from 'socket.io';
import { socketConfig } from '../config/socket.js';
import { logger } from '../utils/logger.js';
import { registerGameEvents } from './gameEvents.js';
import { SocketSessionManager } from './sessionManager.js';

export function attachSocketServer(httpServer) {
  const io = new Server(httpServer, socketConfig);
  const sessionManager = new SocketSessionManager();

  io.on('connection', (socket) => {
    logger.info('Socket connected', { socketId: socket.id });
    registerGameEvents(io, socket, sessionManager);
  });

  return { io, sessionManager };
}
