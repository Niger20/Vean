import { SenalFeedback } from '../../enums';

const SENALES: SenalFeedback[] = ['LIKE', 'DISLIKE', 'GUARDADO', 'USADO', 'OMITIDO', 'REGENERADO'];

export class RegistrarFeedbackDto {
  private constructor(public readonly senal: SenalFeedback) {}

  static create(props: { [key: string]: any }): [string?, RegistrarFeedbackDto?] {
    const { senal } = props;
    if (!SENALES.includes(senal)) return [`Senal invalida: debe ser ${SENALES.join(', ')}`, undefined];
    return [undefined, new RegistrarFeedbackDto(senal)];
  }
}
