<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 modelo sla alertas.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Modelo SLA y alertas para asistencias en stand by
- 1. Objetivo
- 2. Definicion SLA
- 3. Escalado temporal
- 4. Reglas operativas
- 5. Indicadores de control
- 6. Runbook minimo
- 7. Casos borde
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Modelo SLA y alertas para asistencias en stand by

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** BORRADOR ESTRUCTURAL  
**Responsable:** Jorge + Codex

## 1. Objetivo
Operativizar el SLA de 48h para resolver asistencias en `stand by`, con alertas y escalado.

## 2. Definicion SLA
- SLA principal:
  - Cada asistencia en `STAND_BY` debe resolverse en <= 48h desde fin de actividad.
- Punto de inicio:
  - `t0 = event_day_end_at`
- Deadline:
  - `sla_deadline_at = t0 + 48h`

## 3. Escalado temporal
| Hito | Momento | Destinatario | Accion |
| --- | --- | --- | --- |
| H1 | t0 + 24h | Coord seccion + Coord grupo | Recordatorio de pendientes |
| H2 | t0 + 36h | Coord grupo + Admin | Escalado preventivo |
| H3 | t0 + 48h | Admin | Marcar `NO_ASISTE` + prioridad alta |

## 4. Reglas operativas
1. Mientras `now < sla_deadline_at`:
   - Pueden confirmar coordinadores o admin segun RBAC.
2. Cuando `now >= sla_deadline_at` y sigue en `STAND_BY`:
   - Estado pasa a `NO_ASISTE`.
   - Solo admin puede regularizar a `CONFIRMADA`, con motivo y auditoria.
3. Cada alerta enviada se registra en log de notificaciones.
4. Cada violacion de SLA queda trazada para metricas.

## 5. Indicadores de control
| Indicador | Formula |
| --- | --- |
| SLA compliance | `resueltas_en_48h / total_stand_by` |
| Pendientes > 24h | `count(stand_by_age > 24h)` |
| No asistencias por SLA | `count(status = NO_ASISTE and reason = SLA_TIMEOUT)` |
| Tiempo medio de resolucion | `avg(resolved_at - t0)` |

Objetivo inicial propuesto (pendiente validacion):
- `SLA compliance >= 95%` por mes.

## 6. Runbook minimo
1. Revisar panel de pendientes por evento y seccion cada dia.
2. Atender alertas H1/H2 antes de vencimiento.
3. Si hay H3:
   - Admin prioriza resolucion.
   - Registrar motivo si hubo bloqueo operativo.
4. Reportar resumen semanal:
   - total pendientes, vencidas, causa raiz.

## 7. Casos borde
- Evento sin coordinador disponible:
  - Escala directo a admin en H2.
- Caida de notificaciones:
  - Dashboard de pendientes como fuente de verdad.
- Cambio de horario o edicion de fin de evento:
  - Recalcular `sla_deadline_at` y auditar ajuste.
