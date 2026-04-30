<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/fase_3_propuesta_stack_librerias_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 propuesta stack librerias v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Propuesta de stack de librerias v1
- 1. Objetivo
- 2. Criterios de seleccion
- 3. Propuesta cerrada de stack v1
- 3.1. Instalar pronto
- 3.2. Instalar cuando entremos en auth real
- 3.3. Instalar en fase de QA
- 3.4. Utiles, pero no prioritarias
- 4. Lo que no recomiendo ahora
- 4.1. No meter aun
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Propuesta de stack de librerias v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-11  
**Estado:** PROPUESTA TECNICA ABIERTA  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir una propuesta pragmatica de librerias y herramientas para v1, priorizando:
- encaje real con `React + Express + MySQL Hostinger`,
- simplicidad operativa,
- seguridad,
- velocidad de implementacion,
- evitar complejidad prematura.

## 2. Criterios de seleccion
1. Compatibilidad con el stack ya decidido.
2. Buena documentacion oficial y mantenimiento activo.
3. Utilidad clara frente a requisitos ya aprobados.
4. Bajo coste operativo en Hostinger.
5. Evitar meter dependencias que no reduzcan trabajo real.

## 3. Propuesta cerrada de stack v1

### 3.1. Instalar pronto
Estas son las librerias que mas valor nos dan a corto plazo.

| Libreria | Uso principal | Motivo |
| --- | --- | --- |
| `@tanstack/react-query` | Datos del servidor en cliente | Revalidacion, polling, cache y mutaciones para eventos, detalle, perfil y paneles |
| `react-hook-form` | Formularios | Auth, solicitud de alta, paneles admin, perfil |
| `zod` | Validacion | Esquemas compartibles en cliente y servidor |
| `mysql2` | Acceso a MySQL | Encaje natural con Hostinger MySQL y `Express` |
| `date-fns` | Fechas | Ventanas de evento, SLA, detalle de actividades |
| `@date-fns/tz` | Zona horaria | Control consistente en `Europe/Madrid` |

### 3.2. Instalar cuando entremos en auth real
Estas tienen sentido cuando conectemos autenticacion real, no antes.

| Libreria | Uso principal | Nota |
| --- | --- | --- |
| `better-auth` | Auth real | Candidata principal para email/password, Google, sesiones, 2FA y rate limit base |
| `nodemailer` | Correo saliente | Opcion natural si mas adelante usamos SMTP/correo del propio plan de Hostinger |

Nota:
- El correo puede esperar.
- Primero conviene cerrar la base de auth y el modelo de sesion.
- Cuando llegue el momento, se prueba primero `Hostinger SMTP + nodemailer`.

### 3.3. Instalar en fase de QA
Estas deben entrar cuando empecemos a blindar flujos criticos.

| Libreria | Uso principal | Motivo |
| --- | --- | --- |
| `vitest` | Unit/component tests | Encaja con Vite y es ligero para frontend y utilidades |
| `@testing-library/react` | Pruebas de componentes | Formulario, feedback, estados, accesibilidad base |
| `jsdom` | Entorno DOM de test | Necesario para tests de componentes React |
| `@playwright/test` | E2E critico | Auth, bloqueo de rutas, eventos, check-in, RBAC |

### 3.4. Utiles, pero no prioritarias

| Libreria | Uso principal | Decision |
| --- | --- | --- |
| `pino` | Logs estructurados | Buena candidata, pero despues de tener auth y eventos reales |
| `msw` | Mocks de red | Util si frontend y backend avanzan en paralelo |
| `lucide-react` | Iconografia | Mejora visual, no bloqueante |

## 4. Lo que no recomiendo ahora

### 4.1. No meter aun
- `Redis`
- `BullMQ`
- WebSockets
- Un ORM grande solo "por si acaso"
- Librerias de estado global si `React Query + estado local` cubren el caso

### 4.2. Motivo
Ahora mismo el proyecto necesita claridad, no infraestructura extra.
Con Hostinger y el alcance de v1, estas piezas aumentarian complejidad antes de darnos valor real.

## 5. Orden recomendado de adopcion

### Fase A - Base de datos, formularios y fechas
1. `mysql2`
2. `zod`
3. `react-hook-form`
4. `date-fns`
5. `@date-fns/tz`

### Fase B - Datos del servidor en cliente
1. `@tanstack/react-query`

### Fase C - Auth real
1. `better-auth`
2. `nodemailer` (si el correo del plan Hostinger es suficiente)

### Fase D - Calidad
1. `vitest`
2. `@testing-library/react`
3. `jsdom`
4. `@playwright/test`

## 6. Stack propuesto para v1
Si tuviera que dejar una lista corta y realista, seria esta:

```text
Core de implementacion:
- @tanstack/react-query
- react-hook-form
- zod
- mysql2
- date-fns
- @date-fns/tz

Auth (cuando toque):
- better-auth
- nodemailer

QA:
- vitest
- @testing-library/react
- jsdom
- @playwright/test
```

## 7. Recomendacion operativa
- **Si** a `React Query`, `React Hook Form`, `Zod`, `mysql2` y `date-fns`.
- **Si** a `Better Auth`, pero tras `spike` tecnico.
- **Si** a correo mas adelante, no ahora.
- **No** a meter colas, sockets o infraestructura adicional antes de tiempo.

## 8. Decision provisional
- Esta propuesta es la base recomendada para v1.
- No implica instalar todo de golpe.
- La adopcion debe ser incremental y ligada a la fase funcional correspondiente.

## 9. Fuentes oficiales consultadas
- Better Auth: `https://better-auth.com/docs/installation`
- Better Auth MySQL: `https://better-auth.com/docs/adapters/mysql`
- Better Auth 2FA: `https://better-auth.com/docs/plugins/2fa`
- Better Auth Admin: `https://better-auth.com/docs/plugins/admin`
- TanStack Query: `https://tanstack.com/query/latest/docs/framework/react`
- React Hook Form: `https://react-hook-form.com/?goToDemo=&updated=true`
- Zod: `https://zod.dev/`
- mysql2: `https://sidorares.github.io/node-mysql2/docs`
- date-fns: `https://github.com/date-fns/date-fns`
- @date-fns/tz: `https://github.com/date-fns/tz`
- Vitest: `https://vitest.dev/guide/`
- Testing Library: `https://testing-library.com/docs/react-testing-library/intro/`
- Playwright: `https://playwright.dev/docs/intro`
- Nodemailer: `https://nodemailer.com/`
- MSW: `https://mswjs.io/`
- Lucide: `https://lucide.dev/`
