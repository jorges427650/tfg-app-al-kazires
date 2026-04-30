<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/README.md
Modulo principal: doc
Rol del fichero: Indice operativo de la documentacion del proyecto.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- README.md
- doc/internal/README.md
- doc/project_state.yaml
- doc/CHANGELOG_DOCS.md

Puntos de entrada / bloques principales:
- Documentacion operativa del proyecto
- Capas de documentacion
- Documentacion interna de codigo
- Documentacion externa
- Historico v1
- Flujo de mantenimiento
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Documentacion operativa del proyecto

Este directorio separa documentacion viva, documentacion externa del producto, historico funcional y artefactos generados. Para trabajar sobre codigo actual, empieza por `doc/internal/README.md`.

## Capas de documentacion

| Carpeta/archivo | Uso |
| --- | --- |
| `doc/internal/` | Documentacion viva del codigo, runtime, contratos y arquitectura actual. |
| `doc/external/` | Documentacion externa del producto y estado funcional. |
| `doc/v1/` | Historico funcional de analisis, requisitos, diseno y planificacion. |
| `doc/project_state.yaml` | Tracker oficial de fases, evidencias y acciones. |
| `doc/generated/` | Salidas generadas desde el tracker. |
| `doc/legal/` | Borradores legales y checklist de validacion. |
| `doc/security/` | Informes de seguridad y endurecimiento. |
| `doc/referencias/` | Material base externo o de referencia. |
| `doc/scripts/` | Herramientas de generacion documental. |
| `doc/CHANGELOG_DOCS.md` | Historial de cambios de documentacion. |

## Documentacion interna de codigo

Lectura recomendada:

1. `doc/internal/README.md`
2. `doc/internal/00_mapa_general_codigo.md`
3. `doc/internal/01_frontend_modulos_y_ficheros.md`
4. `doc/internal/02_backend_modulos_y_ficheros.md`
5. `doc/internal/03_flujos_clave.md`
6. `doc/internal/04_inventario_tecnico.md`
7. `doc/internal/06_onboarding_30_min.md`
8. `doc/internal/07_runtime_y_datos.md`
9. `doc/internal/08_ui_direction_2026-04-18.md`
10. `doc/internal/09_contratos_internos.md`

`doc/internal/05_handoff_2026-03-19.md` queda como handoff historico de contexto, no como estado actual.

## Documentacion externa actual

- `doc/external/README.md`
- `doc/external/01_resumen_estado_actual.md`
- `doc/external/02_producto_funcionalidades.md`
- `doc/external/03_arquitectura_despliegue.md`
- `doc/external/04_modelo_datos_erd.md`
- `doc/external/05_seguridad_operacion_calidad.md`
- `doc/external/06_roadmap_pendientes.md`

## Historico v1

La carpeta `doc/v1/` conserva decisiones, requisitos y diseno del proceso inicial. Es util para trazabilidad, pero no debe usarse como contrato tecnico actual si contradice `doc/internal/`.

Entradas principales:

- `doc/v1/README.md`
- `doc/v1/01_descubrimiento/`
- `doc/v1/02_requisitos/`
- `doc/v1/03_diseno/`
- `doc/v1/04_planificacion/`

## Legal y seguridad

- `doc/legal/README.md`
- `doc/legal/politica_de_uso_v1.md`
- `doc/legal/terminos_de_uso_v1.md`
- `doc/legal/politica_privacidad_y_proteccion_datos_v1.md`
- `doc/legal/checklist_validacion_juridica.md`
- `doc/security/security_best_practices_report.md`

## Artefactos generados

- `doc/generated/TODO_fases_proyecto.md`
- `doc/generated/TODO_fases_proyecto_visual.html`

No edites estos archivos a mano. Se regeneran desde `doc/project_state.yaml`.

## Flujo de mantenimiento documental

1. Si cambia una regla de negocio, actualizar `doc/internal/09_contratos_internos.md`.
2. Si cambia una ruta, modulo o flujo, actualizar `doc/internal/00` a `07` segun corresponda.
3. Si cambia UI global o movimiento, actualizar `doc/internal/08_ui_direction_2026-04-18.md`.
4. Si cambia el tracker del proyecto, actualizar `doc/project_state.yaml` y regenerar `doc/generated/*`.
5. Registrar cambios relevantes en `doc/CHANGELOG_DOCS.md`.
6. Revisar `git diff --check` antes de publicar.

## Comandos

Desde la raiz del repo:

```powershell
node doc/scripts/generate-docs.mjs
node doc/scripts/sync-internal-file-headers.mjs
git diff --check
```

Desde `apps/web` para validar codigo referenciado por docs:

```powershell
npm run arch:check
npm run build
npm run test:server
```

## Convenciones

- Fechas en formato ISO: `YYYY-MM-DD`.
- Documentos vivos con cabecera `AKZ-DOC`.
- Rutas de codigo y comandos siempre en monospace.
- `doc/internal` manda sobre `doc/v1` cuando hablen del estado tecnico actual.
- No incluir secretos reales en documentacion.
