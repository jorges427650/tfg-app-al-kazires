<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/01_frontend_modulos_y_ficheros.md
Modulo principal: doc/internal
Rol del fichero: Documento de lectura rapida de la capa frontend, organizado por dominios y responsabilidades de cada fichero relevante.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 01 - Frontend: modulos y ficheros
- Patron general del frontend
- Contratos por modulo
- Bootstrap y shell (`src/main.jsx` + `src/app/*`)
- Descripcion del modulo
- Inputs principales
- Outputs principales
- Puntos de entrada clave
- Modulo `src/auth`
- Modulo `src/events`
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 01 - Frontend: modulos y ficheros

## Patron general del frontend

La SPA se organiza por dominios funcionales. Cada dominio intenta contener todo lo necesario para operar su parte de negocio:

- rutas o pantallas en `pages/`
- piezas reutilizables del dominio en `components/`
- acceso a datos en `api/`
- queries y mutaciones en `hooks/`
- helpers locales en `utils/`
- backoffice del dominio en `admin/` cuando aplica

El flujo normal es:

```text
Page -> hooks -> api -> shared/api/fetchJson -> backend
```

## Contratos por modulo

La regla documental del frontend es esta:

- `descripcion`, `inputs principales` y `outputs principales` se escriben por modulo
- los ficheros se citan como puntos de entrada, no como contratos aislados
- si el comportamiento pertenece a un dominio, se documenta en el bloque de ese dominio aunque participe mas de un archivo

## Bootstrap y shell (`src/main.jsx` + `src/app/*`)

### Descripcion del modulo

Arranque real del cliente React. Orquesta providers globales, router, shell autenticado y cambio entre vista admin y vista usuario.

### Inputs principales

- `#root` del HTML base
- sesion previamente hidratada o pendiente de cargar
- ultima ruta y modo admin persistidos en cliente
- tabla de rutas publicas, autenticadas y de backoffice

### Outputs principales

- arbol React montado con contexto global
- resolucion de rutas y guards
- shell autenticado con navegacion y `Outlet`
- carga diferida de vistas secundarias con `Suspense`
- persistencia ligera de estado local de navegacion

### Puntos de entrada clave

- `src/main.jsx`
- `src/app/providers/AppProviders.jsx`
- `src/app/router.jsx`
- `src/app/shell/AppShell.jsx`
- `src/app/adminViewMode.js`
- `src/app/navigationPersistence.js`

## Modulo `src/auth`

### Descripcion del modulo

Gestiona identidad, sesion, acceso publico, perfil propio relacionado con la sesion y backoffice de usuarios.

### Inputs principales

- formularios de login, alta, verificacion PIN, activacion y reset
- respuesta de sesion actual desde `/auth/*`
- acciones admin sobre usuarios, roles, seccion y estado operativo
- media local del usuario antes de materializarla

### Outputs principales

- estado global de autenticacion disponible en `AuthContext`
- guards de navegacion y control de acceso en cliente
- UI publica de acceso y recuperacion
- panel admin de usuarios y permisos
- hidratacion segura de media propia y preferencia de modo admin

### Puntos de entrada clave

- `src/auth/context/AuthContext.jsx`
- `src/auth/api/session.js`
- `src/auth/pages/AuthPage.jsx`
- `src/auth/pages/PasswordSetupPage.jsx`
- `src/auth/components/PublicOnlyRoute.jsx`
- `src/auth/components/RequireAuth.jsx`
- `src/auth/components/RequireRole.jsx`
- `src/auth/admin/pages/AdminUsersPage.jsx`
- `src/auth/admin/components/AdminUsersDirectorySection.jsx`

## Modulo `src/events`

### Descripcion del modulo

Domina la agenda, el detalle de evento, la asistencia y el backoffice de eventos.

### Inputs principales

- filtros de listado, busqueda y segmentacion temporal
- `eventId` de detalle y acciones de asistencia
- formularios de creacion y edicion
- estado realtime derivado del runtime de eventos

### Outputs principales

- listado publico y detalle de eventos
- check-in y panel de asistencia
- editor admin y operaciones CRUD del dominio
- reflejo de cambios recientes en la UI

### Puntos de entrada clave

- `src/events/pages/EventsPage.jsx`
- `src/events/pages/EventDetailPage.jsx`
- `src/events/components/EventAttendancePanel.jsx`
- `src/events/components/EventsRealtimeBridge.jsx`
- `src/events/components/EventEditorForm.jsx`
- `src/events/api/events.js`
- `src/events/hooks/useEventsQuery.js`
- `src/events/hooks/useEventDetailQuery.js`
- `src/events/admin/pages/AdminEventsPage.jsx`
- `src/events/admin/pages/AdminEventEditorPage.jsx`

## Modulo `src/merch`

### Descripcion del modulo

Gestiona la tienda interna: catalogo, detalle, wishlist, stock visible y backoffice de articulos.

### Inputs principales

- filtros y navegacion por catalogo
- `itemId` de detalle
- acciones del usuario sobre wishlist
- formularios admin de articulo con tallas, colores, stock e imagenes

### Outputs principales

- listado publico de articulos y ficha de producto
- wishlist visible en perfil y catalogo
- editor admin de merch
- presentacion coherente de stock, tallas e imagenes

### Puntos de entrada clave

- `src/merch/pages/MerchPage.jsx`
- `src/merch/pages/MerchItemDetailPage.jsx`
- `src/merch/components/MerchProductCard.jsx`
- `src/merch/components/MerchWishlistButton.jsx`
- `src/merch/components/ProfileWishlistSection.jsx`
- `src/merch/components/MerchItemEditorForm.jsx`
- `src/merch/api/merch.js`
- `src/merch/hooks/useMerchCatalogQuery.js`
- `src/merch/admin/pages/AdminMerchPage.jsx`
- `src/merch/admin/pages/AdminMerchEditorPage.jsx`

## Modulo `src/profile`

### Descripcion del modulo

Presenta la experiencia principal del usuario autenticado fuera de los dominios de agenda y tienda.

### Inputs principales

- sesion ya autenticada
- datos propios de perfil, actividad y wallet
- wishlist y estado operativo proyectados hacia perfil

### Outputs principales

- pantalla de perfil del usuario
- proyeccion administrativa separada cuando el rol es `ADMIN`
- lectura de actividad reciente
- resumen de wallet y saldo

### Puntos de entrada clave

- `src/profile/pages/ProfilePage.jsx`
- `src/profile/components/AdminProfileDashboardSection.jsx`
- `src/profile/components/ConnectedMemberProfileSections.jsx`
- `src/profile/pages/WalletPage.jsx`
- `src/profile/hooks/useOwnProfileActivityQuery.js`
- `src/profile/hooks/useOwnWalletQuery.js`

## Modulo `src/settings`

### Descripcion del modulo

Agrupa la configuracion y las preferencias visibles para el usuario autenticado.

### Inputs principales

- sesiones visibles al usuario
- preferencias y metadatos de seguridad traducidos desde auth

### Outputs principales

- pagina de ajustes
- presentacion legible del estado de sesiones y preferencias

### Puntos de entrada clave

- `src/settings/pages/SettingsPage.jsx`
- `src/settings/sessionPresentation.js`

## Modulo `src/workspace`

### Descripcion del modulo

Carcasa interna transversal del espacio de gestion. No es un dominio de negocio y debe quedarse ligera.

### Inputs principales

- rol administrativo y modo actual del usuario
- accesos a vistas transversales del workspace

### Outputs principales

- layout interno del workspace
- dashboard minimo transversal
- placeholders controlados para zonas aun no especializadas

### Puntos de entrada clave

- `src/workspace/pages/AdminPanelPage.jsx`
- `src/workspace/pages/AdminDashboardHomePage.jsx`
- `src/workspace/pages/GroupPanelPage.jsx`
- `src/workspace/pages/SectionPanelPage.jsx`

### Regla importante

Si una funcionalidad de panel pertenece a usuarios, eventos o merch, debe vivir en `auth/admin`, `events/admin` o `merch/admin`.

## Modulo `src/shared`

### Descripcion del modulo

Infraestructura comun reutilizada por varios dominios de frontend.

### Inputs principales

- peticiones HTTP generadas por dominios
- componentes, hooks y utilidades compartidas entre varias rutas
- tokens y estilos globales consumidos por toda la SPA

### Outputs principales

- transporte HTTP comun (`fetchJson`)
- hooks transversales de metadata, paginacion y feedback
- componentes y paginas reutilizables
- estados de espera comunes para carga diferida de rutas
- sistema visual base y tokens de estilo

### Puntos de entrada clave

- `src/shared/api/fetchJson.js`
- `src/shared/hooks/usePagedCollection.js`
- `src/shared/hooks/useStatusFeedback.js`
- `src/shared/hooks/usePageMetadata.js`
- `src/shared/components/BrandMark.jsx`
- `src/shared/components/InitialsAvatar.jsx`
- `src/shared/components/RoutePendingState.jsx`
- `src/shared/pages/LegalPage.jsx`
- `src/shared/pages/NotFoundPage.jsx`
- `src/shared/pages/RouteErrorPage.jsx`
- `src/shared/styles/tokens.css`
- `src/shared/styles/base.css`

## Reglas practicas para ampliar frontend

- si un endpoint solo lo usa un dominio, su hook y su api viven dentro de ese dominio
- si una pieza visual no es transversal, no debe ir a `shared`
- no meter logica de dominio dentro de `AppShell`
- usar `AuthContext` solo para sesion/autenticacion, no para datos de negocio ajenos
- si una vista admin necesita formulario complejo, crear pagina de editor propia y mantener el listado sencillo
