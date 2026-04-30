<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/05_seguridad_operacion_calidad.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 05 seguridad operacion calidad.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 05 - Seguridad, operacion y calidad
- Principios actuales
- Controles de seguridad implementados
- Sesion y cookies
- Credenciales y secretos
- Proteccion de mutaciones
- Cabeceras y transporte
- Permisos
- Seguridad por area
- Auth
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 05 - Seguridad, operacion y calidad

## Principios actuales

La prebeta sigue una politica pragmatica de seguridad:

- no exponer mas superficie de la necesaria
- validar origen e intencion de mutaciones
- mantener sesiones en backend, no en `localStorage`
- centralizar configuracion sensible
- endurecer primero auth, sesiones y despliegue

## Controles de seguridad implementados

### Sesion y cookies

- cookie `__Host-*`
- `HttpOnly`
- `Secure`
- `SameSite=Lax`
- revocacion de sesion en logout
- revocacion de sesiones previas en reset de password

### Credenciales y secretos

- hashing con `scrypt`
- tokens opacos para setup/reset/sesion
- el backend nunca guarda secretos temporales en claro

### Proteccion de mutaciones

- validacion de `Origin` y `Referer`
- cabecera de intencion para acciones sensibles
- rate limits por tipo de endpoint

### Cabeceras y transporte

- cabeceras HTTP de seguridad
- CSP endurecida en produccion
- HSTS
- proteccion contra framing no autorizado
- TLS para conexiones MySQL por TCP en produccion

### Permisos

- control de acceso en frontend y backend
- roles compartidos por contrato de dominio
- `ADMIN` y `MERCH` con permisos de merch
- `ADMIN`, `COORD_GRUPO`, `COORD_SECCION` segun area operativa

## Seguridad por area

### Auth

Riesgos cubiertos:

- robo de sesion desde JS cliente
- enumeracion facil de cuentas en reset
- abuso de login o PIN por fuerza bruta
- alta con correos fuera del dominio permitido

### Admin

Riesgos cubiertos:

- acceso al panel sin rol adecuado
- cambio de roles sin pasar por backend
- mutaciones sin sesion valida

### Media

Riesgos cubiertos:

- no mantener imagenes grandes como data URL indefinidamente
- limpieza de referencias antiguas cuando se reemplazan assets
- rechazo de imagenes que exceden el tamano gestionado permitido
- validacion de firma binaria real para `png`, `jpg` y `webp`

## Calidad del software

### Verificaciones tecnicas estables

- `npm run build`
- `npm run test:server`
- `npm run arch:check`

### Que cubren hoy

- arranque y entrega SPA
- cookies de sesion
- TLS de MySQL
- contratos basicos de merch
- validacion de media gestionada
- guardrails de arquitectura

### Que falta ampliar

- mas cobertura de flujos completos de UI
- mas tests de eventos y de merch admin
- mayor cobertura de regresion de seguridad

## Operacion y despliegue

### Entorno objetivo

- Hostinger
- rama `production`
- `apps/web` como root
- `server.js` como entrypoint

### Health checks

- `/health`
- `/health/db`
- `/health/media`

Uso:

- comprobar bootstrap
- comprobar conectividad con BD
- comprobar persistencia y permisos de media

## Observabilidad actual

### Disponible

- health checks
- logging de errores de servidor
- diagnostico interno controlado
- timestamps de ultima actividad del usuario

### Pendiente

- trazas mas completas
- alertado y monitorizacion externa
- auditoria funcional mas detallada

## Riesgos abiertos conocidos

- algunos dominios aun no tienen dashboards o reporting ricos
- `wallet` sigue en estado funcional parcial
- `GroupPanel` y `SectionPanel` aun no representan producto final
- la validacion juridica de textos legales sigue pendiente
- en la infraestructura actual el usuario MySQL revisado sigue teniendo `ALL PRIVILEGES` sobre la base, por lo que conviene separar cuenta runtime y cuenta de migraciones

## Criterio de salida razonable hacia v1.0

- auth y permisos estables
- eventos y merch sin flujos bloqueantes pendientes
- wallet cerrada a nivel de producto
- paneles de grupo/seccion reales
- cobertura de tests ampliada
- validacion legal cerrada
