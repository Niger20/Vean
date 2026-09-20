import express, { Router } from 'express';
import { localDiskStorage } from '../../infrastructure/storage/local-disk.storage.impl';

export class UploadsRoutes {
  static get routes(): Router {
    const router = Router();

    router.put(
      '/*objectKey',
      express.raw({ type: '*/*', limit: '10mb' }),
      async (req, res) => {
        const objectKey = (req.params.objectKey as unknown as string[]).join('/');
        await localDiskStorage.write(objectKey, req.body);
        res.status(200).end();
      },
    );

    router.get('/*objectKey', async (req, res) => {
      try {
        const objectKey = (req.params.objectKey as unknown as string[]).join('/');
        const buffer = await localDiskStorage.read(objectKey);
        res.end(buffer);
      } catch {
        res.status(404).json({ error: 'Archivo no encontrado' });
      }
    });

    return router;
  }
}
