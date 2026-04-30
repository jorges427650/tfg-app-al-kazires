<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/04_planificacion/backlog_v1_rf01_rf30.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con backlog v1 rf01 rf30.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Backlog v1 - Epicas e historias (RF-01..RF-30)
- 1. Criterio de priorizacion
- 2. Epicas v1
- 3. Historias de usuario
- 4. Criterios de aceptacion minimos por historia
- 5. Propuesta de splits (S1..S4)
- 6. Cobertura de requisitos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Backlog v1 - Epicas e historias (RF-01..RF-30)

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** BORRADOR OPERATIVO AJUSTADO  
**Responsable:** Jorge + Codex

## 1. Criterio de priorizacion
- `P0`: imprescindible para liberar v1.
- `P1`: importante para operacion estable de v1.
- `P2`: mejora diferible.

## 2. Epicas v1
| ID | Epica | Objetivo | RF cubiertos |
| --- | --- | --- | --- |
| EP-01 | Plataforma base y roles | Base PWA, acceso, alta por PIN y control de roles | RF-12, RF-19, RF-20, RF-23 |
| EP-02 | Eventos y consulta | Crear eventos y mostrar lista/detalle al usuario | RF-01, RF-02 |
| EP-03 | Check-in y control PIN | Captura de asistencia segura | RF-03, RF-04, RF-05, RF-17 |
| EP-04 | Confirmacion y SLA | Resolver asistencias en flujo controlado | RF-06, RF-15, RF-16 |
| EP-05 | Economia de coins | Asignar, ajustar y visualizar coins | RF-07, RF-09, RF-18 |
| EP-06 | Merch y stock | Catalogo, pedidos y disponibilidad | RF-10, RF-11 |
| EP-07 | Auditoria y correcciones | Trazabilidad y acciones admin | RF-13, RF-14 |
| EP-08 | Identidad y cumplimiento | Activacion manual, recovery futuro, endurecimiento auth y legal | RF-21, RF-22, RF-23 |
| EP-09 | Perfil y cuenta | Perfil usuario, historiales, ajustes y baja | RF-26, RF-27, RF-28, RF-29, RF-30 |

## 3. Historias de usuario
| ID | Historia | RF | Prioridad | Estimacion | Dependencias | Sprint objetivo | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| US-01 | Como admin quiero crear eventos con nombre, foto, descripcion y lugar para planificar actividad | RF-01 | P0 | M | - | S1 | TODO |
| US-02 | Como scouter quiero ver la lista principal de eventos y abrir su detalle para planificar asistencia | RF-02 | P0 | M | US-01 | S1 | TODO |
| US-03 | Como sistema quiero generar PIN temporal de 6 digitos para check-in seguro | RF-03 | P0 | M | US-01 | S1 | TODO |
| US-04 | Como scouter quiero hacer check-in y quedar en `stand by` | RF-04 | P0 | M | US-03 | S1 | TODO |
| US-05 | Como sistema quiero bloquear al 5to intento fallido por usuario/evento | RF-05 | P0 | S | US-04 | S1 | TODO |
| US-06 | Como coordinador/admin quiero confirmar asistencias `stand by` segun permisos | RF-06 | P0 | M | US-04 | S2 | TODO |
| US-07 | Como sistema quiero asignar coins al confirmar asistencia de forma automatica | RF-07 | P0 | M | US-06 | S2 | TODO |
| US-08 | Como sistema quiero registrar asistencia diaria en eventos multi-dia | RF-08 | P1 | M | US-01, US-04 | S2 | TODO |
| US-09 | Como scouter quiero ver saldo privado e historico de coins | RF-09 | P0 | M | US-07 | S2 | TODO |
| US-10 | Como usuario quiero ver catalogo de merch, detalle de item y disponibilidad | RF-10 | P1 | M | - | S3 | TODO |
| US-11 | Como usuario/merch quiero gestionar pedido de merch por estados | RF-11 | P1 | L | US-10 | S3 | TODO |
| US-12 | Como sistema quiero permitir alta por PIN al correo del grupo y como admin gestionar roles o altas manuales excepcionales | RF-12 | P0 | M | - | S1 | TODO |
| US-13 | Como admin quiero corregir asistencias fuera de plazo y regularizar `NO_ASISTE` | RF-13 | P0 | M | US-06 | S3 | TODO |
| US-14 | Como sistema quiero auditar acciones sensibles (asistencia, roles, pedidos) | RF-14 | P0 | M | US-06, US-11, US-12, US-13 | S3 | TODO |
| US-15 | Como sistema quiero emitir alertas SLA (24h/36h/48h) para pendientes `stand by` | RF-15 | P1 | M | US-06 | S2 | TODO |
| US-16 | Como sistema quiero marcar `NO_ASISTE` automaticamente al vencer 48h | RF-16 | P1 | S | US-06 | S2 | TODO |
| US-17 | Como sistema quiero aplicar controles antifraude de check-in (intentos/unicidad/log) | RF-17 | P0 | M | US-04, US-05 | S2 | TODO |
| US-18 | Como sistema quiero calcular coins v1 con asistencia efectiva al 100% | RF-18 | P0 | M | US-07, US-08 | S2 | TODO |
| US-19 | Como usuario con correo del grupo quiero solicitar y verificar un PIN temporal para crear mi cuenta | RF-19 | P0 | M | US-12 | S1 | TODO |
| US-20 | Como usuario verificado quiero iniciar sesion por email/password con opcion recordarme | RF-20 | P0 | M | US-19 | S1 | TODO |
| US-21 | Como sistema quiero permitir activacion inicial de contrasena por token seguro para altas manuales o excepcionales | RF-21 | P1 | S | US-12 | S2 | TODO |
| US-22 | Como sistema quiero dejar preparado el endurecimiento futuro de auth (recovery/MFA) sin bloquear el flujo base | RF-22 | P2 | M | US-20 | S4 | TODO |
| US-23 | Como sistema quiero bloquear uso funcional completo hasta aceptar politicas legales vigentes y registrar su version | RF-23 | P0 | S | US-19, US-20 | S1 | TODO |
| US-24 | Como admin quiero modificar el valor base de coins de reunion sabado | RF-18 | P1 | S | US-18 | S3 | TODO |
| US-25 | Como usuario quiero comprar merch con coins con validacion/reserva/debito auditable | RF-24 | P1 | M | US-10, US-11, US-18 | S3 | TODO |
| US-26 | Como merch/admin quiero registrar preparacion, entrega y cierre de pedido con trazabilidad | RF-25 | P1 | M | US-11, US-25 | S3 | TODO |
| US-27 | Como usuario quiero editar mis datos basicos de perfil (foto incluida) | RF-26 | P1 | S | US-20 | S2 | TODO |
| US-28 | Como usuario quiero ver mi historial de asistencias | RF-27 | P1 | S | US-06, US-16 | S2 | TODO |
| US-29 | Como usuario quiero ver mi historial de pedidos de merch | RF-28 | P1 | S | US-11 | S3 | TODO |
| US-30 | Como usuario quiero solicitar eliminacion de mi cuenta con proceso controlado y baja logica | RF-29 | P2 | M | US-20, US-14 | S4 | TODO |
| US-31 | Como usuario quiero gestionar ajustes de app (preferencias/notificaciones) | RF-30 | P2 | S | US-20 | S4 | TODO |

## 4. Criterios de aceptacion minimos por historia
| Historia | Criterio minimo de aceptacion |
| --- | --- |
| US-01 | Evento creado con nombre, foto, descripcion corta/larga, fecha y lugar validados. |
| US-02 | Home muestra tarjetas de eventos y permite abrir detalle completo. |
| US-03 | PIN vigente y rotativo durante ventana de check-in. |
| US-04 | Check-in valido crea asistencia `stand by` unica por usuario/evento/dia. |
| US-05 | Quinto fallo bloquea nuevos intentos en ese usuario/evento/dia. |
| US-06 | Confirmacion respeta RBAC, ambito y ventana de 48h. |
| US-07 | Confirmacion crea movimiento de coins idempotente. |
| US-08 | Evento multi-dia registra asistencia separada por dia. |
| US-09 | Usuario solo ve su propio saldo e historico. |
| US-10 | Catalogo muestra disponibilidad y cada item permite abrir detalle completo. |
| US-11 | Pedido recorre estados definidos y mantiene trazabilidad. |
| US-12 | El flujo principal de alta valida correo del grupo con PIN y el flujo admin solo queda para casos excepcionales/roles. |
| US-13 | Correccion fuera de plazo solo admin con motivo obligatorio. |
| US-14 | Todas las acciones sensibles dejan registro auditable. |
| US-15 | Alertas H1/H2/H3 enviadas y registradas. |
| US-16 | Asistencia pendiente pasa a `NO_ASISTE` al vencer 48h. |
| US-17 | Antifraude cubre intentos, unicidad y registro de actividad. |
| US-18 | Coins calculados con regla v1 de asistencia efectiva al 100%. |
| US-19 | Solo correos del grupo pueden solicitar PIN y la cuenta solo se crea al verificarlo correctamente. |
| US-20 | Login password con `recordarme` y sesion persistente controlada. |
| US-21 | El token de activacion inicial es temporal, seguro y de un solo uso. |
| US-22 | La base de auth queda preparada para ampliar recovery/MFA sin rehacer el flujo principal. |
| US-23 | Sin aceptar politicas vigentes no hay alta completa ni acceso funcional completo. |
| US-24 | Admin puede actualizar valor base de reunion con auditoria. |
| US-25 | Compra valida coins, registra reserva/debito y mantiene trazabilidad. |
| US-26 | Entrega/cierre de pedido registra responsable y timestamp. |
| US-27 | Usuario edita solo campos permitidos de su perfil y el sistema protege datos sensibles. |
| US-28 | Historial de asistencias muestra estado y fecha por evento/dia. |
| US-29 | Historial de pedidos muestra estados y detalle de entrega. |
| US-30 | Solicitud de baja queda auditada y ejecuta `soft delete` sin perder trazabilidad historica. |
| US-31 | Ajustes de app se guardan por usuario y persisten entre sesiones. |

## 5. Propuesta de splits (S1..S4)
| Split | Objetivo |
| --- | --- |
| S1 | Base: alta por PIN + legal + eventos + check-in base |
| S2 | Confirmacion, SLA, economia, perfil base y activacion manual |
| S3 | Merch end-to-end, auditoria y excepciones admin |
| S4 | Cuenta/ajustes avanzados y endurecimiento auth diferido |

## 6. Cobertura de requisitos
| RF | Historia principal |
| --- | --- |
| RF-01 | US-01 |
| RF-02 | US-02 |
| RF-03 | US-03 |
| RF-04 | US-04 |
| RF-05 | US-05 |
| RF-06 | US-06 |
| RF-07 | US-07 |
| RF-08 | US-08 |
| RF-09 | US-09 |
| RF-10 | US-10 |
| RF-11 | US-11 |
| RF-12 | US-12 |
| RF-13 | US-13 |
| RF-14 | US-14 |
| RF-15 | US-15 |
| RF-16 | US-16 |
| RF-17 | US-17 |
| RF-18 | US-18 |
| RF-19 | US-19 |
| RF-20 | US-20 |
| RF-21 | US-21 |
| RF-22 | US-22 |
| RF-23 | US-23 |
| RF-24 | US-25 |
| RF-25 | US-26 |
| RF-26 | US-27 |
| RF-27 | US-28 |
| RF-28 | US-29 |
| RF-29 | US-30 |
| RF-30 | US-31 |
