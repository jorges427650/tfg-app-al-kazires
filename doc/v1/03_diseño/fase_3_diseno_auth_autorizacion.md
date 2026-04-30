<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 diseno auth autorizacion.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Diseno de autenticacion y autorizacion v1
- 1. Objetivo
- 2. Alcance AuthN v1 actual
- 3. Modelo de sesion actual
- 4. Autorizacion (RBAC)
- 5. Reglas de seguridad activas o aceptadas
- 6. Operaciones minimas de auth actuales
- 7. Operaciones diferidas de auth
- 8. Pruebas de seguridad minimas revisadas
- 9. Estado de implantacion actual
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Diseno de autenticacion y autorizacion v1

**Proyecto:** Al-Kazires-App
**Fecha:** 2026-03-20
**Estado:** ACEPTADO TECNICO BASE IMPLANTADO Y ALINEADO A IMPLEMENTACION ACTUAL
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir el modelo actual de autenticacion (AuthN), autorizacion (AuthZ) y sesion realmente implementado para v1.

## 2. Alcance AuthN v1 actual
- Alta autonoma con correo del grupo `@al-kazires.org`.
- Verificacion de legitimidad del correo mediante PIN temporal de 6 digitos enviado por email.
- Creacion automatica de cuenta tras verificar el PIN y definir contrasena.
- Login por `email + password`.
- Recuperacion de contrasena por email con enlace temporal de un solo uso.
- Opcion de `mantener sesion iniciada`.
- Persistencia de aceptacion de politicas legales vigentes durante el alta.
- Flujo administrativo legacy para altas manuales o excepcionales.

Notas:
- El flujo principal ya no requiere aprobacion admin para crear una cuenta normal del grupo.
- `Google OAuth` queda descartado para el flujo base mientras el acceso siga limitado a correos del grupo.
- `MFA` queda diferido.
- El PIN de verificacion de correo es distinto del PIN temporal de `check-in` de eventos.
- La cuenta tecnica `app@al-kazires.org` ya esta operativa como admin en produccion.

## 3. Modelo de sesion actual
- La sesion se basa en un token opaco de servidor almacenado en la cookie `__Host-akz_rt`.
- La cookie de sesion se configura con:
  - `HttpOnly`
  - `Secure` en produccion
  - `SameSite=Lax`
  - `Path=/`
  - `Priority=High`
- Perfil de sesion:
  - normal: hasta `24h`
  - persistente con `recordarme`: hasta `30 dias`
- El token de sesion solo se guarda hasheado en BD (`user_sessions`).
- La sesion se revoca en logout.
- Las sesiones se invalidan cuando una cuenta queda desactivada o cuando el flujo de activacion inicial sustituye credenciales previas.
- La cookie no se guarda en `localStorage` ni se expone a JavaScript.

Referencia:
- `doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md`

## 4. Autorizacion (RBAC)
- Roles actuales: `SCOUTER`, `COORD_SECCION`, `COORD_GRUPO`, `MERCH`, `ADMIN`.
- Evaluacion efectiva:
  1. validar sesion
  2. validar rol
  3. validar ambito cuando aplique
- El alta automatica asigna el rol base `SCOUTER`.
- Solo `admin` puede gestionar roles y usar el flujo manual legacy de altas/revision.

Referencia:
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md`

## 5. Reglas de seguridad activas o aceptadas
1. Password y PIN se almacenan con hash seguro (`scrypt` en la implementacion actual).
2. El alta publica se limita a correos `@al-kazires.org`.
3. El PIN de verificacion es temporal, de un solo uso practico y con maximo de intentos.
4. La cuenta solo se crea o reactiva tras verificar el PIN correctamente.
5. Las politicas legales activas se registran por version y fecha al completar el alta.
6. Las operaciones sensibles del panel admin legacy exigen sesion valida y rol `ADMIN`.
7. Los endpoints de auth se sirven con `no-store`, comprobacion de origen y rate limiting.
8. La foto de perfil del alta es opcional y se valida por formato y tamano.
9. El reset revoca enlaces previos y sesiones activas del usuario al completarse.

## 6. Operaciones minimas de auth actuales
Estas operaciones describen el modelo vigente de auth en la app:

| Operacion | Rol |
| --- | --- |
| `auth.signup.request_pin` | Publico con correo del grupo |
| `auth.signup.verify_pin` | Publico con PIN valido |
| `auth.login_password` | Publico con cuenta activa |
| `auth.session.read` | Sesion valida |
| `auth.logout` | Sesion valida |
| `auth.password.setup_initial` | Publico con token valido |
| `auth.password.request_reset` | Publico con correo del grupo |
| `auth.password.complete_reset` | Publico con token valido |
| `legal.accept_current_policies` | Usuario que completa alta o primer acceso |
| `users.update_roles` | Admin |
| `auth.registration_request.review_legacy` | Admin |

Nota:
- Estas operaciones se implementan en handlers internos de la misma app Node.js, sin API/sitio separado.

## 7. Operaciones diferidas de auth
No forman parte del flujo base ya implementado, aunque pueden retomarse despues:

| Operacion | Estado |
| --- | --- |
| `auth.login_google` | Diferida |
| `auth.mfa.verify` | Diferida |

## 8. Pruebas de seguridad minimas revisadas
- QA-AUTH-01: solo correos `@al-kazires.org` pueden solicitar PIN de alta.
- QA-AUTH-02: un PIN invalido incrementa intentos y puede bloquear el codigo.
- QA-AUTH-03: un PIN caducado no crea cuenta.
- QA-AUTH-04: verificar PIN correcto crea o reactiva cuenta y abre sesion.
- QA-AUTH-05: login por password correcto para cuenta activa.
- QA-AUTH-06: login invalido no revela si el correo existe o no.
- QA-AUTH-07: logout revoca la sesion actual.
- QA-AUTH-08: acceso denegado por rol insuficiente en paneles internos.
- QA-AUTH-09: aceptaciones legales activas quedan persistidas al completar el alta.
- QA-AUTH-10: el flujo administrativo legacy sigue protegido por sesion admin.
- QA-AUTH-11: la solicitud de reset responde de forma generica para no confirmar existencia de cuenta.
- QA-AUTH-12: completar reset invalida sesiones anteriores y revoca enlaces previos pendientes.

## 9. Estado de implantacion actual
- La entrada principal de la app es `/acceso`.
- La SPA bloquea el resto de rutas hasta disponer de sesion valida.
- La pantalla de acceso ya muestra y conecta:
  - login por email/password,
  - alta autonoma por pasos,
  - verificacion por PIN,
  - recuperacion real por email.
- El alta publica real usa:
  - `POST /auth/signup/request-pin`
  - `POST /auth/signup/verify-pin`
- La recuperacion de contrasena usa:
  - `POST /auth/password/reset/request`
  - `POST /auth/password/reset/complete`
  - ruta SPA `/recuperar/:resetToken`
- Los datos temporales del alta se guardan en `email_verification_codes`.
- La verificacion correcta crea o reactiva usuario en `users`, asigna `SCOUTER`, registra aceptaciones legales y crea sesion.
- Ya existe login real por `email + password` con:
  - cookie HTTP-only de sesion,
  - persistencia en `user_sessions`,
  - lectura de sesion actual (`/auth/session`),
  - y logout (`/auth/logout`).
- El reset invalida sesiones anteriores y revoca enlaces previos pendientes para ese usuario.
- Se mantiene un flujo administrativo/manual legacy basado en `registration_requests` para altas excepcionales y gestion de roles.
- Existe script de bootstrap controlado para crear el primer admin (`npm run bootstrap:admin ...`).
- El auth base ya esta desplegado y validado en produccion para alta por PIN, login y cuenta admin tecnica.
- SMTP real esta configurado en Hostinger para el buzon tecnico de la app.
- La base de migraciones `dbmate` ya esta preparada en local, aunque el bootstrap runtime del esquema sigue activo.
- Quedan diferidos:
  - Google OAuth,
  - MFA.

## 10. Riesgos abiertos conocidos
- El flujo admin/manual legacy sigue exponiendo `activationPath` en cliente.
- Los tokens de activacion/reset siguen viajando en rutas URL navegables.
- El alta publica por PIN aun revela si un correo ya tiene cuenta activa.
- El esquema sigue mutando en runtime hasta cerrar `dbmate`.
- `MFA` sigue fuera del alcance base implantado.

## 11. Artefactos relacionados
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md`
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md`
- `doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md`
