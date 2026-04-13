<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/00_mapa_general_codigo.md
Modulo principal: doc/internal
Rol del fichero: Mapa maestro de arquitectura y punto de entrada recomendado para entender la estructura actual del proyecto desde negocio, frontend, backend y runtime.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 00 - Mapa general del codigo
- Vista de alto nivel
- Principio rector: screaming architecture
- Convencion documental por modulo
- Estructura actual resumida
- Capas y fronteras
- `domain/`
- `src/`
- `server/`
- `db/`
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 00 - Mapa general del codigo

## Vista de alto nivel

La aplicacion vive en `apps/web` y esta organizada para que el arbol grite negocio antes que tecnologia. Las carpetas principales son:

- `domain/`: reglas y catalogos compartidos entre frontend y backend
- `src/`: SPA React organizada por dominios funcionales
- `server/`: backend Express organizado por subdominios y capacidades transversales
- `db/`: migraciones y esquema SQL
- `scripts/`: automatismos operativos de la app
- `doc/`: documentacion funcional, tecnica y operativa

## Principio rector: screaming architecture

La regla de ubicacion es simple:

- si una pieza pertenece a un dominio de negocio, vive dentro de ese dominio
- si es transversal y no pertenece a un dominio concreto, puede vivir en `shared`, `app`, `config`, `db`, `http` o `security`
- `server/` nunca depende de `src/`
- `domain/` no depende ni de `src/` ni de `server/`
- las vistas admin de un dominio viven en ese dominio, no en una carpeta tecnica generica
- `server/auth` ya no mantiene wrappers raiz de compatibilidad; cada pieza vive en `authorization`, `session`, `signup`, `password-reset` o `shared`

## Convencion documental por modulo

La documentacion interna sigue ahora este criterio:

- `descripcion`, `inputs principales` y `outputs principales` se escriben por modulo o submodulo
- los contratos del frontend viven en [01 - Frontend: modulos y ficheros](./01_frontend_modulos_y_ficheros.md)
- los contratos del backend viven en [02 - Backend: modulos y ficheros](./02_backend_modulos_y_ficheros.md)
- los contratos del runtime y datos viven en [07 - Runtime y datos](./07_runtime_y_datos.md)
- las cabeceras de fichero solo deben orientar sobre modulo, rol y referencias, no sustituir la documentacion de modulo

## Estructura actual resumida

```text
apps/web/
  db/
    migrations/
    schema.sql
  domain/
    access/
    events/
    merch/
    organization/
  public/
  scripts/
  server/
    auth/
      authorization/
      password-reset/
      session/
      shared/
      signup/
    config/
    db/
    events/
    http/
    media/
    merch/
    notifications/
    security/
    wallet/
  src/
    app/
    auth/
      admin/
    events/
      admin/
    merch/
      admin/
    workspace/
    profile/
    settings/
    shared/
  .env.example
  index.html
  server.js
  vite.config.js
```

## Capas y fronteras

### `domain/`

Aqui viven los contratos compartidos que no deben depender del runtime:

- `domain/access/roleAccess.js`: conjuntos de roles y helpers RBAC compartidos
- `domain/events/eventCatalog.js`: catalogo funcional de tipos de evento
- `domain/merch/*`: modelo canonico de tienda y ayudas de normalizacion
- `domain/organization/sectionCatalog.js`: secciones y etiquetas organizativas

### `src/`

Es la SPA completa. Los modulos principales se documentan en `doc/internal/01_frontend_modulos_y_ficheros.md`.

Patrones internos:

- `pages/`: entradas de ruta o pantallas completas
- `components/`: UI reutilizable del dominio
- `hooks/`: queries, mutaciones y estado reutilizable
- `api/`: llamadas HTTP del dominio
- `utils/`: presentacion, formateo o helpers locales
- `admin/`: superficie de backoffice de ese dominio cuando existe
- rutas secundarias y paneles cargan en diferido desde `src/app/router.jsx` para contener mejor el peso inicial

### `server/`

Es el backend Express. Sus modulos y submodulos se documentan en `doc/internal/02_backend_modulos_y_ficheros.md`.

Se reparte en dos tipos de carpetas:

- carpetas de dominio: `auth`, `events`, `merch`, `wallet`
- carpetas transversales: `config`, `db`, `http`, `media`, `notifications`, `security`

En `auth/`, la regla ya es estricta: no dejar ficheros puente en raiz que oculten el subdominio real.

### `db/`

Persistencia versionada por migraciones y esquema consolidado. El comportamiento runtime derivado se describe en `doc/internal/07_runtime_y_datos.md`.

### `doc/`

Memoria tecnica del proyecto. `doc/internal/` es la parte pegada al codigo vivo; `doc/v1/` conserva la trazabilidad funcional y de entregas.

## Resumen rapido de modulos

### Frontend

- `src/app`: bootstrap, router, providers y shell autenticado
- `src/auth`: sesion, acceso publico y backoffice de usuarios
- `src/events`: agenda, detalle, asistencia y admin de eventos
- `src/merch`: catalogo, detalle, wishlist y admin de tienda
- `src/profile`: experiencia del usuario autenticado
- `src/settings`: ajustes propios
- `src/workspace`: carcasa interna transversal
- `src/shared`: infraestructura comun de UI, hooks y transporte

### Backend

- `server/config`: fuente unica de configuracion runtime
- `server/db`: pool MySQL y validacion de esquema
- `server/http`: composicion HTTP de Express
- `server/security`: cabeceras, origen, rate limits y diagnostico
- `server/auth/*`: autorizacion, sesion, signup y piezas comunes
- `server/events`: persistencia, asistencia, realtime y media del dominio eventos
- `server/merch`: catalogo, stock, wishlist e imagenes de merch
- `server/media`: almacenamiento y referencias de imagen
- `server/notifications`: correos transaccionales
- `server/wallet`: proyeccion actual de saldo y movimientos

## Donde tocar segun el tipo de cambio

- reglas de roles o permisos: `domain/access/` y `server/auth/authorization/`
- login, sesiones, perfil, admin de usuarios: `src/auth/` y `server/auth/session/`
- alta por PIN y legal: `src/auth/` y `server/auth/signup/`
- eventos publicos o admin: `src/events/` y `server/events/`
- tienda, wishlist y stock: `src/merch/` y `server/merch/`
- shell, navegacion y modo admin: `src/app/` y `src/workspace/`
- configuracion runtime: `server/config/env.js`
- seguridad transversal: `server/security/`
- validacion, materializacion y limpieza de imagenes: `server/media/`
- base de datos: `db/migrations/`, `server/db/`, `runtimeSchemaValidation.js`

## Guardrails importantes

- no importar `server/*` desde `src/*`
- no colocar logica de dominio nueva en `src/workspace/` si pertenece a `auth`, `events` o `merch`
- no leer `process.env` fuera de `server/config/env.js`
- no abrir conexiones MySQL fuera de `server/db/pool.js`
- no duplicar catalogos si ya existen en `domain/`
- no reintroducir wrappers legacy en `server/auth/`
- ejecutar `npm run arch:check` cuando cambie estructura
