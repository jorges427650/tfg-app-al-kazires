<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/04_inventario_tecnico.md
Modulo principal: doc/internal
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 04 inventario tecnico.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 04 - Inventario tecnico
- Para que sirve este documento
- Entradas raiz de `apps/web`
- Runtime y build
- Persistencia
- Dominio compartido
- Inventario de frontend por prioridad
- 1. Ficheros que casi siempre importan
- 2. Superficie publica
- Auth publica
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 04 - Inventario tecnico

## Para que sirve este documento

Este inventario no intenta sustituir las cabeceras de cada fichero. Su objetivo es responder dos preguntas rapidamente:

- donde esta la pieza que necesito tocar
- que ficheros son realmente importantes en cada area

## Entradas raiz de `apps/web`

### Runtime y build

- `server.js`: arranque real del proceso Node
- `server/app.js`: composicion Express
- `index.html`: shell HTML del cliente
- `vite.config.js`: Vite, PWA, proxy local y chunking
- `.env.example`: checklist de configuracion runtime
- `package.json`: scripts, version y dependencias

### Persistencia

- `db/schema.sql`: foto actual del esquema
- `db/migrations/*`: historia de cambios reales sobre MySQL

### Dominio compartido

- `domain/access/roleAccess.js`
- `domain/events/eventCatalog.js`
- `domain/merch/merchCatalog.js`
- `domain/merch/merchModel.js`
- `domain/organization/sectionCatalog.js`

## Inventario de frontend por prioridad

### 1. Ficheros que casi siempre importan

- `src/app/router.jsx`
- `src/app/shell/AppShell.jsx`
- `src/auth/context/AuthContext.jsx`
- `src/shared/api/fetchJson.js`
- `src/shared/styles/base.css`
- `src/shared/styles/tokens.css`

### 2. Superficie publica

#### Auth publica
- `src/auth/pages/AuthPage.jsx`
- `src/auth/pages/PasswordSetupPage.jsx`
- `src/auth/components/LoginForm.jsx`
- `src/auth/components/SignupStoryForm.jsx`
- `src/auth/components/VerifySignupPinForm.jsx`
- `src/auth/components/ResetPasswordRequestForm.jsx`

#### Eventos
- `src/events/pages/EventsPage.jsx`
- `src/events/pages/EventDetailPage.jsx`
- `src/events/components/EventAttendancePanel.jsx`

#### Merch
- `src/merch/pages/MerchPage.jsx`
- `src/merch/pages/MerchItemDetailPage.jsx`
- `src/merch/components/MerchProductCard.jsx`
- `src/merch/components/MerchWishlistButton.jsx`

#### Perfil y ajustes
- `src/profile/pages/ProfilePage.jsx`
- `src/profile/pages/WalletPage.jsx`
- `src/settings/pages/SettingsPage.jsx`

### 3. Backoffice frontend

#### Usuarios
- `src/auth/admin/pages/AdminUsersPage.jsx`
- `src/auth/admin/components/AdminUsersDirectorySection.jsx`
- `src/auth/admin/hooks/*`
- `src/auth/admin/api/adminUsers.js`

#### Eventos
- `src/events/admin/pages/AdminEventsPage.jsx`
- `src/events/admin/pages/AdminEventEditorPage.jsx`
- `src/events/components/EventEditorForm.jsx`

#### Merch
- `src/merch/admin/pages/AdminMerchPage.jsx`
- `src/merch/admin/pages/AdminMerchEditorPage.jsx`
- `src/merch/components/MerchItemEditorForm.jsx`

#### Shell admin
- `src/workspace/pages/AdminPanelPage.jsx`
- `src/workspace/pages/AdminDashboardHomePage.jsx`

### 4. Hooks y APIs de dominio

#### Auth
- `src/auth/api/session.js`
- `src/auth/hooks/useOwnProfileMediaQuery.js`

#### Events
- `src/events/api/events.js`
- `src/events/hooks/*`

#### Merch
- `src/merch/api/merch.js`
- `src/merch/hooks/*`

#### Profile
- `src/profile/hooks/*`

## Inventario de backend por prioridad

### 1. Runtime base

- `server/config/env.js`
- `server/db/pool.js`
- `server/db/runtimeSchemaValidation.js`
- `server/http/registerDomainRoutes.js`
- `server/security/*`

### 2. Auth y permisos

- `server/auth/session/repository.js`
- `server/auth/session/routes.js`
- `server/auth/session/schema.js`
- `server/auth/session/cookies.js`
- `server/auth/authorization/bootstrapRepository.js`
- `server/auth/authorization/guards.js`
- `server/auth/signup/emailVerificationRepository.js`
- `server/auth/signup/emailVerificationRoutes.js`
- `server/auth/signup/policyAcceptanceRepository.js`

### 3. Events

- `server/events/eventRepository.js`
- `server/events/eventRoutes.js`
- `server/events/eventSchema.js`
- `server/events/eventAttendanceRepository.js`
- `server/events/eventRealtimeService.js`
- `server/events/eventMediaRetentionService.js`

### 4. Merch

- `server/merch/merchRepository.js`
- `server/merch/merchRoutes.js`
- `server/merch/merchSchema.js`

### 5. Media, notificaciones y wallet

- `server/media/imageReference.js`
- `server/media/mediaStorage.js`
- `server/notifications/emailSender.js`
- `server/wallet/walletRepository.js`

## Scripts relevantes

### App
- `scripts/bootstrap-admin.js`: crear o reactivar admin
- `scripts/check-architecture.js`: guardrail de estructura
- `scripts/run-server-tests.js`: runner estable de tests server
- `scripts/dbmate.js`: wrapper de migraciones
- `scripts/deploy-prepare.js`: pasos previos de despliegue
- `scripts/materialize-legacy-user-media.js`: migracion de media legacy

### Documentacion
- `doc/scripts/generate-docs.mjs`: genera tablero y visualizacion del estado del proyecto
- `doc/scripts/sync-internal-file-headers.mjs`: sincroniza cabeceras tecnicas de fichero

## Base de datos: tablas que mas importan hoy

### Auth
- `users`
- `roles`
- `user_roles`
- `user_sessions`
- `password_setup_tokens`
- `email_verification_codes`
- `policy_documents`
- `policy_acceptances`

### Events
- `events`
- `event_attendances`
- `event_attendance_pins`
- `event_runtime_state`

### Merch
- `merch_items`
- `merch_wishlist_entries`
- `merch_runtime_state`

### Otros
- `user_coin_ledger`
- `schema_migrations`

## Donde empezar segun la tarea

- cambiar visual general: `src/shared/styles/*`, `AppShell.jsx`, pantallas del dominio
- cambiar permisos: `domain/access/roleAccess.js`, `server/auth/authorization/*`, `RequireRole.jsx`
- cambiar login o sesion: `AuthContext.jsx`, `session.js`, `server/auth/session/*`
- cambiar alta por PIN: `src/auth/components/*`, `server/auth/signup/*`, `emailSender.js`
- cambiar tienda: `src/merch/*`, `server/merch/*`, `domain/merch/*`
- cambiar eventos: `src/events/*`, `server/events/*`, `domain/events/*`
- cambiar esquema: nueva migracion en `db/migrations/` + validacion runtime si aplica
