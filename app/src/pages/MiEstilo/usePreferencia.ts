import { useEffect, useState } from 'react';
import api from '../../api/axios';
import type { PerfilEstilo, Pesos, Preferencia } from './types';

export function usePreferencia() {
  const [preferencia, setPreferencia] = useState<Preferencia | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const { data } = await api.get('/preferencias');
      setPreferencia(data);
    } catch (err) {
      console.error(err);
      setError('No se pudo cargar tu perfil de estilo.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const guardarPesos = async (pesos: Pesos) => {
    const { data } = await api.put('/preferencias', { pesos });
    setPreferencia(data);
  };

  const establecerPerfil = async (perfiles: PerfilEstilo[]) => {
    const { data } = await api.post('/preferencias/perfil', { perfiles });
    setPreferencia(data);
  };

  const reiniciar = async () => {
    const { data } = await api.post('/preferencias/reiniciar');
    setPreferencia(data);
  };

  const agregarVeto = async (prendaIdA: number, prendaIdB: number) => {
    const { data } = await api.post('/preferencias/vetos', { prendaIdA, prendaIdB });
    setPreferencia(data);
  };

  const quitarVeto = async (prendaIdA: number, prendaIdB: number) => {
    const { data } = await api.delete('/preferencias/vetos', { data: { prendaIdA, prendaIdB } });
    setPreferencia(data);
  };

  return {
    preferencia,
    cargando,
    error,
    guardarPesos,
    establecerPerfil,
    reiniciar,
    agregarVeto,
    quitarVeto,
    recargar: cargar,
  };
}
