import { useEffect, useState } from 'react';
import api from '../../api/axios';
import type { Categoria, Prenda } from './types';

const INTERVALO_POLLING_MS = 1500;

export function useClosetData() {
  const [prendas, setPrendas] = useState<Prenda[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [prendasRes, categoriasRes] = await Promise.all([api.get('/prendas'), api.get('/categorias')]);
      setPrendas(prendasRes.data.prendas ?? []);
      setCategorias(categoriasRes.data.categorias ?? []);
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar las prendas.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Mientras haya prendas subiendo o procesandose, refresca en segundo plano
  // (sin loading spinner) hasta que el worker las marque READY o FAILED.
  useEffect(() => {
    const hayPendientes = prendas.some((p) => p.estado === 'UPLOADING' || p.estado === 'PROCESSING');
    if (!hayPendientes) return;

    const id = setInterval(async () => {
      try {
        const { data } = await api.get('/prendas');
        setPrendas(data.prendas ?? []);
      } catch (err) {
        console.error(err);
      }
    }, INTERVALO_POLLING_MS);

    return () => clearInterval(id);
  }, [prendas]);

  return { prendas, categorias, isLoading, error, fetchData };
}
