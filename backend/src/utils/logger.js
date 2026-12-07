import { env } from '../config/environment.js';

const format = (level, message, meta) => {
  const payload = {
    ts: new Date().toISOString(),
    level,
    message,
    ...(meta && Object.keys(meta).length > 0 ? { meta } : {}),
  };
  return JSON.stringify(payload);
};

export const logger = {
  info(message, meta = {}) {
    if (env.nodeEnv !== 'test') {
      console.log(format('info', message, meta));
    }
  },
  warn(message, meta = {}) {
    if (env.nodeEnv !== 'test') {
      console.warn(format('warn', message, meta));
    }
  },
  error(message, meta = {}) {
    console.error(format('error', message, meta));
  },
};
