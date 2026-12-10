import React, { useEffect, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  calcularProyeccion,
  FRECUENCIAS,
  guardarEscenario,
  leerEscenarioGuardado,
  validarEscenario,
} from './proyeccion.js';
import styles from './finanzas_personales.module.css';

const PLAZOS_COMPARACION = [1, 5, 10, 20, 40];
const PLAZOS_CORTOS = [3, 6, 12];
const METRICAS = [
  { campo: 'aportado', etiqueta: 'contributed' },
  { campo: 'estimado', etiqueta: 'estimated' },
  { campo: 'rendimientos', etiqueta: 'returns' },
];

const FORMATEADORES = {
  es: new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }),
  en: new Intl.NumberFormat('en-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }),
};

function proyeccionValida(proyeccion) {
  return [proyeccion.aportado, proyeccion.estimado, proyeccion.rendimientos]
    .every((valor) => Number.isSafeInteger(Math.round(valor)));
}

function CampoNumerico({ id, name, label, value, inputMode, prefix, suffix, error, onChange }) {
  return (
    <div className={styles['jlc-finanzas__field']}>
      <label htmlFor={id}>{label}</label>
      <div className={styles['jlc-finanzas__control']}>
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          name={name}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </div>
      {error && <p id={`${id}-error`} className={styles['jlc-finanzas__error']}>{error}</p>}
    </div>
  );
}

export default function FinanzasPersonales({ controls }) {
  const { t, i18n } = useTranslation('finanzas');
  const id = useId();
  const [escenario, setEscenario] = useState(leerEscenarioGuardado);
  const { aporte, frecuencia, tasa, plazo } = escenario;
  const datos = validarEscenario(escenario);
  const camposValidos = Object.keys(datos.errores).length === 0;
  const principal = camposValidos ? calcularProyeccion(datos, datos.anios) : null;
  const filas = PLAZOS_COMPARACION.map((anios) => ({
    anios,
    proyeccion: camposValidos ? calcularProyeccion(datos, anios) : null,
  }));
  const cortos = PLAZOS_CORTOS.map((meses) => ({
    meses,
    proyeccion: camposValidos ? calcularProyeccion(datos, meses / 12) : null,
  }));
  const hayDesborde = Boolean(principal && !proyeccionValida(principal));

  useEffect(() => {
    if (camposValidos && !hayDesborde) guardarEscenario(escenario);
  }, [camposValidos, escenario, hayDesborde]);

  function cambiarCampo(event) {
    const { name, value } = event.target;
    setEscenario((actual) => ({ ...actual, [name]: value }));
  }

  const idioma = i18n.resolvedLanguage?.startsWith('en') ? 'en' : 'es';

  function mostrarImporte(proyeccion, campo) {
    if (!proyeccion || !proyeccionValida(proyeccion)) return '—';

    const valor = Math.round(proyeccion[campo]);
    return FORMATEADORES[idioma].format(valor === 0 ? 0 : valor);
  }

  return (
    <section className={styles['jlc-finanzas']} aria-labelledby={`${id}-titulo`}>
      <div className={styles['jlc-finanzas__layout']}>
        <header className={styles['jlc-finanzas__header']}>
          <div>
            <h1 id={`${id}-titulo`}>{t('title')}</h1>
            <p>{t('description')}</p>
          </div>
          {controls}
        </header>

        <div className={styles['jlc-finanzas__main']}>
          <section className={styles['jlc-finanzas__panel']} aria-labelledby={`${id}-aporte`}>
            <h2 id={`${id}-aporte`}>{t('contribution')}</h2>
            <form className={styles['jlc-finanzas__form']} onSubmit={(event) => event.preventDefault()}>
              <CampoNumerico
                id={`${id}-monto`}
                name="aporte"
                label={`${t('amount')} (COP)`}
                inputMode="numeric"
                prefix="$"
                value={aporte}
                error={datos.errores.aporte && t(datos.errores.aporte)}
                onChange={cambiarCampo}
              />
              <div className={styles['jlc-finanzas__field']}>
                <label htmlFor={`${id}-frecuencia`}>{t('frequency')}</label>
                <div className={`${styles['jlc-finanzas__control']} ${styles['jlc-finanzas__select']}`}>
                  <select id={`${id}-frecuencia`} name="frecuencia" value={frecuencia} onChange={cambiarCampo}>
                    {Object.keys(FRECUENCIAS).map((opcion) => (
                      <option key={opcion} value={opcion}>{t(`frequencies.${opcion}`)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <CampoNumerico
                id={`${id}-tasa`}
                name="tasa"
                label={`${t('rate')} (%)`}
                inputMode="decimal"
                suffix="%"
                value={tasa}
                error={datos.errores.tasa && t(datos.errores.tasa)}
                onChange={cambiarCampo}
              />
              <CampoNumerico
                id={`${id}-plazo`}
                name="plazo"
                label={`${t('years')} (${t('yearsUnit')})`}
                inputMode="numeric"
                suffix={t('yearsUnit')}
                value={plazo}
                error={datos.errores.plazo && t(datos.errores.plazo)}
                onChange={cambiarCampo}
              />
            </form>
          </section>

          <section className={styles['jlc-finanzas__panel']} aria-labelledby={`${id}-resultado`}>
            <div className={styles['jlc-finanzas__panel-heading']}>
              <h2 id={`${id}-resultado`}>{t('result')}</h2>
              {principal && <span>{t('atYears', { count: datos.anios })}</span>}
            </div>
            <div role="status" aria-atomic="true">
              <dl className={styles['jlc-finanzas__metrics']}>
                {METRICAS.map(({ campo, etiqueta }) => (
                  <div key={campo}>
                    <dt>{t(etiqueta)}</dt>
                    <dd className={campo === 'estimado' ? styles['jlc-finanzas__estimate'] : undefined}>
                      {mostrarImporte(principal, campo)}
                    </dd>
                  </div>
                ))}
              </dl>
              {hayDesborde && <p className={styles['jlc-finanzas__error']}>{t('errors.range')}</p>}
            </div>
          </section>
        </div>

        <div className={styles['jlc-finanzas__panel']}>
          <h2 id={`${id}-comparacion`}>{t('overTime')}</h2>
          <p className={styles['jlc-finanzas__table-hint']}>{t('tableHint')}</p>
          <div className={styles['jlc-finanzas__table-scroll']} tabIndex={0} role="region" aria-labelledby={`${id}-comparacion`}>
            <table className={styles['jlc-finanzas__table']}>
              <thead>
                <tr>
                  <th scope="col">{t('term')}</th>
                  <th scope="col">{t('tableContributed')}</th>
                  <th scope="col">{t('tableEstimated')}</th>
                  <th scope="col">{t('tableReturns')}</th>
                </tr>
              </thead>
              <tbody>
                {filas.map(({ anios, proyeccion }) => (
                  <tr key={anios}>
                    <th scope="row">{t('yearCount', { count: anios })}</th>
                    <td>{mostrarImporte(proyeccion, 'aportado')}</td>
                    <td className={styles['jlc-finanzas__estimate']}>{mostrarImporte(proyeccion, 'estimado')}</td>
                    <td>{mostrarImporte(proyeccion, 'rendimientos')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <dl className={styles['jlc-finanzas__short-terms']} aria-label={t('shortTerms')}>
          {cortos.map(({ meses, proyeccion }) => (
            <div key={meses} className={styles['jlc-finanzas__panel']}>
              <dt>{meses === 12 ? t('yearCount', { count: 1 }) : t('monthCount', { count: meses })}</dt>
              <dd>{mostrarImporte(proyeccion, 'estimado')}</dd>
            </div>
          ))}
        </dl>

        <p className={styles['jlc-finanzas__method']}>{t('method')}</p>
      </div>
    </section>
  );
}
