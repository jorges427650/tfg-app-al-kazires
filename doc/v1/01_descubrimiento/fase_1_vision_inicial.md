<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/01_descubrimiento/fase_1_vision_inicial.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 1 vision inicial.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 1 - Documento de Vision Inicial
- 1. Problema a resolver
- 2. Objetivo del proyecto
- 3. Propuesta de valor
- 4. Alcance inicial
- In-scope (MVP funcional)
- Out-of-scope (por ahora)
- 5. Stakeholders y usuarios
- 5.1. Asignacion de roles del proyecto
- 6. Metricas de exito (alto nivel)
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 1 - Documento de Vision Inicial

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-04  
**Estado:** APROBADO  
**Responsable:** Jorge + Codex

## 1. Problema a resolver
- Contexto actual: asistencia baja en actividades del grupo scout.
- Problema principal: no existe un sistema simple y motivador para registrar asistencia real y premiar constancia.
- Impacto actual:
  - Asistencia media actual: **25.26%**.
  - Base de personas sobre las que se mide: **77** (`42 scouters + 15 apoyo + 20 intendencia`).
  - Se pierde continuidad educativa y compromiso en actividades.

## 2. Objetivo del proyecto
- Objetivo general: aumentar la asistencia real a actividades scout mediante una PWA con sistema de coins y canje de merch.
- Objetivos especificos:
  - Registrar asistencia real mediante check-in con codigo temporal.
  - Incentivar asistencia con economia de coins.
  - Controlar catalogo y stock de merch en la misma plataforma.
  - Centralizar proximas actividades en una lista de eventos con detalle.

## 3. Propuesta de valor
- Que valor aporta el sistema:
  - Incentivo directo por asistir (coins).
  - Proceso de canje de recompensas transparente.
  - Mejor organizacion operativa de eventos y asistencia.
- Para quien aporta valor:
  - Scouters, apoyo e intendencia.
  - Coordinacion y responsables de seccion/merch.
- Diferenciadores clave:
  - Check-in real durante actividad, no simple declaracion de asistencia.
  - Reglas de coins por tipo y duracion de actividad.
  - Soporte de multirol por usuario.

## 4. Alcance inicial
### In-scope (MVP funcional)
- App tipo **PWA** (web adaptada a movil).
- Modulo de lista/detalle de proximos eventos.
- Check-in real en evento como mecanismo principal de registro de asistencia.
- Check-in con **PIN numerico de 6 digitos**.
- PIN rotativo durante el evento.
- Ventana de check-in por evento: desde inicio hasta fin del evento.
- Control de intentos fallidos de PIN: maximo **5** intentos por usuario/evento antes de bloqueo para ese evento.
- Flujo de asistencia con estado `stand by`:
  - El scouter realiza check-in y queda en `stand by`.
  - Coordinador de seccion, coordinador de grupo o admin confirman asistencia.
  - Solo tras confirmacion se asignan coins.
- SLA operativo para resolver asistencias en `stand by`: **48 horas** tras finalizar la actividad.
- Acumulacion de coins por asistencia confirmada.
- Politica inicial de llegada tardia: coins completos mientras el evento siga abierto.
- Coins variables segun tipo de actividad y duracion/valor del bloque asistido.
- Actividades incluidas desde el inicio:
  - Reuniones de sabado.
  - Acampadas.
  - Campamentos.
  - Formaciones.
  - Actividades regionales y nacionales.
- En actividades largas (acampadas/campamentos): registro por dia.
- Modulo de merch con:
  - Catalogo.
  - Control de stock.
  - Flujo de pedido: `Solicitado -> Aprobado -> Preparado -> Entregado -> Reclamacion (opcional) -> Cerrada`.
  - Si no hay stock, item no disponible.
- Saldo de coins privado (sin ranking publico).
- Coins acumulables indefinidamente.
- Solo `admin` puede modificar roles.
- Confirmacion de asistencias pendientes (`stand by`) permitida a coordinadores de seccion, coordinador de grupo y admin (incluido consejo posterior), con trazabilidad de auditoria.
- Correcciones excepcionales fuera del flujo normal de confirmacion: solo admin, con auditoria obligatoria.

### Out-of-scope (por ahora)
- Ranking publico/gamificacion social entre usuarios.
- Caducidad de coins.
- Penalizaciones automaticas por no asistencia.
- Integraciones externas avanzadas (pasarela de pago, ERP, etc.).

## 5. Stakeholders y usuarios
| Tipo | Nombre/Area | Interes | Nivel de decision |
| --- | --- | --- | --- |
| Stakeholder principal | Jorge + Codex | Definir y construir el producto de extremo a extremo | Alto |
| Usuario principal inicial | Scouters, apoyo e intendencia del grupo | Mejorar asistencia y acceso a recompensas | Medio |

## 5.1. Asignacion de roles del proyecto
| Rol | Responsable |
| --- | --- |
| Product Owner (PO) | Jorge + Codex |
| Desarrollo (Dev) | Jorge + Codex |
| QA | Jorge + Codex |
| DevOps | Jorge + Codex |

## 6. Metricas de exito (alto nivel)
| Metrica | Valor actual | Objetivo | Fecha objetivo |
| --- | --- | --- | --- |
| Asistencia media global | 25.26% | 35% | 2027-05-31 (12 meses tras v1) |
| Registro de asistencia real por check-in | 0% digital | 100% de actividades MVP | 2026-05-31 (salida v1) |
| Disponibilidad de stock en catalogo | Sin sistema digital unificado | Catalogo con estado en tiempo real | 2026-05-31 (salida v1) |

## 6.1. Hitos temporales acordados
- Fecha objetivo de salida de v1: **2026-05-31**.
- Horizonte de evaluación de mejora de asistencia: **2027-05-31**.

## 7. Restricciones conocidas
- Tiempo: fecha de MVP cerrada en **2026-05-31**.
- Presupuesto: sin definicion formal inicial.
- Tecnologicas:
  - Debe ser PWA.
  - Debe soportar check-in seguro en evento.
- Operativas:
  - Definir tabla de equilibrio de coins.
  - Definir tabla exacta de reparto de coins por actividad y dia.

## 8. Supuestos
- Todos los usuarios del sistema son parte del grupo scout (scouters/apoyo/intendencia).
- Una persona puede tener multiples roles funcionales.
- El pin temporal sera suficiente como primer mecanismo de validacion de asistencia real.
- El equipo gestor de la app (Jorge + Codex) cubre rol funcional y tecnico al inicio.

## 9. Dependencias externas
- Validacion de reglas internas del grupo para asistencia y recompensas.
- Disponibilidad de responsables para gestion operativa de eventos y merch.

## 9.1. Decisiones abiertas (pendientes)
- Validar con stakeholder la tabla de coins propuesta en fase 2.
- Validar con coordinacion el escalado de alertas H1/H2/H3 del SLA 48h.

## 10. Criterio de aprobacion de esta fase
- [x] Vision validada por stakeholder principal.
- [x] Alcance confirmado por escrito.
- [x] Metricas de exito definidas y con fecha objetivo cerrada.

## 10.1 Acta de cierre Fase 1
- Fecha de aprobacion: 2026-03-04.
- Aprobador: stakeholder principal (Jorge + Codex).
- Resultado:
  - Vision aprobada.
  - Alcance inicial aprobado.
  - Fase 1 cerrada y habilitado paso a ejecucion de fases siguientes.

## 11. Historial
- 2026-03-04: Creacion del borrador inicial.
- 2026-03-04: Roles del proyecto confirmados (Jorge + Codex).
- 2026-03-04: Definicion funcional principal de asistencia, coins, roles y merch.
- 2026-03-04: Definida politica de llegada tardia y horizonte de metricas (+12 meses tras v1).
- 2026-03-04: Fecha v1 fijada en 2026-05-31 y objetivo anual de asistencia fijado en 2027-05-31.
- 2026-03-04: Flujo de asistencia refinado a `stand by` + confirmacion por coordinadores/admin; correcciones excepcionales solo admin.
- 2026-03-04: Ventana de check-in fijada (inicio-fin de evento), SLA de `stand by` fijado en 48h y limite de PIN fijado en 5 intentos.
- 2026-03-04: Modelos estructurales de fase 2 definidos (estados, ERD, RBAC, coins y SLA).
- 2026-03-04: Fase 1 aprobada formalmente (vision y alcance confirmados por escrito).

