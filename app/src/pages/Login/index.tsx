import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { VeanLogo } from '../../components/ui/VeanLogo';
import styles from './Login.module.css';

type Modo = 'login' | 'registro';

export default function Login() {
  const [modo, setModo] = useState<Modo>('login');
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      const ruta = modo === 'login' ? '/auth/login' : '/auth/register';
      const payload = modo === 'login' ? { correo, password } : { correo, password, nombre };
      const { data } = await api.post(ruta, payload);
      login(data.token, data.usuario);
      navigate('/closet');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Algo salio mal, intenta de nuevo');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className={styles.screen}>
      <div className={styles.logo}>
        <VeanLogo height={28} />
      </div>
      <div className={styles.card}>
        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${modo === 'login' ? styles.tabActive : ''}`}
            onClick={() => setModo('login')}
          >
            Entrar
          </button>
          <button
            type="button"
            className={`${styles.tab} ${modo === 'registro' ? styles.tabActive : ''}`}
            onClick={() => setModo('registro')}
          >
            Crear cuenta
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {modo === 'registro' && (
            <div className={styles.field}>
              <label className={styles.label} htmlFor="nombre">
                Nombre
              </label>
              <input
                id="nombre"
                className={styles.input}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
              />
            </div>
          )}

          <div className={styles.field}>
            <label className={styles.label} htmlFor="correo">
              Correo
            </label>
            <input
              id="correo"
              type="email"
              className={styles.input}
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">
              Contrasena
            </label>
            <input
              id="password"
              type="password"
              className={styles.input}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={modo === 'registro' ? 8 : undefined}
              required
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submit} disabled={cargando}>
            {modo === 'login' ? 'Entrar' : 'Crear cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}
