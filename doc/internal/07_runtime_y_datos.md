<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/07_runtime_y_datos.md
Modulo principal: doc/internal
Rol del fichero: Documentacion del runtime, configuracion, persistencia, migraciones y datos operativos.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/server/config/env.js
- apps/web/server/db/runtimeSchemaValidation.js
- apps/web/db/migrations
- apps/web/server/notifications/notificationSchedulerService.js
- doc/internal/09_contratos_internos.md

Puntos de entrada / bloques principales:
- 07 - Runtime y datos
- Topologia runtime
- Configuracion
- Modelo de datos
- Migraciones
- Media
- Realtime, push y jobs
- Seguridad runtime
- Hostinger
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 07 - Runtime y datos

Este documento explica como corre la app y que datos necesita para mantenerse coherente.

## Topologia runtime

```text
Navegador
  -> SPA React / PWA
  -> fetchJson + cookies same-origin
  -> Express
  -> MySQL / storage media / SMTP / Web Push
```

Componentes:

- Navegador: UI, cache PWA, service worker, permisos push y preferencias locales no sensibles.
- SPA React: rutas, guards, estado de sesion en memoria, React Query y formularios.
- Express: seguridad, validacion, reglas de aplicacion, APIs, media, health checks y fallback SPA.
- MySQL/MariaDB: usuarios, sesiones, eventos, merch, pedidos, coins, notificaciones y catalogos.
- Storage de media: imagenes gestionadas fuera de JSON/HTML.
- SMTP: PIN de alta, reset, activacion y correos transaccionales.
- Web Push: entrega push opcional sobre notificaciones persistentes.

## Configuracion

Toda la configuracion debe salir de `server/config/env.js`. Ningun modulo debe leer `process.env` directamente salvo ese fichero.

Grupos de variables:

| Grupo | Variables principales |
| --- | --- |
| App | `NODE_ENV`, `APP_URL`, `PORT`, `TRUST_PROXY`, `SESSION_COOKIE_NAME` |
| DB | `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SOCKET_PATH`, `DB_SSL_*`, `DBMATE_DATABASE_URL` |
| Cron/health | `CRON_SECRET` |
| SMTP | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` |
| Auth email | `EMAIL_PIN_TTL_MINUTES`, `EMAIL_PIN_MAX_ATTEMPTS`, `EMAIL_PIN_RESEND_COOLDOWN_SECONDS`, `PASSWORD_RESET_TTL_MINUTES` |
| Media | `MEDIA_STORAGE_DIR`, `MEDIA_PUBLIC_BASE_URL`, `EVENT_MEDIA_RETENTION_DAYS`, `EVENT_MEDIA_CLEANUP_*` |
| SSE | `EVENT_STREAM_MAX_CONNECTIONS_*`, `EVENT_STREAM_MAX_DURATION_SECONDS` |
| Notificaciones | `NOTIFICATION_REMINDER_INTERVAL_MINUTES`, `NOTIFICATION_REMINDER_STARTUP_DELAY_SECONDS` |
| Push | `PUSH_VAPID_SUBJECT`, `PUSH_VAPID_PUBLIC_KEY`, `PUSH_VAPID_PRIVATE_KEY` |
| Diagnostico | `EXPOSE_BOOTSTRAP_ERRORS` |

Reglas:

- Si se anade una variable, documentarla aqui y en `.env.example`.
- Si afecta a produccion, cargarla en hPanel sin borrar las existentes.
- Para push, las tres VAPID deben estar presentes o push queda desactivado de forma segura.

## Modelo de datos

### Auth y usuarios

Tablas:

- `users`
- `roles`
- `user_roles`
- `user_sessions`
- `password_setup_tokens`
- `password_reset_tokens`
- `email_verification_codes`
- `policy_documents`
- `policy_acceptances`
- `registration_requests`

Relaciones:

- Un usuario puede tener multiples roles.
- Un usuario puede tener multiples sesiones.
- Tokens de setup/reset y PIN son temporales y no deben reutilizarse.
- Aceptaciones legales son versionadas.
- `users.deleted_at` representa baja logica.
- `users.last_active_at` acelera el directorio admin.

### Eventos

Tablas:

- `events`
- `event_runtime_state`
- `event_attendance_pins`
- `event_attendances`

Uso:

- `events` contiene datos del evento y alcance.
- `event_runtime_state` sirve para invalidacion/realtime.
- `event_attendance_pins` contiene PIN hasheado, expiracion y version.
- `event_attendances` registra asistencia por usuario/evento.

### Coins y wallet

Tablas/columnas:

- `users.coin_balance`
- `user_coin_ledger`

Uso:

- `coin_balance` es proyeccion rapida.
- `user_coin_ledger` es trazabilidad historica.
- Motivos actuales: asistencia de evento y pedido merch.

### Merch

Tablas:

- `merch_items`
- `merch_wishlist_entries`
- `merch_runtime_state`
- `merch_orders`
- `merch_order_lines`

Uso:

- `merch_items` guarda catalogo editable, variantes, stock e imagenes.
- `merch_wishlist_entries` relaciona usuario y articulo.
- `merch_orders` guarda cabecera, estado, timestamps y disputa.
- `merch_order_lines` congela el snapshot de articulos comprados.
- `merch_runtime_state` permite invalidacion y evolucion futura.

### Notificaciones

Tablas:

- `notifications`
- `push_subscriptions`
- `notification_runtime_state`
- `notification_push_config`

Uso:

- `notifications` es la fuente persistente de inbox/unread.
- `push_subscriptions` almacena dispositivos autorizados por usuario.
- `notification_runtime_state` coordina scheduler y dedupe operativo.
- `notification_push_config` guarda configuracion publica/estado de push cuando aplica.

### Catalogos normalizados

Tablas:

- `sections`
- `event_types`
- `operational_statuses`
- `merch_order_statuses`
- `coin_reason_types`
- `notification_types`

Uso:

- Mantener integridad referencial y evitar literales dispersos.
- Cualquier catalogo nuevo debe entrar por migracion y, si se comparte con frontend, por `domain/`.

## Migraciones

Fuente de verdad:

- `apps/web/db/migrations`

Comandos:

```powershell
npm run db:status
npm run db:migrate
npm run db:rollback
npm run db:dump
```

Reglas:

- No modificar manualmente la BD en produccion salvo intervencion puntual documentada.
- No editar migraciones ya aplicadas; crear una nueva.
- Si una columna/tabla es obligatoria para runtime, actualizar `runtimeSchemaValidation.js`.
- Si cambia un catalogo persistido, revisar los catalogos de `domain/`.
- `schema.sql` no debe asumirse como fuente de verdad si no se ha regenerado con `dbmate`.

## Media y persistencia fisica

Entradas posibles:

- Data URL de imagen.
- Referencia gestionada `/media/...`.
- URL valida del propio dominio cuando el schema lo permita.

Reglas:

- `server/media/*` valida tipo, firma y tamano.
- `MEDIA_STORAGE_DIR` debe apuntar a un directorio persistente en produccion.
- `MEDIA_PUBLIC_BASE_URL` debe mantenerse en `/media` salvo cambio global consciente.
- Reemplazar foto, banner, portada o galeria debe intentar limpiar la referencia anterior gestionada.
- La limpieza de portadas de eventos usa variables `EVENT_MEDIA_RETENTION_DAYS` y `EVENT_MEDIA_CLEANUP_*`.

## Realtime, push y jobs

### SSE

- Eventos usan SSE para invalidaciones de agenda/asistencia.
- Notificaciones usan SSE para refrescar inbox/unread.
- Los limites viven en `EVENT_STREAM_MAX_CONNECTIONS_*` y `EVENT_STREAM_MAX_DURATION_SECONDS`.

### Push

- Push depende de service worker, permiso del navegador, suscripcion y VAPID.
- La ausencia de VAPID no rompe la app; solo desactiva push.
- La notificacion persistente debe crearse aunque el envio push falle.
- Suscripciones invalidas se revocan para no reintentar indefinidamente.

### Jobs/scheduler

- `notificationSchedulerService.js` crea recordatorios de eventos cuando toca.
- El arranque puede retrasarse con `NOTIFICATION_REMINDER_STARTUP_DELAY_SECONDS`.
- La frecuencia se controla con `NOTIFICATION_REMINDER_INTERVAL_MINUTES`.
- Jobs no deben bloquear el arranque funcional si fallan de forma recuperable.

## Seguridad runtime

Sesiones:

- Cookie `HttpOnly`.
- `Secure` en produccion.
- `SameSite=Lax`.
- Hash de token en BD.
- Revocacion en logout/reset cuando corresponde.

Mutaciones:

- `requireTrustedOrigin`.
- Cabecera `X-AKZ-Request`.
- Rate limits segun endpoint.
- Validacion con schema.
- Guards backend por rol.

Datos economicos:

- Checkout y movimientos de coins deben ir en transaccion.
- Saldo y stock se bloquean con `FOR UPDATE`.
- El backend recalcula precios y totales.

MySQL:

- Pool centralizado.
- TLS configurable.
- Cuenta runtime idealmente sin permisos DDL.
- Cuenta de migraciones separada para `dbmate` cuando sea posible.

## Hostinger

Configuracion esperada:

- Preset: `Express`
- Rama: `production`
- Node.js: `22.x`
- Directorio raiz: `apps/web`
- Entry point: `server.js`
- Package manager: `npm`

Despliegue:

1. Hostinger instala dependencias.
2. `postinstall` ejecuta `scripts/deploy-prepare.js`.
3. En produccion, se aplican migraciones pendientes.
4. Se ejecuta `npm run build`.
5. Express sirve APIs, media y SPA.

Validacion posterior:

- `GET /health`
- `GET /health/db` con `x-internal-health-secret`
- `GET /health/media` con `x-internal-health-secret`
- Login y navegacion a eventos.
- Tienda, carrito y pedidos si el cambio toca merch.
- Panel admin si el cambio toca usuarios/roles.
- Notificaciones y service worker si el cambio toca push/SSE.

## Checklist de cambios que toquen datos

1. Crear migracion nueva.
2. Revisar indices y claves foraneas.
3. Actualizar validacion runtime.
4. Ajustar repositorios y tests.
5. Actualizar contratos en `doc/internal/09_contratos_internos.md`.
6. Ejecutar `npm run arch:check`, `npm run build` y `npm run test:server`.
