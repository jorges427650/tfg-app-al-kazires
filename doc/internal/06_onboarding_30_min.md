<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/06_onboarding_30_min.md
Modulo principal: doc/internal
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 06 onboarding 30 min.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 06 - Onboarding en 30 minutos
- Objetivo
- Minuto 0 a 5: situarse
- Minuto 5 a 10: entender la frontera frontend/backend
- Minuto 10 a 15: comprender auth y permisos
- Minuto 15 a 20: entender eventos y merch
- Minuto 20 a 25: entender runtime y datos
- Minuto 25 a 30: preparar tu primer cambio sin romper nada
- Preguntas de orientacion rapida
- Si quiero cambiar permisos, donde voy
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 06 - Onboarding en 30 minutos

## Objetivo

Esta guia esta pensada para que otra persona pueda abrir el repo y entender como funciona el sistema sin recorrerlo a ciegas.

## Minuto 0 a 5: situarse

Abre primero estos ficheros:

- `README.md`
- `doc/internal/00_mapa_general_codigo.md`
- `doc/internal/01_frontend_modulos_y_ficheros.md`
- `doc/internal/02_backend_modulos_y_ficheros.md`
- `apps/web/package.json`

Que deberias sacar de aqui:

- el proyecto es una SPA React + backend Express en el mismo paquete
- el despliegue objetivo es Hostinger
- la estructura sigue screaming architecture por dominios
- la documentacion funcional del modulo vive en `doc/internal/*`, no en cabeceras por archivo

## Minuto 5 a 10: entender la frontera frontend/backend

Abre:

- `apps/web/src/shared/api/fetchJson.js`
- `apps/web/src/auth/context/AuthContext.jsx`
- `apps/web/server/app.js`
- `apps/web/server/http/registerDomainRoutes.js`
- `apps/web/server/http/routeToolkit.js`

Que debes entender:

- el frontend habla con el backend por `fetchJson`
- la sesion la hidrata `AuthContext`
- Express monta dominios y traduce errores de forma centralizada
- las rutas siguen el patron route + schema + repository

## Minuto 10 a 15: comprender auth y permisos

Abre:

- `doc/internal/01_frontend_modulos_y_ficheros.md` en el bloque `src/auth`
- `doc/internal/02_backend_modulos_y_ficheros.md` en los bloques `server/auth/*`
- `apps/web/domain/access/roleAccess.js`
- `apps/web/server/auth/authorization/guards.js`
- `apps/web/server/auth/session/repository.js`

Que debes sacar:

- auth esta separada en subdominios claros
- los roles determinan tanto UI como backend
- admin de usuarios pertenece a `auth/admin`, no a un panel generico
- login, reset, perfil y CRUD admin de usuarios comparten agregado en `session/repository.js`

## Minuto 15 a 20: entender eventos y merch

Abre:

- `doc/internal/01_frontend_modulos_y_ficheros.md`
- `doc/internal/02_backend_modulos_y_ficheros.md`
- `apps/web/server/events/eventRepository.js`
- `apps/web/server/merch/merchRepository.js`
- `apps/web/src/events/admin/pages/AdminEventsPage.jsx`
- `apps/web/src/merch/admin/pages/AdminMerchPage.jsx`

Que debes ver:

- cada dominio tiene lectura publica y backoffice propio
- los editores son paginas separadas del listado
- merch usa wishlist, stock, tallas e imagenes
- events tiene lectura, asistencia y realtime

## Minuto 20 a 25: entender runtime y datos

Abre:

- `apps/web/server/config/env.js`
- `apps/web/server/db/pool.js`
- `apps/web/server/db/runtimeSchemaValidation.js`
- `apps/web/db/schema.sql`
- `doc/internal/07_runtime_y_datos.md`

Que debes sacar:

- toda la configuracion sale de `env.js`
- MySQL se gestiona desde un pool comun
- hay validacion de esquema en runtime
- media y BD son dos dependencias persistentes distintas

## Minuto 25 a 30: preparar tu primer cambio sin romper nada

Checklist:

1. identifica el modulo correcto
2. revisa su contrato en `doc/internal/01`, `02` o `07`
3. localiza los puntos de entrada reales en codigo
4. comprueba si ya existe un contrato compartido en `domain/`
5. valida con:
   - `npm run build`
   - `npm run test:server`
   - `npm run arch:check`

## Preguntas de orientacion rapida

### Si quiero cambiar permisos, donde voy

- `domain/access/roleAccess.js`
- `server/auth/authorization/guards.js`
- `src/auth/components/RequireRole.jsx`

### Si quiero cambiar la tienda

- `domain/merch/*`
- `src/merch/*`
- `server/merch/*`

### Si quiero cambiar eventos

- `domain/events/eventCatalog.js`
- `src/events/*`
- `server/events/*`

### Si quiero cambiar la shell o navegacion

- `src/app/*`
- `src/workspace/pages/AdminPanelPage.jsx`
- `src/shared/styles/base.css`

### Si quiero tocar seguridad

- `server/security/*`
- `server/auth/session/cookies.js`
- `server/db/pool.js`

## Regla final

Si una funcionalidad nueva te hace dudar entre meterla en `workspace`, `shared` o una carpeta tecnica generica, para y reubicala. En este repo la decision correcta casi siempre es el dominio de negocio.
