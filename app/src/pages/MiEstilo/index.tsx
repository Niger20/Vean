import { useEffect, useState } from 'react';
import { useClosetData } from '../Closet/useClosetData';
import { OnboardingPar } from './OnboardingPar';
import { PerfilSelector } from './PerfilSelector';
import { PesosPanel } from './PesosPanel';
import type { PerfilEstilo, Pesos } from './types';
import { useOnboarding } from './useOnboarding';
import { usePreferencia } from './usePreferencia';
import { VetosPanel } from './VetosPanel';
import styles from './MiEstilo.module.css';

type Paso = 'cargando' | 'perfil-inicial' | 'pares' | 'panel' | 'cambiar-perfil';

export default function MiEstilo() {
  const { preferencia, cargando, error, guardarPesos, establecerPerfil, reiniciar, agregarVeto, quitarVeto, recargar } =
    usePreferencia();
  const { prendas, categorias } = useClosetData();
  const [paso, setPaso] = useState<Paso>('cargando');
  const [guardandoAccion, setGuardandoAccion] = useState(false);
  const [agregandoVeto, setAgregandoVeto] = useState(false);
  const [quitandoVetoClave, setQuitandoVetoClave] = useState<string | null>(null);

  const onboarding = useOnboarding(async () => {
    await recargar();
    setPaso('panel');
  });

  useEffect(() => {
    if (!preferencia) return;
    setPaso((prev) => (prev === 'cargando' ? (preferencia.perfilestilo.length === 0 ? 'perfil-inicial' : 'panel') : prev));
  }, [preferencia]);

  useEffect(() => {
    if (paso === 'pares') onboarding.cargarPar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  if (cargando || paso === 'cargando' || !preferencia) {
    return <p className={styles.estado}>Cargando tu perfil de estilo...</p>;
  }

  if (error) {
    return <p className={styles.error}>{error}</p>;
  }

  const confirmarPerfilInicial = async (perfiles: PerfilEstilo[]) => {
    setGuardandoAccion(true);
    try {
      await establecerPerfil(perfiles);
      setPaso('pares');
    } finally {
      setGuardandoAccion(false);
    }
  };

  const confirmarCambioPerfil = async (perfiles: PerfilEstilo[]) => {
    setGuardandoAccion(true);
    try {
      await establecerPerfil(perfiles);
      setPaso('panel');
    } finally {
      setGuardandoAccion(false);
    }
  };

  const guardarPesosManual = async (pesos: Pesos) => {
    setGuardandoAccion(true);
    try {
      await guardarPesos(pesos);
    } finally {
      setGuardandoAccion(false);
    }
  };

  const reiniciarPesos = async () => {
    setGuardandoAccion(true);
    try {
      await reiniciar();
    } finally {
      setGuardandoAccion(false);
    }
  };

  const manejarAgregarVeto = async (prendaIdA: number, prendaIdB: number) => {
    setAgregandoVeto(true);
    try {
      await agregarVeto(prendaIdA, prendaIdB);
    } finally {
      setAgregandoVeto(false);
    }
  };

  const manejarQuitarVeto = async (prendaIdA: number, prendaIdB: number) => {
    const clave = prendaIdA < prendaIdB ? `${prendaIdA}-${prendaIdB}` : `${prendaIdB}-${prendaIdA}`;
    setQuitandoVetoClave(clave);
    try {
      await quitarVeto(prendaIdA, prendaIdB);
    } finally {
      setQuitandoVetoClave(null);
    }
  };

  return (
    <div>
      <div className={styles.header}>
        <h2 className={styles.heading}>Mi estilo</h2>
      </div>

      {paso === 'perfil-inicial' && <PerfilSelector guardando={guardandoAccion} onConfirmar={confirmarPerfilInicial} />}

      {paso === 'cambiar-perfil' && <PerfilSelector guardando={guardandoAccion} onConfirmar={confirmarCambioPerfil} />}

      {paso === 'pares' &&
        (onboarding.error ? (
          <p className={styles.error}>{onboarding.error}</p>
        ) : onboarding.par && !onboarding.cargando ? (
          <OnboardingPar
            ronda={onboarding.ronda}
            rondasTotal={onboarding.rondasTotal}
            a={onboarding.par.a}
            b={onboarding.par.b}
            enviando={onboarding.enviando}
            onElegir={onboarding.elegir}
          />
        ) : (
          <p className={styles.estado}>Preparando comparaciones...</p>
        ))}

      {paso === 'panel' && (
        <div className={styles.secciones}>
          <PesosPanel
            pesos={preferencia.pesos}
            coloresvetados={preferencia.coloresvetados}
            guardando={guardandoAccion}
            onGuardar={guardarPesosManual}
            onReiniciar={reiniciarPesos}
            onCambiarPerfil={() => setPaso('cambiar-perfil')}
          />

          <VetosPanel
            prendas={prendas.filter((p) => p.estado === 'READY')}
            categorias={categorias}
            vetos={preferencia.paresvetadosDetalle}
            agregando={agregandoVeto}
            quitandoClave={quitandoVetoClave}
            onAgregar={manejarAgregarVeto}
            onQuitar={manejarQuitarVeto}
          />
        </div>
      )}
    </div>
  );
}
