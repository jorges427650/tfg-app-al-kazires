<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/fase_3_arquitectura_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 arquitectura v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Arquitectura v1
- 1. Objetivo
- 2. Vista de alto nivel
- 3. Modulos funcionales
- 4. Datos y persistencia
- 4.1. Integracion aplicacion-BD (cerrada)
- 4.2. Interpretacion de despliegue en Hostinger
- 4.3. Modelo auth real actual
- 5. Integraciones internas criticas
- 5.1. Jobs y SLA en produccion
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Arquitectura v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** ACEPTADO TECNICO BASE  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir arquitectura objetivo de v1 para implementar asistencia, coins, merch y control operativo con una PWA.

## 2. Vista de alto nivel

```mermaid
flowchart LR
  U[Usuario PWA] --> FE[PWA Frontend]
  FE --> CORE[Express App (mismo sitio web)]
  CORE --> DB[(MySQL Hostinger)]
  CORE --> CACHE[(Cache opcional)]
  CORE --> JOBS[Scheduler/Jobs]
  JOBS --> DB
  CORE --> AUDIT[Audit Log]
  CORE --> NOTIF[Notification Service]
```

## 3. Modulos funcionales
| Modulo | Responsabilidad |
| --- | --- |
| `app_shell` | Navegacion SPA, layout, rutas protegidas y experiencia PWA |
| `auth` | Identidad, sesion y control de acceso |
| `roles` | Gestion de roles y permisos RBAC |
| `events` | Gestion de eventos, lista principal y detalle |
| `checkin` | PIN temporal, intentos, bloqueo y check-in |
| `attendance` | Estados `stand_by/confirmada/no_asiste/corregida_admin` |
| `coins` | Ledger de movimientos y calculo de economia |
| `merch` | Catalogo, stock y pedidos |
| `audit` | Trazabilidad de acciones sensibles |
| `notifications` | Alertas SLA y notificaciones de flujo |

## 4. Datos y persistencia
- Motor SQL principal: MySQL de Hostinger (decision tomada para v1).
- Para la app desplegada en Hostinger, la conexion a MySQL usara `DB_HOST=localhost` y puerto `3306`.
- El host remoto indicado por hPanel queda solo para conexiones externas desde el equipo del desarrollador.
- Framework servidor: `Express`.
- Framework frontend: `React`.
- Tipo de app cliente: `SPA` instalable como `PWA`.
- Build tool frontend: `Vite`.
- Version objetivo Node.js: `22.x`.
- Cache dedicada: no incluida de salida en v1; se reevalua si las metricas de check-in o lectura lo exigen.
- Migraciones SQL: `dbmate`.
- Auditoria: tabla inmutable (append-only) en BD.
- Jobs: ejecucion periodica para SLA y recordatorios.

## 4.1. Integracion aplicacion-BD (cerrada)
- No se crea API/sitio separado.
- La logica de negocio y acceso a BD vive en la misma app Node.js desplegada en Hostinger.
- El cliente (navegador/PWA) no accede directamente a MySQL.
- Para operaciones de datos se usan handlers del propio servidor web (misma codebase).
- La SPA `React` y los paneles internos por rol se sirven desde la misma aplicacion y mismo dominio.

## 4.2. Interpretacion de despliegue en Hostinger
- La configuracion real del panel fija `apps/web` como directorio raiz y no se modifica.
- La aplicacion se alinea a esa restriccion: todo el runtime web vive en `apps/web`.
- Configuracion operativa objetivo en Hostinger:
  - preajuste: `Express`
  - rama: `production`
  - Node.js: `22.x`
  - directorio raiz: `apps/web`
  - archivo de entrada: `server.js`
  - gestor de paquetes: `npm`
- La build del cliente se ejecuta automaticamente mediante `postinstall`, para garantizar que `dist` exista antes del arranque del servidor.
- Los artefactos backend y la configuracion sensible no deben exponerse bajo el arbol web publico.

## 4.3. Modelo auth real actual
- El flujo principal de auth ya no es una solicitud pendiente de aprobacion admin.
- El alta normal se resuelve con:
  - correo `@al-kazires.org`
  - PIN temporal enviado por email
  - definicion de contrasena
  - sesion backend con cookie `HttpOnly`
- El flujo `registration_requests` se mantiene solo como via manual/legacy para casos excepcionales y gestion admin.
- `Google OAuth`, recovery y `MFA` quedan fuera del flujo base ya implantado.

## 5. Integraciones internas criticas
1. `checkin -> attendance`: crear registro `stand_by`.
2. `attendance -> coins`: asignacion idempotente tras confirmacion.
3. `attendance -> notifications`: alertas H1/H2/H3 y transicion automatica a `NO_ASISTE`.
4. `merch -> coins`: hold/debit/adjustment de coins por pedido.
5. `roles/auth -> todos`: autorizacion por rol y ambito.

## 5.1. Jobs y SLA en produccion
- Mecanismo elegido: `Hostinger Cron Job` tipo `Custom`.
- Disparo elegido: llamada periodica cada `5 min` a `POST /internal/cron/sla`.
- Responsabilidades del job:
  - emitir alertas H1/H2/H3
  - transicionar `STAND_BY -> NO_ASISTE` al vencer SLA
  - registrar auditoria tecnica de ejecucion
- Motivo: en este entorno es mas fiable que depender de un scheduler en memoria dentro del proceso web.
- Secretos del cron y BD se gestionan con variables de entorno del despliegue en hPanel.
- URL base de produccion: `https://app.al-kazires.org`.

## 5.2. Actualizacion de estados en UI
- La UI debe revalidar datos tras toda mutacion exitosa.
- La UI debe refrescar al recuperar foco de ventana.
- Vistas criticas abiertas tendran polling:
  - lista de eventos: cada `60 s`
  - detalle de evento durante ventana de check-in: cada `15 s`
  - pendientes de confirmacion: cada `15 s`
  - pedidos/stock: cada `30 s`
- En v1 no se introduce WebSocket; se prioriza revalidacion y polling controlado.

## 5.3. Navegacion y paneles por rol
- La aplicacion sera una unica `SPA`.
- La home funcional sera la lista de eventos.
- Desde `perfil/ajustes` se ofreceran accesos a paneles internos segun rol efectivo del usuario.
- El rol `MERCH` operara desde el modulo de tienda con vistas y acciones protegidas; no requiere panel separado en v1.
- Paneles previstos de v1:
  - `panel admin`
  - `panel coordinacion de grupo`
  - `panel coordinacion de seccion`
- La visibilidad de accesos y rutas estara protegida por RBAC y ambito.
- No se consideran aplicaciones separadas; son secciones internas de la misma app.

## 6. Riesgos tecnicos principales
| Riesgo | Mitigacion |
| --- | --- |
| Doble asignacion de coins | `idempotency_key` + restricciones unicas |
| Saturacion de check-in en inicio de evento | cache + write path corto + control de intentos |
| Errores de permisos | middleware RBAC centralizado + tests de autorizacion |
| Incumplimiento SLA por jobs caidos | monitoreo de scheduler + retry + alertas |

## 7. Entregables tecnicos pendientes
- ADR-001 registrado: `doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md`.
- ADR-002 registrado: `doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md`.
- Pendiente documentar el procedimiento de rollback operativo de BD.

## 8. Screaming Folder Architecture (v1)
La estructura de codigo se organiza por dominios funcionales (lo que hace el producto), no por capas tecnicas globales.
La distribucion fisica del repositorio queda cerrada bajo `apps/web` por compatibilidad con Hostinger:

```text
repo-root/
  doc/
  apps/
    web/
      domain/
        access/
        events/
        organization/
      public/
        icons/
      server/
        auth/
          authorization/
          password-reset/
          session/
          shared/
          signup/
        http/
        app.js
      src/
        app/
        shared/
        auth/
        events/
        checkin/
        attendance/
        coins/
        merch/
        profile/
        panels/
        settings/
        main.jsx
      dist/
      .env.example
      index.html
      package.json
      server.js
      vite.config.js
```

Reglas base:
- `apps/web/domain/` concentra catalogos y reglas de negocio compartidas entre frontend y backend.
- `apps/web/src/` agrupa la SPA y sus dominios visibles para el usuario.
- `apps/web/server/` agrupa soporte `Express` e integraciones de servidor.
- `shared` solo contiene utilidades transversales, nunca logica de negocio de un dominio.
- `panels` agrupa shell, rutas y vistas internas de administracion/coordinacion, no logica de negocio propia.
- Las fronteras se validan con `npm run arch:check` para evitar dependencias cruzadas entre `src/`, `server/` y `domain/`.

