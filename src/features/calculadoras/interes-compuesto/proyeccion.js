export const FRECUENCIAS = Object.freeze({
  daily: 365,
  weekly: 52,
  biweekly: 26,
  semimonthly: 24,
  monthly: 12,
  quarterly: 4,
  annually: 1,
});

export const ESCENARIO_INICIAL = Object.freeze({
  aporte: '20000',
  frecuencia: 'daily',
  tasa: '9.30',
  plazo: '10',
});

const CLAVE_ESCENARIO = 'jlc-finanzas-escenario';

function leerNumero(valor, patron) {
  const texto = valor.trim();
  return patron.test(texto) ? Number(texto.replace(',', '.')) : NaN;
}

export function validarEscenario({ aporte, frecuencia, tasa, plazo }) {
  const aporteCOP = leerNumero(aporte, /^\d+$/);
  const tasaAnual = leerNumero(tasa, /^-?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/);
  const anios = leerNumero(plazo, /^\d+$/);
  const errores = {};

  if (!Number.isSafeInteger(aporteCOP)) errores.aporte = 'errors.amount';
  if (!Number.isFinite(tasaAnual) || tasaAnual <= -100) errores.tasa = 'errors.rate';
  if (!Number.isSafeInteger(anios) || anios < 1) errores.plazo = 'errors.years';

  return {
    aporteCOP,
    periodosAnuales: FRECUENCIAS[frecuencia],
    tasaAnual,
    anios,
    errores,
  };
}

export function calcularProyeccion({ aporteCOP, periodosAnuales, tasaAnual }, anios) {
  const periodos = periodosAnuales * anios;
  const aportado = aporteCOP * periodos;

  if (aporteCOP === 0 || tasaAnual === 0) {
    return { aportado, estimado: aportado, rendimientos: 0 };
  }

  const logTasaAnual = Math.log1p(tasaAnual / 100);
  const tasaPorPeriodo = Math.expm1(logTasaAnual / periodosAnuales);
  const estimado = tasaPorPeriodo === 0
    ? aportado
    : aporteCOP * (Math.expm1(logTasaAnual * anios) / tasaPorPeriodo);

  return { aportado, estimado, rendimientos: estimado - aportado };
}

export function leerEscenarioGuardado() {
  try {
    const guardado = JSON.parse(window.localStorage.getItem(CLAVE_ESCENARIO));
    if (
      guardado &&
      typeof guardado.aporte === 'string' &&
      typeof guardado.tasa === 'string' &&
      typeof guardado.plazo === 'string' &&
      Object.hasOwn(FRECUENCIAS, guardado.frecuencia) &&
      Object.keys(validarEscenario(guardado).errores).length === 0
    ) {
      return guardado;
    }
  } catch {
    // La calculadora sigue disponible si el navegador deshabilita el almacenamiento.
  }

  return ESCENARIO_INICIAL;
}

export function guardarEscenario(escenario) {
  try {
    window.localStorage.setItem(CLAVE_ESCENARIO, JSON.stringify(escenario));
  } catch {
    // Los campos y resultados siguen funcionando durante esta visita.
  }
}
