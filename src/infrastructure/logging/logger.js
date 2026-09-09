/**
 * Logger estructurado en JSON para Cúbica ERP.
 * Compatible con formato JSON de producción (Pino/Winston).
 */

const LOG_LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const CURRENT_LEVEL = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

function formatLog(level, message, context = {}) {
  const entry = {
    level,
    time: new Date().toISOString(),
    pid: process.pid,
    msg: message,
    ...context,
  };

  if (context.err && context.err instanceof Error) {
    entry.err = {
      message: context.err.message,
      name: context.err.name,
      stack: context.err.stack,
    };
  }

  return JSON.stringify(entry);
}

export const logger = {
  debug(message, context = {}) {
    if (LOG_LEVELS[CURRENT_LEVEL] <= LOG_LEVELS.debug) {
      process.stdout.write(formatLog('debug', message, context) + '\n');
    }
  },

  info(message, context = {}) {
    if (LOG_LEVELS[CURRENT_LEVEL] <= LOG_LEVELS.info) {
      process.stdout.write(formatLog('info', message, context) + '\n');
    }
  },

  warn(message, context = {}) {
    if (LOG_LEVELS[CURRENT_LEVEL] <= LOG_LEVELS.warn) {
      process.stderr.write(formatLog('warn', message, context) + '\n');
    }
  },

  error(message, context = {}) {
    if (LOG_LEVELS[CURRENT_LEVEL] <= LOG_LEVELS.error) {
      process.stderr.write(formatLog('error', message, context) + '\n');
    }
  },
};

export default logger;
