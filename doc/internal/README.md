<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/README.md
Modulo principal: doc/internal
Rol del fichero: Indice y contrato de mantenimiento de la documentacion viva del codigo.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- doc/internal/00_mapa_general_codigo.md
- doc/internal/09_contratos_internos.md

Puntos de entrada / bloques principales:
- Documentacion interna del codigo
- Alcance
- Ruta de lectura recomendada
- Convenciones de mantenimiento
- Estado vivo cubierto
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Documentacion interna del codigo

Esta carpeta describe la implementacion viva de `apps/web`. Su objetivo es que cualquier cambio pueda ubicarse por dominio, entender sus contratos y verificarlo sin depender de memoria o conversaciones antiguas.

No sustituye a `doc/v1/`, que conserva trazabilidad funcional e historica. `doc/internal/` manda cuando la pregunta es: "como esta construido ahora mismo el codigo?".

## Alcance

Cubre:

- arquitectura y fronteras de `apps/web`
- contratos de frontend por dominio
- contratos de backend por dominio
- flujos operativos reales
- runtime, datos, migraciones y storage
- inventario tecnico de ficheros clave
- criterios UX/UI actuales
- contratos internos de roles, pedidos, coins, eventos, PIN, notificaciones y despliegue

No cubre:

- textos legales definitivos, que viven en `doc/legal/`
- planificacion historica, que vive en `doc/v1/` y `doc/generated/`
- notas de entrega academica, que no deben mezclarse con la documentacion tecnica viva

## Ruta de lectura recomendada

1. [00 - Mapa general del codigo](./00_mapa_general_codigo.md)
2. [06 - Onboarding en 30 minutos](./06_onboarding_30_min.md)
3. [01 - Frontend: modulos y ficheros](./01_frontend_modulos_y_ficheros.md)
4. [02 - Backend: modulos y ficheros](./02_backend_modulos_y_ficheros.md)
5. [03 - Flujos clave](./03_flujos_clave.md)
6. [07 - Runtime y datos](./07_runtime_y_datos.md)
7. [09 - Contratos internos](./09_contratos_internos.md)
8. [04 - Inventario tecnico](./04_inventario_tecnico.md)
9. [08 - UI direction 2026-04-18](./08_ui_direction_2026-04-18.md)
10. [05 - Handoff historico 2026-03-19](./05_handoff_2026-03-19.md)

## Documentos vivos

| Documento | Uso principal |
| --- | --- |
| `00_mapa_general_codigo.md` | Arquitectura, capas, fronteras y donde tocar segun el tipo de cambio. |
| `01_frontend_modulos_y_ficheros.md` | Responsabilidades de `src/*`, rutas, hooks, UI compartida y CSS. |
| `02_backend_modulos_y_ficheros.md` | Responsabilidades de `server/*`, rutas, repositorios, seguridad y servicios. |
| `03_flujos_clave.md` | Flujos end-to-end: auth, eventos, merch, pedidos, wallet, notificaciones y media. |
| `04_inventario_tecnico.md` | Lista de ficheros que mas importan por area. |
| `06_onboarding_30_min.md` | Recorrido recomendado para entrar al repo sin perderse. |
| `07_runtime_y_datos.md` | Runtime, variables, persistencia, migraciones, tablas y despliegue. |
| `08_ui_direction_2026-04-18.md` | Criterios visuales y de movimiento de la interfaz actual. |
| `09_contratos_internos.md` | Reglas que no deben cambiar de forma implicita. |

## Convencion documental

- Las cabeceras `AKZ-DOC` orientan sobre archivo, modulo, rol y referencias.
- La descripcion funcional, inputs y outputs viven por modulo en `01`, `02` y `07`.
- Los contratos de negocio que afectan a seguridad o datos viven en `09`.
- Si una regla cambia en codigo, la documentacion debe cambiar en el mismo commit.
- Si una cabecera queda desfasada, se corrige de forma puntual; no se regeneran cientos de cabeceras sin necesidad.

## Estado vivo cubierto

La documentacion describe la app en rama `production` con:

- SPA React + Vite + PWA, desplegada como app Express en Hostinger.
- Auth completa con login, alta por PIN, reset, sesiones persistidas y panel admin de usuarios.
- RBAC con roles `SCOUTER`, `COORD_SECCION`, `COORD_GRUPO`, `MERCH` y `ADMIN`.
- Eventos con agenda publica, backoffice, detalle, asistencia por PIN, realtime y limpieza de media.
- Merch con catalogo, detalle, wishlist, carrito, checkout con coins, seguimiento de pedidos, gestion merch/admin y disputas.
- Wallet con saldo proyectado y ledger trazable.
- Notificaciones persistentes, centro de avisos, SSE, push web y recordatorios programados.
- Paneles internos de admin, grupo y seccion; el panel de seccion exige seleccion de seccion para gestores.
- CSS modularizado por tokens, layout, shell, eventos, merch, admin y accesibilidad.
- Componentes compartidos para estados vacios, badges, toolbars, dialogs, shells admin y campos de formulario.
- Migraciones `dbmate` como fuente de verdad del esquema; `schema.sql` es solo snapshot/placeholder si no se regenera.
- Guardrail `npm run arch:check` para mantener screaming architecture.

## Mantenimiento recomendado

Antes de cerrar un cambio relevante:

1. Ubicar el cambio en el dominio correcto.
2. Actualizar el documento de modulo correspondiente.
3. Actualizar `09_contratos_internos.md` si cambia una regla de negocio.
4. Actualizar `07_runtime_y_datos.md` si cambian variables, tablas, jobs o storage.
5. Ejecutar desde `apps/web`:
   - `npm run arch:check`
   - `npm run build`
   - `npm run test:server` si toca backend, datos o contratos compartidos
6. Revisar `git status --short` y no mezclar artefactos temporales ni cambios ajenos.
