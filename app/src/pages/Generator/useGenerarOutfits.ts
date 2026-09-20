import { useState } from 'react';
import api from '../../api/axios';
import type { Clima, Ocasion, Outfit } from './types';

const CANTIDAD_PROPUESTAS = 5;

export function useGenerarOutfits() {
  const [ocasion, setOcasion] = useState<Ocasion>('CASA');
  const [clima, setClima] = useState<Clima>('CALOR');
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState('');
  const [yaGenero, setYaGenero] = useState(false);

  const generar = async (prendasAncladas: number[] = []) => {
    setGenerando(true);
    setError('');
    try {
      const { data } = await api.post('/outfits/generate', {
        ocasion,
        clima,
        cantidad: CANTIDAD_PROPUESTAS,
        prendasAncladas,
      });
      setOutfits(data.outfits ?? []);
    } catch (err: any) {
      setOutfits([]);
      setError(err.response?.data?.error ?? 'No se pudieron generar outfits.');
    } finally {
      setYaGenero(true);
      setGenerando(false);
    }
  };

  return { ocasion, setOcasion, clima, setClima, outfits, generando, error, yaGenero, generar };
}
