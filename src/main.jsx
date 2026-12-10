import React, { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import FinanzasPersonales from './finanzas-personales/finanzas_personales.jsx';
import es from './finanzas-personales/es.json';
import en from './finanzas-personales/en.json';
import styles from './main.module.css';

function leerPreferencia(clave) {
  try {
    return window.localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function guardarPreferencia(clave, valor) {
  try {
    window.localStorage.setItem(clave, valor);
  } catch {
    // Las preferencias también funcionan sin almacenamiento.
  }
}

await i18n.use(initReactI18next).init({
  resources: { es: { finanzas: es }, en: { finanzas: en } },
  lng: leerPreferencia('jlc-lang') === 'en' ? 'en' : 'es',
  fallbackLng: 'es',
  defaultNS: 'finanzas',
  interpolation: { escapeValue: false },
});

function App() {
  const { t, i18n: traduccion } = useTranslation('finanzas');
  const [tema, setTema] = useState(() => (
    leerPreferencia('jlc-finanzas-tema') === 'light' ? 'light' : 'dark'
  ));
  const idioma = traduccion.resolvedLanguage;

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    guardarPreferencia('jlc-finanzas-tema', tema);
  }, [tema]);

  useEffect(() => {
    document.documentElement.lang = idioma;
    document.title = t('title');
    guardarPreferencia('jlc-lang', idioma);
  }, [idioma, t]);

  return (
    <main className={styles['jlc-finanzas-app']}>
      <FinanzasPersonales
        controls={(
          <div className={styles['jlc-finanzas-app__controls']}>
            <select value={idioma} aria-label={t('language')} onChange={(event) => traduccion.changeLanguage(event.target.value)}>
              <option value="es" lang="es">ES</option>
              <option value="en" lang="en">EN</option>
            </select>
            <button
              type="button"
              aria-pressed={tema === 'light'}
              aria-label={`${t('theme')}: ${t('light')}`}
              onClick={() => setTema((actual) => actual === 'dark' ? 'light' : 'dark')}
            >
              {t(tema === 'dark' ? 'dark' : 'light')}
            </button>
          </div>
        )}
      />
    </main>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
