<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/referencias/documentacion_proceso_desarrollo_software_profesional.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con documentacion proceso desarrollo software profesional.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Proceso completo de desarrollo de software
- Índice
- 1. Propósito y alcance del proceso
- 1.1. Alcance
- 1.2. Roles y responsabilidades
- 1.3. Principios transversales
- 1.4. Criterio general de paso de fase (gate)
- 1.5. Gobierno de cambios
- 1.6. Control documental y trazabilidad
- 2. Descubrimiento y definición del problema
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Proceso completo de desarrollo de software
Documentación profesional con fases, actividades, entregables e hitos de control.

**Autor:** Jorge Pintado Vega  
**Versión:** 2.1  
**Estado:** Aprobado para uso interno  
**Última actualización:** 2026-03-04

## Índice
- 1. Propósito y alcance del proceso
- 2. Descubrimiento y definición del problema
- 3. Análisis de requisitos
- 4. Diseño del sistema (arquitectura, datos e interfaces)
- 5. Planificación y gestión del trabajo
- 6. Preparación del entorno (repositorio, CI/CD y entornos)
- 7. Implementación (desarrollo)
- 8. Pruebas y aseguramiento de calidad (QA)
- 9. Despliegue (release)
- 10. Operación y mantenimiento
- 11. Anexos operativos
- 11.1. Checklist rápido de entregables por fase
- 11.2. Plantilla de caso de uso
- 11.3. Plantilla mínima de ADR
- 11.4. Plantilla mínima de release notes
- 11.5. Matriz de riesgos
- 11.6. KPIs globales recomendados
- 11.7. Umbrales mínimos obligatorios por gate
- 11.8. Matriz de severidad de incidentes y objetivo de respuesta
- 11.9. Política de gestión de cambios (operativa)
- 11.10. Checklist de seguridad y privacidad pre-release
- 11.11. Plantilla de post-mortem de incidente
- 12. Conclusión

## 1. Propósito y alcance del proceso
Este documento define un proceso completo y reutilizable para desarrollar software desde la idea inicial hasta la operación en producción. Su objetivo principal es reducir riesgo, mejorar la predictibilidad de entrega y asegurar calidad técnica y funcional.

El proceso es compatible con enfoques ágiles (Scrum/Kanban) y con enfoques secuenciales. En ágil, las fases se recorren iterativamente en incrementos pequeños; en secuencial, se recorren con menos iteraciones y mayor linealidad.

### 1.1. Alcance
- Incluye: descubrimiento, requisitos, diseño, implementación, QA, release, operación y mejora continua.
- Incluye: entregables mínimos, gates de control, métricas recomendadas y riesgos típicos.
- Excluye: gestión financiera detallada del proyecto y contratación de proveedores externos.

### 1.2. Roles y responsabilidades
| Rol | Responsabilidad principal | Aprobaciones clave |
| --- | --- | --- |
| Cliente / Stakeholders | Definir objetivos de negocio y restricciones | Visión, alcance, aceptación final |
| Product Owner | Priorizar backlog y validar valor | Backlog, MVP, UAT |
| Project Manager / Scrum Master | Planificación, seguimiento, gestión de riesgos y bloqueos | Plan de iteración y estado de riesgos |
| Desarrollo | Diseño técnico detallado, implementación y documentación | PRs técnicas |
| QA | Estrategia y ejecución de pruebas | Informe de calidad y salida a release |
| DevOps / Sistemas | Entornos, CI/CD, despliegues, observabilidad y seguridad operativa | Aprobación técnica de release |

### 1.3. Principios transversales
- Se avanza con evidencia, no con suposiciones.
- Cada requisito debe ser verificable mediante prueba o criterio objetivo.
- Seguridad y privacidad se tratan desde diseño, no al final.
- La documentación es viva y versionada en repositorio.
- Toda decisión técnica relevante se registra (ADR u otro mecanismo equivalente).

### 1.4. Criterio general de paso de fase (gate)
Una fase se considera cerrada cuando:
- Sus entregables mínimos están completos y versionados.
- Las revisiones necesarias están registradas (producto, técnica o negocio).
- El gate definido para la fase se cumple sin bloqueantes abiertos.

### 1.5. Gobierno de cambios
- Todo cambio de alcance, arquitectura o fecha objetivo debe registrarse como `Change Request`.
- Ningún cambio entra en ejecución sin impacto estimado en alcance, coste y plazo.
- Los cambios se clasifican en: normal, urgente y emergencia.
- Los cambios de emergencia requieren post-validación y documentación en menos de 24 horas.

### 1.6. Control documental y trazabilidad
- Todo entregable debe incluir: fecha, versión, autor y responsable de aprobación.
- Las decisiones relevantes deben enlazarse a issue, PR, commit o ADR.
- No se consideran cerradas tareas con documentación crítica desactualizada.
- El repositorio es la fuente de verdad para artefactos y plantillas.
- Este documento se revisa al menos una vez por trimestre o tras incidentes Sev-1.

## 2. Descubrimiento y definición del problema
### Objetivo
Alinear a todas las partes en el problema real, el impacto esperado y los criterios de éxito de negocio y usuario.

### Entradas
- Solicitud o idea inicial.
- Contexto del negocio y situación actual.
- Restricciones iniciales conocidas (tiempo, presupuesto, regulación, tecnología).

### Actividades clave
- Entrevistas con stakeholders y usuarios.
- Identificación de dolores actuales y oportunidades de mejora.
- Delimitación de alcance: in-scope, out-of-scope y supuestos.
- Identificación temprana de riesgos y dependencias externas.

### Entregables mínimos
- Documento de visión (problema, objetivo, propuesta de valor).
- Mapa de stakeholders y perfiles de usuario.
- Alcance inicial firmado o validado por escrito.
- Métricas de éxito de alto nivel (por ejemplo, tiempo de alta, conversión, reducción de error).
- Registro inicial de riesgos.

### Gate de salida
- Visión aprobada por el stakeholder principal.
- Alcance confirmado y sin ambigüedades críticas.
- Riesgos de mayor impacto identificados con mitigación inicial.

### Indicadores recomendados
- Porcentaje de stakeholders clave entrevistados.
- Número de supuestos críticos pendientes de validar.
- Tiempo de cierre de la fase de descubrimiento.

### Riesgos comunes y mitigación
- Riesgo: alcance difuso. Mitigación: in-scope/out-of-scope explícito y firmado.
- Riesgo: objetivos no medibles. Mitigación: definir KPI de negocio desde el inicio.

## 3. Análisis de requisitos
### Objetivo
Convertir la visión en requisitos claros, trazables y comprobables.

### Entradas
- Documento de visión.
- Alcance inicial.
- Restricciones del proyecto.

### Actividades clave
- Redacción de requisitos funcionales (RF) y no funcionales (RNF).
- Definición de actores y permisos.
- Modelado de casos de uso y reglas de negocio.
- Definición de criterios de aceptación por historia/funcionalidad.

### Entregables mínimos
- Catálogo de RF trazable.
- Catálogo de RNF (seguridad, rendimiento, disponibilidad, accesibilidad, compatibilidad, observabilidad).
- Casos de uso y flujos alternativos.
- Historias de usuario con criterios de aceptación.
- Matriz de trazabilidad requisito -> implementación -> prueba.

### Gate de salida
- Requisitos sin contradicciones críticas.
- Criterios de aceptación definidos para el alcance del ciclo.
- Trazabilidad mínima establecida para funcionalidades prioritarias.

### Indicadores recomendados
- Porcentaje de requisitos con criterio de aceptación explícito.
- Número de ambigüedades detectadas en revisión.
- Cobertura de trazabilidad.

### Riesgos comunes y mitigación
- Riesgo: requisitos ambiguos. Mitigación: ejemplos concretos y reglas de negocio explícitas.
- Riesgo: cambios tardíos sin control. Mitigación: flujo formal de change request.

## 4. Diseño del sistema (arquitectura, datos e interfaces)
### Objetivo
Definir una solución técnica viable, segura, mantenible y alineada con los RNF.

### Entradas
- Requisitos aprobados.
- Restricciones técnicas y operativas.

### Actividades clave
- Definir arquitectura, módulos, límites y responsabilidades.
- Diseñar APIs y contratos.
- Modelar datos y estrategia de migraciones.
- Diseñar UI/UX para flujos principales y estados de error.
- Realizar análisis de amenazas y controles de seguridad.

### Entregables mínimos
- Documento de arquitectura con diagramas y decisiones técnicas.
- ADRs de decisiones relevantes.
- Diagrama E/R y diccionario de datos.
- Contrato API (OpenAPI/Swagger u equivalente).
- Prototipos UI de flujos críticos.
- Modelo de seguridad: autenticación, autorización, gestión de sesión y auditoría.

### Gate de salida
- Arquitectura validada frente a RNF.
- Modelo de datos y APIs revisados por equipo técnico.
- Riesgos técnicos críticos mitigados o planificados.
- Prototipos de flujos críticos validados.

### Indicadores recomendados
- Número de decisiones técnicas sin ADR.
- Riesgos técnicos abiertos de severidad alta.
- Cambios estructurales de arquitectura tras iniciar desarrollo.

### Riesgos comunes y mitigación
- Riesgo: diseño sobredimensionado. Mitigación: priorizar MVP y simplicidad evolutiva.
- Riesgo: deuda de seguridad. Mitigación: threat modeling y revisión temprana.

## 5. Planificación y gestión del trabajo
### Objetivo
Transformar requisitos y diseño en un plan ejecutable con prioridades claras.

### Entradas
- Requisitos y diseño aprobados.
- Capacidad estimada del equipo.

### Actividades clave
- Descomponer en épicas, historias y tareas técnicas.
- Estimar esfuerzo y dependencias.
- Definir MVP, roadmap y releases.
- Acordar Definition of Ready (DoR) y Definition of Done (DoD).

### Entregables mínimos
- Backlog priorizado.
- Roadmap de entregas (MVP, beta, v1...).
- Plan de iteración o flujo Kanban con límites WIP.
- Política de ramas, PRs, revisiones y convenciones.

### Gate de salida
- Backlog listo para ejecución con historias priorizadas.
- MVP viable dentro de restricciones reales.
- Dependencias y riesgos de planificación visibles.

### Indicadores recomendados
- Lead time medio por historia.
- Porcentaje de historias reabiertas.
- Estabilidad del sprint (scope change rate).

### Riesgos comunes y mitigación
- Riesgo: tareas demasiado grandes. Mitigación: descomponer a unidades de 1-2 días.
- Riesgo: sobrecompromiso. Mitigación: planificar con capacidad real y margen.

## 6. Preparación del entorno (repositorio, CI/CD y entornos)
### Objetivo
Garantizar un entorno reproducible, seguro y automatizado para desarrollar con calidad.

### Entradas
- Plan técnico y de trabajo.
- Requisitos de build, test y despliegue.

### Actividades clave
- Configurar repositorio, ramas protegidas y reglas de merge.
- Definir estructura de proyecto y scripts de desarrollo.
- Montar CI (lint, tests, build, seguridad de dependencias y SAST básico).
- Generar SBOM y fijar política de actualización de dependencias.
- Definir entornos dev/staging/prod y gestión de secretos.

### Entregables mínimos
- README de onboarding y ejecución local.
- Pipeline CI operativo con checks obligatorios.
- Política de ramas y protección de rama principal.
- Plantillas de issue/PR y checklist de revisión.
- Política de secretos (sin credenciales en repositorio).
- Inventario de dependencias y política de versiones soportadas.

### Gate de salida
- Proyecto arranca en entorno limpio siguiendo documentación.
- CI pasa en rama principal.
- Secretos y variables gestionados de forma segura.

### Indicadores recomendados
- Tasa de builds fallidos.
- Tiempo medio de pipeline.
- Tiempo de onboarding técnico.

### Riesgos comunes y mitigación
- Riesgo: entorno no reproducible. Mitigación: scripts estándar y documentación mínima obligatoria.
- Riesgo: calidad no automatizada. Mitigación: checks obligatorios antes de merge.

## 7. Implementación (desarrollo)
### Objetivo
Construir software de forma incremental con control de calidad continuo.

### Entradas
- Backlog priorizado.
- Entorno y CI listos.

### Actividades clave
- Desarrollar por historias priorizadas.
- Crear PRs pequeñas y revisables.
- Mantener integración frecuente con rama principal.
- Actualizar documentación técnica de forma continua.

### Entregables mínimos
- Código por funcionalidad con pruebas asociadas cuando aplique.
- PRs con checklist de calidad, seguridad y mantenibilidad.
- Cambios documentados en README/API/ADRs según impacto.

### Gate de salida
- Criterios de aceptación cumplidos.
- PR aprobada según política del equipo.
- CI en verde y sin regresiones conocidas.

### Indicadores recomendados
- Tamaño medio de PR.
- Tiempo medio de revisión.
- Defectos encontrados después de merge.

### Riesgos comunes y mitigación
- Riesgo: PRs demasiado grandes. Mitigación: dividir por valor funcional.
- Riesgo: documentación desactualizada. Mitigación: regla de PR: código + docs.

## 8. Pruebas y aseguramiento de calidad (QA)
### Objetivo
Verificar que el sistema cumple requisitos funcionales y no funcionales antes de release.

### Entradas
- Funcionalidades implementadas.
- Criterios de aceptación y plan de pruebas.

### Actividades clave
- Ejecutar pruebas unitarias, integración y E2E según criticidad.
- Ejecutar pruebas exploratorias y de regresión.
- Validar seguridad (OWASP top risks, permisos, gestión de errores).
- Validar accesibilidad básica y rendimiento esperado.
- Verificar restauración de backups y pruebas de recuperación en escenarios críticos.

### Entregables mínimos
- Plan de pruebas y cobertura esperada por nivel.
- Evidencia de ejecución (reportes automáticos y manuales).
- Registro de bugs con severidad y estado.
- Acta de UAT o validación de negocio.
- Evidencia de validación de recuperación para componentes críticos.

### Gate de salida
- Cero bloqueantes abiertos para release.
- Cobertura y evidencias dentro de umbral acordado.
- Aprobación de negocio para funcionalidades comprometidas.

### Indicadores recomendados
- Densidad de defectos por módulo.
- Defect leakage (bugs detectados en producción vs QA).
- Tasa de éxito de pruebas automatizadas.

### Riesgos comunes y mitigación
- Riesgo: QA tardío. Mitigación: shift-left testing.
- Riesgo: cobertura engañosa. Mitigación: medir riesgo cubierto, no solo porcentaje.

## 9. Despliegue (release)
### Objetivo
Publicar software de forma controlada, trazable y reversible.

### Entradas
- Build candidata aprobada.
- Checklist de release y plan de rollback.

### Actividades clave
- Versionado y release notes.
- Validación en staging.
- Ejecución de migraciones de datos controladas.
- Despliegue a producción con estrategia segura (rolling, blue-green o canary según contexto).
- Verificación post-deploy (smoke tests y monitorización inicial).

### Entregables mínimos
- Release notes.
- Evidencia de aprobación de release.
- Checklist de despliegue completada.
- Plan de rollback probado o simulado.

### Gate de salida
- Staging validado.
- Backups disponibles y restauración verificada.
- Smoke tests en producción correctos.
- Plan de comunicación de release y ventana de despliegue definidos.

### Indicadores recomendados
- Frecuencia de despliegue.
- Tasa de fallo en despliegue.
- MTTR (tiempo medio de recuperación ante incidencia post-release).

### Riesgos comunes y mitigación
- Riesgo: despliegue irreversible. Mitigación: rollback operativo antes de publicar.
- Riesgo: migraciones destructivas. Mitigación: migraciones idempotentes y compatibilidad hacia atrás.

## 10. Operación y mantenimiento
### Objetivo
Mantener estabilidad, seguridad, rendimiento y evolución del sistema en producción.

### Entradas
- Sistema en producción.
- Objetivos de servicio (SLO/SLI) definidos.

### Actividades clave
- Monitorizar disponibilidad, latencia, errores y consumo.
- Gestionar incidencias con severidades y runbooks.
- Aplicar parches de seguridad y actualización de dependencias.
- Gestionar deuda técnica y mejoras evolutivas.
- Ejecutar retrospectivas operativas (post-mortem sin culpables).
- Ejecutar simulacros periódicos de recuperación ante desastre (DR).

### Entregables mínimos
- Dashboard de observabilidad y alertas.
- Registro de incidentes y acciones correctivas/preventivas.
- Plan de mantenimiento y calendario de revisión.
- Backlog continuo de mejoras basado en datos.
- Runbooks operativos y evidencias de simulacros DR.

### Gate de salida
- Sistema monitorizado con alertas accionables.
- Backups verificados con pruebas periódicas de restauración.
- Proceso de respuesta a incidentes definido y practicado.

### Indicadores recomendados
- Disponibilidad del servicio.
- MTTD y MTTR.
- Vulnerabilidades abiertas por severidad.

### Riesgos comunes y mitigación
- Riesgo: operar a ciegas. Mitigación: alertas por SLI, no solo por infraestructura.
- Riesgo: reincidencia de incidentes. Mitigación: post-mortem y acciones preventivas con dueño y fecha.

## 11. Anexos operativos
### 11.1. Checklist rápido de entregables por fase
- Descubrimiento: visión, alcance, métricas de éxito, riesgos iniciales.
- Requisitos: RF/RNF, actores, casos de uso, criterios de aceptación, trazabilidad.
- Diseño: arquitectura, ADR, E/R, contrato API, diseño de seguridad.
- Planificación: backlog priorizado, MVP, roadmap, DoR/DoD.
- Entorno: repo, CI, entornos, secretos, plantillas de PR/issue.
- Implementación: código, PR revisadas, pruebas y documentación actualizada.
- QA: plan de pruebas, evidencias, bugs gestionados, UAT.
- Despliegue: release notes, checklist, rollback, validación post-release.
- Operación: observabilidad, backups verificados, gestión de incidentes, mejora continua.

### 11.2. Plantilla de caso de uso
- Nombre:
- Actor principal:
- Precondiciones:
- Disparador:
- Flujo principal:
- Flujos alternativos:
- Postcondiciones:
- Reglas de negocio:
- Criterios de aceptación:

### 11.3. Plantilla mínima de ADR
- Título de decisión.
- Contexto y problema.
- Opciones evaluadas.
- Decisión tomada.
- Consecuencias positivas y negativas.
- Fecha y responsables.

### 11.4. Plantilla mínima de release notes
- Versión y fecha.
- Cambios funcionales.
- Cambios técnicos relevantes.
- Migraciones y acciones requeridas.
- Riesgos conocidos.
- Plan de rollback.

### 11.5. Matriz de riesgos (escala recomendada)
| Probabilidad | Impacto | Nivel | Acción |
| --- | --- | --- | --- |
| Baja | Baja | Bajo | Monitorizar |
| Media | Media | Medio | Mitigar en plan |
| Alta | Alta | Alto | Mitigación obligatoria antes de gate |
| Alta | Crítico | Crítico | No avanzar sin plan aprobado |

### 11.6. KPIs globales recomendados
- Lead time de cambio.
- Frecuencia de despliegue.
- Tasa de fallo de cambios.
- MTTR.
- Defect leakage.
- Cumplimiento de SLO.

### 11.7. Umbrales mínimos obligatorios por gate
| Área | Umbral mínimo recomendado | Excepción permitida |
| --- | --- | --- |
| CI en rama principal | 100% checks obligatorios en verde | No |
| Vulnerabilidades | 0 críticas y 0 altas sin mitigación aprobada | Solo con aceptación formal de riesgo |
| Bugs para release | 0 bloqueantes y 0 críticos abiertos | No |
| Trazabilidad | 100% historias de release con criterio de aceptación y evidencia de prueba | No |
| Rollback | Procedimiento probado o simulado para la versión candidata | No |
| Backups | Restauración verificada en ventana definida | No |

### 11.8. Matriz de severidad de incidentes y objetivo de respuesta
| Severidad | Criterio orientativo | Tiempo de respuesta | Objetivo de recuperación |
| --- | --- | --- | --- |
| Sev-1 | Caída total o impacto grave de seguridad | <= 15 min | <= 4 h |
| Sev-2 | Degradación severa con alto impacto de usuario | <= 30 min | <= 8 h |
| Sev-3 | Impacto parcial con workaround disponible | <= 4 h | <= 3 días hábiles |
| Sev-4 | Incidencia menor o mejora operativa | <= 1 día hábil | Según planificación |

### 11.9. Política de gestión de cambios (operativa)
- Cambio normal: evaluación de impacto + aprobación PO/PM + ejecución en ciclo planificado.
- Cambio urgente: aprobación rápida con justificación de negocio y revisión técnica mínima.
- Cambio de emergencia: ejecución inmediata para restaurar servicio, con post-mortem obligatorio.
- Todo cambio debe dejar rastro en issue, PR, release notes y, si aplica, ADR.

### 11.10. Checklist de seguridad y privacidad pre-release
- No hay secretos en código, historial Git ni artefactos de build.
- Control de acceso revisado por rol y principio de menor privilegio.
- Dependencias escaneadas y vulnerabilidades críticas/altas resueltas o mitigadas.
- Logs y auditoría activos para eventos relevantes.
- Datos personales tratados conforme normativa aplicable y minimización de datos.
- Política de retención y borrado definida para datos sensibles.

### 11.11. Plantilla de post-mortem de incidente
- Resumen ejecutivo del incidente.
- Línea temporal de eventos.
- Impacto técnico y de negocio.
- Causa raíz (5-Whys u otro método).
- Acciones correctivas y preventivas con responsable y fecha.
- Lecciones aprendidas y cambios en runbooks/alertas.

## 12. Conclusión
Un proceso profesional no consiste en "hacer tareas", sino en gestionar incertidumbre de forma explícita para entregar valor con calidad. La combinación de entregables mínimos, gates objetivos, trazabilidad y métricas operativas convierte el proyecto en un sistema predecible, mantenible y escalable.
