<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_validacion_modelo_asistencia.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 validacion modelo asistencia.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Validacion del modelo de asistencia
- Objetivo
- Referencia principal
- Checklist de validacion (marcar en sesion)
- Preguntas de cierre (si/no)
- Resultado de sesion
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Validacion del modelo de asistencia

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** EN REVISION  
**Responsable:** Jorge + Codex

## Objetivo
Cerrar decisiones funcionales clave del flujo de asistencia para pasar a backlog de implementacion sin dudas.

## Referencia principal
- `doc/v1/02_requisitos/fase_2_modelo_asistencia.md`
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md`
- `doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md`

## Checklist de validacion (marcar en sesion)
- [x] V-01 Unicidad confirmada: 1 asistencia por `usuario + evento + dia`.
- [x] V-02 Reintento de check-in en el mismo evento/dia: se rechaza por defecto (sin reapertura en este flujo).
- [x] V-03 Bloqueo por PIN (5 fallos): solo admin puede desbloquear.
- [x] V-04 Confirmacion dentro de SLA: coordinador seccion/grupo/admin.
- [x] V-05 Al vencer 48h, `STAND_BY` pasa automaticamente a `NO_ASISTE`.
- [x] V-06 Solo admin puede regularizar `NO_ASISTE` a `CONFIRMADA`, con motivo y auditoria.
- [x] V-07 Correccion admin siempre con motivo obligatorio y auditoria.
- [x] V-08 Coins por confirmacion idempotente (sin duplicados).
- [x] V-09 Correcciones de coins por asiento compensatorio (+/-), nunca sobreescritura.
- [x] V-10 Alerta SLA en H1/H2/H3 (24h/36h/48h) aceptada.
- [x] V-11 Sin check-in al cierre de evento/dia: estado `NO_ASISTE`.

## Preguntas de cierre (si/no)
1. El desbloqueo de PIN bloqueado queda exclusivo de admin.
2. Una asistencia `NO_ASISTE` puede pasar a `CONFIRMADA` solo por admin con motivo.
3. El coordinador de seccion solo confirma usuarios de su seccion, nunca de otras.
4. En eventos multi-dia, cada dia se gestiona como asistencia independiente.
5. Si se corrige una asistencia confirmada, el ajuste de coins debe ser visible en el historico.

## Resultado de sesion
- Fecha validacion: 2026-03-05
- Decisiones validadas:
  - Q1: SI, desbloqueo PIN bloqueado solo admin.
  - Q2: SI, `NO_ASISTE -> CONFIRMADA` solo por admin con motivo y auditoria.
  - Q3: SI, coordinador de seccion solo confirma su seccion.
  - Q4: SI, en multi-dia se gestiona una asistencia por dia.
  - Q5: SI, ajustes de coins siempre visibles como movimientos compensatorios.
- Excepcion acordada:
  - Regularizacion de `NO_ASISTE` solo por admin con motivo obligatorio y auditoria.
- Pendientes:
  - Ninguno en este checklist (V-01..V-11 actualizado).
- Acciones derivadas para backlog:
  - Historia: control de desbloqueo admin para PIN bloqueado.
  - Historia: regularizacion admin de `NO_ASISTE` a `CONFIRMADA`.
  - Historia: transicion de correccion admin con motivo obligatorio.
  - Historia: ledger de coins con asientos compensatorios visibles.

