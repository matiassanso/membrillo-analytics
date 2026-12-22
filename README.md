# Membrillo Analytics

Sitio web de **Membrillo Analytics** — *Datos para comprender, análisis para decidir.*

- **Sitio publicado:** https://matiassanso.github.io/membrillo-analytics/
- **Sitio principal:** https://matiassanso.github.io/

## Estructura

- `index.html` — Landing page principal de Membrillo Analytics.
- `logo-membrillo-principal.png` — Logotipo principal y favicon.
- `informes/` — Carpeta de informes en PDF y catálogo `informes/informes.json`.
- `scripts/sync-informes.mjs` — Script que sincroniza automáticamente los PDFs de `informes/` con `informes/informes.json`.
- `.github/workflows/actualizar-informes.yml` — Workflow de GitHub Actions que actualiza el índice y reconstruye GitHub Pages al subir o eliminar un PDF.

## Publicar un nuevo informe

1. Subí el archivo `.pdf` a la carpeta `informes/` desde GitHub (*Add file → Upload files*).
2. El workflow automático actualiza `informes/informes.json` y publica el informe en la sección **Informes** en ~1 minuto.
3. Opcionalmente, podés editar `informes/informes.json` para personalizar `titulo`, `categoria`, `fecha` o `resumen`.
