import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

export function signPlayerToken(player) {
  return jwt.sign(
    { sub: String(player.id || player._id), callsign: player.callsign },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) {
    return next(new ApiError(401, 'Authentication token required.'));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = { id: decoded.sub, callsign: decoded.callsign };
    return next();
  } catch {
    return next(new ApiError(401, 'Invalid or expired authentication token.'));
  }
}

export function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = { id: decoded.sub, callsign: decoded.callsign };
  } catch {
    // Ignore invalid optional token
  }
  return next();
}
