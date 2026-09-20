import { combinarPresets, PreferenciaEntity } from '../../entitites/preferencia.entity';
import { PreferenciaRepository } from '../../repositories/preferencia.repository';

/** Vuelve al preset del perfil de estilo elegido en el onboarding (o "casual" si nunca se eligio ninguno). */
export class ReiniciarPesos {
  constructor(private readonly preferenciaRepository: PreferenciaRepository) {}

  async execute(usuarioid: number): Promise<PreferenciaEntity> {
    const preferencia = await this.preferenciaRepository.getOrCrear(usuarioid);
    const perfiles = preferencia.perfilestilo.length > 0 ? preferencia.perfilestilo : ['casual' as const];
    const pesos = combinarPresets([...perfiles]);
    return this.preferenciaRepository.establecerPerfil(usuarioid, preferencia.perfilestilo, pesos);
  }
}
