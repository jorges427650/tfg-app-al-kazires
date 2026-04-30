<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/06_onboarding_30_min.md
Modulo principal: doc/internal
Rol del fichero: Guia de entrada rapida para entender y modificar el codigo sin romper arquitectura.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- README.md
- apps/web/package.json
- apps/web/src/app/router.jsx
- apps/web/server/http/registerDomainRoutes.js
- doc/internal/00_mapa_general_codigo.md
- doc/internal/09_contratos_internos.md

Puntos de entrada / bloques principales:
- 06 - Onboarding en 30 minutos
- Minuto 0 a 5: situarse
- Minuto 5 a 10: frontera frontend/backend
- Minuto 10 a 15: auth, roles y rutas
- Minuto 15 a 20: eventos, merch y wallet
- Minuto 20 a 25: notificaciones, runtime y datos
- Minuto 25 a 30: primer cambio seguro
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 06 - Onboarding en 30 minutos

Esta guia esta pensada para abrir el repo por primera vez y entender donde vive cada cosa sin recorrerlo a ciegas.

## Minuto 0 a 5: situarse

Abre:

- `README.md`
- `doc/README.md`
- `doc/internal/README.md`
- `doc/internal/00_mapa_general_codigo.md`
- `apps/web/package.json`

Debes salir con estas ideas:

- La app es una SPA React + backend Express en el mismo paquete `apps/web`.
- La rama de despliegue es `production`.
- Hostinger ejecuta `server.js` con raiz `apps/web`.
- La arquitectura es screaming: `auth`, `events`, `merch`, `notifications`, `profile`, `wallet` y `workspace` se ven en carpetas.
- Las migraciones `dbmate` son la fuente de verdad de BD.

## Minuto 5 a 10: frontera frontend/backend

Abre:

- `apps/web/src/shared/api/fetchJson.js`
- `apps/web/src/app/router.jsx`
- `apps/web/server/app.js`
- `apps/web/server/http/registerDomainRoutes.js`
- `apps/web/server/http/routeToolkit.js`

Debes entender:

- El frontend habla con APIs internas por `fetchJson`.
- `fetchJson` envia cookies same-origin, `no-store` y cabecera `X-AKZ-Request` en mutaciones.
- Express monta `/auth` y `/api`.
- El patron backend es `route -> schema -> repository/service -> MySQL/media/email/push`.
- Los errores de dominio se normalizan desde el toolkit HTTP.

## Minuto 10 a 15: auth, roles y rutas

Abre:

- `doc/internal/09_contratos_internos.md`
- `apps/web/domain/access/roleAccess.js`
- `apps/web/src/shared/auth/roleAccess.js`
- `apps/web/src/auth/context/AuthContext.jsx`
- `apps/web/src/auth/components/RequireRole.jsx`
- `apps/web/server/auth/authorization/guards.js`
- `apps/web/server/auth/session/repository.js`

Debes entender:

- La sesion real vive en cookie `HttpOnly`.
- El frontend oculta rutas y acciones, pero la autorizacion fuerte es backend.
- `ADMIN`, `MERCH`, `COORD_GRUPO`, `COORD_SECCION` y `SCOUTER` tienen contratos documentados.
- El modo admin/usuario cambia navegacion, no cambia permisos de servidor.
- Usuarios y roles pertenecen al dominio `auth`, aunque se vean desde el panel admin.

## Minuto 15 a 20: eventos, merch y wallet

Abre:

- `apps/web/src/events/pages/EventsPage.jsx`
- `apps/web/server/events/eventRepository.js`
- `apps/web/server/events/eventAttendanceRepository.js`
- `apps/web/src/merch/pages/MerchPage.jsx`
- `apps/web/src/merch/pages/MerchOrdersPage.jsx`
- `apps/web/server/merch/merchOrderRepository.js`
- `apps/web/src/wallet/pages/WalletPage.jsx`
- `apps/web/server/wallet/walletRepository.js`

Debes ver:

- Eventos tiene agenda, detalle, backoffice, asistencia, PIN y realtime.
- Merch tiene catalogo, wishlist, carrito, pedidos, disputas y panel de gestion.
- Wallet es lectura del saldo y ledger; los movimientos se originan en eventos o pedidos.
- Checkout no confia en el cliente: recalcula total y bloquea saldo/stock en transaccion.

## Minuto 20 a 25: notificaciones, runtime y datos

Abre:

- `apps/web/src/notifications/components/NotificationCenter.jsx`
- `apps/web/src/notifications/hooks/usePushSubscription.js`
- `apps/web/src/service-worker/sw.js`
- `apps/web/server/notifications/domainNotifications.js`
- `apps/web/server/notifications/notificationSchedulerService.js`
- `apps/web/server/config/env.js`
- `apps/web/server/db/runtimeSchemaValidation.js`
- `apps/web/db/migrations`
- `doc/internal/07_runtime_y_datos.md`

Debes entender:

- Toda notificacion importante se persiste en BD.
- SSE refresca inbox/unread sin depender de polling.
- Push es opcional por navegador y configuracion VAPID.
- El scheduler crea recordatorios 24h antes de eventos cuando procede.
- `env.js` es la unica fuente permitida de variables de entorno.
- `runtimeSchemaValidation.js` hace fallar pronto si faltan piezas criticas de BD.

## Minuto 25 a 30: primer cambio seguro

Checklist:

1. Identifica el dominio propietario.
2. Lee su contrato en `doc/internal/01`, `02`, `03` o `09`.
3. Localiza ruta frontend, API cliente, endpoint backend, schema y repositorio.
4. Si toca datos, crea migracion nueva.
5. Si toca permisos, actualiza catalogos compartidos y guards.
6. Si toca UX global, revisa `src/shared/styles/*` y componentes compartidos existentes.
7. Ejecuta desde `apps/web`:
   - `npm run arch:check`
   - `npm run build`
   - `npm run test:server`

## Preguntas rapidas

### Quiero cambiar permisos

- `domain/access/roleAccess.js`
- `src/shared/auth/roleAccess.js`
- `server/auth/authorization/guards.js`
- `src/auth/components/RequireRole.jsx`
- `doc/internal/09_contratos_internos.md`

### Quiero cambiar eventos

- `domain/events/*`
- `src/events/*`
- `server/events/*`

### Quiero cambiar tienda o pedidos

- `domain/merch/*`
- `src/merch/*`
- `server/merch/*`

### Quiero cambiar notificaciones

- `src/notifications/*`
- `src/service-worker/sw.js`
- `server/notifications/*`
- `server/config/env.js` para VAPID, scheduler y SMTP

### Quiero cambiar datos

- `db/migrations/*`
- `server/db/runtimeSchemaValidation.js`
- repositorios afectados
- `doc/internal/07_runtime_y_datos.md`

### Quiero cambiar paneles internos

- `src/workspace/*`
- dominio fuente de los datos que se muestran

## Regla final

No metas reglas de negocio nuevas en `workspace`, `shared`, componentes visuales o rutas. Si la regla habla de usuarios, eventos, pedidos, coins o notificaciones, debe vivir en su dominio.
