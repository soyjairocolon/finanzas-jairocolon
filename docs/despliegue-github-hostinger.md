# Despliegue de finanzas.jairocolon.com

| Configuración | Valor |
| --- | --- |
| Sitio | `finanzas.jairocolon.com` |
| Repositorio | `soyjairocolon/finanzas-jairocolon` |
| Desarrollo | `dev` |
| Código fuente de producción | `main` |
| Rama conectada a Hostinger | `deploy` |
| Directorio de destino | `public_html` del sitio independiente `finanzas.jairocolon.com` |

## Primera publicación

1. Agrega los cambios de despliegue a `dev` e intégralos en `main`.
2. Desde la raíz del repositorio, ejecuta:

   ```powershell
   git switch main
   git pull --ff-only origin main
   npm ci
   npm run deploy
   ```

3. Comprueba en GitHub que la rama `deploy` tiene `index.html`, `.htaccess` y `assets/` en la raíz.
4. En Hostinger, selecciona el sitio HTML/PHP independiente `finanzas.jairocolon.com`. Si todavía no existe, agrégalo como sitio independiente con ese subdominio.
5. En **Avanzado → Git**, conecta GitHub y selecciona `soyjairocolon/finanzas-jairocolon`, la rama `deploy` y el directorio `public_html` de ese sitio. Pulsa **Desplegar** y comprueba que el despliegue automático esté activo.
6. Cuando figure **Se ha completado**, abre `https://finanzas.jairocolon.com` y luego abre y recarga `https://finanzas.jairocolon.com/calculadoras/interes-compuesto`.

## Publicaciones siguientes

Integra los cambios de `dev` en `main`, actualiza tu rama local y ejecuta `npm run deploy`. El comando genera `dist`, comprueba la rama de origen y publica solo el build en `deploy`. Vite copia `public/.htaccess` a `dist/.htaccess` para que las rutas internas funcionen al recargar. Si el resultado es idéntico, se conserva el último commit de `deploy`.

Hostinger publica automáticamente cuando recibe un commit nuevo en `deploy`. La publicación de un build nuevo en esa rama se inicia con `npm run deploy`, después de actualizar `main`.
