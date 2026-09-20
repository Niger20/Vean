import { useEffect, useState } from 'react';
import api from '../../api/axios';
import type { Outfit } from './types';

const INTERVALO_MS = 2000;
const INTENTOS_MAXIMOS = 8;

/**
 * El flat-lay se compone en segundo plano (cola outfit.render) justo
 * despues de generar el outfit. Si el modal se abre antes de que el
 * worker termine, este hook sondea el outfit unas cuantas veces hasta
 * que aparezca compositeUrl; si nunca llega, el modal sigue mostrando
 * la grilla de prendas sueltas (fallback documentado en el plan).
 */
export function useOutfitComposite(outfit: Outfit | null): Outfit | null {
  const [actual, setActual] = useState<Outfit | null>(outfit);

  useEffect(() => {
    setActual(outfit);
    if (!outfit || outfit.compositeUrl) return;

    let intentos = 0;
    let cancelado = false;

    const intervalo = setInterval(async () => {
      intentos += 1;
      try {
        const { data } = await api.get(`/outfits/${outfit.id}`);
        if (cancelado) return;
        if (data.compositeUrl) {
          setActual(data);
          clearInterval(intervalo);
        }
      } catch (err) {
        console.error(err);
      }
      if (intentos >= INTENTOS_MAXIMOS) clearInterval(intervalo);
    }, INTERVALO_MS);

    return () => {
      cancelado = true;
      clearInterval(intervalo);
    };
  }, [outfit]);

  return actual;
}
