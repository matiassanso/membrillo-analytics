# Informes (PDF)

## Cómo publicar un informe nuevo desde GitHub (sin tocar código)

1. Abrí esta carpeta (`informes/`) en GitHub.
2. Hacé clic en **Add file → Upload files**.
3. Arrastrá tu archivo `.pdf` (por ejemplo: `2026-12-enoturismo-san-juan.pdf` o `diagnostico-turismo-cuyo.pdf`) y hacé clic en **Commit changes**.
4. En ~1 minuto, el workflow automático actualiza `informes/informes.json` y el informe aparece publicado en la web con botones de **Leer PDF** y **Descargar**.

## Cómo personalizar título, categoría o resumen (opcional)

Después de subir el PDF, podés editar `informes/informes.json` desde GitHub (ícono del lápiz) y completar los campos del informe:

```json
{
  "archivo": "2026-12-enoturismo-san-juan.pdf",
  "titulo": "Enoturismo en San Juan: diagnóstico 2026",
  "fecha": "2026-12-22",
  "categoria": "Enoturismo",
  "resumen": "Análisis de reseñas y demanda turística en bodegas de San Juan y Cuyo.",
  "tamano": "1.4 MB"
}
```

El workflow automático **conserva siempre** cualquier título, categoría, fecha o resumen que edites manualmente, y si eliminás un PDF de esta carpeta, también lo quita automáticamente del sitio.
