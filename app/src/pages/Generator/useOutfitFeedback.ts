import { useState } from 'react';
import api from '../../api/axios';
import type { SenalFeedback } from './types';

export function useOutfitFeedback() {
  const [enviando, setEnviando] = useState<number | null>(null);
  const [enviados, setEnviados] = useState<Record<number, SenalFeedback>>({});

  const enviarFeedback = async (outfitId: number, senal: SenalFeedback) => {
    setEnviando(outfitId);
    try {
      await api.post(`/outfits/${outfitId}/feedback`, { senal });
      setEnviados((prev) => ({ ...prev, [outfitId]: senal }));
    } catch (err) {
      console.error(err);
    } finally {
      setEnviando(null);
    }
  };

  return { enviarFeedback, enviando, enviados };
}
