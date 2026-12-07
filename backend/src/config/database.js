import mongoose from 'mongoose';
import { env } from './environment.js';
import { logger } from '../utils/logger.js';

let connected = false;

export function isDbConnected() {
  return connected && mongoose.connection.readyState === 1;
}

export async function connectDatabase(uri = env.mongodbUri) {
  if (!uri) {
    logger.warn('MONGODB_URI not set; running with in-memory persistence fallback');
    connected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 1,
      serverSelectionTimeoutMS: 5000,
    });
    connected = true;
    logger.info('Connected to MongoDB');
    return true;
  } catch (err) {
    connected = false;
    logger.warn('MongoDB unavailable; continuing with in-memory fallback', {
      error: err.message,
    });
    return false;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  connected = false;
}
