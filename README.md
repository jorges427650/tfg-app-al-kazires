<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: README.md
Modulo principal: proyecto
Rol del fichero: Entrada principal para operadores y desarrolladores. Resume producto, arquitectura, despliegue y documentacion viva.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- doc/README.md
- doc/internal/README.md
- apps/web/package.json
- apps/web/server.js

Puntos de entrada / bloques principales:
- Al-Kazires-App
- Estado actual
- Arquitectura
- Hostinger
- Desarrollo local
- Scripts
- Documentacion
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Al-Kazires-App

Aplicacion web/PWA del Grupo Scout Al-Kazires para centralizar eventos, asistencia, coins, merch, pedidos, notificaciones y paneles internos en una unica app `React + Express` desplegada en Hostinger.

> [!IMPORTANT]
> El estado actual es una prebeta activa en desarrollo. La app ya tiene backend real con MySQL, sesion por cookie, eventos, asistencia por PIN, wallet, tienda, pedidos, notificaciones persistentes, push web opcional y paneles por rol.

## Estado actual

- Rama de despliegue: `production`
- Dominio objetivo: `https://app.al-kazires.org`
- Raiz Hostinger: `apps/web`
- Entry point: `server.js`
- Stack: `React 19`, `Vite`, `Express 5`, `MySQL/MariaDB`, `React Query`, `dbmate`, `PWA`
- Acceso publico principal: `/acceso`
- Rutas privadas principales: eventos, tienda, pedidos, perfil, wallet, ajustes y paneles internos.

Funcionalidades implementadas:

- Alta por PIN enviado por email.
- Login email/password con sesion `HttpOnly`.
- Setup y reset de password por token.
- Roles `SCOUTER`, `COORD_SECCION`, `COORD_GRUPO`, `MERCH`, `ADMIN`.
- Eventos con listados futuros/pasados, detalle, backoffice, portada, seccion, PIN y asistencia.
- Coins por asistencia y ledger auditable.
- Tienda con catalogo, detalle, wishlist, carrito y checkout seguro.
- Pedidos con estados `recibido`, `preparado`, `entregado`.
- Disputa/devolucion durante 15 dias desde entrega.
- Panel merch/admin para catalogo, stock y gestion de pedidos.
- Perfil, ajustes, sesiones y wallet.
- Notificaciones persistentes, SSE, push web opcional y recordatorios.
- Panel admin, panel grupo y panel seccion con selector de seccion.
- CSS modular, shared UI, lazy loading y guardrails de arquitectura.

## Arquitectura

El repo sigue una screaming architecture real: los dominios del producto se ven en la estructura.

```text
/
  doc/                  Documentacion funcional, tecnica y operativa
  apps/
    web/
      domain/           Reglas puras y catalogos compartidos
      src/              SPA React por dominios
      server/           Backend Express por dominios
      db/               Migraciones dbmate
      public/           Assets publicos y PWA
      scripts/          Automatismos de app, despliegue y checks
      server.js         Entrada Node para Hostinger
      vite.config.js    Build Vite + PWA
      package.json      Scripts y dependencias
```

Dominios principales:

- `auth`: sesion, alta, reset, usuarios, roles y administracion.
- `events`: agenda, detalle, backoffice, PIN, asistencia y realtime.
- `merch`: catalogo, wishlist, carrito, pedidos, estados y disputas.
- `notifications`: inbox, unread, SSE, push y scheduler.
- `profile`: experiencia del miembro.
- `wallet`: saldo y movimientos de coins.
- `workspace`: paneles internos que componen datos de otros dominios.
- `shared`: componentes, hooks y utilidades sin reglas de negocio concretas.

Guardrail:

```powershell
cd apps/web
npm run arch:check
```

## Hostinger

Configuracion esperada en hPanel:

- Preset/framework: `Express`
- Rama: `production`
- Node.js: `22.x`
- Directorio raiz: `apps/web`
- Archivo de entrada: `server.js`
- Gestor de paquetes: `npm`

Notas operativas:

- Los secretos viven en variables de entorno de Hostinger, no en archivos publicados.
- `postinstall` ejecuta preparacion de despliegue, migraciones y build cuando corresponde.
- `MEDIA_STORAGE_DIR` debe apuntar a almacenamiento persistente fuera de builds rotatorios.
- `MEDIA_PUBLIC_BASE_URL` debe mantenerse como `/media` salvo cambio consciente.
- Para migraciones, es recomendable separar una cuenta con permisos DDL de la cuenta runtime.
- La PWA puede conservar recursos viejos tras despliegue; si se cambia frontend visible, hacer recarga fuerte en pruebas.

Variables importantes:

- `NODE_ENV`
- `APP_URL`
- `SESSION_COOKIE_NAME`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` o `DB_SOCKET_PATH`
- `DBMATE_DATABASE_URL`
- `CRON_SECRET`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`
- `EMAIL_PIN_TTL_MINUTES`, `EMAIL_PIN_MAX_ATTEMPTS`, `EMAIL_PIN_RESEND_COOLDOWN_SECONDS`
- `PASSWORD_RESET_TTL_MINUTES`
- `MEDIA_STORAGE_DIR`, `MEDIA_PUBLIC_BASE_URL`
- `PUSH_VAPID_SUBJECT`, `PUSH_VAPID_PUBLIC_KEY`, `PUSH_VAPID_PRIVATE_KEY`
- `NOTIFICATION_REMINDER_INTERVAL_MINUTES`, `NOTIFICATION_REMINDER_STARTUP_DELAY_SECONDS`

Health checks:

```bash
curl https://app.al-kazires.org/health
curl -H "x-internal-health-secret: <CRON_SECRET>" https://app.al-kazires.org/health/db
curl -H "x-internal-health-secret: <CRON_SECRET>" https://app.al-kazires.org/health/media
```

## Desarrollo local

```powershell
cd apps/web
npm install
Copy-Item .env.example .env
npm run db:migrate
npm run dev
```

URLs locales:

- Cliente Vite: `http://localhost:5173`
- Servidor Express: `http://localhost:3000`
- Acceso: `http://localhost:5173/acceso`
- Health: `http://localhost:3000/health`

Antes de tocar datos en local, revisa `apps/web/db/README.md`.

## Scripts

Desde `apps/web`:

```powershell
npm run dev
npm run build
npm run arch:check
npm run test:server
npm run db:status
npm run db:migrate
npm run db:dump
npm run bootstrap:admin -- --full-name "Nombre Apellidos" --email admin@al-kazires.org --password "ClaveSegura123"
npm start
```

Validacion recomendada antes de publicar:

```powershell
npm run arch:check
npm run build
npm run test:server
```

## Documentacion

Puntos de entrada:

- Indice general: `doc/README.md`
- Codigo y arquitectura: `doc/internal/README.md`
- Mapa tecnico: `doc/internal/00_mapa_general_codigo.md`
- Frontend: `doc/internal/01_frontend_modulos_y_ficheros.md`
- Backend: `doc/internal/02_backend_modulos_y_ficheros.md`
- Flujos: `doc/internal/03_flujos_clave.md`
- Inventario tecnico: `doc/internal/04_inventario_tecnico.md`
- Onboarding: `doc/internal/06_onboarding_30_min.md`
- Runtime y datos: `doc/internal/07_runtime_y_datos.md`
- UI direction: `doc/internal/08_ui_direction_2026-04-18.md`
- Contratos internos: `doc/internal/09_contratos_internos.md`
- Migraciones: `apps/web/db/README.md`

`doc/v1/` queda como historico funcional. Si contradice `doc/internal/`, manda la documentacion interna actual.

## Mantenimiento documental

Cuando cambie el producto:

- Regla de negocio: actualizar `doc/internal/09_contratos_internos.md`.
- Ruta o flujo: actualizar `doc/internal/03_flujos_clave.md`.
- Modulo o fichero importante: actualizar `doc/internal/01`, `02` o `04`.
- Datos o variables: actualizar `doc/internal/07_runtime_y_datos.md` y `apps/web/db/README.md` si aplica.
- Registrar cambios relevantes en `doc/CHANGELOG_DOCS.md`.
