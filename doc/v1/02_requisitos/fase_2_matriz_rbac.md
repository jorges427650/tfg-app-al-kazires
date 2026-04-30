<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_matriz_rbac.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 matriz rbac.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Matriz RBAC v1
- 1. Matriz de permisos por accion
- 2. Reglas de evaluacion RBAC
- 3. Ambito de coordinadores
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Matriz RBAC v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** AJUSTADA A IMPLEMENTACION ACTUAL DE AUTH  
**Responsable:** Jorge + Codex

Leyenda:
- `Y`: permitido
- `N`: no permitido
- `Y*`: permitido con condicion

## 1. Matriz de permisos por accion
| Accion | Scouter | Coord seccion | Coord grupo | Merch | Admin | Condicion |
| --- | --- | --- | --- | --- | --- | --- |
| `auth.signup.request_pin` | Y | Y | Y | Y | Y | Correo `@al-kazires.org` valido |
| `auth.signup.verify_pin` | Y | Y | Y | Y | Y | PIN valido y vigente |
| `auth.login_password` | Y | Y | Y | Y | Y | Cuenta activa con correo verificado |
| `auth.session.read` | Y | Y | Y | Y | Y | Sesion valida |
| `auth.logout` | Y | Y | Y | Y | Y | Sesion valida |
| `auth.password.setup_initial` | Y | Y | Y | Y | Y | Token valido del flujo manual/legacy |
| `auth.registration_request.review_legacy` | N | N | N | N | Y | Alta manual o excepcional |
| `roles.manage` | N | N | N | N | Y | Solo admin |
| `legal.accept_policies` | Y | Y | Y | Y | Y | Aceptacion de version vigente |
| `event.view` | Y | Y | Y | Y | Y | Segun visibilidad del evento |
| `attendance.checkin` | Y | Y | Y | Y | Y | Evento abierto + PIN valido + no bloqueado |
| `attendance.confirm` | N | Y* | Y | N | Y | Coord seccion solo ambito seccion |
| `attendance.mark_no_asiste_sla` | N | N | N | N | N | Transicion automatica por sistema al vencer 48h |
| `attendance.confirm_no_asiste_exception` | N | N | N | N | Y | Solo admin con motivo y auditoria |
| `attendance.correct_exception` | N | N | N | N | Y | Motivo obligatorio |
| `attendance.view_audit` | N | Y* | Y | N | Y | Coord seccion solo su ambito |
| `coins.rules.manage` | N | N | N | N | Y | Configuracion de valor base reunion |
| `merch.catalog.view` | Y | Y | Y | Y | Y | Global |
| `merch.order.create` | Y | Y | Y | Y | Y | Coins y stock validos |
| `merch.order.approve` | N | N | N | Y | Y | Revisa stock y coins |
| `merch.order.prepare` | N | N | N | Y | Y | Pedido aprobado |
| `merch.order.deliver` | N | N | N | Y | Y | Pedido preparado |
| `merch.order.claim.manage` | N | N | N | Y | Y | Reclamacion abierta |
| `coins.view_own_balance` | Y | Y | Y | Y | Y | Solo saldo propio |
| `coins.view_any_balance` | N | N | N | N | Y | Solo admin |

## 2. Reglas de evaluacion RBAC
1. Un usuario puede tener multiples roles.
2. El permiso efectivo es la union de permisos de roles asignados.
3. Las condiciones de ambito (seccion/grupo/SLA) se evaluan despues del rol.
4. El flujo principal de alta asigna `SCOUTER` automaticamente al verificar el correo.
5. El flujo manual `registration_requests` queda reservado para intervencion admin excepcional.
6. Todas las decisiones sensibles deben registrarse en auditoria.

## 3. Ambito de coordinadores
- `Coord seccion`:
  - Puede confirmar solo asistencias de usuarios de su seccion dentro de SLA.
  - No puede realizar correcciones excepcionales.
- `Coord grupo`:
  - Puede confirmar asistencias de todo el grupo dentro de SLA.
  - No puede gestionar roles.
- `Admin`:
  - Gestiona roles.
  - Puede operar el flujo manual legacy.
  - Puede ejecutar correcciones excepcionales fuera de SLA.
