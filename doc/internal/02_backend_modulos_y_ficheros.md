<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/02_backend_modulos_y_ficheros.md
Modulo principal: doc/internal
Rol del fichero: Contratos de modulos backend y servicios de runtime.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/server/app.js
- apps/web/server/http/registerDomainRoutes.js
- apps/web/server/config/env.js
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Patron general
- Modulos backend
- Rutas y servicios
- Reglas de mantenimiento
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 02 - Backend: modulos y ficheros

## Patron general

El backend es Express y vive dentro de `apps/web`.

```text
Route -> Schema -> Repository/Service -> MySQL / media / email / push
```

Reglas:

- Las rutas definen endpoints, guards y respuesta HTTP.
- Los schemas validan entrada y normalizan payloads.
- Los repositorios contienen reglas de aplicacion y SQL.
- Los servicios encapsulan efectos transversales: SSE, email, push, media o jobs.
- Las rutas no deben duplicar SQL ni reglas de negocio.

## Bootstrap HTTP

### Responsabilidad

Arrancar el proceso Node, construir Express, aplicar seguridad, montar rutas, servir media y entregar la SPA.

### Inputs

- Configuracion validada.
- Build `dist/`.
- Directorio de media.
- Pool MySQL.

### Outputs

- Proceso HTTP local o Hostinger.
- Health checks.
- APIs `/auth` y `/api`.
- SPA fallback.
- Error handling uniforme.

### Ficheros clave

- `server.js`
- `server/app.js`
- `server/http/registerDomainRoutes.js`
- `server/http/registerHealthRoutes.js`
- `server/http/registerSpaRoutes.js`
- `server/http/registerErrorHandling.js`
- `server/http/routeToolkit.js`

## `server/config`

### Responsabilidad

Fuente unica de variables de entorno.

### Outputs

- `env`
- `appConfig`
- `databaseConfig`
- `emailConfig`
- `pushConfig`
- `mediaStorageDiagnostics`

### Fichero clave

- `server/config/env.js`

### Regla

Ningun otro modulo debe leer `process.env` directamente.

## `server/db`

### Responsabilidad

Pool MySQL, ciclo de vida y validacion preventiva de esquema.

### Inputs

- `databaseConfig`.
- Migraciones aplicadas en la BD.

### Outputs

- Pool lazy reutilizable.
- Health check de BD.
- Validacion runtime de tablas/columnas/indices/catalogos esperados.

### Ficheros clave

- `server/db/pool.js`
- `server/db/runtimeSchemaValidation.js`

## `server/security`

### Responsabilidad

Endurecimiento transversal.

### Outputs

- Helmet/CSP y headers de seguridad.
- `no-store` para rutas sensibles.
- Validacion de origen en mutaciones.
- Rate limits.
- Diagnostico interno protegido.
- Clave de red para limites SSE.

### Ficheros clave

- `server/security/securityHeaders.js`
- `server/security/requestOrigin.js`
- `server/security/requestNetwork.js`
- `server/security/rateLimits.js`
- `server/security/noStore.js`
- `server/security/internalDiagnostics.js`

## `server/auth/authorization`

### Responsabilidad

Guards de sesion/rol, catalogo RBAC y bootstrap inicial.

### Ficheros clave

- `server/auth/authorization/guards.js`
- `server/auth/authorization/roleCatalog.js`
- `server/auth/authorization/bootstrapRepository.js`

## `server/auth/session`

### Responsabilidad

Login, logout, sesion actual, perfil propio, preferencias, reset/setup de password y administracion de usuarios.

### Inputs

- Credenciales y cookies.
- Payloads de perfil propio.
- Mutaciones admin de usuario, roles, seccion y estado.

### Outputs

- Cookie de sesion `HttpOnly`.
- Sesion resumida para frontend.
- Directorio admin.
- Tokens de setup/reset.
- Revocacion de sesiones cuando procede.
- Notificaciones admin por usuarios nuevos/eliminados.

### Ficheros clave

- `server/auth/session/routes.js`
- `server/auth/session/schema.js`
- `server/auth/session/repository.js`
- `server/auth/session/cookies.js`
- `server/auth/session/clientContext.js`

## `server/auth/signup`

### Responsabilidad

Alta publica por PIN y aceptaciones legales.

### Outputs

- PIN temporal por email.
- Cuenta creada/reactivada.
- Aceptaciones legales versionadas.
- Flujo legacy/manual de `registration_requests`.

### Ficheros clave

- `server/auth/signup/emailVerificationRoutes.js`
- `server/auth/signup/emailVerificationSchema.js`
- `server/auth/signup/emailVerificationRepository.js`
- `server/auth/signup/registrationRequestRoutes.js`
- `server/auth/signup/registrationRequestRepository.js`
- `server/auth/signup/policyAcceptanceRepository.js`

## `server/events`

### Responsabilidad

Eventos, visibilidad por rol/seccion, asistencia, PIN, realtime y media de portadas.

### Inputs

- Filtros de listado y `eventId`.
- Payloads de crear/editar.
- Acciones de PIN y check-in.
- Seccion/roles de la sesion.

### Outputs

- Listado y detalle filtrados.
- CRUD admin/coordinador.
- PIN de asistencia con ventana temporal.
- Ledger de coins por asistencia.
- SSE de cambios.
- Limpieza de media expirada.
- Notificaciones por PIN abierto y recordatorios 24h.

### Ficheros clave

- `server/events/eventRoutes.js`
- `server/events/eventSchema.js`
- `server/events/eventRepository.js`
- `server/events/eventAttendanceRepository.js`
- `server/events/eventAttendanceSchema.js`
- `server/events/eventRealtimeService.js`
- `server/events/eventMediaRetentionService.js`

## `server/merch`

### Responsabilidad

Catalogo, stock, wishlist, pedidos, checkout con coins, gestion de estados y disputas.

### Inputs

- Filtros y `itemId`.
- Payloads admin de articulo.
- Carrito del usuario.
- Estado de pedido (`recibido`, `preparado`, `entregado`).
- Motivo de disputa/devolucion.

### Outputs

- Catalogo publico/admin.
- Wishlist.
- Pedido creado de forma transaccional.
- Debito de coins y reserva de stock.
- Seguimiento de pedidos propio.
- Gestion de pedidos para `MERCH`/`ADMIN`.
- Notificaciones de pedido, estado y disputa.

### Ficheros clave

- `server/merch/merchRoutes.js`
- `server/merch/merchSchema.js`
- `server/merch/merchRepository.js`
- `server/merch/merchOrderRepository.js`

## `server/notifications`

### Responsabilidad

Inbox persistente, unread count, SSE, push web, email transaccional y scheduler de recordatorios.

### Inputs

- Eventos de dominio: PIN abierto, pedidos, cambios de estado, disputas, usuarios nuevos/eliminados.
- Scheduler de recordatorios.
- Suscripciones push del navegador.
- Configuracion SMTP y VAPID.

### Outputs

- Filas en `notifications`.
- Stream `/api/notifications/stream`.
- Push browser si hay VAPID y suscripcion activa.
- Emails de PIN/reset/activacion.
- Dedupe por recipient + key.
- Revocacion de suscripciones push fallidas.

### Ficheros clave

- `server/notifications/domainNotifications.js`
- `server/notifications/notificationRepository.js`
- `server/notifications/notificationRoutes.js`
- `server/notifications/notificationRealtimeService.js`
- `server/notifications/notificationPushService.js`
- `server/notifications/notificationSchedulerService.js`
- `server/notifications/emailSender.js`

## `server/media`

### Responsabilidad

Normalizar, validar y materializar imagenes gestionadas.

### Outputs

- Referencias `/media/...`.
- Rechazo de data URLs invalidas o sobredimensionadas.
- Limpieza de archivos reemplazados cuando el repositorio lo solicita.

### Ficheros clave

- `server/media/imageReference.js`
- `server/media/readableImageReference.js`
- `server/media/mediaStorage.js`

## `server/profile`

### Responsabilidad

Proyecciones de perfil y actividad propia.

### Ficheros clave

- `server/profile/profileRoutes.js`
- `server/profile/profileRepository.js`

## `server/wallet`

### Responsabilidad

Saldo y movimientos de coins visibles para el usuario.

### Ficheros clave

- `server/wallet/walletRoutes.js`
- `server/wallet/walletRepository.js`

## `server/shared`

### Responsabilidad

Errores o utilidades backend que no pertenecen a un dominio concreto.

### Fichero clave

- `server/shared/domainError.js`

## Donde mirar segun el problema

| Problema | Mirar primero |
| --- | --- |
| Cookie/login/sesion | `auth/session/routes.js`, `auth/session/repository.js`, `auth/session/cookies.js` |
| Roles/permisos | `domain/access/roleAccess.js`, `auth/authorization/guards.js` |
| Alta por PIN | `auth/signup/*`, `notifications/emailSender.js` |
| Eventos/PIN/asistencia | `server/events/*`, `domain/events/*` |
| Pedidos/coins/stock | `server/merch/merchOrderRepository.js`, `domain/merch/merchOrders.js` |
| Notificaciones/push | `server/notifications/*`, `src/notifications/*`, `src/service-worker/sw.js` |
| Media rota | `server/media/*`, `server/config/env.js` |
| BD/migraciones | `db/migrations`, `server/db/runtimeSchemaValidation.js` |
| Seguridad HTTP | `server/security/*`, `server/http/*` |

## Reglas de mantenimiento backend

- Endpoint nuevo: route + schema + repository/service.
- Mutacion sensible: sesion + rol + origen confiable + rate limit si aplica.
- Cambio de tabla: migracion nueva + runtime validation si el backend depende de ella.
- Efecto secundario no critico: no debe romper la accion principal si falla push/email.
- Transaccion: usarla cuando saldo, stock, pedido o ledger cambian juntos.
- Catalogo compartido: mover a `domain/` si tambien lo necesita frontend.
