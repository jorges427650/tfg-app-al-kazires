<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/03_arquitectura_despliegue.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 03 arquitectura despliegue.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 03 - Arquitectura, integraciones y despliegue
- Principio de arquitectura
- Arquitectura de alto nivel
- Estructura real del repositorio
- Capas tecnicas
- `domain/`
- `src/`
- `server/`
- `db/`
- Integraciones externas
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 03 - Arquitectura, integraciones y despliegue

## Principio de arquitectura

La aplicacion sigue una screaming architecture: el arbol del codigo prioriza el negocio (`auth`, `events`, `merch`, `profile`) frente a carpetas tecnicas genericas.

## Arquitectura de alto nivel

```mermaid
flowchart TB
  subgraph Browser["Navegador / PWA"]
    UI["SPA React + Vite"]
  end

  subgraph App["apps/web"]
    UI --> API["Express"]
    API --> Domain["domain/*"]
    API --> DB["MySQL / MariaDB"]
    API --> Media["Storage media"]
    API --> Mail["SMTP"]
  end
```

## Estructura real del repositorio

```text
apps/web/
  domain/
    access/
    events/
    merch/
    organization/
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
```

## Capas tecnicas

### `domain/`

Contiene contratos y catalogos que pueden compartir frontend y backend:

- roles y acceso
- tipos de evento
- modelo y normalizacion de merch
- catalogos de secciones

### `src/`

Es la SPA React organizada por dominios. Cada dominio contiene su UI, hooks, API cliente y, cuando aplica, su backoffice propio.

Ademas, `src/app/router.jsx` carga en diferido las vistas secundarias y de panel para reducir el peso inicial del bundle.

### `server/`

Es el backend Express. La pauta dominante es:

```text
routes -> schema -> repository -> MySQL/media/email
```

En `server/auth/` ya no quedan wrappers legacy en raiz: la estructura visible coincide con los subdominios reales del backend.

### `db/`

Contiene el historial de migraciones y el esquema SQL gestionado por `dbmate`.

## Integraciones externas

### MySQL / MariaDB en Hostinger

Uso actual:

- persistencia de usuarios, sesiones, eventos, merch y wallet
- validacion runtime del esquema
- indices optimizados para lecturas actuales

### SMTP

Uso actual:

- envio de PIN de alta
- envio de reset de password

### Storage de media

Uso actual:

- fotos y banners de perfil
- portadas de eventos
- galerias de merch

## Flujo tecnico de una peticion

```mermaid
sequenceDiagram
  participant U as UI React
  participant H as fetchJson / hooks
  participant R as Route
  participant S as Schema
  participant P as Repository
  participant D as DB / Media / Mail

  U->>H: Accion de usuario
  H->>R: Request HTTP
  R->>S: Validacion
  S-->>R: Payload normalizado
  R->>P: Caso de uso
  P->>D: Persistencia o integracion
  D-->>P: Resultado
  P-->>R: Respuesta de dominio
  R-->>H: JSON normalizado
  H-->>U: Actualiza UI
```

## Despliegue actual

### Objetivo

- hosting: Hostinger
- rama de despliegue: `production`
- directorio: `apps/web`
- entrypoint: `server.js`

### Cadena de despliegue

1. Hostinger instala dependencias.
2. Se ejecuta `postinstall`.
3. Se aplican migraciones si procede.
4. Se genera la build Vite.
5. `server.js` arranca Express.
6. Express sirve SPA + backend desde el mismo paquete.

## Desarrollo local

### Flujo recomendado

1. copiar `.env.example` a `.env`
2. instalar dependencias
3. ejecutar migraciones
4. arrancar con `npm run dev`
5. validar con `npm run build`, `npm run test:server`, `npm run arch:check`

## Decision arquitectonica importante

La app no se plantea como frontend separado + API publica externa. El backend forma parte del mismo codigo y del mismo despliegue. Esto simplifica:

- sesion y cookies
- despliegue en Hostinger
- trazabilidad de dominios
- coherencia entre UI y reglas de negocio

## Estado de la arquitectura

### Ya consolidado

- screaming architecture por dominios
- auth separada por subdominios
- paneles admin dentro de sus dominios
- capa HTTP comun y guardrails de arquitectura
- profile desacoplado en experiencia de miembro y proyeccion admin
- subida de imagenes endurecida con validacion de tamano y firma binaria

### Pendiente de crecer

- paneles de grupo y seccion con slice propio
- observabilidad mas avanzada
- mayor particion de algunos repositorios densos
