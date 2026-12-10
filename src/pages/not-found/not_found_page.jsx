import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '../../app/routes.js';
import styles from './not_found_page.module.css';

export default function NotFoundPage() {
  const { t } = useTranslation('site');

  return (
    <section className={styles['jlc-finanzas-not-found']} aria-labelledby="jlc-finanzas-not-found-title">
      <h1 id="jlc-finanzas-not-found-title">{t('notFound.title')}</h1>
      <p>{t('notFound.description')}</p>
      <Link to={ROUTES.home}>{t('notFound.returnHome')}</Link>
    </section>
  );
}
