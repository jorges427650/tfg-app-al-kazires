<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 matriz trazabilidad v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Matriz de trazabilidad v1 (RF -> backlog -> prueba)
- Objetivo
- Convenciones
- Matriz completa RF-01..RF-30
- Cobertura prioritaria (P0)
- Acta de cierre de trazabilidad minima
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Matriz de trazabilidad v1 (RF -> backlog -> prueba)

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** VALIDADA PENDIENTE DE CIERRE FORMAL  
**Responsable:** Jorge + Codex

## Objetivo
Garantizar trazabilidad minima completa para funcionalidades prioritarias de v1, enlazando requisito, historia de backlog y evidencia de prueba prevista, con el auth ya ajustado al modelo actual.

## Convenciones
- Fuente de historias: `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md`.
- `Implementacion objetivo` se refiere al modulo/area del sistema a construir o consolidar en v1.
- `Prueba objetivo` define el identificador de caso de prueba que se ejecutara en QA.

## Matriz completa RF-01..RF-30
| RF | Historia backlog | Implementacion objetivo | Prueba objetivo | Tipo |
| --- | --- | --- | --- | --- |
| RF-01 | US-01 | `events-service` + UI admin de eventos | QA-RF01 | Integracion |
| RF-02 | US-02 | UI de lista/detalle de eventos + servicio de lectura | QA-RF02 | E2E |
| RF-03 | US-03 | `checkin-pin-service` (generacion/rotacion) | QA-RF03 | Integracion |
| RF-04 | US-04 | Comando de check-in + estado `stand_by` | QA-RF04 | E2E |
| RF-05 | US-05 | Contador de intentos y bloqueo por usuario/evento | QA-RF05 | Integracion |
| RF-06 | US-06 | Comando de confirmacion de asistencia con RBAC | QA-RF06 | E2E |
| RF-07 | US-07 | `coins-ledger` movimiento `ASSISTANCE_GRANTED` | QA-RF07 | Integracion |
| RF-08 | US-08 | Modelo `event_day` y asistencia diaria | QA-RF08 | Integracion |
| RF-09 | US-09 | UI wallet privada + historico de movimientos | QA-RF09 | E2E |
| RF-10 | US-10 | Catalogo merch + regla de disponibilidad por stock | QA-RF10 | E2E |
| RF-11 | US-11 | Flujo de estados de pedido de merch | QA-RF11 | E2E |
| RF-12 | US-12 | Alta autonoma por PIN + gestion admin de roles y altas manuales | QA-RF12 | Integracion |
| RF-13 | US-13 | Correccion excepcional admin y regularizacion de `NO_ASISTE` | QA-RF13 | Integracion |
| RF-14 | US-14 | `audit-log-service` para acciones sensibles | QA-RF14 | Integracion |
| RF-15 | US-15 | Scheduler de alertas SLA H1/H2/H3 | QA-RF15 | Integracion |
| RF-16 | US-16 | Transicion automatica a `NO_ASISTE` por SLA vencido | QA-RF16 | Integracion |
| RF-17 | US-17 | Antifraude check-in (unicidad, intentos, registro) | QA-RF17 | Integracion |
| RF-18 | US-18 | Motor de calculo coins v1 (asistencia efectiva 100%) | QA-RF18 | Integracion |
| RF-19 | US-19 | Verificacion de correo del grupo con PIN temporal | QA-RF19 | Integracion |
| RF-20 | US-20 | Login password + sesion persistente (`recordarme`) | QA-RF20 | Integracion |
| RF-21 | US-21 | Activacion inicial de contrasena por token seguro | QA-RF21 | Integracion |
| RF-22 | US-22 | Endurecimiento futuro de auth (`recovery/MFA`) | QA-RF22 | Integracion |
| RF-23 | US-23 | Aceptacion y versionado de politicas legales vigentes | QA-RF23 | E2E |
| RF-24 | US-25 | Compra merch con coins (validacion/reserva/debito) | QA-RF24 | E2E |
| RF-25 | US-26 | Entrega/cierre de pedido con trazabilidad | QA-RF25 | E2E |
| RF-26 | US-27 | Perfil: edicion de datos basicos | QA-RF26 | E2E |
| RF-27 | US-28 | Perfil: historial de asistencias | QA-RF27 | E2E |
| RF-28 | US-29 | Perfil: historial de pedidos | QA-RF28 | E2E |
| RF-29 | US-30 | Solicitud de eliminacion de cuenta | QA-RF29 | Integracion |
| RF-30 | US-31 | Ajustes de app por usuario | QA-RF30 | E2E |

## Cobertura prioritaria (P0)
RF con prioridad P0 en backlog:
- RF-01, RF-02, RF-03, RF-04, RF-05, RF-06, RF-07, RF-09, RF-12, RF-13, RF-14, RF-17, RF-18, RF-19, RF-20, RF-23.

Resultado:
- Todos los RF P0 tienen historia asignada y prueba objetivo definida.

## Acta de cierre de trazabilidad minima
- Fecha: pendiente de recierre.
- Resultado: cobertura RF-01..RF-30 enlazada a backlog y prueba objetivo, con auth realineado al modelo de alta por PIN.
- Aprobador: pendiente.
