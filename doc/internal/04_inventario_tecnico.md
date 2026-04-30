<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/04_inventario_tecnico.md
Modulo principal: doc/internal
Rol del fichero: Inventario tecnico vivo de ficheros, modulos, scripts y tablas importantes.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/package.json
- apps/web/src/app/router.jsx
- apps/web/server/http/registerDomainRoutes.js
- apps/web/scripts/check-architecture.js
- apps/web/db/migrations
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 04 - Inventario tecnico
- Entradas raiz
- Frontend por dominio
- Backend por dominio
- Base de datos
- Scripts
- Donde empezar segun la tarea
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 04 - Inventario tecnico

Este inventario sirve para encontrar rapido la pieza correcta antes de tocar codigo. No sustituye a los contratos de `01`, `02`, `03` y `09`; los complementa.

## Entradas raiz de `apps/web`

### Runtime y build

- `server.js`: entrada real del proceso Node en Hostinger y local.
- `server/app.js`: composition root de Express.
- `index.html`: shell HTML de la SPA.
- `vite.config.js`: Vite, React, PWA, proxy local, splitting y build.
- `package.json`: scripts, version, dependencias y `postinstall`.
- `.env.example`: referencia de variables sin secretos.

### Persistencia

- `db/migrations/*`: fuente de verdad del esquema y catalogos persistidos.
- `db/schema.sql`: snapshot reservado para `dbmate`; hoy funciona como placeholder documental.
- `server/db/runtimeSchemaValidation.js`: guardrail de tablas, columnas, indices y catalogos que el runtime necesita.

### Dominio compartido

- `domain/access/roleAccess.js`: codigos de rol y grupos de permisos compartidos.
- `domain/events/eventCatalog.js`: tipos de evento y rewards base.
- `domain/events/eventAttendancePolicy.js`: reglas temporales de PIN.
- `domain/merch/merchCatalog.js`: catalogos de tienda.
- `domain/merch/merchModel.js`: helpers de modelo merch.
- `domain/merch/merchOrders.js`: estados y politicas de pedido.
- `domain/organization/sectionCatalog.js`: secciones y alcances validos.

## Frontend por dominio

### App y shell

- `src/main.jsx`
- `src/app/providers/AppProviders.jsx`
- `src/app/router.jsx`
- `src/app/shell/AppShell.jsx`
- `src/app/adminViewMode.js`
- `src/app/navigationPersistence.js`
- `src/app/workspaceFeatureFlags.js`

### Auth y usuarios

- `src/auth/context/AuthContext.jsx`
- `src/auth/api/session.js`
- `src/auth/pages/AuthPage.jsx`
- `src/auth/pages/PasswordSetupPage.jsx`
- `src/auth/components/LoginForm.jsx`
- `src/auth/components/SignupStoryForm.jsx`
- `src/auth/components/VerifySignupPinForm.jsx`
- `src/auth/components/ResetPasswordRequestForm.jsx`
- `src/auth/components/RequireAuth.jsx`
- `src/auth/components/RequireRole.jsx`
- `src/auth/admin/pages/AdminUsersPage.jsx`
- `src/auth/admin/components/AdminUsersDirectorySection.jsx`
- `src/auth/admin/components/AdminUsersDirectoryTable.jsx`
- `src/auth/admin/hooks/*`
- `src/auth/admin/api/adminUsers.js`

### Eventos

- `src/events/pages/EventsPage.jsx`
- `src/events/pages/EventsPageComponents.jsx`
- `src/events/pages/EventDetailPage.jsx`
- `src/events/components/EventAttendancePanel.jsx`
- `src/events/components/EventEditorForm.jsx`
- `src/events/components/EventsRealtimeBridge.jsx`
- `src/events/api/events.js`
- `src/events/hooks/*`
- `src/events/admin/pages/AdminEventsPage.jsx`
- `src/events/admin/pages/AdminEventEditorPage.jsx`
- `src/events/utils/eventPresentation.js`

### Merch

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
- `src/merch/api/merch.js`
- `src/merch/hooks/*`

### Notificaciones

- `src/notifications/components/NotificationCenter.jsx`
- `src/notifications/api/notifications.js`
- `src/notifications/hooks/useNotificationsQuery.js`
- `src/notifications/hooks/useNotificationMutations.js`
- `src/notifications/hooks/useNotificationsRealtime.js`
- `src/notifications/hooks/usePushSubscription.js`
- `src/service-worker/sw.js`

### Perfil, wallet, ajustes y legales

- `src/profile/pages/ProfilePage.jsx`
- `src/profile/components/ConnectedMemberProfileSections.jsx`
- `src/profile/hooks/useOwnProfileActivityQuery.js`
- `src/wallet/pages/WalletPage.jsx`
- `src/wallet/hooks/useOwnWalletQuery.js`
- `src/settings/pages/SettingsPage.jsx`
- `src/settings/pages/SettingsPageSections.jsx`
- `src/legal/pages/LegalPage.jsx`
- `src/legal/components/LegalDocumentDialog.jsx`

### Workspace interno

- `src/workspace/pages/AdminPanelPage.jsx`
- `src/workspace/pages/AdminDashboardHomePage.jsx`
- `src/workspace/pages/GroupPanelPage.jsx`
- `src/workspace/pages/SectionPanelPage.jsx`
- `src/workspace/admin/adminDashboardSnapshot.js`
- `src/workspace/group/groupPanelSnapshot.js`
- `src/workspace/section/sectionPanelSnapshot.js`
- `src/workspace/events/workspaceEventOperations.js`

### Shared frontend

- `src/shared/api/fetchJson.js`
- `src/shared/auth/roleAccess.js`
- `src/shared/components/AdminPageShell.jsx`
- `src/shared/components/ConfirmDialog.jsx`
- `src/shared/components/EmptyState.jsx`
- `src/shared/components/FormField.jsx`
- `src/shared/components/RoutePendingState.jsx`
- `src/shared/components/SectionHeader.jsx`
- `src/shared/components/StatusBadge.jsx`
- `src/shared/components/StatusNotice.jsx`
- `src/shared/components/Toolbar.jsx`
- `src/shared/hooks/useDialogFocusTrap.js`
- `src/shared/hooks/usePagedCollection.js`
- `src/shared/hooks/usePageMotion.js`
- `src/shared/hooks/useStatusFeedback.js`
- `src/shared/styles/tokens.css`
- `src/shared/styles/layout.css`
- `src/shared/styles/shell.css`
- `src/shared/styles/events.css`
- `src/shared/styles/merch.css`
- `src/shared/styles/admin.css`
- `src/shared/styles/accessibility.css`
- `src/shared/styles/base.css`

## Backend por dominio

### Runtime base

- `server/config/env.js`
- `server/db/pool.js`
- `server/db/runtimeSchemaValidation.js`
- `server/http/registerDomainRoutes.js`
- `server/http/registerHealthRoutes.js`
- `server/http/registerSpaRoutes.js`
- `server/http/registerErrorHandling.js`
- `server/http/routeToolkit.js`
- `server/security/*`

### Auth y usuarios

- `server/auth/authorization/guards.js`
- `server/auth/authorization/roleCatalog.js`
- `server/auth/authorization/bootstrapRepository.js`
- `server/auth/session/routes.js`
- `server/auth/session/schema.js`
- `server/auth/session/repository.js`
- `server/auth/session/cookies.js`
- `server/auth/session/clientContext.js`
- `server/auth/signup/emailVerificationRoutes.js`
- `server/auth/signup/emailVerificationRepository.js`
- `server/auth/signup/registrationRequestRoutes.js`
- `server/auth/signup/registrationRequestRepository.js`
- `server/auth/signup/policyAcceptanceRepository.js`

### Events

- `server/events/eventRoutes.js`
- `server/events/eventSchema.js`
- `server/events/eventRepository.js`
- `server/events/eventAttendanceRepository.js`
- `server/events/eventAttendanceSchema.js`
- `server/events/eventRealtimeService.js`
- `server/events/eventMediaRetentionService.js`

### Merch y pedidos

- `server/merch/merchRoutes.js`
- `server/merch/merchSchema.js`
- `server/merch/merchRepository.js`
- `server/merch/merchOrderRepository.js`

### Notificaciones

- `server/notifications/domainNotifications.js`
- `server/notifications/notificationRepository.js`
- `server/notifications/notificationRoutes.js`
- `server/notifications/notificationRealtimeService.js`
- `server/notifications/notificationPushService.js`
- `server/notifications/notificationSchedulerService.js`
- `server/notifications/emailSender.js`

### Media, profile y wallet

- `server/media/imageReference.js`
- `server/media/readableImageReference.js`
- `server/media/mediaStorage.js`
- `server/profile/profileRoutes.js`
- `server/profile/profileRepository.js`
- `server/wallet/walletRoutes.js`
- `server/wallet/walletRepository.js`
- `server/shared/domainError.js`

## Base de datos

Tablas operativas principales:

| Area | Tablas |
| --- | --- |
| Auth | `users`, `roles`, `user_roles`, `user_sessions`, `password_setup_tokens`, `password_reset_tokens`, `email_verification_codes`, `policy_documents`, `policy_acceptances`, `registration_requests` |
| Eventos | `events`, `event_runtime_state`, `event_attendance_pins`, `event_attendances` |
| Coins | `user_coin_ledger`, `users.coin_balance` |
| Merch | `merch_items`, `merch_wishlist_entries`, `merch_runtime_state`, `merch_orders`, `merch_order_lines` |
| Notificaciones | `notifications`, `push_subscriptions`, `notification_runtime_state`, `notification_push_config` |
| Catalogos | `sections`, `event_types`, `operational_statuses`, `merch_order_statuses`, `coin_reason_types`, `notification_types` |
| Migraciones | `schema_migrations` |

Migraciones recientes relevantes:

- `20260426120000_merch_orders_schema.sql`
- `20260427110000_merch_order_wallet_ledger.sql`
- `20260427170000_notifications_schema.sql`
- `20260427200000_notification_push_config.sql`
- `20260428103000_normalize_operational_catalogs.sql`

## Scripts relevantes

Desde `apps/web`:

- `npm run dev`: cliente Vite y servidor Node en paralelo.
- `npm run build`: build de produccion de la SPA.
- `npm run arch:check`: reglas de arquitectura y dependencias.
- `npm run test:server`: tests Node del backend.
- `npm run db:status`: estado de migraciones.
- `npm run db:migrate`: aplicar migraciones.
- `npm run db:dump`: snapshot de schema con `dbmate`.
- `npm run bootstrap:admin`: crear o reactivar admin.
- `npm run media:materialize-users`: migracion de media legacy.
- `npm start`: arrancar Express.

Desde raiz:

- `node doc/scripts/generate-docs.mjs`: regenerar tablero documental.
- `node doc/scripts/sync-internal-file-headers.mjs`: sincronizar cabeceras tecnicas, revisando diff antes de commit.

## Donde empezar segun la tarea

| Tarea | Mirar primero |
| --- | --- |
| Login, sesion, reset o alta PIN | `src/auth/*`, `server/auth/session/*`, `server/auth/signup/*` |
| Roles o permisos | `domain/access/roleAccess.js`, `src/shared/auth/roleAccess.js`, `server/auth/authorization/guards.js` |
| Eventos o asistencia | `src/events/*`, `server/events/*`, `domain/events/*` |
| PIN de asistencia | `EventAttendancePanel.jsx`, `eventAttendanceRepository.js`, `eventAttendancePolicy.js` |
| Tienda/catalogo | `src/merch/*`, `server/merch/merchRepository.js`, `domain/merch/*` |
| Pedidos/coins/stock | `MerchOrdersPage.jsx`, `merchOrderRepository.js`, `domain/merch/merchOrders.js` |
| Notificaciones/push | `src/notifications/*`, `server/notifications/*`, `src/service-worker/sw.js` |
| Perfil/media | `src/profile/*`, `server/profile/*`, `server/media/*` |
| Wallet | `src/wallet/*`, `server/wallet/*`, `user_coin_ledger` |
| Panel seccion/grupo/admin | `src/workspace/*` y dominios fuente |
| CSS/UI global | `src/shared/styles/*` |
| BD | `db/migrations`, `runtimeSchemaValidation.js` |
| Seguridad HTTP | `server/security/*`, `server/http/*`, `fetchJson.js` |

Regla practica: si no sabes si algo es `shared`, probablemente todavia pertenece a un dominio concreto.
