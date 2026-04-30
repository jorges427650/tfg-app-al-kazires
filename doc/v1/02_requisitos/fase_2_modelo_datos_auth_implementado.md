<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 modelo datos auth implementado.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Modelo de datos auth implementado
- 1. Objetivo
- 2. Tablas activas de auth
- `users`
- `roles`
- `user_roles`
- `user_sessions`
- `password_setup_tokens`
- `password_reset_tokens`
- `email_verification_codes`
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Modelo de datos auth implementado

**Proyecto:** Al-Kazires-App
**Fecha:** 2026-03-20
**Estado:** IMPLEMENTACION ACTUAL DE AUTH V1

## 1. Objetivo
Documentar el subconjunto del modelo de datos que ya esta implementado para autenticacion,
registro con PIN al correo del grupo, sesiones y aceptacion legal.

## 2. Tablas activas de auth

### `users`
Cuenta interna de la app.

Campos principales:
- `user_id` (PK)
- `full_name`
- `email` (UNIQUE)
- `section_code`
- `is_active`
- `password_hash`
- `password_set_at`
- `email_verified_at`
- `birth_date`
- `profile_photo_data_url`
- `deleted_at`
- `deletion_reason`
- `created_at`
- `updated_at`

Notas:
- `email` identifica de forma unica a la cuenta.
- `profile_photo_data_url` es una solucion v1. A medio plazo conviene moverlo a almacenamiento de ficheros.
- `deleted_at` y `deletion_reason` sostienen la baja logica.
- El backend actual tambien tolera variantes legacy de `users` mientras se consolida la migracion.

### `roles`
Catalogo de roles del sistema.

Campos principales:
- `role_id` (PK)
- `code` (UNIQUE)
- `name`
- `created_at`

Valores actuales:
- `SCOUTER`
- `COORD_SECCION`
- `COORD_GRUPO`
- `MERCH`
- `ADMIN`

Notas:
- En produccion el backend ya soporta compatibilidad con catalogos legacy que solo tenian `id` + `name`.

### `user_roles`
Relacion N:M entre usuario y rol.

Campos:
- `user_id`
- `role_id`
- `created_at`

Restriccion:
- PK compuesta `(user_id, role_id)`

Notas:
- El backend soporta variantes legacy de `user_roles` mientras completa la normalizacion (`role_code`, `assigned_at`, etc.).

### `user_sessions`
Sesiones vivas y revocadas de la app.

Campos:
- `session_id` (PK)
- `user_id`
- `session_token_hash` (UNIQUE)
- `remember_me`
- `expires_at`
- `revoked_at`
- `last_seen_at`
- `created_at`

### `password_setup_tokens`
Tokens de activacion inicial de cuenta para altas administrativas o bootstrap admin.

Campos:
- `token_id` (PK)
- `user_id`
- `token_hash` (UNIQUE)
- `purpose`
- `expires_at`
- `used_at`
- `revoked_at`
- `created_at`

### `password_reset_tokens`
Tokens de recuperacion de contrasena por email.

Campos:
- `token_id` (PK)
- `user_id`
- `token_hash` (UNIQUE)
- `expires_at`
- `used_at`
- `revoked_at`
- `created_at`

Notas:
- Cada solicitud de reset revoca enlaces pendientes anteriores de ese usuario.
- Completar el reset revoca sesiones activas previas y consume el token.

### `email_verification_codes`
Codigos PIN temporales de 6 digitos para alta autonoma con correo del grupo.

Campos:
- `verification_id` (PK)
- `email`
- `requested_full_name`
- `requested_section_code`
- `requested_birth_date`
- `requested_profile_photo_data_url`
- `legal_accepted_at`
- `code_hash`
- `attempts_count`
- `max_attempts`
- `expires_at`
- `consumed_at`
- `revoked_at`
- `verified_user_id`
- `created_at`

Notas:
- Guarda datos previos a la creacion de la cuenta.
- El PIN se guarda hasheado, nunca en claro.
- Cuando el PIN se verifica, se crea o reactiva `users` y se consume el registro.

### `policy_documents`
Catalogo versionado de documentos legales activos.

Tipos actuales:
- `TERMS`
- `PRIVACY`
- `DATA_PROTECTION`

Campos:
- `policy_id` (PK)
- `policy_type`
- `version_code`
- `title`
- `is_active`
- `published_at`
- `created_at`

Notas:
- El bootstrap mantiene una unica version activa por tipo.

### `policy_acceptances`
Aceptacion efectiva de textos legales por usuario.

Campos:
- `acceptance_id` (PK)
- `user_id`
- `policy_id`
- `accepted_at`
- `source`
- `created_at`

Restriccion:
- `UNIQUE(user_id, policy_id)`

Notas:
- En el alta por PIN se registran las aceptaciones activas al crear la cuenta.

## 3. Tabla residual / legacy

### `registration_requests`
Se conserva para solicitudes administrativas o carga manual excepcional.

Estado actual:
- Ya no forma parte del flujo principal de alta.
- El flujo principal de auth usa `email_verification_codes`.
- Si se abandona por completo la alta manual, esta tabla y su panel asociado son candidatas a eliminacion.

## 4. Decisiones de correccion aplicadas
- `users` ya incluye las columnas reales que el producto usa hoy, en vez de crearlas de forma dispersa.
- La aceptacion legal ya no se pierde tras el registro: queda persistida en `policy_acceptances`.
- Se corrigio el `INSERT` de `email_verification_codes`, que antes no alineaba bien columnas y valores.
- `registration_requests` ha quedado desacoplada del bootstrap de auth para no mezclar dominios.
- El bootstrap actual incorpora compatibilidad con tablas legacy reales de produccion (`users`, `roles`, `user_roles`).
- La recuperacion por email ya forma parte del modelo de datos estable con `password_reset_tokens`.

## 5. Riesgos o mejoras pendientes
- FKs reales entre tablas: recomendable cuando el esquema pase de bootstrap runtime a migraciones formales.
- `profile_photo_data_url` en BD: valido para v1, pero no ideal para crecimiento.
- Si las altas administrativas siguen vivas, conviene exigir aceptacion legal tambien en ese flujo.
- Pasar estas definiciones a migraciones versionadas (`dbmate`) sigue siendo el siguiente paso correcto.
- El flujo admin/manual legacy sigue exponiendo el enlace de activacion y conviene endurecerlo antes de dar auth por cerrado.
