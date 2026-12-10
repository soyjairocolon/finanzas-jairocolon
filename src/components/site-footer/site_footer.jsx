import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../app/routes.js';
import styles from './site_footer.module.css';

export default function SiteFooter() {
  const { t } = useTranslation('site');

  return (
    <footer className={styles['jlc-site-footer']}>
      <div className={styles['jlc-site-footer__inner']}>
        <small>© {new Date().getFullYear()} Jairo Colón</small>
        <Link to={ROUTES.compoundInterest}>{t('calculatorNav')}</Link>
      </div>
    </footer>
  );
}
