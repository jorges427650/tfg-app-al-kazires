<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/CHANGELOG_DOCS.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con changelog docs.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Changelog de documentacion
- 2026-04-10 (documentacion externa completa y alineada al estado real)
- Added
- Changed
- 2026-03-20 (realineacion documental con auth ya desplegado)
- 2026-03-19 (cierre de contexto y handoff documental)
- 2026-03-12 (realineacion documental del auth actual)
- 2026-03-12 (documentacion interna completa del codigo)
- 2026-03-12 (alineacion del modelo auth implementado)
- 2026-03-12 (borradores legales detallados)
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Changelog de documentacion

Este archivo registra cambios relevantes en la estructura y contenido de `doc/`.

## 2026-04-29 (documentacion interna alineada al codigo actual)

### Changed
- `doc/internal/README.md` y `00_mapa_general_codigo.md` actualizados como entrada viva de arquitectura.
- `doc/internal/01_frontend_modulos_y_ficheros.md` y `02_backend_modulos_y_ficheros.md` alineados con notificaciones, pedidos, wallet, service worker, CSS modular y shared UI.
- `doc/internal/03_flujos_clave.md`, `04_inventario_tecnico.md`, `06_onboarding_30_min.md` y `07_runtime_y_datos.md` reescritos para reflejar el estado actual de eventos, merch, pedidos, push, SSE, runtime y datos.
- `doc/internal/09_contratos_internos.md` consolidado como contrato de roles, pedidos, coins, eventos/PIN, notificaciones, arquitectura y despliegue.
- `doc/README.md` y `apps/web/db/README.md` actualizados para explicar la documentacion viva y el estado real de migraciones.

## 2026-04-10 (documentacion externa completa y alineada al estado real)

### Added
- `doc/external/README.md` como nuevo portal de documentacion externa actual.
- `doc/external/01_resumen_estado_actual.md` con resumen ejecutivo, alcance real y estado de prebeta.
- `doc/external/02_producto_funcionalidades.md` con modulos, funcionalidades y flujos funcionales.
- `doc/external/03_arquitectura_despliegue.md` con arquitectura real, integraciones y despliegue.
- `doc/external/04_modelo_datos_erd.md` con modelo de datos, ERD y esquemas de dominio.
- `doc/external/05_seguridad_operacion_calidad.md` con seguridad, operacion y calidad actuales.
- `doc/external/06_roadmap_pendientes.md` con implementaciones realizadas, deuda y roadmap.

### Changed
- `README.md` y `doc/README.md` actualizados para enlazar la nueva documentacion externa actual.
- `doc/v1/README.md` actualizado para dejar `v1/` como historico funcional y no como punto de entrada principal al estado actual.
- Regeneradas las cabeceras tecnicas de fichero para incorporar la nueva documentacion y mantener homogeneidad interna.

## 2026-03-20 (realineacion documental con auth ya desplegado)

### Changed
- `README.md` actualizado para reflejar que el auth base ya incluye reset por email y que `dbmate` esta preparado en local aunque el bootstrap runtime siga activo.
- `doc/internal/05_handoff_2026-03-19.md` refrescado con el estado real de produccion tras cerrar auth, SMTP y MySQL en Hostinger.
- `doc/project_state.yaml` actualizado con:
  - auth base validado en produccion,
  - SMTP real configurado,
  - admin tecnico activo,
  - `dbmate` preparado en local,
  - nuevos siguientes pasos sobre reset, seguridad y cierre operativo.
- `doc/security/security_best_practices_report.md` ajustado para reflejar los hallazgos abiertos reales de hoy: `activationPath`, tokens en URL y enumeracion en signup.
- `doc/internal/01_frontend_modulos_y_ficheros.md`, `doc/internal/02_backend_modulos_y_ficheros.md`, `doc/internal/03_flujos_clave.md` y `doc/internal/04_inventario_tecnico.md` alineados con reset real, helpers nuevos de auth, catalogo compartido de secciones y preparacion de `dbmate`.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` y `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md` sincronizados con el estado actual del auth y del esquema.

## 2026-03-19 (cierre de contexto y handoff documental)

### Added
- `doc/internal/05_handoff_2026-03-19.md` con el punto de reentrada recomendado para abrir un chat nuevo sin perder el estado real del repo, la rama activa y los frentes pendientes.

### Changed
- `doc/project_state.yaml` actualizado para reflejar que el auth base esta implantado, que Google OAuth queda fuera del flujo base y que los siguientes pasos se centran en consolidacion, seguridad, SMTP y migraciones.
- `doc/README.md` y `doc/internal/README.md` actualizados para incluir el handoff y la carpeta `doc/security/`.
- `doc/v1/03_diseno/ux/fase_3_wireframes_v1.md` actualizado para que la pantalla de acceso ya no muestre Google y refleje el flujo real de crear cuenta.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` ajustado para dejar Google OAuth explicitamente fuera del flujo base actual.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html` tras actualizar el tracker oficial.

## 2026-03-12 (realineacion documental del auth actual)

### Changed
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` reescrito para reflejar el modelo real: correo del grupo + PIN + contrasena + sesion cookie-based.
- `doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md` actualizado para sustituir el modelo anterior de access/refresh por la sesion real implementada.
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` alineado al alta autonoma por PIN y al caracter legacy del flujo manual admin.
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md` ajustada a permisos reales de signup, login, roles y flujo manual excepcional.
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md`, `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md` y `doc/v1/04_planificacion/plan_sprints_v1.md` actualizados para reflejar el auth actual y los diferidos.
- `doc/v1/03_diseno/fase_3_casos_uso_detallados.md` y `doc/v1/03_diseno/fase_3_matriz_actor_uc.md` realineados al alta por PIN y a las altas manuales excepcionales.
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` y `doc/v1/03_diseno/fase_3_evaluacion_better_auth_v1.md` ajustados para distinguir entre flujo actual y piezas diferidas.
- `doc/legal/*` y `doc/project_state.yaml` revisados para reflejar que el acceso base es con correo del grupo, PIN y contrasena.

## 2026-03-12 (documentacion interna completa del codigo)

### Added
- `doc/internal/README.md` como indice de documentacion interna del codigo.
- `doc/internal/00_mapa_general_codigo.md` con la arquitectura real de `apps/web` y relaciones entre capas.
- `doc/internal/01_frontend_modulos_y_ficheros.md` con descripcion detallada de dominios, paginas, componentes y helpers de frontend.
- `doc/internal/02_backend_modulos_y_ficheros.md` con descripcion detallada de config, seguridad, notificaciones, auth y scripts operativos.
- `doc/internal/03_flujos_clave.md` con los recorridos reales de arranque, login, alta por PIN, activacion, sesion y panel admin legacy.
- `doc/internal/04_inventario_tecnico.md` con indice rapido de ficheros y piezas sensibles.

### Changed
- `doc/README.md` y `README.md` actualizados para enlazar la nueva documentacion interna.

## 2026-03-12 (alineacion del modelo auth implementado)

### Added
- `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md` con la foto fiel del esquema auth realmente implementado en v1.

### Changed
- `doc/v1/README.md` y `doc/README.md` actualizados para enlazar el modelo auth implementado.

## 2026-03-12 (borradores legales detallados)

### Added
- `doc/legal/README.md` como indice de documentacion legal de la app.
- `doc/legal/politica_de_uso_v1.md` con politica de uso detallada y aterrizada al funcionamiento de la app.
- `doc/legal/terminos_de_uso_v1.md` con terminos de uso detallados para acceso, cuentas, roles, coins, merch y limites de responsabilidad.
- `doc/legal/politica_privacidad_y_proteccion_datos_v1.md` con borrador detallado de privacidad y proteccion de datos alineado con `RGPD`, `LOPDGDD` y `LSSI-CE`.
- `doc/legal/checklist_validacion_juridica.md` con checklist de datos y decisiones pendientes antes de publicacion definitiva.

### Changed
- `README.md` y `doc/README.md` actualizados para enlazar la nueva documentacion legal.

## 2026-03-11 (panel admin inicial de solicitudes)

### Changed
- `README.md` ampliado para indicar que la cola admin de solicitudes se usa en desarrollo y queda bloqueada en `production` hasta tener auth admin real.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` actualizado con el estado del primer panel admin de revision de altas.
- `doc/project_state.yaml` actualizado con nuevas evidencias de fase 6 sobre el panel admin y su restriccion en `production`.

## 2026-03-11 (aprobacion y rechazo inicial de altas)

### Changed
- `README.md` ampliado para reflejar que la revision admin ya permite aprobar/rechazar solicitudes en desarrollo.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` actualizado con el bootstrap temporal de `users`, `roles`, `user_roles` y la aprobacion inicial con rol base `SCOUTER`.
- `doc/project_state.yaml` actualizado con nuevas evidencias y notas de fase 6 sobre aprobacion/rechazo y asignacion inicial de roles.

## 2026-03-11 (login real y activacion inicial)

### Changed
- `README.md` ampliado con login real por password, ruta de activacion inicial y script `bootstrap:admin`.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` actualizado con sesiones reales en `user_sessions`, activacion `/activar/:token` y bootstrap admin controlado.
- `doc/project_state.yaml` actualizado con nuevas evidencias y notas de fase 6 sobre login real, sesion HTTP-only y activacion por token.

## 2026-03-11 (registro inicial de solicitud de alta)

### Changed
- `README.md` actualizado para reflejar que la solicitud de alta publica ya usa `POST /auth/register-request`.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` ampliado con el estado real de implantacion del flujo de solicitud de alta y la nota temporal sobre autocreacion de tabla pendiente de migracion `dbmate`.
- `doc/project_state.yaml` actualizado con nuevas evidencias y notas de la fase 6 sobre persistencia inicial de `registration_requests`.

## 2026-03-11 (evaluacion Better Auth v1)

### Added
- doc/v1/03_diseno/fase_3_evaluacion_better_auth_v1.md con analisis de encaje, cobertura funcional, gratuidad real y recomendacion de adopcion de Better Auth para v1.

### Changed
- README.md, doc/README.md y doc/v1/README.md actualizados para incluir la evaluacion.
- doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md enlazado a la evaluacion como referencia complementaria.
## 2026-03-06 (adaptacion definitiva a Hostinger apps-web)

### Changed
- `README.md` alineado con la estructura real exigida por Hostinger bajo `apps/web`.
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` corregido para reflejar despliegue real con preset `Express`, raiz `apps/web` y entrada `server.js`.
- `doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md` actualizado para documentar la restriccion de `apps/web` y la build automatica via `postinstall`.
- `doc/project_state.yaml` actualizado con nuevas evidencias y notas de fase 5 sobre `apps/web`.
## 2026-03-06 (estructura tecnica raiz + Hostinger)

### Changed
- `README.md` actualizado con la estructura tecnica final del repositorio y scripts base de ejecucion.
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` cerrado con estructura fisica definitiva en la raiz:
  - `src/` para React/Vite
  - `server/` para Express
  - `public/` para assets y PWA
  - `dist/` para build cliente
- `doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md` ampliado con la configuracion objetivo de Hostinger:
  - directorio raiz `.`
  - rama `production`
  - Node `22.x`
  - build `npm run build`
  - output `dist`
  - runtime `npm start`
- `doc/project_state.yaml` actualizado para abrir formalmente la fase 5 como `EN_CURSO`.
## 2026-03-06 (cierre documental v1 y orden final)

### Changed
- Reorganizada la estructura de v1 para separar tipos documentales:
  - ADRs en `doc/v1/03_diseno/adr/`
  - UX en `doc/v1/03_diseno/ux/`
  - backlog en `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md`
- Actualizados indices (`README.md`, `doc/README.md`, `doc/v1/README.md`) para reflejar la nueva estructura.
- Alineada la documentacion funcional para eliminar restos de `calendario` y `confirmacion previa` no vigentes.
- Refinados requisitos, actor-UC, UC detallados y wireframes para reflejar las paginas reales acordadas.
- `doc/project_state.yaml` ajustado para reflejar coherencia documental y trazabilidad minima validada.

### Added
- `doc/v1/03_diseno/ux/fase_3_guia_marca_ui_v1.md` con direccion visual basada en la marca del grupo.

## 2026-03-05 (normalizacion documental v1)

### Changed
- Renombrado backlog principal a `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md`.
- Actualizados indices (`README.md`, `doc/README.md`, `doc/v1/README.md`) para eliminar referencias antiguas.
- Actualizado `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md` con nueva referencia de backlog.
- Ajustado `doc/v1/02_requisitos/fase_2_requisitos_v1.md` para reflejar cierre parcial previo y estado actual de revision.
- Normalizado `doc/project_state.yaml` a RF-01..RF-30 y checklist V-01..V-11.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Added
- Seccion explicita de Screaming Folder Architecture en `doc/v1/03_diseno/fase_3_arquitectura_v1.md`.

### Notes
- La documentacion de v1 queda alineada con RF-01..RF-30, splits S1..S4 y estructura por dominios.

## 2026-03-05 (detalle funcional eventos y perfil)

### Changed
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` refinado con:
  - home de eventos en formato lista + detalle de evento
  - estados visibles de asistencia en detalle (`TODAVIA_NO`, `STAND_BY`, `NO_ASISTE`, `ASISTIDO`)
  - campos de perfil acordados (nombre, seccion, cumpleanos/edad, anos scouter, anos en grupo, foto, alergias)
- `doc/v1/03_diseno/fase_3_casos_uso_detallados.md` actualizado en UC de eventos/check-in y perfil.
- `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md` ampliado con campos de evento y perfil.
- `doc/v1/03_diseno/fase_3_wireframes_v1.md` actualizado con wireframes de lista de eventos, detalle y perfil.
- `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md` refinado en historias US-01, US-02 y US-27.

## 2026-03-05 (adr y cierre base de planificacion)

### Added
- `doc/v1/03_diseno/adr_001_stack_despliegue_v1.md`
- `doc/v1/03_diseno/adr_002_sesion_tokens_v1.md`

### Changed
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` actualizado con decision de no usar cache dedicada en salida v1 y referencias a ADR.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` alineado con ADR-002 aceptado.
- `doc/v1/03_diseno/fase_3_matriz_actor_uc.md` corregido a "lista y detalle de eventos".
- `doc/v1/04_planificacion/plan_sprints_v1.md` ampliado con DoR y DoD acordados.
- `doc/project_state.yaml` actualizado para reflejar ADR registrados y DoR/DoD acordados.

## 2026-03-05 (cierre operativo adr-001 y refresco UI)

### Changed
- `doc/v1/03_diseno/adr_001_stack_despliegue_v1.md` cerrado con:
  - `dbmate` como herramienta de migraciones SQL
  - `Hostinger Cron Job` custom como mecanismo de jobs/SLA
  - backups diarios confirmados en Hostinger
- `doc/v1/03_diseno/adr_002_sesion_tokens_v1.md` ampliado con nombre de cookie `__Host-akz_rt`.
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` ampliado con estrategia de refresco de estados en UI.
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` ampliado con RNF de revalidacion/polling en vistas criticas.

## 2026-03-06 (express, secretos y baja logica)

### Changed
- `doc/v1/03_diseno/adr_001_stack_despliegue_v1.md` actualizado con:
  - `Express` como framework HTTP base
  - `Node.js 22.x` como version objetivo
  - `APP_URL=https://app.al-kazires.org`
  - path definitivo del cron `POST /internal/cron/sla`
  - gestion de secretos via variables de entorno de Hostinger
  - aclaracion de que `.env` no se despliega dentro de `public_html`
  - nota de que Redis no encaja en el plan actual sin VPS o servicio externo
- `doc/v1/03_diseno/adr_002_sesion_tokens_v1.md` ampliado con politica MFA:
  - `Authenticator` (`TOTP`) preferente
  - `EMAIL_OTP` alternativo
  - obligatorio para `ADMIN`
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` actualizado con `soft delete`, MFA por rol y alergias fuera de v1.
- `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md` actualizado con campos de baja logica y sin alergias en v1.
- `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md` alineado con MFA por rol, baja logica y perfil sin alergias.

## 2026-03-04

### Added
- Carpeta `doc/` como base de documentacion del proyecto.
- Archivo `doc/project_state.yaml` como estado oficial del proyecto.
- Script `doc/scripts/generate-docs.mjs` para generar tablero Markdown y vista HTML.
- Guia de uso `doc/README.md`.

### Changed
- Regenerado `doc/generated/TODO_fases_proyecto.md` desde `project_state.yaml`.
- Regenerado `doc/generated/TODO_fases_proyecto_visual.html` desde `project_state.yaml`.

### Notes
- Flujo funcional definido: `check-in -> stand by -> confirmacion -> coins`.
- Confirmacion de asistencia en stand by por coordinador de seccion, coordinador de grupo o admin.
- Correcciones excepcionales fuera de plazo: solo admin.

## 2026-03-04 (actualizacion funcional)

### Added
- Documento `doc/v1/02_requisitos/fase_2_requisitos_v1.md` con RF, RNF, reglas de negocio, casos de uso y matriz inicial de trazabilidad.

### Changed
- Actualizado `doc/v1/01_descubrimiento/fase_1_vision_inicial.md` con:
  - ventana de check-in inicio-fin del evento
  - limite de 5 intentos de PIN
  - SLA de 48h para resolver `stand by`
- Actualizado `doc/v1/01_descubrimiento/fase_1_registro_riesgos_inicial.md` con mitigaciones concretas (R-006, R-011).
- Actualizado `doc/project_state.yaml`:
  - Fase 2 en `EN_CURSO`
  - evidencias y notas de requisitos
  - acciones siguientes actualizadas
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Progreso global actualizado al 23%.
- Pendientes principales de Fase 2: tabla de coins y alertas operativas del SLA.

## 2026-03-04 (modelos estructurales fase 2)

### Added
- `doc/v1/02_requisitos/fase_2_modelo_asistencia.md`
- `doc/v1/02_requisitos/fase_2_modelo_merch.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md`
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md`
- `doc/v1/02_requisitos/fase_2_tabla_coins_v1.md`
- `doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md`

### Changed
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` ampliado con reglas BR-12..BR-15, RF-15..RF-18 y RNF-09..RNF-10.
- `doc/project_state.yaml` actualizado con nuevos enlaces, evidencias y acciones.
- `doc/README.md` y `README.md` actualizados con referencias a los nuevos artefactos.

### Notes
- Se cubren huecos detectados: modelo de estados, idempotencia de coins, RBAC operativo, ERD, tabla de economia y SLA con escalado.

## 2026-03-04 (reorganizacion estructural v1)

### Added
- `doc/v1/README.md` como indice de documentacion funcional de v1.
- Estructura por carpetas:
  - `doc/v1/01_descubrimiento/`
  - `doc/v1/02_requisitos/`
  - `doc/generated/`
  - `doc/referencias/`

### Changed
- Movidos documentos de fase 1 y fase 2 a rutas `doc/v1/...`.
- Movido documento base del proceso a `doc/referencias/...`.
- Movidos artefactos generados a `doc/generated/...`.
- Actualizado `doc/scripts/generate-docs.mjs` para generar por defecto en `doc/generated/`.
- Actualizados enlaces y evidencias en `doc/project_state.yaml`.
- Actualizados `doc/README.md` y `README.md` con navegacion agrupada por v1.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- La documentacion queda preparada para seguir versionando por release (`v1`, `v2`, ...).

## 2026-03-04 (validacion base asistencia)

### Changed
- Actualizado `doc/v1/02_requisitos/fase_2_validacion_modelo_asistencia.md` con respuestas de cierre (Q1..Q5 = SI).
- Actualizado `doc/project_state.yaml` con estado de validacion base cerrada y siguientes pasos.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Se cierra validacion base de asistencia.
- Queda pendiente cerrar checklist completo V-01..V-10 para dar la validacion final de fase 2.

## 2026-03-04 (cierre validacion asistencia V-01..V-10)

### Changed
- `doc/v1/02_requisitos/fase_2_validacion_modelo_asistencia.md` actualizado a validacion cerrada.
- `doc/v1/02_requisitos/fase_2_modelo_asistencia.md` actualizado con excepcion de reapertura de check-in solo por admin.
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` actualizado con BR-12 refinada y nuevo RF-19 (reapertura admin con auditoria).
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md` actualizado con permiso `attendance.reopen_checkin` solo admin.
- `doc/project_state.yaml` actualizado:
  - checklist V-01..V-10 cerrado
  - requisito sin contradicciones marcado como cumplido
  - siguiente accion ajustada a RF-01..RF-19
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Excepcion funcional acordada: reintento de check-in en mismo evento/dia solo si admin reabre de forma excepcional y auditada.

## 2026-03-04 (backlog v1 derivado)

### Added
- `doc/v1/03_backlog/backlog_v1_rf01_rf19.md` con epicas, historias, dependencias, prioridad y roadmap S1..S4.

### Changed
- `doc/project_state.yaml` actualizado:
  - enlace `backlog_v1`
  - fase 4 en `EN_CURSO` con evidencia de backlog
  - accion de derivar backlog RF-01..RF-19 marcada como completada
- `doc/v1/README.md`, `doc/README.md` y `README.md` actualizados con referencia al backlog.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Se abre formalmente la fase de planificacion con backlog inicial listo para ejecucion.

## 2026-03-04 (cierre formal fase 1)

### Changed
- `doc/v1/01_descubrimiento/fase_1_vision_inicial.md` actualizado a estado `APROBADO`.
- Marcados como completados en fase 1:
  - Vision validada por stakeholder principal.
  - Alcance confirmado por escrito.
- `doc/project_state.yaml` actualizado:
  - fase 1 en `COMPLETADO`
  - gate fase 1 en `COMPLETADO`
  - accion de aprobacion formal de fase 1 marcada como completada
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Fase 1 cerrada formalmente.

## 2026-03-04 (cierre formal fase 2)

### Added
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md` con trazabilidad RF-01..RF-19 hacia backlog y pruebas objetivo.

### Changed
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` actualizado a estado `APROBADO` y acta de cierre de fase.
- `doc/project_state.yaml` actualizado:
  - fase 2 en `COMPLETADO`
  - gate fase 2 en `COMPLETADO`
  - check de trazabilidad minima marcado como cumplido
- Actualizados `README.md`, `doc/README.md` y `doc/v1/README.md` para incluir la matriz de trazabilidad.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Fase 2 cerrada formalmente.

## 2026-03-05 (diseno y planificacion detallada)

### Added
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md`
- `doc/v1/03_diseno/fase_3_matriz_actor_uc.md`
- `doc/v1/03_diseno/fase_3_casos_uso_detallados.md`
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md`
- `doc/v1/03_diseno/fase_3_wireframes_v1.md`
- `doc/v1/04_planificacion/plan_sprints_v1.md`

### Changed
- `doc/project_state.yaml` actualizado:
  - Fase 3 en `EN_CURSO` con evidencias de diseño.
  - Fase 4 ampliada con plan de sprints.
  - Nuevos enlaces de diseño, auth, actor-UC y plan de sprint.
- `README.md`, `doc/README.md` y `doc/v1/README.md` actualizados con navegación a los nuevos artefactos.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

### Notes
- Quedan pendientes técnicos principales: estrategia de integracion frontend-backend y ADR de stack/sesion.

## 2026-03-05 (ajuste de supuestos tecnicos)

### Changed
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` ajustado para dejar en estado pendiente:
  - estrategia de integracion frontend-backend
  - motor de base de datos (PostgreSQL solo como opcion candidata)
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` ajustado para no forzar API HTTP.
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md` ajustado a lenguaje neutral de implementacion.
- `doc/project_state.yaml` y trackers regenerados sin referencia obligatoria a OpenAPI.

## 2026-03-05 (decision tecnica confirmada: PostgreSQL)

### Changed
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` actualizado para fijar PostgreSQL como motor de datos de v1.
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` actualizado para definir operaciones de auth sin imponer endpoints API.
- `doc/project_state.yaml` ajustado para reflejar:
  - integracion frontend-backend sin API publica obligatoria
  - revision de interfaces de aplicacion (en lugar de "APIs")
  - nota explicita de PostgreSQL decidido para v1
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

## 2026-03-05 (ajuste de diagrama de registro de asistencia)

### Changed
- `doc/v1/02_requisitos/fase_2_modelo_asistencia.md` actualizado para reflejar el flujo acordado:
  - check-in valido -> `STAND_BY`
  - sin check-in al cierre -> `NO_ASISTE`
  - `STAND_BY` sin confirmacion en 48h -> `NO_ASISTE`
  - `STAND_BY` confirmado por coord/admin en 48h -> `CONFIRMADA`
  - `NO_ASISTE` -> `CONFIRMADA` solo por admin (excepcional, con motivo y auditoria)

## 2026-03-05 (ajustes solicitados de auth, legal y coins)

### Changed
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` ampliado con:
  - login Google OAuth
  - alta por solicitud con aprobacion/rechazo admin
  - asignacion inicial de roles por admin
  - opcion de mantener sesion iniciada
  - recuperacion por token temporal unico y MFA/F2A configurable
  - aceptacion obligatoria de terminos/privacidad/proteccion de datos
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` reabierto a `EN REVISION` y alineado con:
  - flujo `NO_ASISTE` por SLA
  - auth/legal ampliado
  - coins v1 con asistencia efectiva al 100%
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md` actualizada con permisos de:
  - solicitudes de alta y aprobacion admin
  - login google/password y MFA
  - aceptacion de politicas
  - regularizacion de `NO_ASISTE` solo admin
  - gestion de valor base de reunion
- `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md` actualizado con entidades de auth/legal:
  - `REGISTRATION_REQUEST`, `AUTH_IDENTITY`, `USER_SESSION`, `PASSWORD_RESET_TOKEN`, `MFA_FACTOR`, `POLICY_DOCUMENT`, `POLICY_ACCEPTANCE`, `COIN_RULE`
- `doc/v1/02_requisitos/fase_2_tabla_coins_v1.md` simplificada:
  - `coins_final = base_tipo`
  - asistencia efectiva 100% en v1
  - factores por horas/cobertura en pendiente
  - valor base de reunion editable por admin
- `doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md` alineado a transicion `STAND_BY -> NO_ASISTE` a las 48h.
- `doc/v1/03_backlog/backlog_v1_rf01_rf19.md` ampliado a RF-23 y nuevas historias de auth/legal.
- `doc/v1/03_diseno/fase_3_casos_uso_detallados.md` y `doc/v1/03_diseno/fase_3_matriz_actor_uc.md` actualizados con UC de alta, OAuth, politicas y configuracion de coins.
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` alineado con estados `stand_by/confirmada/no_asiste/corregida_admin`.
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md` actualizada a RF-01..RF-23 y marcada en revision.
- `doc/project_state.yaml` actualizado para reflejar fase 2 reabierta en revision.
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

## 2026-03-05 (infraestructura v1: Hostinger Node.js + MySQL)

### Changed
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md` actualizado para fijar:
  - MySQL de Hostinger como BD de v1
  - integracion en misma app Node.js (sin API/sitio separado)
  - host DB remoto documentado en hPanel (puerto 3306)
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md` ajustado a implementacion en handlers internos de la misma app.
- `doc/project_state.yaml` actualizado:
  - integracion app-BD marcada como cerrada
  - referencia de motor SQL cambiada de PostgreSQL a MySQL Hostinger
  - siguiente accion de integracion marcada como completada
- Regenerados `doc/generated/TODO_fases_proyecto.md` y `doc/generated/TODO_fases_proyecto_visual.html`.

## 2026-03-05 (reorganizacion UC/splits: tienda y perfil)

### Changed
- `doc/v1/03_diseno/fase_3_casos_uso_detallados.md` reorganizado y ampliado con:
  - compra de merch con coins
  - preparacion/entrega/cierre de pedido
  - reclamacion de pedido
  - perfil de usuario (datos, historial asistencias, historial pedidos)
  - ajustes de app
  - solicitud de eliminacion de cuenta
- `doc/v1/03_diseno/fase_3_matriz_actor_uc.md` actualizada a UC-01..UC-21.
- `doc/v1/03_backlog/backlog_v1_rf01_rf19.md` ampliado con US-25..US-31 y reorganizacion por splits S1..S4.
- `doc/v1/04_planificacion/plan_sprints_v1.md` sincronizado con nuevo split funcional manteniendo fechas.
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md` ampliado con RF-24..RF-30 y reglas BR-20..BR-23.
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md` ampliada a RF-01..RF-30.














