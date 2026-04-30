<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: apps/web/db/README.md
Modulo principal: db
Rol del fichero: Guia operativa de migraciones dbmate y contrato de esquema persistido.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/db/migrations
- apps/web/db/schema.sql
- apps/web/server/db/runtimeSchemaValidation.js
- doc/internal/07_runtime_y_datos.md
- doc/internal/09_contratos_internos.md

Puntos de entrada / bloques principales:
- DB Migrations
- Estado actual
- Convenciones
- Comandos
- Produccion
------------------------------------------------------------------------------
AKZ-DOC:END -->
# DB Migrations

Esta carpeta contiene la historia versionada del esquema MySQL/MariaDB de la app. Las migraciones son la fuente de verdad de datos; el runtime ya no crea ni altera tablas automaticamente.

## Estado actual

Las migraciones cubren:

- Auth, usuarios, roles, sesiones, setup/reset y PIN de alta.
- Politicas legales y aceptaciones.
- Eventos, asistencia, PIN, realtime state y media asociada.
- Wallet y ledger de coins.
- Merch, wishlist, stock, pedidos, lineas de pedido y disputas.
- Notificaciones, inbox, SSE, push subscriptions y configuracion push.
- Catalogos normalizados: secciones, tipos de evento, estados operativos, estados de pedido, motivos de coins y tipos de notificacion.
- Limpiezas e indices de rendimiento de abril de 2026.

`schema.sql` esta reservado para snapshots de `dbmate`. No debe usarse como fuente de verdad si no se ha regenerado explicitamente.

## Convenciones

- `migrations/`: migraciones SQL versionadas.
- `schema.sql`: snapshot generado por `dbmate dump` cuando el flujo lo requiera.
- Migracion nueva para cualquier cambio de estructura, indice, constraint o seed persistido.
- No editar migraciones ya aplicadas en entornos compartidos.
- Si el backend depende de una tabla/columna/catalogo, actualizar `server/db/runtimeSchemaValidation.js`.
- Si un catalogo se comparte con frontend/backend, revisar tambien `apps/web/domain/*`.

## Comandos

Desde `apps/web`:

```powershell
npm run db:status
npm run db:migrate
npm run db:rollback
npm run db:dump
npm run db:new -- nombre_de_la_migracion
```

Variables admitidas:

- `DBMATE_DATABASE_URL`: preferente para migraciones.
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
- `DB_SOCKET_PATH` para entornos donde la app use socket.

Si la app usa `DB_SOCKET_PATH` en Hostinger, para `dbmate` suele ser mas robusto definir `DBMATE_DATABASE_URL` por TCP con la credencial operadora.

## Produccion

En Hostinger:

- `postinstall` ejecuta la preparacion de despliegue.
- En `NODE_ENV=production`, el flujo intenta aplicar migraciones pendientes antes de compilar la SPA.
- Idealmente `DBMATE_DATABASE_URL` usa una cuenta con permisos DDL.
- La app runtime deberia usar una cuenta distinta con permisos DML (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).

Checklist antes de una migracion productiva:

1. Revisar SQL manualmente.
2. Confirmar backup/dump reciente.
3. Ejecutar `npm run db:status` contra el entorno correcto.
4. Aplicar `npm run db:migrate`.
5. Verificar `npm run db:status`.
6. Arrancar app y revisar `/health/db` con `x-internal-health-secret`.

## Relacion con media

La BD guarda referencias de imagen, no binarios. Las imagenes gestionadas se materializan en disco mediante `MEDIA_STORAGE_DIR` y se sirven desde `MEDIA_PUBLIC_BASE_URL`.
