<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/README.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con readme.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Documentacion operativa del proyecto
- Estructura recomendada
- Fuente unica de verdad
- Documentacion externa actual
- Documentacion v1 (editable)
- Documentacion interna de codigo
- Seguridad
- Referencias
- Legal
- Archivos generados
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Documentacion operativa del proyecto

Este directorio combina tres capas de documentacion:

- documentacion externa actual del producto
- documentacion interna del codigo y runtime
- historico funcional de `v1/`

## Estructura recomendada

- `doc/external/` (documentacion externa actual y estado real del producto)
- `doc/project_state.yaml` (estado oficial del proyecto)
- `doc/v1/` (documentacion funcional y de analisis de v1)
- `doc/internal/` (documentacion interna del codigo y de los modulos reales)
- `doc/legal/` (borradores legales y checklist de validacion)
- `doc/security/` (informes de seguridad y endurecimiento)
- `doc/referencias/` (material base externo o de referencia)
- `doc/generated/` (salidas auto-generadas del tracker)
- `doc/scripts/` (herramientas de generacion)
- `doc/CHANGELOG_DOCS.md` (historial de cambios de documentacion)

## Fuente unica de verdad

- `doc/project_state.yaml`: estado oficial de fases, tareas, gates, evidencias y acciones.
- `doc/scripts/generate-docs.mjs`: generador de salidas legibles.

## Documentacion externa actual

- `doc/external/README.md`
- `doc/external/01_resumen_estado_actual.md`
- `doc/external/02_producto_funcionalidades.md`
- `doc/external/03_arquitectura_despliegue.md`
- `doc/external/04_modelo_datos_erd.md`
- `doc/external/05_seguridad_operacion_calidad.md`
- `doc/external/06_roadmap_pendientes.md`

## Documentacion v1 (editable)

- `doc/v1/README.md`
- `doc/v1/01_descubrimiento/fase_1_vision_inicial.md`
- `doc/v1/01_descubrimiento/fase_1_registro_riesgos_inicial.md`
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md`
- `doc/v1/02_requisitos/fase_2_modelo_asistencia.md`
- `doc/v1/02_requisitos/fase_2_modelo_merch.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md`
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md`
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md`
- `doc/v1/02_requisitos/fase_2_tabla_coins_v1.md`
- `doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md`
- `doc/v1/02_requisitos/fase_2_validacion_modelo_asistencia.md`
- `doc/v1/03_diseno/fase_3_arquitectura_v1.md`
- `doc/v1/03_diseno/fase_3_evaluacion_better_auth_v1.md`
- `doc/v1/03_diseno/fase_3_propuesta_stack_librerias_v1.md`
- `doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md`
- `doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md`
- `doc/v1/03_diseno/fase_3_matriz_actor_uc.md`
- `doc/v1/03_diseno/fase_3_casos_uso_detallados.md`
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md`
- `doc/v1/03_diseno/ux/fase_3_wireframes_v1.md`
- `doc/v1/03_diseno/ux/fase_3_guia_marca_ui_v1.md`
- `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md`
- `doc/v1/04_planificacion/plan_sprints_v1.md`

## Documentacion interna de codigo

- `doc/internal/README.md`
- `doc/internal/00_mapa_general_codigo.md`
- `doc/internal/01_frontend_modulos_y_ficheros.md`
- `doc/internal/02_backend_modulos_y_ficheros.md`
- `doc/internal/03_flujos_clave.md`
- `doc/internal/04_inventario_tecnico.md`
- `doc/internal/05_handoff_2026-03-19.md`
- `doc/internal/06_onboarding_30_min.md`
- `doc/internal/07_runtime_y_datos.md`

## Seguridad

- `doc/security/security_best_practices_report.md`

## Referencias

- `doc/referencias/documentacion_proceso_desarrollo_software_profesional.md`

## Legal

- `doc/legal/README.md`
- `doc/legal/politica_de_uso_v1.md`
- `doc/legal/terminos_de_uso_v1.md`
- `doc/legal/politica_privacidad_y_proteccion_datos_v1.md`
- `doc/legal/checklist_validacion_juridica.md`

## Archivos generados

- `doc/generated/TODO_fases_proyecto.md`
- `doc/generated/TODO_fases_proyecto_visual.html`

No edites estos dos archivos a mano. Se regeneran desde `project_state.yaml`.

## Flujo de trabajo diario

1. Actualizar `doc/project_state.yaml`.
2. Ejecutar el generador.
3. Si cambia la documentacion de codigo o se anaden ficheros comentables, ejecutar `node doc/scripts/sync-internal-file-headers.mjs`.
4. Revisar cambios en Markdown y HTML.
5. Registrar cambios relevantes en `doc/CHANGELOG_DOCS.md`.

## Comandos

Desde la raiz del repo:

```powershell
node doc/scripts/generate-docs.mjs
node doc/scripts/sync-internal-file-headers.mjs
```

Desde `doc/`:

```powershell
node .\scripts\generate-docs.mjs
```

Con rutas personalizadas:

```powershell
node doc/scripts/generate-docs.mjs --state=doc/project_state.yaml --outMd=doc/generated/TODO_fases_proyecto.md --outHtml=doc/generated/TODO_fases_proyecto_visual.html
```

## Convenciones

- Fechas en formato ISO: `YYYY-MM-DD`.
- Estados de fase recomendados: `PENDIENTE`, `EN_CURSO`, `BLOQUEADO`, `COMPLETADO`.
- `gate` de fase: `-`, `PARCIAL`, `COMPLETADO`.
- Cada fase debe tener al menos:
  - lista de tareas
  - gate checks
  - notas o evidencias cuando aplique

## Verificacion rapida

```powershell
git status --short
```

Si cambia `project_state.yaml`, deben reflejarse cambios en los dos archivos generados.





