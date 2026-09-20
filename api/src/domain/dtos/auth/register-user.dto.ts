export class RegisterUserDto {
  private constructor(
    public readonly correo: string,
    public readonly password: string,
    public readonly nombre: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, RegisterUserDto?] {
    const { correo, password, nombre } = props;

    if (!correo) return ['El correo es obligatorio', undefined];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return ['El correo no es valido', undefined];
    if (!password || password.length < 8) return ['La contrasena debe tener al menos 8 caracteres', undefined];
    if (!nombre) return ['El nombre es obligatorio', undefined];

    return [undefined, new RegisterUserDto(correo.toLowerCase().trim(), password, nombre.trim())];
  }
}
