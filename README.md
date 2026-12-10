# Calculadora de aportes e interés compuesto

Landing en React 19 y Vite para proyectar aportes periódicos en pesos colombianos.

## Ejecutar

Con Node.js 20.19+ o 22.12+ dentro de la carpeta del proyecto:

```bash
npm ci
npm run dev
```

Usa `npm run build` para compilar y `npm run preview` para revisar la compilación.

## Integrar al portafolio

1. Copia la carpeta `src/finanzas-personales/` en la ubicación que use tu portafolio para páginas o componentes.
2. Registra `es.json` y `en.json` bajo el namespace `finanzas` de tu instancia actual de i18next.
3. Renderiza el export por defecto de `finanzas_personales.jsx` en la página o ruta que definas. El componente recibe opcionalmente `controls` para añadir controles al encabezado. Si el portafolio ya los tiene, renderiza `<FinanzasPersonales />`.
4. Conserva el atributo `data-theme` en `html`. La landing adapta su tema a ese valor y reutiliza `--font-body` y `--font-title` si están disponibles.

`src/main.jsx` y `src/main.module.css` son el punto de entrada para ejecutar el proyecto independiente. La calculadora guarda el último escenario válido en `localStorage` con la clave `jlc-finanzas-escenario`.

## Cálculo

La tasa efectiva periódica se obtiene con `i = (1 + EA)^(1/m) - 1`, donde `EA` es la tasa efectiva anual en forma decimal y `m` es el número de aportes al año. Para `n` periodos, el valor futuro con aportes al cierre de cada periodo es `A × ((1 + i)^n - 1) / i`. Con tasa cero, el valor futuro es el total aportado. Los plazos de 3 y 6 meses usan la fracción correspondiente del año.

El escenario inicial de $20.000 diarios, 9,30 % efectivo anual y 10 años produce $73.000.000 aportados, $117.648.772 de valor futuro y $44.648.772 de rendimientos.
