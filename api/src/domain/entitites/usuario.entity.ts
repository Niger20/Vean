export class UsuarioEntity {
  constructor(
    public readonly id: number,
    public readonly correo: string,
    public readonly nombre: string,
    public readonly passwordhash: string,
    public readonly creadoen: Date,
  ) {}
}
