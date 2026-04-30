<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/09_contratos_internos.md
Modulo principal: doc/internal
Rol del fichero: Contratos internos vivos para permisos, pedidos, coins, eventos, notificaciones, modulos y despliegue.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/domain/access/roleAccess.js
- apps/web/domain/organization/sectionCatalog.js
- apps/web/domain/events/eventAttendancePolicy.js
- apps/web/domain/events/eventCatalog.js
- apps/web/domain/merch/merchOrders.js
- apps/web/server/events/eventAttendanceRepository.js
- apps/web/server/events/eventRepository.js
- apps/web/server/merch/merchOrderRepository.js
- apps/web/server/notifications/domainNotifications.js
- apps/web/scripts/check-architecture.js

Puntos de entrada / bloques principales:
- 09 - Contratos internos
- 1. Fuentes de verdad
- 2. Roles y permisos
- 3. Estados de pedido
- 4. Reglas de coins
- 5. Reglas de eventos y PIN
- 6. Notificaciones
- 7. Estructura de modulos
- 8. Paneles internos
- 9. Checklist de despliegue
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 09 - Contratos internos

Este documento fija reglas que no deben cambiar de forma implicita. Si una regla cambia en codigo, este archivo debe cambiar en el mismo commit.

## 1. Fuentes de verdad

La documentacion explica el contrato. El codigo y las migraciones lo hacen cumplir.

| Contrato | Fuente principal |
| --- | --- |
| Roles compartidos | `apps/web/domain/access/roleAccess.js`, `apps/web/src/shared/auth/roleAccess.js` |
| Roles persistidos | `apps/web/server/auth/authorization/roleCatalog.js`, migraciones de auth |
| Secciones y alcances | `apps/web/domain/organization/sectionCatalog.js`, tabla `sections` |
| Tipos de evento | `apps/web/domain/events/eventCatalog.js`, tabla `event_types` |
| Politica temporal de PIN | `apps/web/domain/events/eventAttendancePolicy.js` |
| Pedidos merch | `apps/web/domain/merch/merchOrders.js`, tabla `merch_order_statuses` |
| Checkout, stock, ledger y disputas | `apps/web/server/merch/merchOrderRepository.js` |
| Eventos y asistencia | `apps/web/server/events/eventRepository.js`, `apps/web/server/events/eventAttendanceRepository.js` |
| Notificaciones | `apps/web/server/notifications/domainNotifications.js`, `notificationRepository.js` |
| Arquitectura | `apps/web/scripts/check-architecture.js` |
| Datos persistidos | `apps/web/db/migrations` |

Regla base: frontend puede mejorar la experiencia, pero no es una barrera de seguridad. Todo permiso importante debe estar repetido en backend.

## 2. Roles y permisos

Roles persistidos:

| Rol | Nombre funcional | Uso principal |
| --- | --- | --- |
| `SCOUTER` | Scouter | Usuario base autenticado. |
| `COORD_SECCION` | Coordinador de seccion | Crea eventos de su seccion y accede al panel de seccion. |
| `COORD_GRUPO` | Coordinador de grupo | Gestiona eventos y ve panel de grupo. |
| `MERCH` | Merch | Gestiona catalogo, stock y pedidos de tienda. |
| `ADMIN` | Admin | Gestion global, usuarios, roles y panel interno. |

Matriz de permisos:

| Accion | Roles autorizados |
| --- | --- |
| Entrar en la app autenticada | Cualquier usuario con sesion valida |
| Ver eventos publicados de su ambito | Cualquier usuario autenticado |
| Ver todos los eventos, borradores y agenda interna | `ADMIN`, `COORD_GRUPO` |
| Crear evento | `ADMIN`, `COORD_GRUPO`, `COORD_SECCION` |
| Crear evento con alcance libre | `ADMIN`, `COORD_GRUPO` |
| Crear evento de su propia seccion | `COORD_SECCION` con seccion valida |
| Editar o eliminar evento | `ADMIN`, `COORD_GRUPO` |
| Abrir/cerrar PIN de asistencia | `ADMIN`, `COORD_GRUPO` |
| Anular asistencia de un usuario | `ADMIN`, `COORD_GRUPO` |
| Ver tienda, wishlist y pedidos propios | Cualquier usuario autenticado |
| Crear pedido de tienda | Cualquier usuario autenticado con coins y stock suficientes |
| Gestionar catalogo merch | `ADMIN`, `MERCH` |
| Gestionar estados de pedidos merch | `ADMIN`, `MERCH` |
| Abrir disputa de un pedido propio | Propietario del pedido dentro de ventana valida |
| Ver panel admin de usuarios | `ADMIN` |
| Ver panel grupo | `ADMIN`, `COORD_GRUPO` |
| Ver panel seccion | `ADMIN`, `COORD_GRUPO`, `COORD_SECCION` |
| Ver wallet propia | Cualquier usuario autenticado |
| Gestionar push/notificaciones propias | Cualquier usuario autenticado |

Notas:

- El modo "ver como usuario" del admin es decision de UI. No rebaja permisos en servidor.
- Si un usuario tiene dos roles operativos, puede ver dos accesos internos.
- La etiqueta de navegacion no debe cambiar de significado al entrar en un panel; debe identificar el destino.
- Si se anade un rol, actualizar catalogos, migracion/seed, `domain/access`, `src/shared/auth`, guards, navegacion, tests y este documento.

## 3. Estados de pedido

Estados validos:

| Estado | Significado | Timestamp |
| --- | --- | --- |
| `recibido` | Pedido creado, coins descontadas y stock reservado. | `received_at` |
| `preparado` | Merch ha preparado el pedido para entrega. | `prepared_at` |
| `entregado` | El usuario ya ha recibido la prenda. | `delivered_at` |

Reglas:

- Todo pedido nace en `recibido`.
- Solo `ADMIN` y `MERCH` pueden cambiar estado desde `/api/merch/admin/orders/:orderId/status`.
- Los cambios solo aceptan `recibido`, `preparado` o `entregado`.
- Al avanzar a un estado, su timestamp se rellena con `UTC_TIMESTAMP(3)` si estaba vacio.
- El usuario ve seguimiento propio en `/tienda/pedidos`.
- La disputa/devolucion solo se habilita con estado `entregado`.
- La ventana de disputa dura 15 dias desde `delivered_at`.
- Solo se puede abrir una disputa por pedido.
- La disputa exige motivo entre 5 y 500 caracteres.
- Abrir disputa no devuelve coins automaticamente; deja trazabilidad para gestion manual.

Notificaciones:

- Pedido creado: usuario y equipo merch.
- Estado cambiado: usuario.
- Disputa abierta: equipo merch.

## 4. Reglas de coins

Modelo:

- `users.coin_balance` es proyeccion rapida.
- `user_coin_ledger` es el historico auditable.
- Cada movimiento tiene `delta_coins` distinto de cero.
- Motivos actuales: `EVENT_ATTENDANCE` como credito y `MERCH_ORDER` como debito.

Asistencia a eventos:

- Cada evento tiene `coin_reward`.
- Si no se define, se usa la recompensa por tipo:

| Tipo | Coins |
| --- | ---: |
| `REUNION_SABADO` | 100 |
| `ACAMPADA` | 140 |
| `CAMPAMENTO` | 120 |
| `FORMACION` | 110 |
| `ACTIVIDAD_REGIONAL` | 130 |
| `ACTIVIDAD_NACIONAL` | 160 |
| `OTRA` | 100 |

Reglas de asistencia:

- El check-in por PIN crea `event_attendances`.
- Solo la primera asistencia de usuario/evento crea credito.
- Repetir check-in no duplica coins.
- Si un gestor anula asistencia, se elimina ledger asociado y se descuenta saldo sin dejarlo bajo cero.

Pedidos de tienda:

- El cliente envia lineas de carrito, pero no manda la verdad economica.
- El backend recalcula articulo, color, talla, precio, cantidad disponible y total desde BD.
- El usuario se bloquea con `FOR UPDATE` antes del debito.
- Cada item de stock se lee con `FOR UPDATE`.
- Antes de crear el pedido se comprueba `coin_balance >= totalCoins`.
- El debito se registra con `reason_code = MERCH_ORDER` y `merch_order_id`.
- La actualizacion final de saldo incluye condicion `coin_balance >= totalCoins`.
- Pedido, lineas, stock, ledger y saldo cambian en la misma transaccion.
- Si cualquier paso falla, la transaccion se aborta.

Regla practica: nunca confiar en `priceCoins`, `quantity`, `colorId`, `size` o total calculado por el cliente para impactar saldo o stock.

## 5. Reglas de eventos y PIN

Tipos validos:

- `REUNION_SABADO`
- `ACAMPADA`
- `CAMPAMENTO`
- `FORMACION`
- `ACTIVIDAD_REGIONAL`
- `ACTIVIDAD_NACIONAL`
- `OTRA`

Validaciones principales:

| Campo | Regla |
| --- | --- |
| `title` | 5 a 120 caracteres |
| `locationText` | 4 a 160 caracteres |
| `shortDescription` | Maximo 220 caracteres |
| `longDescription` | Maximo 4000 caracteres |
| `endsAt` | Posterior a `startsAt` |
| `coinReward` | 0 a 250 |
| `coverImageUrl` | Ruta interna, URL propia o data URL admitida |
| `sectionScope` | Nulo, seccion de evento o `kraal` |

Secciones con alcance de evento:

- `castores`
- `lobatos`
- `scouts`
- `escultas`
- `rovers`
- `kraal`

Secciones de usuario sin alcance de evento:

- `intendencia`
- `apoyo`

Lectura:

- `ADMIN` y `COORD_GRUPO` ven todos los eventos.
- `COORD_SECCION` ve eventos de su seccion aunque sean borrador, mas publicados generales o de `kraal`.
- Usuario normal ve publicados generales, de `kraal` o de su seccion.
- Usuario sin seccion ve publicados generales o de `kraal`.

Creacion:

- `ADMIN` y `COORD_GRUPO` pueden crear con alcance libre.
- `COORD_SECCION` solo puede crear para su seccion asignada.
- `COORD_SECCION` sin seccion valida no puede crear eventos.

PIN:

- El PIN tiene 6 digitos.
- Timezone de politica: `Europe/Madrid`.
- Solo se puede abrir desde el inicio del dia local del evento.
- La ventana maxima acaba 24 horas despues de `startsAt`.
- Duraciones validas: 30 segundos, 1 minuto, 3 minutos, 5 minutos, 10 minutos y 15 minutos.
- Duracion por defecto: 5 minutos.
- La expiracion real se recorta si la duracion solicitada supera el cierre de ventana.
- Abrir PIN incrementa `pin_version` y reemplaza el codigo anterior.
- Cerrar PIN borra codigo, expiracion y marca revocacion.
- El codigo del PIN solo se devuelve a roles gestores.
- Check-in necesita sesion, evento legible y PIN activo.
- La asistencia queda con `source = APP_PIN`.
- Una asistencia solo computa coins una vez por usuario/evento.

## 6. Notificaciones

Principio:

- La notificacion persistente en BD es la fuente de verdad.
- SSE y push son canales de entrega, no fuente de verdad.
- Si push o email fallan, la accion principal no debe revertirse salvo que el correo sea parte esencial del flujo de auth.

Tipos funcionales actuales:

| Evento | Destinatario |
| --- | --- |
| Recordatorio 24h antes de reunion/evento | Usuarios afectados |
| PIN de asistencia activado | Usuarios que pueden asistir |
| Pedido creado | Usuario comprador |
| Pedido creado | Equipo `MERCH`/`ADMIN` |
| Estado de pedido cambiado | Usuario comprador |
| Disputa/devolucion abierta | Equipo `MERCH`/`ADMIN` |
| Usuario nuevo | `ADMIN` |
| Usuario eliminado/baja logica | `ADMIN` |

Canales:

- Inbox: `GET /api/notifications`.
- Marcar leida: `PATCH /api/notifications/:notificationId/read`.
- Marcar todas: `POST /api/notifications/read-all`.
- SSE: `GET /api/notifications/stream`.
- Push config: `GET /api/notifications/push-public-key`.
- Alta push: `POST /api/notifications/push-subscriptions`.
- Baja push: `DELETE /api/notifications/push-subscriptions`.

Push:

- Requiere service worker, permiso del navegador, VAPID y suscripcion activa.
- La ausencia de VAPID desactiva push sin romper inbox.
- Suscripciones rechazadas permanentemente por el push service deben revocarse.
- El texto push no debe incluir datos sensibles innecesarios.

Scheduler:

- Los recordatorios usan dedupe para evitar duplicados.
- La frecuencia se controla con variables `NOTIFICATION_REMINDER_*`.
- No se deben crear notificaciones masivas por cambios editoriales de bajo valor si van a abrumar a los usuarios.

## 7. Estructura de modulos

Arquitectura esperada:

```text
apps/web/
  domain/      Reglas puras y catalogos compartidos.
  src/         SPA React organizada por dominios visibles.
  server/      Backend Express organizado por dominios.
  db/          Migraciones dbmate.
  public/      Assets publicos y PWA.
  scripts/     Automatismos operativos.
```

Reglas:

- `domain/*` no depende de `src/*` ni de `server/*`.
- `src/<dominio>` contiene UI, hooks, API cliente y helpers de presentacion.
- `server/<dominio>` contiene rutas, schemas, repositorios y servicios.
- `src/shared` no importa dominios concretos.
- `server/shared` no contiene reglas de negocio.
- `workspace` coordina vistas internas, no inventa reglas.
- Las migraciones son la unica via soportada para cambiar estructura o catalogos persistidos.
- Cualquier excepcion debe estar justificada y pasar `npm run arch:check`.

Mapa rapido:

| Dominio | Frontend | Backend | Compartido |
| --- | --- | --- | --- |
| Auth y usuarios | `src/auth` | `server/auth` | `domain/access`, `domain/organization` |
| Eventos | `src/events` | `server/events` | `domain/events`, `domain/organization` |
| Merch y pedidos | `src/merch` | `server/merch` | `domain/merch` |
| Wallet | `src/wallet` | `server/wallet` | ledger SQL |
| Notificaciones | `src/notifications`, `src/service-worker` | `server/notifications` | catalogos SQL |
| Workspace | `src/workspace` | reutiliza APIs de dominio | `domain/access`, `domain/organization` |

Guardrail:

- `npm run arch:check` bloquea imports cruzados entre dominios, imports de dominio desde `shared`, dependencias indebidas de `domain` y relaciones no permitidas.

## 8. Paneles internos

### Panel admin

- Ruta base: `/panel/admin`.
- Usuarios: `/panel/admin/usuarios`.
- Solo `ADMIN`.
- Puede coordinar usuarios, roles y snapshots de estado.
- No debe absorber logica de events/merch; debe enlazar o componer dominios.

### Panel eventos

- Ruta base: `/panel/eventos`.
- Roles: `ADMIN`, `COORD_GRUPO` para gestion completa; `COORD_SECCION` para creacion acotada cuando el guard lo permita.
- Editores viven en `src/events/admin`.

### Panel merch

- Ruta base: `/panel/merch`.
- Roles: `ADMIN`, `MERCH`.
- Incluye catalogo, stock y gestion de pedidos.
- Estados de pedido siguen el contrato de la seccion 3.

### Panel grupo

- Ruta base: `/panel/grupo`.
- Roles: `ADMIN`, `COORD_GRUPO`.
- Debe mostrar vision agregada, no crear reglas nuevas.

### Panel seccion

- Ruta base: `/panel/seccion`.
- Roles: `ADMIN`, `COORD_GRUPO`, `COORD_SECCION`.
- Debe mostrar primero selector de seccion.
- La seccion seleccionada acota los datos visibles.
- El catalogo de secciones viene de `domain/organization/sectionCatalog.js`.

## 9. Checklist de despliegue

Antes de desplegar:

- Confirmar rama `production` si el cambio va a Hostinger.
- Revisar `git status --short`.
- No mezclar artefactos temporales ni cambios ajenos.
- Si hay migraciones, revisar compatibilidad con produccion y preparar backup/dump.
- Si hay variables nuevas, actualizar hPanel sin borrar valores existentes.
- Ejecutar desde `apps/web`:
  - `npm run arch:check`
  - `npm run build`
  - `npm run test:server`

Variables minimas de produccion:

- `NODE_ENV=production`
- `APP_URL=https://app.al-kazires.org`
- `SESSION_COOKIE_NAME=__Host-akz_rt`
- `DB_HOST`/`DB_PORT`/`DB_NAME`/`DB_USER`/`DB_PASSWORD` o `DB_SOCKET_PATH`
- `DBMATE_DATABASE_URL` si migraciones usan credencial distinta
- `CRON_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
- `EMAIL_PIN_TTL_MINUTES`, `EMAIL_PIN_MAX_ATTEMPTS`, `EMAIL_PIN_RESEND_COOLDOWN_SECONDS`
- `PASSWORD_RESET_TTL_MINUTES`
- `MEDIA_STORAGE_DIR`
- `MEDIA_PUBLIC_BASE_URL=/media`
- `PUSH_VAPID_SUBJECT`, `PUSH_VAPID_PUBLIC_KEY`, `PUSH_VAPID_PRIVATE_KEY`
- `NOTIFICATION_REMINDER_INTERVAL_MINUTES`, `NOTIFICATION_REMINDER_STARTUP_DELAY_SECONDS`

Hostinger esperado:

- Preset: `Express`
- Rama: `production`
- Node.js: `22.x`
- Directorio raiz: `apps/web`
- Entry point: `server.js`
- Package manager: `npm`
- `postinstall` prepara despliegue, migraciones y build.

Validacion posterior:

- Abrir `https://app.al-kazires.org/health`.
- Validar `/health/db` y `/health/media` con `x-internal-health-secret`.
- Entrar por `/acceso`.
- Cargar eventos y detalle.
- Probar check-in/PIN si el cambio toca asistencia.
- Probar tienda, carrito y `/tienda/pedidos` si toca merch.
- Probar `/panel/merch` si toca pedidos, stock o catalogo.
- Probar `/panel/admin` si toca roles, usuarios o secciones.
- Revisar service worker si hay cambios de PWA/push.
- Confirmar que una notificacion se persiste aunque push no este disponible.

Regla de cierre: no publicar un cambio operativo si no han pasado build, tests, arquitectura y al menos un smoke test del flujo tocado.
