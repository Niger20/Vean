import { rateLimit } from 'express-rate-limit';

const QUINCE_MINUTOS_MS = 15 * 60 * 1000;
const LIMITE_INTENTOS_LOGIN = 20;

export class RateLimitAdapter {
  static get authLimiter() {
    return rateLimit({
      windowMs: QUINCE_MINUTOS_MS,
      limit: LIMITE_INTENTOS_LOGIN,
      standardHeaders: true,
      legacyHeaders: false,
    });
  }
}
