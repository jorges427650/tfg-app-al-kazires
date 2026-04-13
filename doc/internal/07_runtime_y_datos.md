<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/internal/07_runtime_y_datos.md
Modulo principal: doc/internal
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 07 runtime y datos.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 07 - Runtime y datos
- Topologia runtime
- Componentes runtime
- Navegador
- SPA React
- Express
- MySQL / MariaDB
- Storage de media
- SMTP
- Configuracion runtime
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 07 - Runtime y datos

Este documento sigue la misma convencion que el resto de `doc/internal`: la descripcion, los inputs y los outputs se entienden por componente runtime o area de datos, no por fichero individual.

## Topologia runtime

```text
Navegador
  -> SPA React (Vite build)
  -> fetchJson
  -> Express
  -> MySQL / storage media / SMTP
```

## Componentes runtime

### Navegador
Responsable de:

- cargar la build Vite
- mantener cookies de sesion same-origin
- renderizar la SPA
- almacenar solo preferencias locales no sensibles, como el modo admin o ultima ruta

### SPA React
Responsable de:

- orquestar navegacion y guards
- mantener la sesion hidratada en memoria
- cachear lecturas con React Query
- enviar formularios y mutaciones al backend

### Express
Responsable de:

- validar inputs
- aplicar seguridad transversal
- ejecutar reglas de aplicacion
- leer/escribir MySQL
- materializar media
- enviar correos
- servir la SPA compilada y endpoints de salud

### MySQL / MariaDB
Responsable de:

- persistencia de usuarios, sesiones, legal, eventos, merch y wallet
- integridad relacional
- indices y rendimiento del runtime
- historial de migraciones
- limpieza conservadora de artefactos legacy sin valor operativo

### Storage de media
Responsable de:

- almacenar imagenes materializadas desde data URLs o referencias gestionadas
- desacoplar binarios del HTML/JSON de negocio

### SMTP
Responsable de:

- entrega de PIN de alta
- entrega de reset de contrasena

## Configuracion runtime

Toda la configuracion sale de `server/config/env.js`.

Bloques principales:

- app URL, puerto, trust proxy y cookie
- MySQL por socket o TCP
- TLS de MySQL en produccion
- SMTP
- TTL de PIN y reset
- limites de realtime y media
- directorio de storage persistente

## Flujo de datos por dominio

### Auth
Tablas clave:

- `users`
- `roles`
- `user_roles`
- `user_sessions`
- `password_setup_tokens`
- `email_verification_codes`
- `policy_documents`
- `policy_acceptances`

Relaciones principales:

- un usuario puede tener multiples roles
- un usuario puede tener multiples sesiones
- un usuario puede tener multiples tokens de setup/reset a lo largo del tiempo
- un usuario puede tener multiples aceptaciones legales versionadas

### Events
Tablas clave:

- `events`
- `event_attendances`
- `event_attendance_pins`
- `event_runtime_state`

Uso:

- `events` guarda el contenido principal
- `event_attendances` registra la participacion
- `event_attendance_pins` controla ventanas de check-in
- `event_runtime_state` permite a consumidores realtime detectar cambios de catalogo

### Merch
Tablas clave:

- `merch_items`
- `merch_wishlist_entries`
- `merch_runtime_state`

Uso:

- `merch_items` guarda el catalogo editable
- `merch_wishlist_entries` relaciona usuario y articulo deseado
- `merch_runtime_state` permite invalidacion ligera o proyecciones futuras

### Wallet
Tablas clave:

- `user_coin_ledger`

Uso:

- proyectar movimientos y saldo visible al usuario

## Datos derivados y denormalizados

Algunas columnas existen para acelerar lecturas operativas:

- `users.last_active_at`: evita agregar `user_sessions` en cada carga del directorio admin
- `event_runtime_state.events_version`: invalida consumidores de eventos sin recalcular todo
- contadores derivados en queries de merch, como `wishlistCount`
- agregacion puntual de roles por usuario en lecturas admin

## Indices y rendimiento

Puntos que ya importan hoy:

- busquedas por `email` en auth y verificacion
- lectura de sesiones por `session_token_hash`
- lectura del directorio admin por `users.deleted_at`, `full_name` y `last_active_at`
- catalogos de events y merch por publicacion, orden y fecha
- wishlist por `user_id` y `item_id`

Regla de mantenimiento:

- si una lectura empieza a depender de filtros estables de negocio, crear migracion de indice
- si un indice se vuelve redundante, retirarlo por migracion, no manualmente en BD

## Media y persistencia fisica

### Perfil
- foto y banner de usuario pueden llegar como data URL
- el backend las materializa y guarda una referencia gestionada
- la materializacion valida tamano maximo y firma binaria real del archivo

### Events
- portada del evento se materializa en storage gestionado
- existe limpieza programable de media expirada

### Merch
- las galerias por color se guardan como referencias gestionadas
- el repositorio limpia archivos reemplazados cuando una edicion cambia la media

## Seguridad runtime

### Sesiones
- cookie `__Host-*`
- `HttpOnly`
- `Secure`
- `SameSite=Lax`
- revocacion explicita al hacer logout o reset

### Formularios sensibles
- comprobacion de origen/intencion
- rate limits
- errores genericos donde conviene ocultar existencia de cuenta

### MySQL
- pool centralizado
- TLS activado por configuracion en despliegues TCP
- validacion de esquema antes de operaciones criticas

## Despliegue y persistencia en Hostinger

### Build y runtime
- la rama de despliegue es `production`
- Vite genera la SPA compilada
- Express sirve `dist/` y APIs desde el mismo paquete

### Storage persistente
- en produccion, `MEDIA_STORAGE_DIR` debe apuntar a un directorio persistente fuera del arbol efimero del release
- `env.js` calcula un fallback razonable para Hostinger, pero es preferible configurarlo de forma explicita

### Base de datos
- la app depende de MariaDB/MySQL remota en Hostinger
- el esquema se versiona con migraciones dentro del repo
- `schema_migrations` es la fuente de verdad de migraciones aplicadas
- la limpieza de abril de 2026 elimino `login_attempt_counters` vacia y el indice redundante `idx_events_section_scope`, manteniendo intactos los datos heredados que aun existen fuera del runtime activo

## Checklist de cambios que toquen datos

1. crear migracion nueva en `db/migrations/`
2. reflejar el estado en `db/schema.sql` si el flujo del equipo lo requiere
3. actualizar validacion runtime si cambian columnas criticas
4. revisar repositorios afectados
5. ejecutar tests, build y `arch:check`
