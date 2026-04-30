<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/01_frontend_modulos_y_ficheros.md
Modulo principal: doc/internal
Rol del fichero: Contratos de modulos frontend y puntos de entrada de la SPA.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/src/app/router.jsx
- apps/web/src/shared/api/fetchJson.js
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Patron general
- Modulos frontend
- UI compartida y CSS
- Reglas de mantenimiento
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 01 - Frontend: modulos y ficheros

## Patron general

La SPA se organiza por dominios funcionales. Cada dominio contiene sus pantallas, componentes, hooks, API y helpers locales.

```text
Page -> hooks -> api -> shared/api/fetchJson -> backend
```

Convenciones:

- `pages/`: entradas de ruta.
- `components/`: UI del dominio.
- `hooks/`: queries, mutaciones, estado local reutilizable.
- `api/`: transporte HTTP del dominio.
- `utils/`: presentacion, normalizacion o helpers locales.
- `admin/`: backoffice del dominio.
- `shared/`: solo piezas verdaderamente transversales.

## `src/app`

### Responsabilidad

Bootstrap de la SPA autenticada: providers, router, shell, navegacion, modo admin/usuario y persistencia ligera de ruta.

### Inputs

- `#root` en `index.html`.
- Sesion hidratada por `AuthContext`.
- Estado local de modo admin y ultima ruta.
- Feature flags de paneles internos.

### Outputs

- Arbol React con providers globales.
- Rutas publicas, privadas y protegidas por rol.
- Shell principal con topbar/bottom nav, notificaciones y `Outlet`.
- Carga diferida de rutas pesadas.

### Ficheros clave

- `src/main.jsx`
- `src/app/providers/AppProviders.jsx`
- `src/app/router.jsx`
- `src/app/shell/AppShell.jsx`
- `src/app/adminViewMode.js`
- `src/app/navigationPersistence.js`
- `src/app/workspaceFeatureFlags.js`

## `src/auth`

### Responsabilidad

Identidad, sesion, acceso publico, alta por PIN, reset, perfil base y administracion de usuarios.

### Inputs

- Formularios de login, signup, PIN, setup y reset.
- Respuesta de `/auth/session`.
- Mutaciones admin sobre roles, secciones y estado operativo.
- Media propia de perfil/banner antes de materializar.

### Outputs

- `AuthContext` con sesion y acciones de autenticacion.
- Guards `RequireAuth`, `PublicOnlyRoute` y `RequireRole`.
- UI publica de acceso.
- Directorio admin de usuarios con filtros, orden, paginacion local y mutaciones.

### Ficheros clave

- `src/auth/context/AuthContext.jsx`
- `src/auth/api/session.js`
- `src/auth/pages/AuthPage.jsx`
- `src/auth/pages/PasswordSetupPage.jsx`
- `src/auth/components/LoginForm.jsx`
- `src/auth/components/SignupStoryForm.jsx`
- `src/auth/components/VerifySignupPinForm.jsx`
- `src/auth/components/ResetPasswordRequestForm.jsx`
- `src/auth/admin/pages/AdminUsersPage.jsx`
- `src/auth/admin/components/AdminUsersDirectorySection.jsx`
- `src/auth/admin/components/AdminUsersDirectoryTable.jsx`

## `src/events`

### Responsabilidad

Agenda, detalle, asistencia, PIN, busqueda/filtros, realtime y backoffice de eventos.

### Inputs

- Lecturas de `/api/events`.
- `eventId` de detalle.
- Formularios de creacion/edicion.
- Acciones de PIN, check-in y anulacion de asistencia.
- Stream de eventos para invalidar datos.

### Outputs

- Agenda publica con tabs de futuros/pasados y filtros por tipo.
- Detalle de evento con asistencia.
- Editor admin/coordinador.
- Panel admin de eventos.
- Actualizacion de datos tras cambios realtime.

### Ficheros clave

- `src/events/pages/EventsPage.jsx`
- `src/events/pages/EventDetailPage.jsx`
- `src/events/pages/EventsPageComponents.jsx`
- `src/events/components/EventAttendancePanel.jsx`
- `src/events/components/EventEditorForm.jsx`
- `src/events/components/EventsRealtimeBridge.jsx`
- `src/events/api/events.js`
- `src/events/hooks/*`
- `src/events/admin/pages/AdminEventsPage.jsx`
- `src/events/admin/pages/AdminEventEditorPage.jsx`
- `src/events/utils/eventPresentation.js`

## `src/merch`

### Responsabilidad

Tienda interna: catalogo, detalle, wishlist, carrito, checkout con coins, seguimiento de pedidos, disputas y backoffice merch/admin.

### Inputs

- Catalogo y detalle desde `/api/merch/items`.
- Wishlist del usuario.
- Carrito local validado de nuevo por backend.
- Pedidos propios desde `/api/merch/orders`.
- Pedidos gestionables desde `/api/merch/admin/orders`.
- Formularios admin de articulo, stock, colores, tallas e imagenes.

### Outputs

- Listado de tienda en grid/lista con filtros.
- Ficha de producto y carrito.
- Creacion de pedido segura.
- Vista `/tienda/pedidos` con seguimiento y disputa en ventana valida.
- Panel `/panel/merch` con catalogo y gestion de pedidos.
- Editor de articulos.

### Ficheros clave

- `src/merch/pages/MerchPage.jsx`
- `src/merch/pages/MerchItemDetailPage.jsx`
- `src/merch/pages/MerchOrdersPage.jsx`
- `src/merch/components/MerchCartDrawer.jsx`
- `src/merch/components/MerchProductCard.jsx`
- `src/merch/components/MerchProductFigure.jsx`
- `src/merch/components/MerchWishlistButton.jsx`
- `src/merch/components/MerchItemEditorForm.jsx`
- `src/merch/admin/pages/AdminMerchPage.jsx`
- `src/merch/admin/pages/AdminMerchPageSections.jsx`
- `src/merch/admin/pages/AdminMerchEditorPage.jsx`
- `src/merch/hooks/useMerchCart.js`
- `src/merch/hooks/useCreateMerchOrderMutation.js`
- `src/merch/hooks/useAdminMerchOrdersQuery.js`
- `src/merch/hooks/useUpdateMerchOrderStatusMutation.js`

## `src/notifications`

### Responsabilidad

Centro de avisos persistente, lectura/unread, SSE y suscripcion push del navegador.

### Inputs

- Inbox desde `/api/notifications`.
- Stream `/api/notifications/stream`.
- VAPID public key desde `/api/notifications/push-public-key`.
- Permiso del navegador y `PushSubscription`.

### Outputs

- Campana con contador/unread.
- Panel accesible de notificaciones.
- Invalidacion realtime de notificaciones.
- Alta/baja de push por dispositivo.
- Integracion con `src/service-worker/sw.js` para push y click.

### Ficheros clave

- `src/notifications/components/NotificationCenter.jsx`
- `src/notifications/api/notifications.js`
- `src/notifications/hooks/useNotificationsQuery.js`
- `src/notifications/hooks/useNotificationMutations.js`
- `src/notifications/hooks/useNotificationsRealtime.js`
- `src/notifications/hooks/usePushSubscription.js`
- `src/service-worker/sw.js`

## `src/profile`

### Responsabilidad

Experiencia del usuario autenticado: datos personales, actividad, wishlist visible y enlaces operativos.

### Inputs

- Sesion actual.
- Perfil propio y media.
- Actividad propia.
- Wishlist y resumen de wallet.

### Outputs

- Pantalla `/perfil`.
- Secciones conectadas del miembro.
- Proyeccion admin cuando el usuario tiene permisos.

### Ficheros clave

- `src/profile/pages/ProfilePage.jsx`
- `src/profile/components/ConnectedMemberProfileSections.jsx`
- `src/profile/hooks/useOwnProfileActivityQuery.js`
- `src/profile/utils/profileFormatters.js`
- `src/workspace/admin/components/AdminProfileDashboardSection.jsx`

## `src/wallet`

### Responsabilidad

Vista propia de saldo y ledger de coins.

### Inputs

- Lectura `/api/wallet`.
- Sesion autenticada.

### Outputs

- Pantalla `/wallet`.
- Saldo actual y movimientos legibles.

### Ficheros clave

- `src/wallet/pages/WalletPage.jsx`
- `src/wallet/hooks/useOwnWalletQuery.js`
- `src/wallet/api/wallet.js`

## `src/settings`

### Responsabilidad

Ajustes propios: sesiones, seguridad, preferencias de notificaciones y push.

### Inputs

- Sesion actual.
- Preferencias del usuario.
- Estado de push del navegador.

### Outputs

- Pantalla `/perfil/ajustes`.
- Cambio de password.
- Preferencias de notificaciones.
- Control de push si esta disponible.

### Ficheros clave

- `src/settings/pages/SettingsPage.jsx`
- `src/settings/pages/SettingsPageSections.jsx`
- `src/settings/pages/settingsPageModel.js`
- `src/settings/sessionPresentation.js`

## `src/workspace`

### Responsabilidad

Paneles internos transversales. Debe coordinar vistas, no esconder reglas de dominio.

### Inputs

- Rol, modo admin y seccion del usuario.
- Snapshots derivados de eventos, merch y auth.

### Outputs

- `/panel/admin`: shell de administracion y dashboard.
- `/panel/grupo`: vision operativa de grupo.
- `/panel/seccion`: selector de seccion para gestores y panel acotado por seccion.

### Ficheros clave

- `src/workspace/pages/AdminPanelPage.jsx`
- `src/workspace/pages/AdminDashboardHomePage.jsx`
- `src/workspace/pages/GroupPanelPage.jsx`
- `src/workspace/pages/SectionPanelPage.jsx`
- `src/workspace/group/groupPanelSnapshot.js`
- `src/workspace/section/sectionPanelSnapshot.js`
- `src/workspace/events/workspaceEventOperations.js`
- `src/workspace/admin/adminDashboardSnapshot.js`

## `src/legal`

### Responsabilidad

Documentos legales mostrados en rutas publicas y dialogos de la app.

### Ficheros clave

- `src/legal/legalDocuments.js`
- `src/legal/pages/LegalPage.jsx`
- `src/legal/components/LegalDocumentDialog.jsx`

## `src/shared`

### Responsabilidad

Infraestructura comun sin dominio de negocio concreto.

### Contenido actual

- Transporte: `shared/api/fetchJson.js`.
- Auth compartida: `shared/auth/roleAccess.js`.
- Secciones: `shared/sections/sectionCatalog.js`.
- UI: `AdminPageShell`, `BrandMark`, `ConfirmDialog`, `EmptyState`, `FormField`, `Glyphs`, `InitialsAvatar`, `RoutePendingState`, `SectionHeader`, `StatusBadge`, `StatusNotice`, `Toolbar`.
- Hooks: `useDialogFocusTrap`, `usePagedCollection`, `usePageMetadata`, `usePageMotion`, `useStatusFeedback`.
- Paginas: `NotFoundPage`, `RouteErrorPage`.
- Utils: `csv`, `imageEncoding`.
- Estilos: `tokens.css`, `layout.css`, `shell.css`, `events.css`, `merch.css`, `admin.css`, `accessibility.css`, `base.css`.

### Regla importante

`src/shared` no debe importar dominios. Si un componente empieza a conocer eventos, merch o auth concretos, debe moverse al dominio que lo posee.

## Reglas practicas

- Hook + API de un endpoint viven en el dominio que lo consume.
- UI compartida debe ser generica y reutilizable.
- No meter logica de dominio en `AppShell`.
- No usar `AuthContext` para datos de negocio.
- Pantallas pesadas deben mantenerse lazy-loaded desde `router.jsx`.
- Estados vacios, loading, error y focus deben ser coherentes y accesibles.
