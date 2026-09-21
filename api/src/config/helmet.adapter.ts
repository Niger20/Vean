import helmet from 'helmet';
import { envs } from './envs';

export class HelmetAdapter {
  static get middleware() {
    return helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          'img-src': [
            "'self'",
            'data:',
            // El modal de subida previsualiza el archivo local con URL.createObjectURL.
            'blob:',
            // Las imagenes de prendas/outfits se sirven desde URLs firmadas de R2.
            ...(envs.R2_ENDPOINT ? [envs.R2_ENDPOINT] : []),
          ],
          'connect-src': [
            "'self'",
            // El navegador sube el archivo directo a R2 con la URL firmada (PUT).
            ...(envs.R2_ENDPOINT ? [envs.R2_ENDPOINT] : []),
          ],
        },
      },
    });
  }
}
