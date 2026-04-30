<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/04_planificacion/plan_sprints_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con plan sprints v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Plan de sprints v1
- 1. Supuestos de planificacion
- 2. Calendario propuesto
- 3. Historias objetivo por sprint
- 3.1. Mapa de splits funcionales
- 4. Ceremonias minimas
- 4.1. Definition of Ready (DoR)
- 4.2. Definition of Done (DoD)
- 5. Riesgos de calendario
- 6. Criterio de control semanal
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Plan de sprints v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** EN REVISION OPERATIVA AJUSTADA  
**Responsable:** Jorge + Codex

## 1. Supuestos de planificacion
- Fecha objetivo de v1: `2026-05-31`.
- Cadencia de sprint: 2 semanas.
- Sprint 0 de preparacion: 1 semana.
- Capacidad inicial: 100% del equipo (Jorge + Codex).

## 2. Calendario propuesto
| Sprint | Fechas | Objetivo |
| --- | --- | --- |
| Sprint 0 | 2026-03-09 -> 2026-03-15 | Preparacion tecnica (repo, entorno, CI base, convenciones) |
| Sprint 1 | 2026-03-16 -> 2026-03-29 | Alta por PIN, login base, legal y eventos/check-in inicial |
| Sprint 2 | 2026-03-30 -> 2026-04-12 | Confirmacion asistencia, SLA, coins, antifraude, perfil base y activacion manual |
| Sprint 3 | 2026-04-13 -> 2026-04-26 | Merch, pedidos, auditoria y correcciones admin |
| Sprint 4 | 2026-04-27 -> 2026-05-10 | Cuenta/ajustes de usuario y endurecimiento auth diferido |
| Sprint 5 | 2026-05-11 -> 2026-05-24 | QA E2E, rendimiento, estabilizacion y cierre bugs |
| Release | 2026-05-25 -> 2026-05-31 | Congelacion, smoke tests, despliegue y cierre v1 |

## 3. Historias objetivo por sprint
| Sprint | Historias |
| --- | --- |
| Sprint 1 | US-01, US-02, US-03, US-04, US-05, US-12, US-19, US-20, US-23 |
| Sprint 2 | US-06, US-07, US-08, US-09, US-15, US-16, US-17, US-18, US-21, US-27, US-28 |
| Sprint 3 | US-10, US-11, US-13, US-14, US-24, US-25, US-26, US-29 |
| Sprint 4 | US-22, US-30, US-31 + hardening funcional |
| Sprint 5 | QA E2E integral, regresion, rendimiento y cierre de release |

## 3.1. Mapa de splits funcionales
- Split S1 (base): alta por PIN + legal + eventos + check-in base.
- Split S2 (asistencia): confirmacion + SLA + coins + perfil base + activacion manual.
- Split S3 (merch): compra con coins + preparacion/entrega + auditoria.
- Split S4 (cierre): cuenta/ajustes avanzados + endurecimiento auth diferido + estabilizacion.

## 4. Ceremonias minimas
1. Planificacion de sprint (inicio).
2. Seguimiento diario breve.
3. Revision de sprint (demo).
4. Retrospectiva.

## 4.1. Definition of Ready (DoR)
Una historia puede entrar en sprint si cumple:
- Esta vinculada a un `RF`.
- Tiene criterios de aceptacion claros.
- Tiene alcance funcional y RBAC entendibles.
- Tiene impacto de datos identificado si toca BD.
- No depende de una decision funcional critica aun abierta.

## 4.2. Definition of Done (DoD)
Una historia se considera terminada cuando:
- La funcionalidad esta implementada.
- Las pruebas previstas para su criticidad han pasado.
- Se ha aplicado RBAC y auditoria cuando corresponda.
- La trazabilidad `RF -> historia -> prueba` esta actualizada.
- La documentacion se ha actualizado si cambia el comportamiento esperado.
- No quedan bugs bloqueantes conocidos en ese alcance.

## 5. Riesgos de calendario
| Riesgo | Mitigacion |
| --- | --- |
| Sobrecarga de Sprint 2 | Mover parte de US-18 o US-21 a Sprint 3 si bloquea |
| Bloqueos en auth o legal | Prototipo tecnico temprano en Sprint 0 y cierre documental antes de cerrar Sprint 1 |
| Bugs tardios en flujo de asistencia | E2E de UC-04/05/06 desde Sprint 2 |

## 6. Criterio de control semanal
- Semaforo por sprint:
  - Verde: >= 90% historias completadas.
  - Amarillo: 70%-89%.
  - Rojo: < 70%.
- Si dos semanas en rojo: replanificar alcance de v1.
