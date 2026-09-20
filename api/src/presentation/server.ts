import express, { Router } from 'express';
import path from 'node:path';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { logger } from '../config/logger';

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
    this.app.set('trust proxy', 1);
    this.app.use(helmet());
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(pinoHttp({ logger }));

    this.app.use(
      '/api/auth/login',
      rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false }),
    );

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
