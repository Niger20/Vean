import { Router } from 'express';
import { authMiddleware } from '../infrastructure/factories/auth.middleware.factory';
import { envs } from '../config/envs';
import { AuthRoutes } from './auth/routes';
import { CategoriasRoutes } from './categorias/routes';
import { OutfitsRoutes } from './outfits/routes';
import { PreferenciasRoutes } from './preferencias/routes';
import { PrendasRoutes } from './prendas/routes';
import { UploadsRoutes } from './uploads/routes';

export class AppRoutes {
  static get routes(): Router {
    const router = Router();

    router.get('/api/health', (_req, res) => {
      res.json({ status: 'ok', service: 'vean-api', timestamp: new Date().toISOString() });
    });

    router.use('/api/auth', AuthRoutes.routes);
    router.use('/api/categorias', CategoriasRoutes.routes);
    router.use('/api/prendas', [authMiddleware.validateJWT.bind(authMiddleware)], PrendasRoutes.routes);
    router.use('/api/outfits', [authMiddleware.validateJWT.bind(authMiddleware)], OutfitsRoutes.routes);
    router.use('/api/preferencias', [authMiddleware.validateJWT.bind(authMiddleware)], PreferenciasRoutes.routes);

    if (envs.STORAGE_DRIVER === 'local') {
      router.use('/api/uploads', UploadsRoutes.routes);
    }

    return router;
  }
}
