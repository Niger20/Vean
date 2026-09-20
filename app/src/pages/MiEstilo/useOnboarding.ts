import { useRef, useState } from 'react';
import api from '../../api/axios';
import type { OpcionOnboarding, ParOnboarding, Pesos } from './types';

const RONDAS_TOTAL = 10;

/** Misma formula que el backend (GenerarParOnboarding.claveDe): ids ordenados. */
function claveDe(opcion: OpcionOnboarding): string {
  return opcion.prendas
    .map((p) => p.id)
    .sort((a, b) => a - b)
    .join('-');
}

export function useOnboarding(onTerminado: () => void | Promise<void>) {
  const [ronda, setRonda] = useState(0);
  const [par, setPar] = useState<ParOnboarding | null>(null);
  const [cargando, setCargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const vistosRef = useRef<Set<string>>(new Set());

  const cargarPar = async () => {
    setCargando(true);
    setError('');
    try {
      const excluir = [...vistosRef.current].join(',');
      const { data } = await api.get('/preferencias/onboarding/par', {
        params: excluir ? { excluir } : undefined,
      });
      setPar(data);
      vistosRef.current.add(claveDe(data.a));
      vistosRef.current.add(claveDe(data.b));
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'No se pudo generar la comparacion.');
      setPar(null);
    } finally {
      setCargando(false);
    }
  };

  const elegir = async (opcion: OpcionOnboarding) => {
    setEnviando(true);
    try {
      const desglose: Pesos = opcion.desglose;
      await api.post('/preferencias/onboarding/elegir', { desglose });

      const siguienteRonda = ronda + 1;
      setRonda(siguienteRonda);

      if (siguienteRonda >= RONDAS_TOTAL) {
        await onTerminado();
      } else {
        await cargarPar();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEnviando(false);
    }
  };

  return { ronda, rondasTotal: RONDAS_TOTAL, par, cargando, enviando, error, cargarPar, elegir };
}
