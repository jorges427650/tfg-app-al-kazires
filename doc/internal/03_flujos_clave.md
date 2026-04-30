<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/03_flujos_clave.md
Modulo principal: doc/internal
Rol del fichero: Guia operativa de los flujos funcionales y tecnicos principales de la aplicacion.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/src/app/router.jsx
- apps/web/src/shared/api/fetchJson.js
- apps/web/server/http/registerDomainRoutes.js
- apps/web/server/events/eventRepository.js
- apps/web/server/merch/merchOrderRepository.js
- apps/web/server/notifications/domainNotifications.js
- doc/internal/09_contratos_internos.md

Puntos de entrada / bloques principales:
- 03 - Flujos clave
- 1. Arranque completo de la aplicacion
- 2. Sesion, login y salida
- 3. Alta por PIN, activacion y reset
- 4. Navegacion por roles
- 5. Eventos, asistencia y PIN
- 6. Tienda, pedidos y disputas
- 7. Notificaciones, SSE y push
- 8. Perfil, wallet y media
- 9. Administracion y paneles internos
- 10. Seguridad transversal
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 03 - Flujos clave

Este documento describe los recorridos que mas se tocan al mantener la app. Para reglas de negocio cerradas, usar tambien `doc/internal/09_contratos_internos.md`.

## 1. Arranque completo de la aplicacion

### Cliente

1. El navegador carga `apps/web/index.html`.
2. `src/main.jsx` monta React.
3. `AppProviders.jsx` crea `QueryClientProvider` y `AuthProvider`.
4. `AuthProvider` intenta hidratar sesion con `GET /auth/session`.
5. `router.jsx` decide entre rutas publicas, privadas y protegidas por rol.
6. Las pantallas pesadas se cargan con `lazy()` y `RoutePendingState`.
7. `AppShell` compone header, navegacion, centro de notificaciones y `Outlet`.
8. El service worker queda disponible para PWA y push cuando el navegador lo soporte.

### Servidor

1. `server.js` arranca el proceso Node.
2. `server/config/env.js` valida y normaliza variables de entorno.
3. `server/app.js` aplica middlewares de seguridad, JSON, cookies, media y rutas.
4. `registerDomainRoutes.js` monta:
   - `/auth/*`
   - `/api/events/*`
   - `/api/merch/*`
   - `/api/notifications/*`
   - `/api/profile/*`
   - `/api/wallet/*`
5. `registerSpaRoutes.js` sirve `dist/` y deja fallback a la SPA.
6. `registerErrorHandling.js` convierte errores de dominio en respuestas JSON uniformes.

## 2. Sesion, login y salida

### Login

1. El usuario abre `/acceso`.
2. `AuthPage.jsx` muestra el formulario correspondiente.
3. `LoginForm.jsx` delega en `AuthContext`.
4. `src/auth/api/session.js` ejecuta `POST /auth/login/password` via `fetchJson`.
5. `server/auth/session/routes.js` valida el payload con `schema.js`.
6. `repository.js` comprueba el hash, crea sesion y escribe cookie `HttpOnly`.
7. El frontend recibe una sesion resumida con usuario, roles, seccion y preferencias.

### Hidratacion

1. Al recargar, `AuthProvider` llama a `GET /auth/session`.
2. El backend lee la cookie, valida el token de sesion y actualiza actividad.
3. Si la sesion es valida, se rehidrata la app privada.
4. Si no lo es, el router vuelve a `/acceso`.

### Logout

1. El usuario pulsa salir.
2. `AuthContext.logout()` llama a backend.
3. El backend revoca la sesion actual y limpia la cookie.
4. El cliente limpia cache sensible y vuelve a `/acceso`.

## 3. Alta por PIN, activacion y reset

### Alta autonoma con PIN

1. `SignupStoryForm.jsx` recoge datos minimos y aceptaciones legales.
2. `AuthContext.requestSignupPin()` llama a `/auth/signup/request-pin`.
3. `emailVerificationRepository.js` genera PIN temporal, guarda hash y TTL.
4. `emailSender.js` manda el correo.
5. `VerifySignupPinForm.jsx` envia PIN y password final a `/auth/signup/verify-pin`.
6. El backend valida intentos, expiracion, email y politicas.
7. Se crea o reactiva el usuario, se asigna rol base y se crea sesion.
8. La app entra autenticada sin aprobacion manual.

### Activacion inicial

1. La ruta `/activar#token=...` abre `PasswordSetupPage.jsx`.
2. El token no viaja en path para no aparecer en logs de servidor.
3. `POST /auth/password/setup` valida token, password y estado del usuario.
4. El backend consume el token, guarda password y crea sesion.

### Recuperacion de password

1. El usuario solicita reset desde `/acceso`.
2. `POST /auth/password/reset/request` genera token opaco y envia email.
3. `/recuperar#token=...` permite definir una password nueva.
4. `POST /auth/password/reset/complete` consume token, revoca sesiones previas y crea una nueva.

## 4. Navegacion por roles

1. `router.jsx` es el mapa principal de rutas y guards del cliente.
2. `RequireAuth` bloquea cualquier ruta interna sin sesion.
3. `RequireRole` limita paneles segun codigos de rol compartidos.
4. `AppShell` muestra accesos de navegacion segun roles reales.
5. Si un usuario tiene varios roles operativos, la navegacion puede mostrar varios accesos internos.
6. El modo admin/usuario solo cambia la experiencia de navegacion; no rebaja permisos del backend.

Rutas privadas principales:

- `/`: agenda de eventos.
- `/eventos/:eventId`: detalle y asistencia.
- `/tienda`: catalogo de merch.
- `/tienda/pedidos`: seguimiento de pedidos propios.
- `/tienda/:itemId`: detalle de articulo.
- `/perfil`: perfil propio.
- `/wallet`: saldo y movimientos.
- `/perfil/ajustes`: seguridad, sesiones y notificaciones.
- `/panel/admin`: dashboard admin.
- `/panel/admin/usuarios`: usuarios.
- `/panel/eventos`: gestion de eventos.
- `/panel/merch`: catalogo y pedidos merch.
- `/panel/grupo`: vision operativa de grupo.
- `/panel/seccion`: selector y datos por seccion.

## 5. Eventos, asistencia y PIN

### Lectura de agenda

1. `EventsPage.jsx` usa `useEventsQuery()`.
2. `src/events/api/events.js` llama a `GET /api/events`.
3. `eventRepository.js` filtra por publicacion, rol, seccion y alcance.
4. La UI separa futuros y pasados, aplica busqueda y filtros locales.

### Detalle y asistencia

1. `EventDetailPage.jsx` carga `GET /api/events/:eventId`.
2. `EventAttendancePanel.jsx` consulta `GET /api/events/:eventId/attendance`.
3. El usuario puede hacer check-in si el PIN esta activo y el evento es legible.
4. El backend registra asistencia con `source = APP_PIN`.
5. Si es la primera asistencia del usuario en el evento, se acredita el ledger de coins.

### Backoffice de eventos

1. `AdminEventsPage.jsx` lista eventos gestionables.
2. `AdminEventEditorPage.jsx` crea o edita.
3. `EventEditorForm.jsx` normaliza el formulario.
4. El backend valida tipo, fechas, alcance, reward y media.
5. Cambios relevantes actualizan `event_runtime_state` y emiten SSE.

### PIN de asistencia

1. Un gestor abre PIN con `POST /api/events/:eventId/attendance/pin`.
2. El backend aplica la politica temporal de `domain/events/eventAttendancePolicy.js`.
3. El PIN se guarda hasheado y con expiracion.
4. Cerrar PIN borra codigo vigente y marca revocacion.
5. Abrir PIN dispara notificacion a usuarios afectados.
6. El scheduler de notificaciones crea recordatorios 24h antes de reuniones/eventos futuros.

## 6. Tienda, pedidos y disputas

### Catalogo y detalle

1. `MerchPage.jsx` consulta `GET /api/merch/items`.
2. El backend devuelve articulos legibles segun publicacion y rol.
3. La UI permite grid/lista, busqueda, filtros y wishlist.
4. `MerchItemDetailPage.jsx` consulta `GET /api/merch/items/:itemId`.

### Wishlist

1. `MerchWishlistButton.jsx` usa `/api/merch/wishlist/:itemId`.
2. El backend persiste `merch_wishlist_entries`.
3. Perfil y tienda reutilizan la misma lectura de wishlist.

### Checkout seguro

1. El carrito vive en cliente, pero no es fuente de verdad economica.
2. `createMerchOrder()` envia lineas a `POST /api/merch/orders`.
3. `merchOrderRepository.js` abre transaccion.
4. El usuario se bloquea con `FOR UPDATE`.
5. Cada articulo/stock se lee de BD con `FOR UPDATE`.
6. El backend recalcula precio, total, color, talla y disponibilidad.
7. Se comprueba `coin_balance >= totalCoins`.
8. Pedido, lineas, ledger, saldo y stock cambian en la misma transaccion.
9. El pedido nace en `recibido`.
10. El usuario y el equipo merch reciben notificacion persistente; push se intenta si esta habilitado.

### Seguimiento de pedidos

1. `/tienda/pedidos` consulta `GET /api/merch/orders`.
2. El usuario ve estado, lineas y ventana de disputa.
3. Estados validos: `recibido`, `preparado`, `entregado`.
4. `MERCH` y `ADMIN` gestionan estados desde `/panel/merch`.
5. Cada cambio de estado notifica al usuario.

### Disputa o devolucion

1. Solo se habilita si el pedido esta `entregado`.
2. La ventana dura 15 dias desde `delivered_at`.
3. `POST /api/merch/orders/:orderId/dispute` exige motivo de 5 a 500 caracteres.
4. Abrir disputa no devuelve coins automaticamente.
5. El equipo merch recibe notificacion para gestion manual.

## 7. Notificaciones, SSE y push

### Inbox persistente

1. `NotificationCenter.jsx` consulta `GET /api/notifications`.
2. El backend devuelve items recientes y `unreadCount`.
3. Marcar una o todas como leidas llama a endpoints dedicados.
4. Las notificaciones se guardan aunque email o push fallen.

### Realtime

1. `useNotificationsRealtime()` abre `GET /api/notifications/stream`.
2. `notificationRealtimeService.js` mantiene conexiones SSE con limites por red/usuario/sesion.
3. Al crear una notificacion para el usuario, se emite evento realtime.
4. React Query invalida la inbox y refresca contador.

### Push web

1. Ajustes pide `GET /api/notifications/push-public-key`.
2. Si hay VAPID, el usuario puede conceder permiso push.
3. `usePushSubscription()` registra la suscripcion en `/api/notifications/push-subscriptions`.
4. `src/service-worker/sw.js` recibe push y gestiona click.
5. Si una suscripcion falla de forma permanente, el backend la revoca.

## 8. Perfil, wallet y media

### Perfil

1. `ProfilePage.jsx` combina sesion, actividad, wishlist y enlaces operativos.
2. `ConnectedMemberProfileSections.jsx` muestra informacion conectada sin duplicar reglas de dominio.
3. Cambios de datos propios pasan por `AuthContext` y endpoints de sesion.

### Wallet

1. `/wallet` consulta `GET /api/wallet`.
2. El backend proyecta saldo y movimientos desde `users.coin_balance` y `user_coin_ledger`.
3. Los movimientos de coins se originan en asistencia o pedidos.

### Media

1. Formularios pueden enviar data URL o referencia ya gestionada.
2. `server/media/*` valida tipo, firma y tamano.
3. La referencia final se sirve desde `MEDIA_PUBLIC_BASE_URL`.
4. Al reemplazar media gestionada, el repositorio intenta limpiar el archivo anterior.

## 9. Administracion y paneles internos

### Usuarios

1. `/panel/admin/usuarios` usa `src/auth/admin`.
2. El backend proyecta usuarios, roles, seccion, estado operativo y actividad.
3. Mutaciones admin permiten roles, seccion, estado y baja logica.
4. Usuarios nuevos o eliminados pueden generar notificaciones admin.

### Panel de grupo

1. `/panel/grupo` combina snapshots derivados.
2. Debe coordinar informacion; no debe contener reglas de dominio nuevas.

### Panel de seccion

1. `/panel/seccion` muestra primero selector de seccion.
2. La seccion elegida acota los datos mostrados.
3. La fuente de verdad de secciones vive en `domain/organization/sectionCatalog.js`.

## 10. Seguridad transversal

Cada mutacion sensible debe atravesar estas capas:

- sesion autenticada si aplica
- `requireRole(...)` en backend para permisos operativos
- `requireTrustedOrigin`
- cabecera `X-AKZ-Request: spa` desde `fetchJson`
- rate limit si el endpoint es abusables
- validacion de schema
- errores sin enumeracion cuando afecta a cuentas
- transaccion si toca saldo, stock, pedido o ledger

Regla de mantenimiento: si un cambio toca dinero interno, permisos, sesiones, pedidos, PIN o notificaciones masivas, revisar tambien `doc/internal/09_contratos_internos.md`.
