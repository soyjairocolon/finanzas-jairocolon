import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../app/routes.js';
import {
  calcularProyeccion,
  ESCENARIO_INICIAL,
  validarEscenario,
} from '../../features/calculadoras/interes-compuesto/proyeccion.js';
import { formatearCOP } from '../../shared/formato.js';
import styles from './home_page.module.css';

const escenario = validarEscenario(ESCENARIO_INICIAL);
const ejemplo = calcularProyeccion(escenario, escenario.anios);
const proporcionAporte = `${(ejemplo.aportado / ejemplo.estimado) * 100}%`;

export default function HomePage() {
  const { t, i18n } = useTranslation('site');
  const idioma = i18n.resolvedLanguage;
  const tasa = new Intl.NumberFormat(idioma === 'en' ? 'en-CO' : 'es-CO', {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(escenario.tasaAnual / 100);

  return (
    <div className={styles['jlc-finanzas-home']}>
      <section className={styles['jlc-finanzas-home__hero']} aria-labelledby="jlc-finanzas-home-title">
        <div className={styles['jlc-finanzas-home__intro']}>
          <h1 id="jlc-finanzas-home-title">{t('home.title')}</h1>
          <p>{t('home.description')}</p>
          <a className={styles['jlc-finanzas-home__primary']} href="#calculadoras">
            {t('home.explore')}
          </a>
        </div>

        <section className={styles['jlc-finanzas-home__sample']} aria-labelledby="jlc-finanzas-home-example">
          <h2 id="jlc-finanzas-home-example">{t('home.sampleTitle', { count: escenario.anios })}</h2>
          <p className={styles['jlc-finanzas-home__value']}>{formatearCOP(ejemplo.estimado, idioma)}</p>
          <p className={styles['jlc-finanzas-home__scenario']}>
            {t('home.sampleDescription', { amount: formatearCOP(escenario.aporteCOP, idioma), rate: tasa })}
          </p>
          <div
            className={styles['jlc-finanzas-home__bar']}
            aria-hidden="true"
            style={{ '--jlc-finanzas-home-portion': proporcionAporte }}
          />
          <dl className={styles['jlc-finanzas-home__values']}>
            <div>
              <dt>{t('home.contributed')}</dt>
              <dd>{formatearCOP(ejemplo.aportado, idioma)}</dd>
            </div>
            <div>
              <dt>{t('home.returns')}</dt>
              <dd>{formatearCOP(ejemplo.rendimientos, idioma)}</dd>
            </div>
          </dl>
        </section>
      </section>

      <section id="calculadoras" className={styles['jlc-finanzas-home__tools']} aria-labelledby="jlc-finanzas-home-tools">
        <h2 id="jlc-finanzas-home-tools">{t('home.calculators')}</h2>
        <article className={styles['jlc-finanzas-home__calculator']}>
          <div>
            <h3>{t('calculatorNav')}</h3>
            <p>{t('home.calculatorDescription')}</p>
          </div>
          <Link className={styles['jlc-finanzas-home__secondary']} to={ROUTES.compoundInterest}>
            {t('home.openCalculator')}
          </Link>
        </article>
      </section>
    </div>
  );
}
