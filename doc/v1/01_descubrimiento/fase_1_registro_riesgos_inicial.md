<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/01_descubrimiento/fase_1_registro_riesgos_inicial.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 1 registro riesgos inicial.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 1 - Registro de Riesgos Inicial
- Escala usada
- Matriz de riesgos
- Riesgos cerrados
- Historial
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 1 - Registro de Riesgos Inicial

**Proyecto:** Al-Kazires-App  
**Fecha de inicio del registro:** 2026-03-04  
**Responsable:** Jorge Pintado Vega

## Escala usada
- Probabilidad: Baja / Media / Alta
- Impacto: Bajo / Medio / Alto / Critico
- Nivel:
  - Bajo: monitorizar
  - Medio: mitigar en plan
  - Alto: mitigar antes de gate
  - Critico: no avanzar sin aprobacion

## Matriz de riesgos
| ID | Riesgo | Probabilidad | Impacto | Nivel | Mitigacion | Responsable | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | Alcance ambiguo o cambiante sin control formal | Alta | Alto | Alto | Definir in-scope/out-of-scope y Change Request obligatorio | PO/PM | Abierto |
| R-002 | Falta de requisitos verificables | Media | Alto | Alto | Definir criterios de aceptacion y trazabilidad desde fase 2 | PO/QA | Abierto |
| R-003 | Dependencias externas que bloqueen entregas | Media | Medio | Medio | Identificar dependencias tempranas y plan alterno | PM | Abierto |
| R-004 | Riesgos de seguridad detectados tarde | Media | Critico | Critico | Revisiones de seguridad desde diseno + controles en CI | Dev/DevOps | Abierto |
| R-005 | Falta de continuidad operativa post-release | Baja | Critico | Alto | Runbooks, backups verificados y simulacros DR | DevOps | Abierto |
| R-006 | Comparticion de PIN entre personas no presentes en la actividad | Alta | Alto | Alto | PIN rotativo + limite de 5 intentos fallidos por usuario/evento + doble validacion por confirmacion de coordinador/admin desde `stand by` | PO/Dev | Abierto |
| R-007 | Economia de coins desbalanceada (inflacion o falta de incentivo) | Media | Alto | Alto | Definir tabla de coins por actividad/duracion y revisarla con datos reales tras MVP | PO | Abierto |
| R-008 | Regla de llegada tardia puede percibirse como injusta por parte del equipo | Media | Medio | Medio | Politica inicial definida (coins completos con evento abierto) + revisiones de impacto trimestrales | PO/QA | Abierto |
| R-009 | Fecha objetivo de MVP no cerrada y riesgo de desalineacion | Media | Medio | Medio | Fecha v1 fijada en 2026-05-31 y seguimiento semanal de desviaciones | PM | Mitigado |
| R-010 | Confirmaciones indebidas de asistencias en estado `stand by` | Media | Alto | Alto | Limitar confirmacion a coordinador de seccion/coordinador de grupo/admin + trazabilidad completa + revisiones periodicas | Admin/Dev | Abierto |
| R-011 | Acumulacion de asistencias en `stand by` sin resolver a tiempo | Media | Medio | Medio | SLA de confirmacion fijado en 48h tras actividad + alertas de pendientes por actividad | PO/QA | Mitigado |
| R-012 | Doble asignacion de coins por reconfirmaciones o correcciones | Media | Alto | Alto | Ledger idempotente por `idempotency_key` + movimientos compensatorios en correcciones | Dev/QA | Abierto |

## Riesgos cerrados
| ID | Fecha cierre | Motivo de cierre | Evidencia |
| --- | --- | --- | --- |

## Historial
- 2026-03-04: Registro inicial creado con riesgos semilla.
- 2026-03-04: Riesgos ampliados segun decisiones funcionales de asistencia y coins.
- 2026-03-04: Riesgos ajustados tras definir llegada tardia y validacion manual posterior.
- 2026-03-04: Riesgo de fecha MVP mitigado al fijar salida v1 en 2026-05-31.
- 2026-03-04: Riesgos ajustados al nuevo flujo `stand by` + confirmacion por coordinadores/admin.
- 2026-03-04: R-011 mitigado al fijar SLA de 48h; R-006 actualizado con limite de 5 intentos de PIN.
- 2026-03-04: R-012 anadido para cubrir riesgo de duplicidad de coins.
