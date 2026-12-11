import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../app/routes.js';
import styles from './site_header.module.css';

export default function SiteHeader({ tema, onToggleTheme }) {
  const { t, i18n } = useTranslation('site');

  return (
    <header className={styles['jlc-site-header']}>
      <div className={styles['jlc-site-header__inner']}>
        <Link className={styles['jlc-site-header__brand']} to={ROUTES.home} aria-label={t('siteName')}>
          <span className={styles['jlc-site-header__brand-mark']} aria-hidden="true">JC</span>
          <span>{t('siteName')}</span>
        </Link>

        <nav className={styles['jlc-site-header__nav']} aria-label={t('navigation')}>
          <NavLink to={ROUTES.home} end>{t('homeNav')}</NavLink>
          <NavLink to={ROUTES.compoundInterest}>{t('calculatorNav')}</NavLink>
          <NavLink to={ROUTES.savings}>{t('ahorros.title')}</NavLink>
        </nav>

        <div className={styles['jlc-site-header__controls']}>
          <select
            value={i18n.resolvedLanguage}
            aria-label={t('language')}
            onChange={(event) => i18n.changeLanguage(event.target.value)}
          >
            <option value="es" lang="es">ES</option>
            <option value="en" lang="en">EN</option>
          </select>
          <button
            type="button"
            aria-pressed={tema === 'light'}
            aria-label={t('themeLight')}
            onClick={onToggleTheme}
          >
            {t(tema === 'light' ? 'light' : 'dark')}
          </button>
        </div>
      </div>
    </header>
  );
}
