import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { CLAVE_IDIOMA, leerPreferencia } from '../shared/preferencias.js';
import siteEs from './es.json';
import siteEn from './en.json';
import finanzasEs from '../features/calculadoras/interes-compuesto/es.json';
import finanzasEn from '../features/calculadoras/interes-compuesto/en.json';

export const i18nReady = i18n.use(initReactI18next).init({
  resources: {
    es: { site: siteEs, finanzas: finanzasEs },
    en: { site: siteEn, finanzas: finanzasEn },
  },
  lng: leerPreferencia(CLAVE_IDIOMA) === 'en' ? 'en' : 'es',
  fallbackLng: 'es',
  defaultNS: 'site',
  interpolation: { escapeValue: false },
});
