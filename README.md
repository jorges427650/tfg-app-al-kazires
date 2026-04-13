<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: README.md
Modulo principal: proyecto
Rol del fichero: Documento raiz de entrada para operadores y desarrolladores. Resume el producto, el estado actual, el despliegue en Hostinger y los comandos de trabajo mas frecuentes.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/README.md

Puntos de entrada / bloques principales:
- Al-Kazires-App
- Documentacion actual recomendada
- Estado
- Estructura tecnica base
- Hostinger
- Scripts
- Desarrollo local
- Documentacion
- v1 - Descubrimiento
- v1 - Requisitos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Al-Kazires-App

Aplicacion web/PWA del Grupo Scout Al-Kazires para gestionar eventos, asistencia, coins y merch desde un unico sitio `Node.js` desplegado en Hostinger.

> [!IMPORTANT]
> El estado real actual del proyecto ya supera los minimos de la entrega 3: hay backend conectado a BD, frontend navegable, formularios funcionales, CRUD operativo en eventos y merch, seguridad base endurecida y despliegue activo en Hostinger.

> [!NOTE]
> El repositorio sigue una screaming architecture real: el codigo se organiza por dominios (`auth`, `events`, `merch`, `profile`, `workspace`) y en backend `auth` ya esta separado por subdominios (`authorization`, `session`, `signup`, `password-reset`, `shared`) sin wrappers legacy en raiz.

## Documentacion actual recomendada

- Producto y estado real: `doc/external/README.md`
- Documentacion operativa: `doc/README.md`
- Documentacion interna del codigo: `doc/internal/README.md`
- Historico funcional v1: `doc/v1/README.md`

## Estado

- Rama de despliegue: `production`
- Dominio objetivo: `https://app.al-kazires.org`
- Stack base: `React + Vite + Express + MySQL Hostinger`
- Estructura alineada con Hostinger: `apps/web`
- Entrada funcional actual: `https://app.al-kazires.org/acceso`
- La SPA bloquea rutas internas sin sesion valida y deja `auth` como puerta unica de entrada.
- El modelo actual de acceso usa correo del grupo `@al-kazires.org` + PIN de alta por email + contrasena.
- El alta principal ya funciona con PIN enviado por correo y creacion automatica de cuenta tras verificarlo.
- El login real por email/password usa sesion HTTP-only en backend y cookie de sesion.
- La recuperacion de contrasena por email ya esta implementada en backend y UI; queda pendiente solo su validacion E2E final en produccion.
- La home de eventos ya tiene lectura real desde base de datos y el detalle de evento ya esta operativo.
- El panel admin ya permite crear eventos base publicados o en borrador.
- El routing del frontend carga en diferido las vistas secundarias y paneles para contener mejor el peso inicial.
- El perfil ya separa la proyeccion admin de la experiencia del miembro sin mezclar hooks de dominios ajenos.
- La capa de media valida tamano y firma binaria real de imagenes gestionadas antes de materializarlas.
- La base de migraciones `dbmate` en `apps/web/db` es ahora la unica via soportada para crear o ajustar el esquema de auth y events.
- El flujo `registration_requests` se mantiene como via admin/manual legacy para altas excepcionales y gestion puntual de roles.

> [!TIP]
> Para validar un cambio como lo hace el proyecto hoy, el trio rapido es: `npm run build`, `npm run test:server` y `npm run arch:check` desde `apps/web`.

## Estructura tecnica base

```text
/
  doc/                  Documentacion funcional, tecnica y de seguimiento
  apps/
    web/
      domain/           Nucleo compartido de dominio consumido por frontend y backend
      public/           Assets publicos y recursos PWA
      server/           Backend Express, config validada y acceso a BD
        auth/           Subdominios de auth: session, signup, authorization y password-reset
        config/         Validacion tipada de variables de entorno
        db/             Pool MySQL reutilizable
        http/           Composition root Express, health checks y SPA delivery
      src/              Frontend React SPA organizado por dominios
        app/providers/  Providers globales (React Query, auth, etc.)
      dist/             Build cliente generado por Vite
      .env.example      Variables de entorno de referencia
      package.json      Scripts y dependencias
      server.js         Entrada de la app para Hostinger
      vite.config.js    Configuracion de Vite + PWA
      index.html        Shell HTML del cliente
```

## Hostinger

Dejalo exactamente asi en hPanel:

- Preajuste del marco: `Express`
- Rama: `production`
- Version de Node.js: `22.x`
- Directorio raiz: `apps/web`
- Archivo de entrada: `server.js`
- Gestor de paquetes: `npm`

Notas importantes:
- El directorio raiz `apps/web` queda asumido como restriccion real del panel.
- La build del cliente se ejecuta automaticamente con `postinstall`, para que `Express` arranque con `dist` listo aunque Hostinger no muestre un campo de build.
- Los secretos y credenciales se cargan desde variables de entorno de hPanel.
- En despliegues `production`, `postinstall` ejecuta primero las migraciones pendientes y despues la build del cliente.
- `TRUST_PROXY` puede fijarse explicitamente si cambia la topologia de proxy; si no se define, la app usa `1` en produccion y `false` en local.
- Para que fotos de perfil, banners y portadas optimizadas sobrevivan a los redeploys, conviene fijar `MEDIA_STORAGE_DIR` a una ruta persistente fuera de `.builds` y dejar `MEDIA_PUBLIC_BASE_URL=/media`.
- En Hostinger, una ruta valida tipica seria `/home/u742757086/domains/app.al-kazires.org/nodejs/storage/media` o cualquier directorio estable equivalente accesible por el proceso Node.
- El usuario MySQL usado por la app en runtime ya no deberia tener permisos DDL (`CREATE`, `ALTER`, `DROP`); esos permisos deben reservarse para la cuenta operadora que ejecuta `dbmate`.
- Nota CSP Hostinger: en produccion quedo un workaround temporal en `/home/u742757086/domains/app.al-kazires.org/public_html/.htaccess` porque `LiteSpeed` sobrescribia la cabecera `Content-Security-Policy` del origen. Si se cambia la CSP en `apps/web/server/security/securityHeaders.js`, hay que actualizar tambien esa regla hasta retirar el workaround.
- Nota cabeceras Hostinger: `Permissions-Policy` y parte del fingerprinting visible en runtime dependen del edge/CDN. Si la cabecera no aparece en `curl -I`, no basta con cambiar el repo; hay que revisar tambien la configuracion aguas arriba en Hostinger.

> [!WARNING]
> La PWA usa service worker con `autoUpdate`, `clientsClaim`, `skipWaiting` y limpieza de caches antiguas, pero despues de despliegues visibles aun puede hacer falta una recarga fuerte del navegador si el cliente conserva recursos viejos.

Checklist rapido para media persistente en Hostinger:
- Definir `MEDIA_STORAGE_DIR=/home/u742757086/domains/app.al-kazires.org/nodejs/storage/media` en hPanel.
- Mantener `MEDIA_PUBLIC_BASE_URL=/media`.
- Reiniciar o redeployar la app despues de guardar las variables.
- Verificar el diagnostico interno con:

```bash
curl -H "x-internal-health-secret: <CRON_SECRET>" https://app.al-kazires.org/health/media
```

- El resultado correcto deberia mostrar `looksPersistent: true`, `withinAppRoot: false`, `directoryExists: true` y `writable: true`.
- Si aparece `withinAppRoot: true` o la ruta apunta a `apps/web/storage/media` o a un build rotatorio, las imagenes pueden desaparecer tras redeploys.

> [!CAUTION]
> En la instancia actual revisada el usuario MySQL usado para operar la BD tiene `ALL PRIVILEGES` sobre la base. Para una salida mas robusta, separa una cuenta de migraciones con permisos DDL de una cuenta runtime con permisos solo DML (`SELECT`, `INSERT`, `UPDATE`, `DELETE`).

## Scripts

Desde `apps/web`:

```powershell
npm install
npm run dev
npm run build
npm run arch:check
npm run db:migrate
npm start
npm run test:server
npm run db:status
npm run bootstrap:admin -- --full-name "Nombre Apellidos" --email admin@al-kazires.org --password "ClaveSegura123"
```

Notas sobre migraciones:
- Las migraciones SQL de `dbmate` viven en `apps/web/db/migrations`.
- El wrapper `npm run db:*` espera que `dbmate` este instalado en la maquina operadora y disponible en `PATH`.
- Si la app local usa `DB_SOCKET_PATH`, para `dbmate` conviene definir `DBMATE_DATABASE_URL` apuntando al host TCP/remoto.
- `npm start` y `npm run bootstrap:admin` ya no crean ni alteran tablas; si el esquema o los catalogos base faltan, fallaran con un error pidiendo ejecutar `npm run db:migrate`.
- En Hostinger, el `postinstall` de produccion intenta aplicar migraciones automaticamente. Usa `DBMATE_DATABASE_URL` si existe; si no, reutiliza la configuracion normal de la app, incluyendo `DB_SOCKET_PATH` cuando aplique.
- Operativamente conviene separar credenciales: una cuenta de migracion con permisos DDL via `DBMATE_DATABASE_URL` y una cuenta de runtime con permisos solo de lectura/escritura de datos via `DB_*`.
- El stream SSE de eventos admite limites por IP, usuario y sesion mediante `EVENT_STREAM_MAX_CONNECTIONS_*` y corta conexiones largas con `EVENT_STREAM_MAX_DURATION_SECONDS`.
- Las imagenes nuevas ya no se guardan como `data:image/...` en la sesion ni en los eventos si pasan por los flujos normales de la app; se materializan como archivos servidos desde `MEDIA_PUBLIC_BASE_URL`.
- Cuando un usuario reemplaza su foto o banner, la referencia anterior gestionada por la app se elimina automaticamente del almacenamiento.
- Las portadas de eventos cuya fecha de fin supera `EVENT_MEDIA_RETENTION_DAYS` se limpian automaticamente: la app borra la referencia y, si el archivo era gestionado por `/media`, tambien elimina el fichero en segundo plano.

## Desarrollo local

1. `cd apps/web`
2. Copiar `.env.example` a `.env`.
3. Ejecutar `npm install`.
4. Ejecutar `npm run db:migrate` contra la base local o de desarrollo antes del primer arranque.
5. Si quieres que las imagenes optimizadas se persistan tambien en local, define `MEDIA_STORAGE_DIR` o deja el valor por defecto (`apps/web/storage/media`).
6. Levantar cliente y servidor con `npm run dev`.
7. Abrir la SPA en `http://localhost:5173`.
8. La primera pantalla operativa queda en `http://localhost:5173/acceso`.
9. El servidor Express queda en `http://localhost:3000`.
10. Health checks disponibles en `http://localhost:3000/health`, `http://localhost:3000/health/db` y `http://localhost:3000/health/media`; los endpoints `/health/db` y `/health/media` requieren `x-internal-health-secret` en produccion y el endpoint publico `/health` devuelve solo `{"status":"ok"}` para minimizar exposicion.
11. El alta publica principal usa `http://localhost:3000/auth/signup/request-pin` y `http://localhost:3000/auth/signup/verify-pin` a traves del proxy de Vite.
12. La cola admin de solicitudes existe como flujo manual/legacy y requiere sesion admin real.
13. La activacion inicial de contrasena usa la ruta SPA `/activar` con token en `hash` (`#token=...`) para no exponerlo en path.
14. La recuperacion usa `POST /auth/password/reset/request`, `POST /auth/password/reset/complete` y la ruta SPA `/recuperar` con token en `hash`.

## Documentacion

- Externa actual: `doc/external/README.md`
- Guia operativa: `doc/README.md`
- Documentacion interna de codigo: `doc/internal/README.md`
- Estado del proyecto: `doc/project_state.yaml`
- Legal: `doc/legal/README.md`

### v1 - Descubrimiento
- Vision inicial: `doc/v1/01_descubrimiento/fase_1_vision_inicial.md`
- Registro de riesgos: `doc/v1/01_descubrimiento/fase_1_registro_riesgos_inicial.md`

### v1 - Requisitos
- Requisitos v1 (en revision): `doc/v1/02_requisitos/fase_2_requisitos_v1.md`
- Modelo asistencia: `doc/v1/02_requisitos/fase_2_modelo_asistencia.md`
- Modelo merch: `doc/v1/02_requisitos/fase_2_modelo_merch.md`
- Modelo datos (ERD): `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md`
- Matriz RBAC: `doc/v1/02_requisitos/fase_2_matriz_rbac.md`
- Matriz trazabilidad: `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md`
- Tabla coins v1: `doc/v1/02_requisitos/fase_2_tabla_coins_v1.md`
- Modelo SLA/alertas: `doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md`
- Validacion modelo asistencia: `doc/v1/02_requisitos/fase_2_validacion_modelo_asistencia.md`

### v1 - Diseno
- Arquitectura v1: `doc/v1/03_diseno/fase_3_arquitectura_v1.md`
- Evaluacion Better Auth v1: `doc/v1/03_diseno/fase_3_evaluacion_better_auth_v1.md`
- Propuesta de stack de librerias v1: `doc/v1/03_diseno/fase_3_propuesta_stack_librerias_v1.md`
- ADR-001 stack/despliegue: `doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md`
- ADR-002 sesion/tokens: `doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md`
- Actores vs casos de uso: `doc/v1/03_diseno/fase_3_matriz_actor_uc.md`
- Casos de uso detallados: `doc/v1/03_diseno/fase_3_casos_uso_detallados.md`
- Diseno auth/autorizacion: `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md`
- Wireframes low-fi: `doc/v1/03_diseno/ux/fase_3_wireframes_v1.md`
- Guia de marca/UI: `doc/v1/03_diseno/ux/fase_3_guia_marca_ui_v1.md`

### v1 - Planificacion
- Backlog RF-01..RF-30: `doc/v1/04_planificacion/backlog_v1_rf01_rf30.md`
- Plan de sprints v1: `doc/v1/04_planificacion/plan_sprints_v1.md`

### Legal
- Politica de uso: `doc/legal/politica_de_uso_v1.md`
- Terminos de uso: `doc/legal/terminos_de_uso_v1.md`
- Privacidad y proteccion de datos: `doc/legal/politica_privacidad_y_proteccion_datos_v1.md`
- Checklist de validacion juridica: `doc/legal/checklist_validacion_juridica.md`
