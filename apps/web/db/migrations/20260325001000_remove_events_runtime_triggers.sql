/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/db/migrations/20260325001000_remove_events_runtime_triggers.sql
 * Modulo principal: db
 * Rol del fichero: Migracion o script SQL del proyecto. Ajusta el esquema, datos semilla o indices necesarios para sostener el estado actual de la aplicacion.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
-- migrate:up

DROP TRIGGER IF EXISTS trg_events_after_insert_runtime_sync;
DROP TRIGGER IF EXISTS trg_events_after_update_runtime_sync;
DROP TRIGGER IF EXISTS trg_events_after_delete_runtime_sync;

-- migrate:down

-- Legacy runtime triggers are intentionally removed.
