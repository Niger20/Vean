import { useEffect, useState } from 'react';
import api from '../../api/axios';
import type { Outfit } from '../Generator/types';

export function useOutfitsGuardados() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const { data } = await api.get('/outfits/guardados');
      setOutfits(data.outfits ?? []);
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar tus outfits guardados.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const eliminarOutfit = async (outfitId: number) => {
    await api.delete(`/outfits/${outfitId}`);
    setOutfits((prev) => prev.filter((o) => o.id !== outfitId));
  };

  return { outfits, isLoading, error, fetchData, eliminarOutfit };
}
