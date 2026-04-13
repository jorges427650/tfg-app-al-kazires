<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: apps/web/db/README.md
Modulo principal: db
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con readme.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/README.md

Puntos de entrada / bloques principales:
- DB Migrations
------------------------------------------------------------------------------
AKZ-DOC:END -->
## DB Migrations

Esta carpeta prepara la migracion progresiva del esquema `auth` y `events` a `dbmate`.

Estado actual:
- Las migraciones SQL ya representan el esquema estable de auth y events en produccion.
- El bootstrap runtime ya no crea ni altera tablas.
- El servidor y los scripts operativos validan el esquema al arrancar y fallan con un mensaje pidiendo ejecutar `npm run db:migrate` si falta alguna tabla, columna o catalogo base.
- El `postinstall` de produccion aplica automaticamente migraciones pendientes antes de compilar la SPA.

Convenciones:
- `migrations/`: migraciones versionadas de `dbmate`
- `schema.sql`: snapshot de esquema que `dbmate` puede regenerar

Ejecucion prevista:
1. Instalar `dbmate` en la maquina operadora.
2. Definir `DBMATE_DATABASE_URL` o las variables `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
3. Ejecutar desde `apps/web`:
   - `npm run db:status`
   - `npm run db:migrate`
   - `npm run db:dump`

Nota:
- Si la app usa `DB_SOCKET_PATH` en Hostinger, para `dbmate` conviene usar `DBMATE_DATABASE_URL` apuntando al host remoto TCP.
- En Hostinger, el despliegue de produccion usa `DBMATE_DATABASE_URL` si existe para migrar; si no, reutiliza la configuracion normal (`DB_*` o `DB_SOCKET_PATH`).
- El usuario MySQL del proceso web ya no deberia tener permisos DDL; idealmente `DBMATE_DATABASE_URL` usa una cuenta operadora separada y la app corre con permisos de lectura/escritura de datos via `DB_*`.
- Las imagenes optimizadas ya se materializan en disco; para produccion conviene fijar `MEDIA_STORAGE_DIR` a una ruta persistente fuera de `.builds` para no perder archivos al redeployar.
