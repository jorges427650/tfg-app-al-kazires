<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_modelo_asistencia.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 modelo asistencia.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Modelo de asistencia y transiciones
- 1. Objetivo
- 2. Estado de asistencia (modelo principal)
- 3. Estado de check-in por PIN (modelo auxiliar)
- 4. Tabla de transiciones
- 5. Invariantes obligatorios
- 6. Campos minimos por asistencia
- 7. Casos borde cubiertos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Modelo de asistencia y transiciones

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** BORRADOR ESTRUCTURAL  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir de forma cerrada el modelo de estados de asistencia, sus transiciones, permisos y efectos sobre coins y auditoria.

## 2. Estado de asistencia (modelo principal)

```mermaid
stateDiagram-v2
  [*] --> SIN_REGISTRO
  SIN_REGISTRO --> STAND_BY: check-in valido
  SIN_REGISTRO --> NO_ASISTE: cierre de evento sin check-in
  STAND_BY --> CONFIRMADA: confirmacion (coord/admin) <= 48h
  STAND_BY --> NO_ASISTE: 48h sin confirmacion
  NO_ASISTE --> CONFIRMADA: confirmacion excepcional admin
  CONFIRMADA --> CORREGIDA_ADMIN: correccion excepcional admin
  NO_ASISTE --> CORREGIDA_ADMIN: correccion excepcional admin
```

Mapeo UI -> backend:
- `TODAVIA_NO` -> `SIN_REGISTRO`
- `STAND_BY` -> `STAND_BY`
- `NO_ASISTE` -> `NO_ASISTE`
- `ASISTIDO` -> `CONFIRMADA`

## 3. Estado de check-in por PIN (modelo auxiliar)

```mermaid
stateDiagram-v2
  [*] --> HABILITADO
  HABILITADO --> HABILITADO: intento fallido 1..4
  HABILITADO --> BLOQUEADO_PIN: intento fallido 5
  HABILITADO --> CHECKIN_OK: PIN valido
  BLOQUEADO_PIN --> HABILITADO: desbloqueo admin
```

Notas:
- `BLOQUEADO_PIN` aplica por combinacion `usuario + evento (+ dia_evento si aplica)`.
- El bloqueo no confirma ni rechaza asistencia; solo impide nuevos intentos de check-in.

## 4. Tabla de transiciones
| ID | Desde | Hacia | Actor permitido | Precondiciones | Efectos |
| --- | --- | --- | --- | --- | --- |
| AT-01 | SIN_REGISTRO | STAND_BY | Scouter | Evento abierto, PIN valido, no bloqueado | Crear asistencia, fijar `sla_deadline_at`, auditar |
| AT-02 | SIN_REGISTRO | NO_ASISTE | Sistema | Cierre de evento y sin check-in registrado | Marcar no asistencia, sin coins, auditar sistema |
| AT-03 | STAND_BY | CONFIRMADA | Coord seccion / Coord grupo / Admin | Permiso valido, `now < sla_deadline_at` | Marcar confirmada, asignar coins (idempotente), auditar |
| AT-04 | STAND_BY | NO_ASISTE | Sistema | `now >= sla_deadline_at` y sin confirmacion | Marcar no asistencia por SLA, sin coins, auditar sistema |
| AT-05 | NO_ASISTE | CONFIRMADA | Admin | Motivo obligatorio | Confirmacion excepcional admin, asignar coins (idempotente), auditar motivo |
| AT-06 | CONFIRMADA/NO_ASISTE | CORREGIDA_ADMIN | Admin | Motivo obligatorio | Aplicar compensacion/ajuste de coins, auditar motivo |

## 5. Invariantes obligatorios
1. Una asistencia por usuario/evento/dia:
   - `UNIQUE(user_id, event_id, event_day)`.
2. Asignacion de coins idempotente:
   - `UNIQUE(attendance_id, movement_type='ASSISTANCE_GRANTED')`.
3. Correcciones no editan movimientos previos:
   - Solo se permiten movimientos compensatorios (+/-) en ledger.
4. Todo cambio de estado sensible genera auditoria:
   - actor, rol efectivo, fecha/hora, motivo (si aplica), estado anterior, estado nuevo.

## 6. Campos minimos por asistencia
| Campo | Tipo | Descripcion |
| --- | --- | --- |
| attendance_id | UUID | Identificador |
| user_id | UUID | Usuario asistente |
| event_id | UUID | Evento |
| event_day | DATE | Dia de asistencia (obligatorio en eventos multi-dia) |
| status | ENUM | Estado actual |
| checkin_at | TIMESTAMP | Momento check-in |
| confirmed_at | TIMESTAMP NULL | Momento confirmacion |
| confirmed_by | UUID NULL | Usuario que confirma (normal o excepcional admin) |
| sla_deadline_at | TIMESTAMP | Fin actividad + 48h |
| correction_reason | TEXT NULL | Motivo en confirmacion/correccion excepcional admin |
| created_at / updated_at | TIMESTAMP | Trazabilidad tecnica |

## 7. Casos borde cubiertos
- Reintento de confirmacion sobre asistencia ya confirmada:
  - No duplica coins, solo registra intento en auditoria.
- Confirmacion tardia por coordinador despues de SLA:
  - Rechazada por permisos (solo admin fuera de SLA).
- Usuario sin check-in al cierre de actividad:
  - Pasa a `NO_ASISTE`.
- `NO_ASISTE` marcado por sistema y regularizado despues:
  - Solo admin puede pasarlo a `CONFIRMADA` con motivo y auditoria.
- Check-in repetido del mismo usuario en el mismo evento/dia:
  - Rechazado por unicidad.
  - No habilita nuevo check-in en este flujo de registro.
