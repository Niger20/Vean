import { VetoPar } from '../../entitites';

/** Un veto es simetrico: A-B y B-A son el mismo par. */
export function mismoVetoPar(a: VetoPar, b: VetoPar): boolean {
  return (
    (a.prendaIdA === b.prendaIdA && a.prendaIdB === b.prendaIdB) ||
    (a.prendaIdA === b.prendaIdB && a.prendaIdB === b.prendaIdA)
  );
}
