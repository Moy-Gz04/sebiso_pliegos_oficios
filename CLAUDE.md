# Espacio: SEBISO · Viáticos (antes WEB-GOB) (Pliegos, Oficios y Viáticos)

Repo `sebiso_pliegos_oficios`. Front https://sebiso-pliegos.netlify.app · backend `backend-gob/` en **VPS Hostinger** → `https://api.nouve.mx/pliegos` (desde 2026-12-18; systemd `pliegos` :8098, código `/srv/pliegos/app`, variables `/etc/pliegos/app.env`; la BD sigue en Neon). Render (`srv-d814o63tqb8s738kuvl0`) quedó sin usar: fallaba con `hibernate-wake-error`. Bitácora: `01 - Proyectos/web-gob.md`.
- **Publicar backend:** `bash /c/Users/jgome/deploy-pliegos-api.sh`. Traefik: router `pliegos-api` (Host api.nouve.mx + PathPrefix /pliegos, stripPrefix) en `/opt/stack/traefik/dinamico.yml`. Faltan en el VPS `GEMINI_API_KEY`, `_3`, `_5` (solo están en el panel de Render): sin ellas no responde la IA.
- **Publicar front:** `bash /c/Users/jgome/deploy-webgob.sh` (staging limpio, verifica que `/Contraseñas.txt` dé 404).
- Apps Script del generador de pliegos por UP: `p-up/UP-XX.html` (`form#formulario action`). Viáticos/registros: `js-reg/registros_up-XX.js` (`API_VIATICOS`, `API_TABLA_DATOS`; viáticos usa el script compartido).
- **Lista de personas del generador (`p-up/UP-XX.html`) sale de `js-cat/catalogos_up-XX.js`** (array de nombres); subir `?v=` en el `<script>` al cambiarlo. Datos del personal (RFC, cuenta…): tabla `personal_up` en la BD (no hay ruta POST; insertar con `db.js`).
- Catálogos por UP: `js-cat2/cat-upXX.js` (`catalogoRubro` etc.). **Agregar, nunca reemplazar** valores existentes. Personas: además del catálogo, hay que darlas de alta en la hoja del Apps Script y redesplegar (Nueva versión).
- BD producción: `backend-gob/database/db.js` con variables `DB_*` (el `.env` local no tiene DATABASE_URL). API `https://api.nouve.mx/pliegos/api/registros` (PUT `/estatus/:codigo`).
- "Viáticos" es ambiguo: puede ser este módulo o Correspondencia; preguntar si no queda claro.

## 🔗 Relacionado
[[web-gob]] · [[render-deploy-workflow]]
