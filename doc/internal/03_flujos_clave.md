<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/03_flujos_clave.md
Modulo principal: doc/internal
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 03 flujos clave.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 03 - Flujos clave
- 1. Arranque completo de la aplicacion
- Cliente
- Servidor
- 2. Login con correo y password
- Frontend
- Backend
- Resultado
- 3. Hidratacion de sesion y logout
- Hidratacion
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 03 - Flujos clave

## 1. Arranque completo de la aplicacion

### Cliente
1. El navegador carga `apps/web/index.html`.
2. `src/main.jsx` monta React.
3. `AppProviders.jsx` crea `React Query` y `AuthProvider`.
4. `AuthProvider` intenta hidratar sesion con `GET /auth/session`.
5. `router.jsx` decide si se entra a rutas publicas, privadas o admin.

### Servidor
1. `server.js` intenta cargar `createApp()`.
2. `server/config/env.js` valida el runtime.
3. `server/app.js` aplica middlewares globales.
4. `registerDomainRoutes.js` conecta auth, eventos, merch, wallet y legales.
5. `registerSpaRoutes.js` sirve la build de Vite.
6. `registerErrorHandling.js` unifica errores.

## 2. Login con correo y password

### Frontend
1. El usuario abre `/acceso`.
2. `AuthPage.jsx` muestra `LoginForm.jsx`.
3. `LoginForm` delega el submit en `AuthContext`.
4. `AuthContext` llama a `auth/api/session.js`.
5. `fetchJson.js` envia `POST /auth/login/password`.

### Backend
1. `auth/session/routes.js` recibe la peticion.
2. `auth/session/schema.js` valida email, password y `rememberMe`.
3. `auth/session/repository.js` busca el usuario y compara el hash.
4. Si es correcto, crea la sesion y escribe la cookie.
5. Devuelve `session` resumida con usuario y roles.

### Resultado
- la SPA actualiza `session`
- `AppShell` adapta la navegacion
- si el usuario es `ADMIN`, se respeta su modo admin/usuario guardado

## 3. Hidratacion de sesion y logout

### Hidratacion
1. `AuthProvider` llama a `fetchCurrentSession()` al montar.
2. El backend lee la cookie y valida el token de sesion.
3. Si la sesion es valida, devuelve `session`.
4. El cliente desbloquea la SPA autenticada.

### Logout
1. El usuario pulsa salir en la shell.
2. `AuthContext` ejecuta `logout()`.
3. El backend revoca la sesion actual y limpia la cookie.
4. El cliente limpia la cache y vuelve a `/acceso`.

## 4. Alta autonoma con PIN

### Solicitud de PIN
1. El usuario completa `SignupStoryForm.jsx`.
2. `AuthContext` llama a `requestSignupPin()`.
3. `auth/signup/emailVerificationRoutes.js` valida el payload.
4. `emailVerificationRepository.js` genera un PIN temporal y guarda su hash.
5. `emailSender.js` envia el correo.

### Verificacion final
1. El usuario introduce el PIN y su password final.
2. `AuthContext` llama a `verifySignupPin()`.
3. El backend valida el PIN vigente, la password y el contexto del alta.
4. Crea o reactiva el usuario, registra aceptaciones legales, asigna roles base y crea sesion.
5. La SPA entra autenticada sin paso manual adicional.

## 5. Setup y reset de password

### Setup inicial
1. Se abre `/activar` con el token de setup.
2. `PasswordSetupPage.jsx` reutiliza la UI de password.
3. `auth/session/routes.js` ejecuta `POST /auth/password/setup`.
4. `repository.js` valida el token, guarda la password y crea sesion.

### Reset
1. El usuario solicita reset desde `/acceso`.
2. `AuthContext` llama a `requestPasswordReset()`.
3. El backend genera un token opaco y envia el correo.
4. El usuario abre `/recuperar` y define nueva password.
5. El backend consume el token, actualiza la password, revoca sesiones previas y crea una nueva.

## 6. Cambio entre vista admin y vista usuario

1. Un usuario con rol `ADMIN` entra autenticado.
2. `AppShell` lee `adminViewMode` desde persistencia local.
3. Si el modo es `admin`, el index redirige al workspace interno.
4. Si el modo es `user`, el index redirige a la experiencia normal.
5. El switch de shell permite alternar sin cambiar la sesion real.

## 7. Gestion admin de usuarios

### Lectura del directorio
1. `auth/admin/pages/AdminUsersPage.jsx` usa `useAdminUsersQuery()`.
2. `auth/admin/api/adminUsers.js` llama al backend.
3. `auth/session/repository.js` proyecta usuarios, roles, seccion y `last_active_at`.
4. La tabla renderiza filtros, orden y acciones.

### Mutaciones
- cambio de estado operativo
- cambio de seccion
- cambio de roles
- borrado de usuario

Todos esos cambios pasan por hooks admin especificos y vuelven al mismo repositorio de sesion para mantener coherencia del agregado auth.

## 8. Gestion de eventos

### Lectura publica
1. `EventsPage.jsx` usa `useEventsQuery()`.
2. `events/api/events.js` llama a `GET /events`.
3. `eventRepository.js` filtra segun publicacion, rol y seccion.
4. La UI presenta resumen y detalle del evento.

### Backoffice
1. `AdminEventsPage.jsx` lista eventos con informacion minima.
2. `Anadir evento` abre `AdminEventEditorPage.jsx`.
3. `EventEditorForm.jsx` centraliza el formulario.
4. Las mutaciones usan `useCreateEventMutation`, `useUpdateEventMutation` y `useDeleteEventMutation`.
5. El backend materializa media si hace falta y actualiza el estado runtime del dominio.

### Asistencia y realtime
- `EventAttendancePanel.jsx` y hooks de attendance consumen el subdominio de asistencia.
- `EventsRealtimeBridge.jsx` se apoya en el servicio realtime para refrescar cambios relevantes.

## 9. Gestion de merch, stock y wishlist

### Catalogo publico
1. `MerchPage.jsx` usa `useMerchCatalogQuery()`.
2. `merch/api/merch.js` llama a `GET /merch`.
3. `merchRepository.js` devuelve solo articulos publicados para usuarios normales.
4. La UI filtra por categoria, tipo y talla.

### Detalle del articulo
1. Se entra en `/tienda/:itemId`.
2. `MerchItemDetailPage.jsx` carga un unico articulo por `itemId`.
3. El mismo componente renderiza imagenes, tallas, stock y acciones a partir de datos backend.

### Wishlist
1. `MerchWishlistButton.jsx` anade o quita articulos.
2. El backend persiste en `merch_wishlist_entries`.
3. `ProfileWishlistSection.jsx` refleja la wishlist en perfil.

### Backoffice de tienda
1. `AdminMerchPage.jsx` muestra inventario simple.
2. `AdminMerchEditorPage.jsx` crea o edita articulos.
3. `MerchItemEditorForm.jsx` centraliza el contrato del formulario.
4. El backend normaliza tallas, inventario, categorias, `coins` e imagenes.

## 10. Perfil, media propia y preferencias

1. `ProfilePage.jsx` consume datos de perfil, actividad y wishlist.
2. `AuthContext` actualiza perfil propio y preferencias de notificacion.
3. El backend materializa imagenes de perfil/banner si llegan como data URL.
4. Si una imagen gestionada se sustituye, se limpia su referencia anterior.

## 11. Runtime de media

1. Un formulario puede enviar una data URL o una referencia ya gestionada.
2. El repositorio correspondiente resuelve la referencia final via `server/media/mediaStorage.js`.
3. `server/app.js` publica el directorio de media en `MEDIA_PUBLIC_BASE_URL`.
4. Los consumidores reciben ya una URL lista para renderizar.

## 12. Seguridad transversal

Cada mutacion sensible pasa por varias capas:

- cabeceras de seguridad
- comprobacion de origen/intencion
- rate limits segun endpoint
- cookie `HttpOnly` / `Secure` / `SameSite=Lax`
- hashing seguro con `scrypt`
- errores genericos donde no conviene revelar existencia de cuenta

## 13. Donde tocar segun el flujo

- login, logout, setup, reset: `src/auth/*` + `server/auth/session/*`
- alta por PIN: `src/auth/*` + `server/auth/signup/*`
- panel de usuarios: `src/auth/admin/*` + `server/auth/session/*`
- eventos: `src/events/*` + `server/events/*`
- merch y wishlist: `src/merch/*` + `server/merch/*`
- media: `server/media/*`
- modo admin: `src/app/*` + `src/workspace/*`
