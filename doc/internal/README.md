<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/README.md
Modulo principal: doc/internal
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con readme.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Documentacion interna del codigo
- Objetivo
- Ruta de lectura recomendada
- Que cubre esta carpeta
- Donde viven descripcion, inputs y outputs
- Cabeceras automaticas de fichero
- Mantenimiento recomendado
- Estado descrito aqui
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Documentacion interna del codigo

Esta carpeta documenta la implementacion real que existe hoy en `apps/web`. No sustituye a la documentacion funcional de `doc/v1/`; la complementa desde la perspectiva de desarrollo, mantenimiento y operacion.

## Objetivo

Esta documentacion sirve para:

- entender la arquitectura real del repositorio en menos de 30 minutos
- saber que modulo toca cada responsabilidad
- localizar rapido los puntos sensibles antes de cambiar codigo
- reducir riesgo de romper seguridad, sesiones, permisos o datos
- dejar trazabilidad de como esta montada la base actual en prebeta

## Ruta de lectura recomendada

1. [00 - Mapa general del codigo](./00_mapa_general_codigo.md)
2. [06 - Onboarding en 30 minutos](./06_onboarding_30_min.md)
3. [01 - Frontend: modulos y ficheros](./01_frontend_modulos_y_ficheros.md)
4. [02 - Backend: modulos y ficheros](./02_backend_modulos_y_ficheros.md)
5. [03 - Flujos clave](./03_flujos_clave.md)
6. [07 - Runtime y datos](./07_runtime_y_datos.md)
7. [04 - Inventario tecnico](./04_inventario_tecnico.md)
8. [05 - Handoff historico 2026-03-19](./05_handoff_2026-03-19.md)

## Que cubre esta carpeta

- `apps/web/domain`: reglas y catalogos compartidos entre cliente y servidor
- `apps/web/src`: SPA React organizada por dominios
- `apps/web/server`: backend Express, seguridad, auth, eventos, merch y wallet
- `apps/web/db`: migraciones y esquema SQL
- `apps/web/scripts` y `doc/scripts`: automatismos operativos y de documentacion

## Donde viven descripcion, inputs y outputs

La convencion correcta queda asi:

- `descripcion`, `inputs principales` y `outputs principales` se documentan por modulo o submodulo, no por fichero individual
- el lugar principal para esa informacion es:
  - [01 - Frontend: modulos y ficheros](./01_frontend_modulos_y_ficheros.md)
  - [02 - Backend: modulos y ficheros](./02_backend_modulos_y_ficheros.md)
  - [07 - Runtime y datos](./07_runtime_y_datos.md)
- un fichero concreto solo debe explicar su rol dentro del modulo, sus referencias y sus puntos de entrada

Esto evita dos problemas:

- inventar contratos artificiales por archivo cuando en realidad pertenecen al modulo completo
- dispersar el conocimiento entre cientos de cabeceras en vez de tenerlo concentrado donde se toma la decision arquitectonica

## Cabeceras automaticas de fichero

El repositorio incorpora `doc/scripts/sync-internal-file-headers.mjs`, que inserta o actualiza una cabecera tecnica en los ficheros comentables del proyecto.

La cabecera ya no pretende documentar el contrato funcional del fichero. Su papel es mas ligero:

- identificar el archivo y el modulo principal al que pertenece
- describir el rol del fichero dentro de ese modulo
- fijar version, responsable y fecha de ultima modificacion
- enlazar referencias directas
- listar bloques, exports o puntos de entrada utiles para orientarse rapido

Formato actual:

```text
Archivo
Modulo principal
Rol del fichero
Version
Responsable
Ultima modificacion
Referencias directas
Puntos de entrada / bloques principales
```

Si hace falta documentar descripcion funcional, inputs o outputs, debe hacerse en los documentos de modulo de esta carpeta, no en la cabecera del archivo.

## Mantenimiento recomendado

Cuando se anada o mueva una pieza relevante:

1. colocarla en el dominio correcto
2. actualizar el documento de modulo correspondiente si cambia su descripcion, inputs o outputs
3. actualizar, si hace falta, el mapa de arquitectura o el inventario tecnico
4. regenerar cabeceras con `node ./doc/scripts/sync-internal-file-headers.mjs` si quieres refrescar rol, modulo y referencias
5. revisar que `npm run build`, `npm run test:server` y `npm run arch:check` sigan pasando

## Estado descrito aqui

La base tecnica documentada aqui corresponde al estado actual de prebeta en la rama operativa, con:

- auth completa con login, alta por PIN, reset y sesion persistida
- panel admin separado del flujo de usuario
- wrappers legacy de `server/auth` retirados para que el arbol exprese subdominios reales
- `profile` separado en proyeccion admin y experiencia de miembro sin mezclar hooks ajenos
- routing con carga diferida para paneles y vistas secundarias
- dominios `events` y `merch` con vistas publicas y backoffice propio
- seguridad base endurecida para produccion, con validacion binaria de imagenes gestionadas
- BD remota alineada con migraciones e indices ya depurados frente a artefactos legacy vacios o redundantes
- MySQL remota en Hostinger con runtime validado por esquema
