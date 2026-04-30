<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_modelo_datos_erd.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 modelo datos erd.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Modelo de datos (ERD v1)
- 1. Objetivo
- 1.1. Nota de alcance
- 2. ERD (alto nivel)
- 3. Entidades y campos minimos
- USER
- REGISTRATION_REQUEST
- AUTH_IDENTITY
- USER_SESSION
- PASSWORD_RESET_TOKEN
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Modelo de datos (ERD v1)

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** BORRADOR ESTRUCTURAL  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir entidades base, relaciones y restricciones para implementar v1 sin ambiguedad.

## 1.1. Nota de alcance
Este ERD sigue siendo un modelo estructural de referencia para la v1 completa.

En la parte de `auth`, no todo lo dibujado aqui esta activo hoy en codigo:
- el flujo principal implementado usa `email_verification_codes`
- `Google OAuth`, `PASSWORD_RESET_TOKEN` como recovery real y `MFA_FACTOR` siguen diferidos
- `REGISTRATION_REQUEST` queda como flujo manual/legacy, no como alta principal

Para ver la foto fiel del auth realmente implantado, usar como referencia prioritaria:
- `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md`

## 2. ERD (alto nivel)

```mermaid
erDiagram
  USER ||--o{ USER_ROLE : has
  ROLE ||--o{ USER_ROLE : assigned
  SECTION ||--o{ USER : groups
  USER ||--o{ AUTH_IDENTITY : owns
  USER ||--o{ USER_SESSION : opens
  USER ||--o{ PASSWORD_RESET_TOKEN : resets
  USER ||--o{ MFA_FACTOR : secures
  USER ||--o{ POLICY_ACCEPTANCE : accepts
  POLICY_DOCUMENT ||--o{ POLICY_ACCEPTANCE : versions
  USER ||--o{ REGISTRATION_REQUEST : reviews

  EVENT ||--o{ EVENT_DAY : contains
  EVENT ||--o{ CHECKIN_PIN : rotates
  EVENT ||--o{ ATTENDANCE : tracks
  EVENT_DAY ||--o{ ATTENDANCE : "day scope"

  USER ||--o{ CHECKIN_ATTEMPT : performs
  EVENT ||--o{ CHECKIN_ATTEMPT : receives
  USER ||--o{ ATTENDANCE : owns
  USER ||--o{ ATTENDANCE_AUDIT : acts
  ATTENDANCE ||--o{ ATTENDANCE_AUDIT : logs

  USER ||--o{ COIN_LEDGER : has
  ATTENDANCE ||--o{ COIN_LEDGER : source
  MERCH_ORDER ||--o{ COIN_LEDGER : source
  COIN_RULE ||--o{ EVENT : applied

  MERCH_ITEM ||--o{ MERCH_STOCK_MOVEMENT : moves
  USER ||--o{ MERCH_ORDER : places
  MERCH_ITEM ||--o{ MERCH_ORDER : requested
  USER ||--o{ NOTIFICATION : receives
  EVENT ||--o{ NOTIFICATION : triggers
```

## 3. Entidades y campos minimos

### USER
- `user_id` (UUID, PK)
- `full_name`
- `email` (UNIQUE)
- `section_id` (FK)
- `birth_date` (DATE NULL)
- `scouter_since_date` (DATE NULL)
- `group_since_date` (DATE NULL)
- `profile_photo_url` (TEXT NULL)
- `deleted_at` (TIMESTAMP NULL)
- `deletion_reason` (TEXT NULL)
- `is_active`
- `created_at`, `updated_at`

### REGISTRATION_REQUEST
- `request_id` (UUID, PK)
- `requested_full_name`
- `requested_email`
- `requested_section_id` (FK NULL)
- `status` (ENUM: PENDING, APPROVED, REJECTED)
- `reviewed_by` (FK USER NULL)
- `review_reason`
- `approved_user_id` (FK USER NULL)
- `created_at`, `reviewed_at`

### AUTH_IDENTITY
- `identity_id` (UUID, PK)
- `user_id` (FK)
- `provider` (ENUM: LOCAL, GOOGLE)
- `provider_subject` (UNIQUE por proveedor)
- `is_primary`
- `created_at`

### USER_SESSION
- `session_id` (UUID, PK)
- `user_id` (FK)
- `remember_me` (BOOLEAN)
- `refresh_token_hash`
- `expires_at`
- `revoked_at`
- `created_at`

### PASSWORD_RESET_TOKEN
- `token_id` (UUID, PK)
- `user_id` (FK)
- `token_hash`
- `expires_at`
- `used_at`
- `created_at`

### MFA_FACTOR
- `factor_id` (UUID, PK)
- `user_id` (FK)
- `type` (ENUM: TOTP, EMAIL_OTP)
- `is_enabled`
- `created_at`

### POLICY_DOCUMENT
- `policy_id` (UUID, PK)
- `policy_type` (ENUM: TERMS, PRIVACY, DATA_PROTECTION)
- `version_code`
- `published_at`
- `is_active`

### POLICY_ACCEPTANCE
- `acceptance_id` (UUID, PK)
- `user_id` (FK)
- `policy_id` (FK)
- `accepted_at`
- `ip_hash`

### ROLE
- `role_id` (UUID, PK)
- `code` (UNIQUE): `SCOUTER`, `COORD_SECCION`, `COORD_GRUPO`, `MERCH`, `ADMIN`
- `name`

### USER_ROLE
- `user_id` (FK), `role_id` (FK)
- `created_at`
- `UNIQUE(user_id, role_id)`

### EVENT
- `event_id` (UUID, PK)
- `title`
- `event_type` (ENUM)
- `cover_image_url` (TEXT NULL)
- `short_description`
- `long_description` (TEXT NULL)
- `location_text`
- `starts_at`, `ends_at`
- `section_scope` (NULL = global)
- `created_by`

### EVENT_DAY
- `event_day_id` (UUID, PK)
- `event_id` (FK)
- `day_date`
- `segment_label` (ej. tarde, dia completo)
- `segment_factor`
- `UNIQUE(event_id, day_date, segment_label)`

### CHECKIN_PIN
- `pin_id` (UUID, PK)
- `event_id` (FK)
- `pin_hash`
- `valid_from`, `valid_to`
- `is_active`

### CHECKIN_ATTEMPT
- `attempt_id` (UUID, PK)
- `event_id` (FK)
- `event_day_id` (FK NULL)
- `user_id` (FK)
- `attempted_at`
- `result` (ENUM: OK, FAIL, BLOCKED)
- `client_fingerprint`
- `ip_hash`

### ATTENDANCE
- `attendance_id` (UUID, PK)
- `event_id` (FK)
- `event_day_id` (FK NULL)
- `user_id` (FK)
- `status` (ENUM)
- `checkin_at`
- `confirmed_at`
- `confirmed_by`
- `sla_deadline_at`
- `status_reason`
- `correction_reason`
- `created_at`, `updated_at`
- `UNIQUE(user_id, event_id, event_day_id)`

### ATTENDANCE_AUDIT
- `audit_id` (UUID, PK)
- `attendance_id` (FK)
- `actor_user_id` (FK NULL para sistema)
- `from_status`, `to_status`
- `reason`
- `occurred_at`

### COIN_LEDGER
- `movement_id` (UUID, PK)
- `user_id` (FK)
- `movement_type` (ENUM)
- `amount` (INT signed)
- `attendance_id` (FK NULL)
- `order_id` (FK NULL)
- `idempotency_key` (UNIQUE)
- `created_at`

### COIN_RULE
- `coin_rule_id` (UUID, PK)
- `event_type` (ENUM)
- `base_coins`
- `is_active`
- `editable_by_admin` (BOOLEAN)
- `created_at`, `updated_at`

### MERCH_ITEM
- `item_id` (UUID, PK)
- `name`
- `coins_price`
- `stock_qty`
- `is_available`
- `created_at`, `updated_at`

### MERCH_STOCK_MOVEMENT
- `stock_movement_id` (UUID, PK)
- `item_id` (FK)
- `delta_qty` (INT signed)
- `reason`
- `related_order_id` (FK NULL)
- `created_at`

### MERCH_ORDER
- `order_id` (UUID, PK)
- `user_id` (FK)
- `item_id` (FK)
- `qty`
- `status` (ENUM)
- `coins_unit_price`
- `hold_movement_id` (FK NULL)
- `debit_movement_id` (FK NULL)
- `rejection_reason`
- `claim_reason`
- `created_at`, `updated_at`

### NOTIFICATION
- `notification_id` (UUID, PK)
- `user_id` (FK)
- `event_id` (FK NULL)
- `channel` (ENUM: IN_APP, EMAIL)
- `template_code`
- `sent_at`
- `read_at`

## 4. Restricciones tecnicas clave
1. `ATTENDANCE.UNIQUE(user_id, event_id, event_day_id)` para evitar check-in duplicado.
2. `COIN_LEDGER.idempotency_key` obligatorio para asignaciones/correcciones seguras.
3. `CHECKIN_ATTEMPT` conserva intentos para control de fraude y auditoria.
4. `MERCH_ITEM.is_available` debe derivar de `stock_qty > 0`.
5. Todo cambio de estado sensible debe tener fila de auditoria.
6. `PASSWORD_RESET_TOKEN` debe ser de un solo uso y con expiracion corta.
7. Sin `POLICY_ACCEPTANCE` de versiones activas, el usuario no debe poder operar modulo funcional.
8. `birth_date`, `scouter_since_date` y `group_since_date` deben permitir calcular edad y antiguedades sin campos duplicados.
9. La baja de cuenta en v1 es `soft delete`; no se eliminan asistencias, pedidos ni auditoria asociada.
