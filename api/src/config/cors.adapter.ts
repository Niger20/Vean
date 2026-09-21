import cors from 'cors';
import { envs } from './envs';

function origenesPermitidos(): string | string[] {
  if (envs.CORS_ORIGIN === '*') return '*';
  return envs.CORS_ORIGIN.split(',').map((origen) => origen.trim());
}

export class CorsAdapter {
  static get middleware() {
    return cors({ origin: origenesPermitidos() });
  }
}
