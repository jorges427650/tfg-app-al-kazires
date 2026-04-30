<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/04_modelo_datos_erd.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 04 modelo datos erd.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 04 - Modelo de datos, ERD y esquemas
- Enfoque general
- ERD simplificado actual
- Dominios de datos
- 1. Auth e identidad
- 2. Legal
- 3. Eventos
- 4. Wallet
- 5. Merch
- Esquema conceptual por dominio
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 04 - Modelo de datos, ERD y esquemas

## Enfoque general

El modelo de datos actual esta pensado para soportar:

- auth y sesiones
- registro legal y aceptaciones
- agenda de eventos y asistencia
- wallet de `coins`
- tienda interna con wishlist y stock

La base de datos se versiona mediante migraciones SQL en `apps/web/db/migrations`.

## ERD simplificado actual

```mermaid
erDiagram
  USERS ||--o{ USER_SESSIONS : has
  USERS ||--o{ USER_ROLES : has
  ROLES ||--o{ USER_ROLES : assigns
  USERS ||--o{ PASSWORD_SETUP_TOKENS : receives
  USERS ||--o{ PASSWORD_RESET_TOKENS : receives
  USERS ||--o{ POLICY_ACCEPTANCES : accepts
  POLICY_DOCUMENTS ||--o{ POLICY_ACCEPTANCES : records
  USERS ||--o{ REGISTRATION_REQUESTS : requests
  USERS ||--o{ EVENTS : creates
  EVENTS ||--o{ EVENT_ATTENDANCES : has
  EVENTS ||--o{ EVENT_ATTENDANCE_PINS : opens
  USERS ||--o{ EVENT_ATTENDANCES : attends
  USERS ||--o{ USER_COIN_LEDGER : owns
  USERS ||--o{ MERCH_WISHLIST_ENTRIES : stores
  MERCH_ITEMS ||--o{ MERCH_WISHLIST_ENTRIES : wished
```

## Dominios de datos

### 1. Auth e identidad

Tablas clave:

- `users`
- `roles`
- `user_roles`
- `user_sessions`
- `password_setup_tokens`
- `password_reset_tokens`
- `email_verification_codes`
- `registration_requests`

Campos importantes en `users`:

- `user_id`
- `email`
- `full_name`
- `section_code`
- `is_active`
- `operational_status_code`
- `password_hash`
- `email_verified_at`
- `coin_balance`
- `last_active_at`
- `deleted_at`

Campos importantes en `user_sessions`:

- `session_id`
- `user_id`
- `session_token_hash`
- `remember_me`
- `user_agent`
- `ip_address`
- `expires_at`
- `last_seen_at`
- `revoked_at`

### 2. Legal

Tablas clave:

- `policy_documents`
- `policy_acceptances`

Funcion:

- versionar documentos legales
- registrar que usuario acepto que documento y cuando

### 3. Eventos

Tablas clave:

- `events`
- `event_runtime_state`
- `event_attendance_pins`
- `event_attendances`

Campos importantes en `events`:

- `event_id`
- `title`
- `event_type`
- `cover_image_url`
- `short_description`
- `long_description`
- `location_text`
- `starts_at`
- `ends_at`
- `section_scope_code`
- `coin_reward`
- `is_published`
- `created_by`

### 4. Wallet

Tabla clave:

- `user_coin_ledger`

Funcion:

- registrar movimientos de `coins`
- soportar saldo y trazabilidad economica interna

### 5. Merch

Tablas clave:

- `merch_items`
- `merch_wishlist_entries`
- `merch_runtime_state`

Campos importantes en `merch_items`:

- `item_id`
- `name`
- `short_name`
- `collection_label`
- `price_coins`
- `overview`
- `description`
- `color_variants_json`
- `size_options_json`
- `inventory_json`
- `sort_order`
- `is_published`
- `created_by`
- `updated_by`

## Esquema conceptual por dominio

### Auth

```mermaid
flowchart LR
  A["users"] --> B["user_sessions"]
  A --> C["user_roles"]
  C --> D["roles"]
  A --> E["password_setup_tokens"]
  A --> F["password_reset_tokens"]
  A --> G["email_verification_codes"]
```

### Events

```mermaid
flowchart LR
  A["events"] --> B["event_attendance_pins"]
  A --> C["event_attendances"]
  C --> D["users"]
  A --> E["event_runtime_state"]
```

### Merch

```mermaid
flowchart LR
  A["merch_items"] --> B["merch_wishlist_entries"]
  B --> C["users"]
  A --> D["merch_runtime_state"]
```

## Datos JSON y normalizacion

Algunas piezas de merch se guardan en JSON para dar flexibilidad sin multiplicar tablas de soporte:

- variantes de color
- galeria de imagenes
- opciones de talla
- inventario por talla/color
- especificaciones de articulo

Esa flexibilidad se controla desde `domain/merch/merchModel.js`, que normaliza el contrato antes de persistirlo.

## Datos denormalizados relevantes

El modelo incluye algunas columnas derivadas para acelerar lectura:

- `users.last_active_at`
- `users.coin_balance`
- `event_runtime_state.events_version`
- conteo de wishlist por articulo en consultas de merch

## Indices importantes hoy

### Auth

- indices por `email`
- indices por `session_token_hash`
- indices por usuario, revocacion y expiracion en sesiones

### Events

- indices por publicacion y fechas
- indices por asistencia de usuario y evento
- el indice redundante `idx_events_section_scope` ya fue retirado por migracion en abril de 2026

### Merch

- indices por publicacion y orden
- indices por `user_id` y `item_id` en wishlist

## Mecanismo de evolucion del esquema

### Fuente de verdad

- migraciones en `apps/web/db/migrations`

### Regla operativa

- no alterar tablas manualmente sin migracion
- cualquier indice nuevo o eliminado debe quedar reflejado en una migracion
- el runtime valida el esquema esperado antes de algunas operaciones sensibles

## Lo que falta por evolucionar

- enriquecer el dominio wallet
- decidir si merch necesitara tablas mas normalizadas para pedidos o canjes
- decidir si eventos necesitara reporting adicional o historico agregado
- decidir cuando retirar definitivamente tablas legacy fuera del runtime activo sin perder trazabilidad documental
