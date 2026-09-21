import { Response } from 'express';
import { logger } from '../../config';
import { CustomError } from '../../domain/errors';

/**
 * Unico lugar donde un error de un use-case se traduce a una respuesta HTTP.
 * Los controllers no vuelven a decidir el status code caso por caso: si es
 * un CustomError, se respeta el status que trae; cualquier otra cosa es un
 * fallo no anticipado y siempre es 500 (sin filtrar el mensaje interno).
 */
export function handleError(err: unknown, res: Response): Response {
  if (err instanceof CustomError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  logger.error({ err }, 'Error no controlado');
  return res.status(500).json({ error: 'Error interno del servidor' });
}
