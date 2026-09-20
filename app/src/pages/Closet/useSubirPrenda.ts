import { useState } from 'react';
import axios from 'axios';
import api from '../../api/axios';

const LADO_MAYOR_MAX = 1600;
const CALIDAD_JPEG = 0.85;

async function comprimirImagen(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const escala = Math.min(1, LADO_MAYOR_MAX / Math.max(bitmap.width, bitmap.height));
  const ancho = Math.round(bitmap.width * escala);
  const alto = Math.round(bitmap.height * escala);

  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, ancho, alto);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo comprimir la imagen'))), 'image/jpeg', CALIDAD_JPEG);
  });
}

export function useSubirPrenda(onSubido: () => Promise<void>) {
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [error, setError] = useState('');

  const subir = async (file: File, subcategoriaid: number) => {
    setSubiendo(true);
    setProgreso(0);
    setError('');

    try {
      const blob = await comprimirImagen(file);
      const contentType = 'image/jpeg';

      const { data: intent } = await api.post('/prendas/upload-intent', { subcategoriaid, contentType });

      await axios.put(intent.uploadUrl, blob, {
        headers: { 'Content-Type': contentType },
        onUploadProgress: (evt) => {
          if (evt.total) setProgreso(Math.round((evt.loaded / evt.total) * 100));
        },
      });

      await api.post('/prendas', { prendaid: intent.prendaId });

      // Se espera el refetch para que la tarjeta ya este en la grilla
      // cuando el modal se cierra, en vez de dejar un hueco visible.
      await onSubido();
    } catch (err) {
      console.error(err);
      setError('No se pudo subir la prenda. Intenta de nuevo.');
    } finally {
      setSubiendo(false);
    }
  };

  return { subir, subiendo, progreso, error };
}
