import express, { Router } from 'express';
import path from 'node:path';
import pinoHttp from 'pino-http';
import { CorsAdapter, HelmetAdapter, logger, RateLimitAdapter } from '../config';

interface ServerOptions {
  port: number;
  publicPath?: string;
  routes: Router;
}

export class Server {
  public readonly app = express();
  private readonly port: number;
  private readonly publicPath: string;
  private readonly routes: Router;

  constructor(options: ServerOptions) {
    const { port, publicPath = 'public', routes } = options;
    this.port = port;
    this.publicPath = publicPath;
    this.routes = routes;
  }

  async start() {
    // Confiar en el primer proxy (balanceador de Railway) para que
    // express-rate-limit identifique la IP real via X-Forwarded-For.
    this.app.set('trust proxy', 1);

    this.app.use(HelmetAdapter.middleware);
    this.app.use(CorsAdapter.middleware);
    this.app.use('/api/auth/login', RateLimitAdapter.authLimiter);

    this.app.use(express.json({ limit: '1mb' }));
    this.app.use(pinoHttp({ logger }));

    this.app.use(this.routes);

    const publicPath = path.join(__dirname, '../../', this.publicPath);
    this.app.use(express.static(publicPath));

    // Fallback del SPA: todo lo que no empieza con /api sirve index.html de React
    this.app.get(/^(?!\/api).*$/, (_req, res) => {
      res.sendFile(path.join(publicPath, 'index.html'));
    });

    this.app.listen(this.port, () => {
      logger.info(`Servidor Vean corriendo en el puerto ${this.port}`);
    });
  }
}
