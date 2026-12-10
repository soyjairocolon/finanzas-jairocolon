import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/app.jsx';
import { i18nReady } from './i18n/config.js';
import './styles/globals.css';

i18nReady.then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
