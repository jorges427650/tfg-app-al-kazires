<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_tabla_coins_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 tabla coins v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Tabla de coins v1 (propuesta equilibrada)
- 1. Objetivo
- 2. Formula v1
- 3. Base por tipo de actividad
- 4. Parametros pendientes (no activos en v1)
- 5. Ejemplos v1
- 6. Invariantes
- 7. Revision y ajuste
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Tabla de coins v1 (propuesta equilibrada)

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** BORRADOR PARA VALIDACION  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir una regla simple para asignar coins por asistencia confirmada en v1, dejando el ajuste por horas/cobertura para revision posterior.

## 2. Formula v1

`coins_final = base_tipo`

Reglas:
1. Se calcula por `evento_dia` (o tramo definido en evento corto).
2. Solo se aplica al pasar asistencia a `CONFIRMADA`.
3. Maximo recomendado por persona y dia: `250` coins (tope anti-inflacion).
4. Si el resultado supera el tope diario, se recorta a `250`.
5. En v1, `factor_asistencia_efectiva = 1.00` (100%).
6. Factores por horas/cobertura quedan pendientes de revision.

## 3. Base por tipo de actividad
| Tipo actividad | Base coins (v1) | Editable por admin |
| --- | --- |
| Reunion sabado | 100 (valor inicial) | SI |
| Acampada | 140 | NO (pendiente decision) |
| Campamento | 120 | NO (pendiente decision) |
| Formacion | 110 | NO (pendiente decision) |
| Actividad regional | 130 | NO (pendiente decision) |
| Actividad nacional | 160 | NO (pendiente decision) |

Notas:
- `Reunion sabado` debe poder editarse por `admin`.
- El resto de bases se mantienen fijas de momento hasta revision formal.

## 4. Parametros pendientes (no activos en v1)
| Parametro | Estado |
| --- | --- |
| Factor por duracion (horas) | Pendiente de revision |
| Factor por asistencia efectiva parcial | Pendiente de revision |
| Regla por tramos horarios especificos | Pendiente de revision |

## 5. Ejemplos v1
1. Reunion de sabado confirmada:
   - `coins_final = base_reunion` (editable por admin).
2. Dia de acampada confirmado:
   - `coins_final = 140`.
3. Formacion confirmada:
   - `coins_final = 110`.

## 6. Invariantes
1. Un solo movimiento `ASSISTANCE_GRANTED` por `attendance_id`.
2. Correcciones usan movimientos compensatorios, nunca sobreescritura.
3. En eventos multi-dia, cada dia se calcula de forma independiente.
4. Cambios de valor base de `reunion sabado` se auditan con actor, fecha/hora y motivo.

## 7. Revision y ajuste
- Periodo de observacion inicial: 4 semanas tras salida v1.
- Indicadores a revisar:
  - Distribucion de coins por persona.
  - Tickets de reclamacion por injusticia percibida.
  - Relacion entre coins emitidos y mejora de asistencia.
