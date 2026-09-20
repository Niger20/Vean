const SKIP_DELETE_CONFIRM_KEY = 'vean:skipDeletePrendaConfirm';

export function getSkipDeleteConfirm(): boolean {
  try {
    return localStorage.getItem(SKIP_DELETE_CONFIRM_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSkipDeleteConfirm(value: boolean): void {
  try {
    if (value) localStorage.setItem(SKIP_DELETE_CONFIRM_KEY, '1');
    else localStorage.removeItem(SKIP_DELETE_CONFIRM_KEY);
  } catch {
    // localStorage puede fallar en modo privado; no es critico, solo se pregunta de nuevo.
  }
}
