/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server/events/eventRepository.test.js
 * Modulo principal: server/events
 * Rol del fichero: Prueba automatizada del area eventos backend. Verifica
 * contratos de permisos y alcance sobre creacion y lectura de agenda.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-18
 *
 * Referencias directas:
 * - doc/internal/README.md
 * - apps/web/server/events/eventRepository.js
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import assert from "node:assert/strict";
import test from "node:test";
import {
  buildReadableEventByIdFilter,
  buildReadableEventFilter,
  getReadableEventRecord,
  resolveEventCreationSectionScope
} from "./eventRepository.js";

test("buildReadableEventFilter lets group coordinators read the full internal agenda", () => {
  const filter = buildReadableEventFilter({
    roleCodes: ["COORD_GRUPO"],
    section: "kraal"
  });

  assert.equal(filter.whereClause, "WHERE 1 = 1");
  assert.deepEqual(filter.params, []);
});

test("buildReadableEventFilter lets section coordinators read section drafts and published shared events", () => {
  const filter = buildReadableEventFilter({
    roleCodes: ["COORD_SECCION"],
    section: "scouts"
  });

  assert.match(filter.whereClause, /e\.section_scope_code = \?/);
  assert.match(filter.whereClause, /e\.is_published = TRUE/);
  assert.match(filter.whereClause, /e\.section_scope_code = 'kraal'/);
  assert.deepEqual(filter.params, ["scouts"]);
});

test("buildReadableEventByIdFilter keeps event id scoped over section coordinator OR branches", () => {
  const filter = buildReadableEventByIdFilter({
    roleCodes: ["COORD_SECCION"],
    section: "scouts"
  });
  const normalizedWhereClause = filter.whereClause.replace(/\s+/g, " ").trim();

  assert.match(normalizedWhereClause, /^WHERE e\.event_id = \? AND \(/);
  assert.doesNotMatch(normalizedWhereClause, /^WHERE e\.event_id = \? AND e\.section_scope_code = \? OR/);
  assert.deepEqual(filter.params, ["scouts"]);
});

test("getReadableEventRecord applies the event id once before readable filters", async () => {
  let capturedQuery = "";
  let capturedParams = [];
  const fakeConnection = {
    async execute(query, params) {
      capturedQuery = query;
      capturedParams = params;
      return [[{ eventId: "event-1" }]];
    }
  };

  await getReadableEventRecord(
    fakeConnection,
    {
      roleCodes: ["COORD_SECCION"],
      section: "scouts"
    },
    "event-1"
  );

  assert.equal((capturedQuery.match(/e\.event_id = \?/g) ?? []).length, 1);
  assert.deepEqual(capturedParams, ["event-1", "scouts"]);
});

test("buildReadableEventFilter keeps regular scouters on published shared and own-section events", () => {
  const filter = buildReadableEventFilter({
    roleCodes: ["SCOUTER"],
    section: "scouts"
  });

  assert.match(filter.whereClause, /e\.is_published = TRUE/);
  assert.match(filter.whereClause, /e\.section_scope_code = 'kraal'/);
  assert.deepEqual(filter.params, ["scouts"]);
});

test("buildReadableEventFilter lets regular scouters without a section read published shared events", () => {
  const filter = buildReadableEventFilter({
    roleCodes: ["SCOUTER"],
    section: ""
  });

  assert.match(filter.whereClause, /e\.is_published = TRUE/);
  assert.match(filter.whereClause, /e\.section_scope_code IS NULL/);
  assert.match(filter.whereClause, /e\.section_scope_code = 'kraal'/);
  assert.deepEqual(filter.params, [""]);
});

test("resolveEventCreationSectionScope keeps the requested scope for group coordinators", () => {
  assert.equal(
    resolveEventCreationSectionScope(
      {
        roleCodes: ["COORD_GRUPO"],
        section: "kraal"
      },
      "lobatos"
    ),
    "lobatos"
  );
});

test("resolveEventCreationSectionScope locks section coordinators to their own section", () => {
  assert.equal(
    resolveEventCreationSectionScope(
      {
        roleCodes: ["COORD_SECCION"],
        section: "scouts"
      },
      null
    ),
    "scouts"
  );
});

test("resolveEventCreationSectionScope rejects cross-section event creation for section coordinators", () => {
  assert.throws(
    () =>
      resolveEventCreationSectionScope(
        {
          roleCodes: ["COORD_SECCION"],
          section: "scouts"
        },
        "lobatos"
      ),
    (error) => {
      assert.equal(error?.status, 403);
      assert.equal(error?.code, "EVENT_SCOPE_FORBIDDEN");
      return true;
    }
  );
});

test("resolveEventCreationSectionScope rejects section coordinators without a valid event scope", () => {
  assert.throws(
    () =>
      resolveEventCreationSectionScope(
        {
          roleCodes: ["COORD_SECCION"],
          section: "intendencia"
        },
        null
      ),
    (error) => {
      assert.equal(error?.status, 403);
      assert.equal(error?.code, "EVENT_SCOPE_REQUIRED");
      return true;
    }
  );
});
