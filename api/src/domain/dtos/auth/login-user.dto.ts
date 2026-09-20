export class LoginUserDto {
  private constructor(
    public readonly correo: string,
    public readonly password: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, LoginUserDto?] {
    const { correo, password } = props;

    if (!correo) return ['El correo es obligatorio', undefined];
    if (!password) return ['La contrasena es obligatoria', undefined];

    return [undefined, new LoginUserDto(correo.toLowerCase().trim(), password)];
  }
}
