import pino from 'pino';
import { envs } from './envs';

export const logger = pino({
  level: envs.LOG_LEVEL,
  transport:
    envs.NODE_ENV === 'development'
      ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:standard' } }
      : undefined,
});
