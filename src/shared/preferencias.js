export const CLAVE_IDIOMA = 'jlc-lang';
export const CLAVE_TEMA = 'jlc-finanzas-tema';

export function leerPreferencia(clave) {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

export function guardarPreferencia(clave, valor) {
  try {
    window.localStorage.setItem(clave, valor);
  } catch {
    // La preferencia también funciona durante la sesión actual.
  }
}
