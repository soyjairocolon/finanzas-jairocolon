# Finanzas Jairo Colón

Sitio de finanzas personales y de negocio para finanzas.jairocolon.com. Usa React, Vite, React Router, CSS Modules e i18next.

## Desarrollo local

```bash
npm ci
npm run dev
```

`npm run build` compila el proyecto y `npm run preview` permite revisar esa compilación.

## Estructura

| Ruta del código | Contenido |
| --- | --- |
| `src/app/` | Router y rutas del sitio |
| `src/layouts/site-layout/` | Layout compartido, preferencias y metadatos |
| `src/components/` | Header y footer reutilizables |
| `src/pages/` | Home, landing de interés compuesto y página de rutas desconocidas |
| `src/features/calculadoras/interes-compuesto/` | Componente, estilos, fórmula y traducciones de la calculadora |
| `src/i18n/` | Configuración y traducciones compartidas |
| `src/shared/` y `src/styles/` | Formato COP, persistencia, variables de tema y estilos base |

La Home está en `/` y la calculadora de interés compuesto en `/calculadoras/interes-compuesto`.

## Proyección de interés compuesto

Con `m` aportes al año, la tasa efectiva por periodo es `i = (1 + EA)^(1/m) - 1`. Para un aporte `A` al cierre de cada periodo y `n` periodos, el valor futuro es `A × ((1 + i)^n - 1) / i`. Los plazos de 3 y 6 meses usan la fracción correspondiente del año. Con tasa cero, el valor futuro coincide con el total aportado.

El escenario existente se conserva en `localStorage` con la clave `jlc-finanzas-escenario`, junto con las preferencias de tema e idioma.
