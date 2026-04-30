<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/00_mapa_general_codigo.md
Modulo principal: doc/internal
Rol del fichero: Mapa maestro de arquitectura y fronteras del codigo vivo.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/scripts/check-architecture.js
- doc/internal/01_frontend_modulos_y_ficheros.md
- doc/internal/02_backend_modulos_y_ficheros.md
- doc/internal/09_contratos_internos.md

Puntos de entrada / bloques principales:
- Vista de alto nivel
- Screaming architecture
- Estructura actual
- Capas y fronteras
- Guardrails
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 00 - Mapa general del codigo

## Vista de alto nivel

La aplicacion vive en `apps/web` y esta organizada para que el arbol grite negocio antes que tecnologia.

```text
apps/web/
  db/                 Migraciones dbmate y snapshot SQL.
  domain/             Contratos puros compartidos por frontend y backend.
  public/             Assets publicos, iconos, manifest y recursos PWA.
  scripts/            Automatismos operativos del paquete web.
  server/             Backend Express por dominios e infraestructura.
  src/                SPA React por dominios visibles de producto.
  server.js           Entrypoint Node para Hostinger y local.
  vite.config.js      Vite, PWA, chunks y proxy local.
```

El stack real es:

- React 19 + React Router 7 + React Query.
- Vite 7 + `vite-plugin-pwa`.
- Express 5.
- MySQL/MariaDB con `mysql2`.
- Zod para contratos de entrada.
- `web-push` para push browser.
- `dbmate` mediante wrapper de scripts.

## Screaming architecture

Reglas de ubicacion:

- Si la pieza pertenece a un dominio, vive dentro de ese dominio.
- Si es transversal, vive en `shared`, `app`, `config`, `db`, `http`, `media` o `security`.
- `domain/` es puro: no importa React, Express, MySQL, mail, push ni runtime.
- `server/` nunca importa `src/`.
- `src/` nunca importa `server/`.
- `src/shared` solo importa otras piezas de `src/shared`.
- Las vistas admin de un dominio viven en ese dominio: `auth/admin`, `events/admin`, `merch/admin`.
- `workspace` coordina paneles internos, pero no debe absorber reglas de negocio de usuarios, eventos o merch.

Estas reglas estan automatizadas en `apps/web/scripts/check-architecture.js`.

## Estructura actual resumida

```text
apps/web/
  domain/
    access/           Roles, permisos y helpers RBAC puros.
    events/           Catalogo de eventos y politica de PIN.
    merch/            Catalogos, modelo y estados de pedido.
    organization/     Secciones y alcances.
  server/
    auth/
      authorization/  Guards, catalogo de roles y bootstrap.
      password-reset/ Seguridad de passwords y secretos.
      session/        Login, logout, perfil propio y admin users.
      shared/         Politicas y normalizacion comunes.
      signup/         Alta por PIN y aceptaciones legales.
    config/           Env validado.
    db/               Pool y validacion runtime de esquema.
    events/           Eventos, asistencia, realtime y media.
    http/             Registro de rutas, health, SPA y errores.
    media/            Storage de imagenes gestionadas.
    merch/            Catalogo, wishlist, pedidos, stock y disputas.
    notifications/    Inbox, SSE, push, email y scheduler.
    profile/          Actividad y proyecciones del perfil.
    security/         Headers, origen, rate limits, red y no-store.
    wallet/           Saldo y ledger de coins.
  src/
    app/              Router, providers, shell y modo admin.
    auth/             Acceso, sesion, perfil base y admin users.
    events/           Agenda, detalle, asistencia y admin events.
    legal/            Paginas y dialogos legales.
    merch/            Tienda, carrito, pedidos y admin merch.
    notifications/    Centro de avisos, queries, SSE y push.
    profile/          Perfil del usuario.
    service-worker/   Push handler y runtime PWA.
    settings/         Ajustes, sesiones y preferencias.
    shared/           UI, hooks, API, secciones y estilos.
    wallet/           Vista de wallet propia.
    workspace/        Paneles admin, grupo y seccion.
```

## Capas y fronteras

### `domain/`

Contratos compartidos sin dependencias de runtime:

- `domain/access/roleAccess.js`
- `domain/events/eventCatalog.js`
- `domain/events/eventAttendancePolicy.js`
- `domain/merch/merchCatalog.js`
- `domain/merch/merchModel.js`
- `domain/merch/merchOrders.js`
- `domain/organization/sectionCatalog.js`

### `src/`

SPA React. Patron normal:

```text
Page -> hooks -> api -> shared/api/fetchJson -> backend
```

Rutas principales:

- `/` agenda de eventos.
- `/eventos/:eventId` detalle de evento.
- `/tienda`, `/tienda/:itemId`, `/tienda/pedidos`.
- `/perfil`, `/wallet`, `/perfil/ajustes`.
- `/panel/admin`, `/panel/admin/usuarios`.
- `/panel/eventos`, `/panel/eventos/nuevo`, `/panel/eventos/:eventId/editar`.
- `/panel/merch`, `/panel/merch/nuevo`, `/panel/merch/:itemId/editar`.
- `/panel/grupo`, `/panel/seccion`.
- `/legal/:documentId`, `/acceso`, `/activar`, `/recuperar`.

### `server/`

Backend Express. Patron normal:

```text
Route -> Schema -> Repository/Service -> MySQL / media / email / push
```

Los routers se montan en `server/http/registerDomainRoutes.js`.

- `/auth/*`: sesion, signup, reset y flujo legacy/manual.
- `/api/events/*`: eventos, asistencia, PIN y stream.
- `/api/merch/*`: catalogo, wishlist, pedidos y backoffice merch.
- `/api/notifications/*`: inbox, SSE, push config y suscripciones.
- `/api/profile/*`: actividad/proyecciones de perfil.
- `/api/wallet/*`: saldo y ledger.
- `/health*`: salud publica e interna.

### `db/`

La fuente de verdad son las migraciones en `db/migrations`. `db/schema.sql` existe para snapshot/dump, pero no debe asumirse actualizado si no se regenera explicitamente.

### `public/`

Contiene assets publicos realmente usados por la app:

- `public/icons/*`: logo, favicons y PWA icons.
- `public/img/*`: fondos de auth y eventos.
- `manifest.webmanifest` se genera en build PWA.

## Donde tocar segun el cambio

| Cambio | Frontend | Backend / dominio |
| --- | --- | --- |
| Roles/permisos | `src/shared/auth`, guards de ruta | `domain/access`, `server/auth/authorization` |
| Login/sesion/reset | `src/auth` | `server/auth/session`, `server/auth/password-reset` |
| Alta por PIN | `src/auth` | `server/auth/signup`, `server/notifications/emailSender.js` |
| Admin usuarios | `src/auth/admin` | `server/auth/session` |
| Eventos | `src/events` | `domain/events`, `server/events` |
| Merch/catalogo | `src/merch` | `domain/merch`, `server/merch/merchRepository.js` |
| Pedidos merch | `src/merch/pages`, `src/merch/hooks` | `server/merch/merchOrderRepository.js` |
| Wallet/coins | `src/wallet` | `server/wallet`, ledger SQL |
| Notificaciones | `src/notifications`, `src/service-worker` | `server/notifications` |
| Panel grupo/seccion | `src/workspace` | queries de eventos/perfil segun dominio |
| UI global | `src/shared/styles`, `src/shared/components` | no aplica salvo contratos de datos |
| Runtime/env | no aplica | `server/config/env.js` |
| BD | no aplica | `db/migrations`, `server/db/runtimeSchemaValidation.js` |

## Guardrails importantes

- Ejecutar `npm run arch:check` despues de mover archivos o crear imports entre dominios.
- Ejecutar `npm run build` despues de cambios frontend o PWA.
- Ejecutar `npm run test:server` despues de cambios backend, migraciones o contratos compartidos.
- No crear tablas desde runtime; usar migraciones.
- No confiar en datos de cliente para saldo, stock, roles o permisos.
- No poner secretos en `.env.example`, documentacion o commits.
- No commitear temporales, builds locales, logs ni dumps.
