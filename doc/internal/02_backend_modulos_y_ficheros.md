<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/02_backend_modulos_y_ficheros.md
Modulo principal: doc/internal
Rol del fichero: Documento de lectura rapida de la capa backend, sus subdominios y los ficheros clave de configuracion, seguridad, auth, eventos y tienda.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 02 - Backend: modulos y ficheros
- Patron general del backend
- Contratos por modulo
- Bootstrap HTTP (`server.js` + `server/app.js`)
- Descripcion del modulo
- Inputs principales
- Outputs principales
- Puntos de entrada clave
- Modulo `server/config`
- Regla importante
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 02 - Backend: modulos y ficheros

## Patron general del backend

El backend se ejecuta en el mismo proyecto `apps/web` y sigue este patron:

```text
Route -> Schema -> Repository -> MySQL / media / email
```

Las rutas y schemas expresan el contrato HTTP. Los repositorios concentran reglas de aplicacion y persistencia. La configuracion, seguridad y acceso a datos viven en carpetas transversales separadas.

## Contratos por modulo

La regla documental del backend es esta:

- `descripcion`, `inputs principales` y `outputs principales` se documentan por modulo o submodulo
- los ficheros se citan como puntos de entrada relevantes dentro del modulo
- si varias piezas colaboran para una misma capacidad, el contrato se escribe una sola vez en el bloque del modulo

## Bootstrap HTTP (`server.js` + `server/app.js`)

### Descripcion del modulo

Punto de arranque real del proceso Node y composicion raiz de Express.

### Inputs principales

- variables de entorno ya normalizadas
- disponibilidad de `dist/`, storage y base de datos
- middlewares y registradores HTTP del backend

### Outputs principales

- servidor HTTP escuchando en el puerto configurado
- aplicacion Express montada con middlewares, rutas, SPA fallback y manejo de errores
- fallback minimo de diagnostico si el arranque falla antes de levantar Express

### Puntos de entrada clave

- `apps/web/server.js`
- `apps/web/server/app.js`

## Modulo `server/config`

### Descripcion del modulo

Fuente unica de configuracion del runtime.

### Inputs principales

- `process.env`
- rutas fisicas del despliegue
- defaults internos del proyecto

### Outputs principales

- `env`
- `appConfig`
- `databaseConfig`
- `emailConfig`
- `mediaStorageDiagnostics`

### Puntos de entrada clave

- `server/config/env.js`

### Regla importante

Ningun otro modulo debe leer `process.env` directamente.

## Modulo `server/db`

### Descripcion del modulo

Gestiona acceso a MySQL/MariaDB y valida que el runtime encuentre el esquema esperado.

### Inputs principales

- configuracion normalizada de base de datos
- certificados TLS o socket cuando aplica
- expectativas de tablas, columnas e indices del runtime

### Outputs principales

- pool MySQL lazy reutilizable
- helpers de salud y ciclo de vida de BD
- validacion preventiva del esquema en runtime
- historial de migraciones aplicado y limpieza conservadora de artefactos legacy

### Puntos de entrada clave

- `server/db/pool.js`
- `server/db/runtimeSchemaValidation.js`

## Modulo `server/http`

### Descripcion del modulo

Compone la capa HTTP transversal de Express y evita boilerplate repetido en routers.

### Inputs principales

- app Express ya creada
- routers de dominio
- handlers, validadores y errores de dominio

### Outputs principales

- montaje centralizado de rutas
- health checks
- fallback de SPA
- traductor uniforme de errores y respuestas

### Puntos de entrada clave

- `server/http/registerDomainRoutes.js`
- `server/http/registerHealthRoutes.js`
- `server/http/registerSpaRoutes.js`
- `server/http/registerErrorHandling.js`
- `server/http/routeToolkit.js`

## Modulo `server/security`

### Descripcion del modulo

Endurecimiento transversal del backend: headers, cache, origen, red, limites y diagnostico interno.

### Inputs principales

- configuracion runtime y URL publica
- peticiones HTTP con metadatos de red y navegador
- rutas sensibles que requieren proteccion adicional

### Outputs principales

- cabeceras de seguridad
- politicas `no-store` en respuestas sensibles
- validacion de origen/intencion para mutaciones
- rate limits y diagnostico interno controlado

### Puntos de entrada clave

- `server/security/securityHeaders.js`
- `server/security/requestOrigin.js`
- `server/security/requestNetwork.js`
- `server/security/rateLimits.js`
- `server/security/noStore.js`
- `server/security/internalDiagnostics.js`

## Modulo `server/auth/authorization`

### Descripcion del modulo

Submodulo de autorizacion y bootstrap base de usuarios/roles.

### Inputs principales

- sesion actual y roles asociados
- catalogo compartido de roles
- necesidades de guardado o bootstrap de acceso

### Outputs principales

- guardas por sesion y por rol
- bootstrap de usuarios/roles base
- catalogo runtime de permisos

### Puntos de entrada clave

- `server/auth/authorization/guards.js`
- `server/auth/authorization/bootstrapRepository.js`
- `server/auth/authorization/roleCatalog.js`

## Modulo `server/auth/password-reset`

### Descripcion del modulo

Piezas de seguridad para contrasenas y secretos opacos.

### Inputs principales

- contrasenas en claro
- tokens o secretos efimeros a persistir o verificar

### Outputs principales

- hashes de contrasena
- hashes de secretos opacos
- comparadores seguros y generacion de secretos aleatorios

### Puntos de entrada clave

- `server/auth/password-reset/passwordSecurity.js`

## Modulo `server/auth/session`

### Descripcion del modulo

Subdominio principal de sesion, perfil autenticado y administracion de usuarios.

### Inputs principales

- credenciales de login y datos de sesion
- tokens de sesion y cookies
- payloads de perfil propio
- acciones admin sobre usuarios, roles, secciones y estado operativo

### Outputs principales

- login, logout y lectura de sesion actual
- gestion de sesiones activas del usuario
- actualizacion de perfil y preferencias propias
- directorio admin de usuarios y mutaciones administrativas
- listado admin optimizado con agregacion de roles sin conexiones duplicadas
- revocacion de sesiones y efectos de seguridad asociados

### Puntos de entrada clave

- `server/auth/session/routes.js`
- `server/auth/session/schema.js`
- `server/auth/session/repository.js`
- `server/auth/session/cookies.js`
- `server/auth/session/clientContext.js`

## Modulo `server/auth/signup`

### Descripcion del modulo

Subdominio de alta por PIN y aceptacion legal del usuario.

### Inputs principales

- solicitud de alta publica
- PIN temporal enviado por correo
- contexto de registro y aceptaciones legales

### Outputs principales

- emision y verificacion de PIN
- creacion final de cuenta
- persistencia de aceptaciones legales
- compatibilidad temporal con flujo manual/legacy

### Puntos de entrada clave

- `server/auth/signup/emailVerificationRoutes.js`
- `server/auth/signup/emailVerificationSchema.js`
- `server/auth/signup/emailVerificationRepository.js`
- `server/auth/signup/policyAcceptanceRepository.js`
- `server/auth/signup/registrationRequestRepository.js`

## Modulo `server/auth/shared`

### Descripcion del modulo

Piezas comunes del dominio auth que no deben vivir duplicadas entre sesion y signup.

### Inputs principales

- datos personales, emails y secciones a normalizar
- errores de dominio y politicas comunes de auth

### Outputs principales

- errores tipados
- normalizacion de identidad
- reglas compartidas de politicas y validaciones

### Puntos de entrada clave

- `server/auth/shared/domainError.js`
- `server/auth/shared/identityNormalization.js`
- `server/auth/shared/policy.js`

## Modulo `server/events`

### Descripcion del modulo

Gestiona el dominio de agenda: catalogo, detalle, asistencia, realtime y media asociada a eventos.

### Inputs principales

- filtros de listado y `eventId`
- formularios admin de crear/editar
- acciones de asistencia, PIN y check-in
- referencias de portada y estado runtime de eventos

### Outputs principales

- listado y detalle de eventos segun visibilidad
- CRUD admin del dominio
- participacion, check-in y proyecciones de asistencia
- señalizacion realtime e higiene de media

### Puntos de entrada clave

- `server/events/eventRoutes.js`
- `server/events/eventSchema.js`
- `server/events/eventRepository.js`
- `server/events/eventAttendanceRepository.js`
- `server/events/eventRealtimeService.js`
- `server/events/eventMediaRetentionService.js`

## Modulo `server/merch`

### Descripcion del modulo

Gestiona el dominio de tienda: catalogo, detalle, stock, wishlist, imagenes y seed minima del catalogo.

### Inputs principales

- filtros y `itemId`
- payloads admin de articulo, stock, tallas, colores e imagenes
- acciones del usuario sobre wishlist

### Outputs principales

- catalogo legible segun visibilidad
- CRUD admin de articulos
- normalizacion de stock, tallas y galerias
- wishlist por usuario
- seed del catalogo cuando aplica

### Puntos de entrada clave

- `server/merch/merchRoutes.js`
- `server/merch/merchSchema.js`
- `server/merch/merchRepository.js`

## Modulo `server/media`

### Descripcion del modulo

Gestiona almacenamiento fisico y normalizacion de referencias de imagen.

### Inputs principales

- data URLs o referencias gestionadas
- rutas base de storage y media publica
- payload binario decodificado y tipo de imagen declarado

### Outputs principales

- archivos materializados en storage
- referencias gestionadas consumibles por frontend y backend
- rechazo temprano de imagenes sobredimensionadas o con firma binaria invalida

### Puntos de entrada clave

- `server/media/imageReference.js`
- `server/media/mediaStorage.js`

## Modulo `server/notifications`

### Descripcion del modulo

Envio de correos transaccionales del sistema.

### Inputs principales

- configuracion SMTP
- email destinatario y payload de notificacion
- tokens o PIN efimeros generados por auth

### Outputs principales

- correos de alta por PIN
- correos de reset y activacion
- trazas operativas de envio

### Puntos de entrada clave

- `server/notifications/emailSender.js`

## Modulo `server/wallet`

### Descripcion del modulo

Proyeccion actual del saldo y movimientos visibles para el usuario autenticado.

### Inputs principales

- `userId` autenticado
- movimientos persistidos en wallet

### Outputs principales

- saldo visible
- listado de movimientos legibles por el frontend

### Puntos de entrada clave

- `server/wallet/walletRepository.js`

## Donde mirar segun el cambio

- problema de login o cookie: `auth/session/*`
- problema de roles o permisos: `auth/authorization/*` y `domain/access/*`
- problema de alta por PIN: `auth/signup/*` y `notifications/emailSender.js`
- problema de reset: `auth/session/*` + `auth/password-reset/*`
- problema de eventos: `server/events/*`
- problema de tienda o wishlist: `server/merch/*`
- problema de imagenes: `server/media/*`
- problema de headers, CSP o rate limits: `server/security/*`
- problema de variables de entorno: `server/config/env.js`
- problema de MySQL o TLS: `server/db/pool.js`

## Reglas de mantenimiento backend

- cada endpoint nuevo debe pasar por route + schema + repository
- no duplicar logica SQL en rutas
- no abrir conexiones fuera del pool comun
- si una regla se comparte con frontend, moverla a `domain/`
- si una tabla o indice cambia, actualizar migracion nueva y validar runtime
