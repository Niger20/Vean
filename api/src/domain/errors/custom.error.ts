/**
 * Unico tipo de error que un use-case (o un datasource, al validar una
 * invariante) deberia lanzar a mano. Encapsula el status HTTP junto con el
 * mensaje, para que la capa de presentacion no tenga que adivinar el codigo
 * caso por caso — ver presentation/shared/handle-error.ts.
 */
export class CustomError extends Error {
  private constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
  }

  static badRequest(message: string): CustomError {
    return new CustomError(400, message);
  }

  static unauthorized(message: string): CustomError {
    return new CustomError(401, message);
  }

  static forbidden(message: string): CustomError {
    return new CustomError(403, message);
  }

  static notFound(message: string): CustomError {
    return new CustomError(404, message);
  }

  static internalServer(message: string = 'Error interno del servidor'): CustomError {
    return new CustomError(500, message);
  }
}
