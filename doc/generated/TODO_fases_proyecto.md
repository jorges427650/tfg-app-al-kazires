<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/generated/TODO_fases_proyecto.md
Modulo principal: doc/generated
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con todo fases proyecto.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- ToDo de Ejecucion del Proyecto (Desde Cero)
- Coordinacion
- Tablero de fases
- Fase 0. Arranque inicial
- Tareas
- Gate de salida
- Evidencias
- Notas
- Fase 1. Descubrimiento y definición del problema
- Fase 2. Análisis de requisitos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# ToDo de Ejecucion del Proyecto (Desde Cero)

<!-- AUTO-GENERADO: editar doc/project_state.yaml y ejecutar doc/scripts/generate-docs.mjs -->

**Proyecto:** Al-Kazires-App
**Fecha de inicio:** 2026-03-04
**Estado global:** 48% (fase 1 cerrada + fase 2 en revision de cierre + fases 3, 4, 5 y 6 en curso (auth base desplegado y validado en produccion; segunda pasada de seguridad del auth aplicada; reset pendiente de validacion E2E final; dbmate preparado en local; antes del cierre hay que rotar la password MySQL temporal, desactivar Remote MySQL y retirar el logging SMTP temporal))
**Documento de referencia:** `doc/referencias/documentacion_proceso_desarrollo_software_profesional.md`

**Vista visual recomendada:** `TODO_fases_proyecto_visual.html`

## Coordinacion
- Canal oficial: este chat
- Cadencia: diaria, en cada conversación

## Tablero de fases
| Fase | Estado | Fecha inicio | Fecha fin | Responsable | Gate |
| --- | --- | --- | --- | --- | --- |
| 0. Arranque inicial | COMPLETADO | 2026-03-04 | 2026-03-04 | Jorge + Codex | COMPLETADO |
| 1. Descubrimiento y definición del problema | COMPLETADO | 2026-03-04 | 2026-03-04 | Jorge + Codex | COMPLETADO |
| 2. Análisis de requisitos | EN_CURSO | 2026-03-04 | - | Jorge + Codex | PARCIAL |
| 3. Diseño del sistema | EN_CURSO | 2026-03-05 | - | Jorge + Codex | PARCIAL |
| 4. Planificación y gestión | EN_CURSO | 2026-03-04 | - | Jorge + Codex | PARCIAL |
| 5. Preparación de entorno (repo, CI/CD, secretos) | EN_CURSO | 2026-03-06 | - | Jorge + Codex | PARCIAL |
| 6. Implementación | EN_CURSO | 2026-03-06 | - | Jorge + Codex | PARCIAL |
| 7. QA y aseguramiento de calidad | PENDIENTE | - | - | - | - |
| 8. Despliegue (release) | PENDIENTE | - | - | - | - |
| 9. Operación y mantenimiento | PENDIENTE | - | - | - | - |

## Fase 0. Arranque inicial
### Tareas
- [x] Definir nombre, objetivo y alcance inicial del proyecto.
- [x] Confirmar responsables y roles mínimos (PO, Dev, QA, DevOps).
- [x] Crear estructura de carpetas base en el repositorio.
- [x] Crear este ToDo como tablero oficial de seguimiento.
- [x] Definir canal de comunicación y cadencia de seguimiento.

### Gate de salida
- [x] Alcance inicial documentado.
- [x] Responsables asignados.
- [x] Repositorio listo para iniciar fase 1.

### Evidencias
- doc/generated/TODO_fases_proyecto.md
- doc/generated/TODO_fases_proyecto_visual.html

### Notas
- Roles confirmados: PO/Dev/QA/DevOps = Jorge + Codex.
- Canal oficial: este chat.
- Cadencia: diaria, en cada conversación.

## Fase 1. Descubrimiento y definición del problema
### Tareas
- [x] Entrevistar stakeholders clave.
- [x] Documentar problema principal y propuesta de valor.
- [x] Definir in-scope y out-of-scope.
- [x] Definir métricas de éxito de alto nivel.
- [x] Registrar riesgos iniciales y dependencias externas.

### Gate de salida
- [x] Visión aprobada por stakeholder principal.
- [x] Alcance confirmado por escrito.
- [x] Riesgos críticos con mitigación inicial.

### Evidencias
- doc/v1/01_descubrimiento/fase_1_vision_inicial.md
- doc/v1/01_descubrimiento/fase_1_registro_riesgos_inicial.md

### Notas
- Flujo cerrado: check-in -> stand by -> confirmación -> asignación de coins.
- Confirmación de stand by por coordinador de sección/coordinador de grupo/admin.
- Correcciones excepcionales fuera de flujo: solo admin.
- SLA de resolución de stand by: 48h tras la actividad.
- Ventana de check-in: desde inicio hasta fin de evento.
- PIN: 5 intentos fallidos por usuario/evento antes de bloqueo.
- Fecha objetivo v1: 2026-05-31.
- Objetivo de asistencia 35%: 2027-05-31.
- Vision y alcance aprobados formalmente por stakeholder.

## Fase 2. Análisis de requisitos
### Tareas
- [x] Redactar RF (requisitos funcionales).
- [x] Redactar RNF (seguridad, rendimiento, disponibilidad, accesibilidad).
- [x] Definir actores, permisos y reglas de negocio.
- [x] Definir casos de uso y criterios de aceptación.
- [x] Crear matriz de trazabilidad requisito -> implementación -> prueba.

### Gate de salida
- [x] Requisitos sin contradicciones críticas.
- [x] Criterios de aceptación definidos para alcance vigente.
- [x] Trazabilidad mínima completa para funcionalidades prioritarias.

### Evidencias
- doc/v1/02_requisitos/fase_2_requisitos_v1.md
- doc/v1/02_requisitos/fase_2_modelo_asistencia.md
- doc/v1/02_requisitos/fase_2_modelo_merch.md
- doc/v1/02_requisitos/fase_2_modelo_datos_erd.md
- doc/v1/02_requisitos/fase_2_matriz_rbac.md
- doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md
- doc/v1/02_requisitos/fase_2_tabla_coins_v1.md
- doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md
- doc/v1/02_requisitos/fase_2_validacion_modelo_asistencia.md

### Notas
- Borrador inicial de requisitos v1 creado.
- Incluye RF, RNF, roles, reglas de negocio, casos de uso y matriz inicial.
- Modelos estructurales creados: asistencia, merch, datos (ERD), RBAC, coins y SLA.
- Checklist de asistencia actualizado a modelo `NO_ASISTE` y regularizacion admin.
- Requisitos reabiertos por cambios en auth/legal y economia de coins.
- Trazabilidad RF-01..RF-30 validada funcionalmente; cierre formal de Fase 2 pendiente.

## Fase 3. Diseño del sistema
### Tareas
- [x] Definir arquitectura y módulos.
- [x] Registrar decisiones técnicas en ADR.
- [x] Diseñar modelo de datos (E/R + diccionario).
- [x] Cerrar integracion en misma app Node.js (sin API separada) conectada a MySQL Hostinger.
- [x] Definir diseño de seguridad (auth, authz, sesión, auditoría).
- [x] Validar prototipos de flujos críticos.

### Gate de salida
- [ ] Arquitectura validada frente a RNF.
- [x] Modelo de datos e interfaces de aplicacion revisados.
- [ ] Riesgos técnicos críticos mitigados o planificados.
- [ ] Flujos críticos validados.

### Evidencias
- doc/v1/03_diseno/fase_3_arquitectura_v1.md
- doc/v1/03_diseno/fase_3_matriz_actor_uc.md
- doc/v1/03_diseno/fase_3_casos_uso_detallados.md
- doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md
- doc/v1/03_diseno/ux/fase_3_wireframes_v1.md
- doc/v1/03_diseno/ux/fase_3_guia_marca_ui_v1.md
- doc/v1/02_requisitos/fase_2_modelo_datos_erd.md

### Notas
- Diseño funcional y técnico inicial documentado.
- Incluye arquitectura, actores vs casos de uso, UC detallados, auth/autorización y wireframes.
- MySQL Hostinger fijado como motor de datos principal para v1.
- Integracion cerrada: misma app Node.js en Hostinger (sin API separada).
- ADR-001 y ADR-002 registrados; sesiones/cookies aceptadas.
- Express elegido como framework HTTP base.
- Frontend v1 fijado como React SPA instalable, con paneles internos por rol dentro de la misma app.
- Guia de marca/UI anadida con base en logo y presencia publica del grupo.
- Migraciones SQL elegidas con `dbmate` y jobs SLA resueltos con Hostinger Cron Job.
- Pendiente documentar rollback operativo de BD y probar restauracion real.

## Fase 4. Planificación y gestión
### Tareas
- [x] Crear backlog priorizado (épicas, historias, tareas).
- [x] Estimar esfuerzo y dependencias.
- [x] Definir MVP y roadmap.
- [x] Acordar DoR/DoD.
- [ ] Definir política de cambios (normal, urgente, emergencia).

### Gate de salida
- [x] Backlog listo para ejecución.
- [ ] MVP viable con capacidad real.
- [x] Riesgos de planificación visibles y con dueño.

### Evidencias
- doc/v1/04_planificacion/backlog_v1_rf01_rf30.md
- doc/v1/04_planificacion/plan_sprints_v1.md

### Notas
- Backlog derivado desde RF-01..RF-30.
- Priorizacion por epicas, historias, dependencias y splits S1..S4.
- Plan de sprints v1 con fechas propuesto hasta release.
- DoR y DoD base acordados para iniciar implementacion.
- Pendiente validar capacidad real por sprint.

## Fase 5. Preparación de entorno (repo, CI/CD, secretos)
### Tareas
- [ ] Configurar ramas protegidas y política de PR.
- [ ] Configurar pipeline CI (lint, test, build, seguridad).
- [x] Definir y documentar entornos dev/staging/prod.
- [x] Configurar política de secretos y variables.
- [ ] Generar SBOM y política de dependencias.
- [x] Verificar onboarding limpio siguiendo README.

### Gate de salida
- [ ] CI en verde en rama `production`.
- [x] Entorno reproducible.
- [x] Secretos fuera de repositorio.

### Evidencias
- README.md
- apps/web/package.json
- apps/web/package-lock.json
- apps/web/db/README.md
- apps/web/db/migrations/20260320010000_auth_schema.sql
- apps/web/db/migrations/20260320010100_auth_seed_catalogs.sql
- apps/web/scripts/dbmate.js
- apps/web/vite.config.js
- apps/web/server.js
- apps/web/src/app/router.jsx
- doc/v1/03_diseno/fase_3_arquitectura_v1.md
- doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md

### Notas
- Rama local alineada con `production` y tracking remoto actualizado.
- Estructura fisica del repo alineada con la restriccion real de Hostinger: `apps/web`.
- Build cliente y runtime Express quedan acoplados al preset `Express` con entrada `server.js`.
- Base de migraciones `dbmate` preparada en local para empezar a sacar el esquema fuera del runtime.
- Persisten pendientes de CI, proteccion de ramas y politica de dependencias.

## Fase 6. Implementación
### Tareas
- [ ] Implementar historias priorizadas.
- [ ] Crear PRs pequeñas con checklist.
- [ ] Añadir/actualizar pruebas por cambio.
- [ ] Mantener trazabilidad requisito -> PR -> prueba.
- [ ] Actualizar documentación técnica en cada entrega.

### Gate de salida
- [ ] Criterios de aceptación cumplidos.
- [ ] PR aprobadas según política.
- [ ] CI verde y sin regresiones conocidas.

### Evidencias
- apps/web/server/auth/emailVerificationSchema.js
- apps/web/server/auth/emailVerificationRepository.js
- apps/web/server/auth/emailVerificationRoutes.js
- apps/web/server/auth/authSessionRepository.js
- apps/web/server/auth/authSessionRoutes.js
- apps/web/server/auth/policyAcceptanceRepository.js
- apps/web/server/notifications/emailSender.js
- apps/web/src/auth/pages/AuthPage.jsx
- apps/web/src/auth/components/SignupStoryForm.jsx
- apps/web/src/auth/components/VerifySignupPinForm.jsx
- apps/web/src/auth/context/AuthContext.jsx
- apps/web/src/workspace/pages/AdminPanelPage.jsx
- apps/web/scripts/bootstrap-admin.js
- doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md
- doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md
- doc/security/security_best_practices_report.md
- doc/internal/05_handoff_2026-03-19.md

### Notas
- Primera implantacion UI iniciada con enfoque auth-first.
- La SPA redirige a `/acceso` cuando no existe sesion valida.
- Pantalla de auth implementada con flujos visibles de login, alta por PIN, verificacion de correo, recuperacion real por email y legal.
- El flujo principal de alta ya no usa aprobacion admin general; valida correo `@al-kazires.org` mediante PIN temporal.
- La verificacion correcta crea o reactiva usuario, asigna `SCOUTER`, registra aceptaciones legales y abre sesion.
- Login real por email/password conectado a backend, cookie HTTP-only y persistencia de sesiones en base de datos.
- El reset por email ya genera enlaces temporales de un solo uso, revoca enlaces previos, invalida sesiones anteriores y abre sesion al completar el cambio.
- Auth base ya esta desplegado y validado en produccion para alta por PIN, login y cuenta admin tecnica.
- SMTP real configurado en Hostinger para `app@al-kazires.org`.
- La cuenta `app@al-kazires.org` esta activa como `ADMIN` + `SCOUTER`.
- Se mantiene un flujo admin/manual legacy para solicitudes excepcionales y gestion de roles.
- Existe script de bootstrap controlado para crear el primer admin sin exponer una ruta publica.
- Base de migraciones `dbmate` preparada en local; el bootstrap runtime del esquema sigue temporalmente activo.
- Pendiente validar end-to-end final del reset y decidir el cierre de recovery/MFA para la v1 final.
- Google OAuth queda descartado del flujo base mientras el acceso siga limitado a correos `@al-kazires.org`.
- Existe trabajo local no consolidado sobre onboarding del alta (cumpleanos, foto opcional con cropper y refinado visual de auth) que aun no debe asumirse desplegado.
- La segunda pasada de seguridad del auth ya corrigio enumeracion en signup, exposicion de `activationPath` y limpieza/no-store de tokens en activacion/reset.
- Siguen pendientes de seguridad estructural: migraciones fuera del runtime, MFA y revisar la cadena PWA.

## Fase 7. QA y aseguramiento de calidad
### Tareas
- [ ] Ejecutar pruebas unitarias/integración/E2E según criticidad.
- [ ] Ejecutar pruebas manuales de flujos críticos.
- [ ] Validar seguridad y permisos.
- [ ] Validar accesibilidad básica.
- [ ] Validar rendimiento mínimo esperado.
- [ ] Probar restauración de backups en alcance crítico.

### Gate de salida
- [ ] 0 bugs bloqueantes y críticos abiertos.
- [ ] Evidencia de pruebas suficiente según umbrales.
- [ ] UAT/validación de negocio aprobada.

### Evidencias
- (sin evidencias todavia)

### Notas
- (sin notas)

## Fase 8. Despliegue (release)
### Tareas
- [ ] Preparar versión y release notes.
- [ ] Validar staging.
- [ ] Ejecutar migraciones controladas.
- [ ] Definir ventana y comunicación de release.
- [ ] Desplegar con estrategia segura.
- [ ] Ejecutar smoke tests post-deploy.
- [ ] Confirmar plan de rollback operativo.

### Gate de salida
- [ ] Staging aprobado.
- [ ] Backups y restauración verificados.
- [ ] Producción estable tras smoke tests.

### Evidencias
- (sin evidencias todavia)

### Notas
- (sin notas)

## Fase 9. Operación y mantenimiento
### Tareas
- [ ] Configurar dashboards y alertas accionables.
- [ ] Definir severidades y runbooks de incidente.
- [ ] Registrar incidentes y post-mortems.
- [ ] Planificar actualizaciones de seguridad/dependencias.
- [ ] Ejecutar simulacros DR periódicos.
- [ ] Alimentar backlog de mejora continua con métricas.

### Gate de salida
- [ ] SLO/SLI monitorizados.
- [ ] Backups con pruebas de restauración periódicas.
- [ ] Proceso de respuesta a incidentes practicado.

### Evidencias
- (sin evidencias todavia)

### Notas
- (sin notas)

## Revision diaria (cada conversacion)
- [ ] Estado global actualizado.
- [ ] Riesgos abiertos revisados.
- [ ] Bloqueos escalados.
- [ ] Próxima fase definida.

## Proximas acciones
- [x] 1) Cerrar SLA de resolución de asistencias en stand by (resuelto: 48h post-actividad).
- [x] 2) Aprobar formalmente visión y alcance de fase 1.
- [x] 3) Iniciar Fase 2 (requisitos) con plantilla RF/RNF.
- [x] 4) Cerrar borrador de requisitos v1 con tabla de coins y alertas de SLA.
- [ ] 5) Cerrar formalmente Fase 2 con matriz de trazabilidad RF-01..RF-30.
- [ ] 6) Validar con stakeholders los 6 modelos de fase 2 y ajustar decisiones finales.
- [x] 7) Cerrar validacion base del modelo de asistencia (preguntas 1..5).
- [x] 8) Cerrar validacion del modelo de asistencia (checklist V-01..V-11).
- [x] 9) Derivar backlog de implementacion (epicas e historias) desde RF-01..RF-30.
- [x] 10) Documentar diseño v1 (arquitectura, UC detallados, auth, wireframes).
- [x] 11) Definir plan de sprints v1 con calendario base.
- [ ] 12) Recerrar Fase 2 tras validar cambios de auth/legal/coins/perfil y trazabilidad RF-20..RF-30.
- [x] 13) Acordar DoR/DoD para inicio de implementacion.
- [ ] 14) Planificar Sprint S1 con capacidad real y fecha objetivo.
- [x] 15) Cerrar integracion frontend-backend en misma app Node.js (sin API separada).
- [x] 16) Registrar ADR-001 y ADR-002 del stack y sesion.
- [x] 17) Iniciar Fase 5: entorno, ramas y CI base.
- [x] 18) Generar esqueleto tecnico base `React + Vite + Express` en `apps/web`.
- [x] 19) Conectar el alta autonoma por PIN al correo del grupo con backend real y persistencia en MySQL.
- [x] 20) Cerrar la documentacion v1 y de seguimiento con el modelo real de auth (PIN + password + legal).
- [ ] 21) Consolidar los cambios locales pendientes de la rama de trabajo actual.
- [ ] 22) Cerrar la segunda pasada de seguridad y desplegar endurecimientos pendientes.
- [x] 23) Configurar SMTP real y validar end-to-end el alta por PIN del correo del grupo en produccion.
- [ ] 24) Validar end-to-end el reset por correo en produccion y retirar el logging SMTP temporal.
- [x] 25) Corregir hallazgos de seguridad abiertos del auth actual (`activationPath`, tokens en URL y enumeracion de signup).
- [ ] 26) Pasar el bootstrap del esquema auth a migraciones formales con `dbmate`.
- [ ] 27) Decidir si el flujo legacy `registration_requests` se mantiene o se elimina.
- [ ] 28) Rotar la password MySQL temporal y desactivar `Remote MySQL` al cerrar esta etapa.

_Generado el 2026-04-10T20:36:29.591Z._
