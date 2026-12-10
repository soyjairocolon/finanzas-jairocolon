import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useMatch } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../app/routes.js';
import SiteHeader from '../../components/site-header/site_header.jsx';
import SiteFooter from '../../components/site-footer/site_footer.jsx';
import { CLAVE_IDIOMA, CLAVE_TEMA, guardarPreferencia, leerPreferencia } from '../../shared/preferencias.js';
import styles from './site_layout.module.css';

export default function SiteLayout() {
  const { t, i18n } = useTranslation(['site', 'finanzas']);
  const { pathname, hash } = useLocation();
  const esInicio = useMatch(ROUTES.home);
  const esCalculadora = useMatch(ROUTES.compoundInterest);
  const [tema, setTema] = useState(() => (
    leerPreferencia(CLAVE_TEMA) === 'light' ? 'light' : 'dark'
  ));
  const contenidoRef = useRef(null);
  const rutaAnterior = useRef(pathname);
  const idioma = i18n.resolvedLanguage;

  const titulo = esInicio
    ? t('home.title')
    : t(esCalculadora ? 'calculatorNav' : 'notFound.title');
  const descripcion = esInicio
    ? t('home.description')
    : t(esCalculadora ? 'finanzas:description' : 'notFound.description');
  const sitio = t('siteName');

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = tema;
    guardarPreferencia(CLAVE_TEMA, tema);
  }, [tema]);

  useEffect(() => {
    document.documentElement.lang = idioma;
    document.title = `${titulo} | ${sitio}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', descripcion);
    guardarPreferencia(CLAVE_IDIOMA, idioma);
  }, [descripcion, idioma, sitio, titulo]);

  useEffect(() => {
    if (rutaAnterior.current === pathname) return;

    rutaAnterior.current = pathname;
    if (!hash) {
      contenidoRef.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [hash, pathname]);

  return (
    <div className={styles['jlc-site-layout']}>
      <a className={styles['jlc-site-layout__skip']} href="#contenido">
        {t('skip')}
      </a>
      <SiteHeader
        tema={tema}
        onToggleTheme={() => setTema((actual) => actual === 'dark' ? 'light' : 'dark')}
      />
      <main id="contenido" tabIndex={-1} ref={contenidoRef} className={styles['jlc-site-layout__main']}>
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
