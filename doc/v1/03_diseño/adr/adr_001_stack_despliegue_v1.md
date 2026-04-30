<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/adr/adr_001_stack_despliegue_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con adr 001 stack despliegue v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- ADR-001 - Stack, despliegue y persistencia v1
- 1. Contexto
- 2. Decision base
- 3. Justificacion
- 4. Limites importantes
- 5. Donde podria ser necesaria cache
- 6. Recomendacion v1
- 7. Backups y restauracion
- 7.1. Que debe quedar fuera de `public_html`
- 8. Pendientes operativos posteriores
------------------------------------------------------------------------------
AKZ-DOC:END -->
# ADR-001 - Stack, despliegue y persistencia v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-05  
**Estado:** ACEPTADO  
**Responsable:** Jorge + Codex

## 1. Contexto
- La v1 se desplegara en Hostinger como sitio `Node.js`.
- La version objetivo de runtime sera `Node.js 22.x`.
- La produccion quedara vinculada a la rama `production` de GitHub.
- La URL base de produccion sera `https://app.al-kazires.org`.
- La app debe funcionar como PWA y no se desea crear una API o sitio separado.
- La base de datos de v1 sera MySQL de Hostinger.
- El frontend de v1 se implementara con `React`.
- El panel actual de Hostinger fija `apps/web` como directorio raiz para esta app.
- En produccion, la app conectara a MySQL usando `localhost`; el host remoto de Hostinger se reserva para accesos externos desde desarrollo.

## 2. Decision base
1. La solucion v1 se construira como una unica aplicacion `Node.js` desplegada en Hostinger.
2. La misma codebase servira la interfaz web/PWA y los handlers del servidor.
3. MySQL de Hostinger sera la persistencia principal de negocio.
4. La estructura del codigo seguira `Screaming Folder Architecture` por dominios.
5. GitHub sera la fuente de verdad del codigo; `production` sera la rama de despliegue.
6. El framework HTTP elegido para v1 sera `Express`.
7. El frontend se implementara como `React SPA` instalable, con build tool `Vite`.
8. La SPA de usuario y los paneles internos por rol conviviran en la misma aplicacion; no se desplegaran sitios separados.
9. En v1 no se incorpora una cache dedicada de inicio.
10. La herramienta de migraciones SQL sera `dbmate`, con migraciones versionadas en el repositorio.
11. Los jobs funcionales de v1 se ejecutaran mediante `Hostinger Cron Job` de tipo `Custom`.
12. El cron disparara la ruta interna protegida `POST /internal/cron/sla`, autenticada con secreto de entorno.
13. La frecuencia objetivo del cron sera cada `5 min`.
14. El plan actual de Hostinger dispone de backups automaticos diarios, confirmado por el usuario.
15. Los secretos de produccion se gestionaran mediante las variables de entorno del despliegue en hPanel.
16. El archivo `.env` solo se usara localmente o para importacion a Hostinger; no se versiona ni se expone en `public_html`.
17. En Hostinger, la app queda anclada a `apps/web` y `server.js`; el repositorio se adapta a esa restriccion.
18. La build del cliente se lanza automaticamente con `postinstall`, para que `dist` exista antes del arranque del servidor.
19. Los artefactos backend y la configuracion sensible no deben exponerse bajo el arbol web publico.
20. La recuperacion operativa se separa en:
   - codigo: rollback por Git/GitHub
   - datos: restauracion por backups de Hostinger y exportaciones manuales de BD
21. La configuracion objetivo de Hostinger sera:
   - preajuste: `Express`
   - directorio raiz: `apps/web`
   - rama: `production`
   - Node.js: `22.x`
   - archivo de entrada: `server.js`
   - gestor de paquetes: `npm`

## 3. Justificacion
- Una unica app reduce complejidad operacional para v1.
- Evitar API separada simplifica despliegue, autenticacion y mantenimiento.
- MySQL de Hostinger encaja con el hosting ya contratado.
- La arquitectura por dominios facilita crecer sin mezclar negocio, persistencia y UI.
- `Express` reduce friccion de arranque y esta soportado directamente por Hostinger.
- `React` permite una UX mas rica para eventos, perfil y paneles internos sin separar la experiencia en varios sitios.
- `Vite` acelera build y desarrollo del frontend.
- Adaptar el repositorio a `apps/web` evita luchar contra una restriccion real del panel y reduce riesgo de despliegue fallido.
- `postinstall` garantiza que el build cliente se ejecute aunque el panel no exponga un campo de build para el preset `Express`.
- La gestion de secretos en hPanel evita depender de un `.env` desplegado manualmente dentro de la web publica.

## 4. Limites importantes
- Un commit permite recuperar codigo, no el contenido de la base de datos ni el estado runtime.
- Antes de cambios de esquema o migraciones se exigira exportacion manual de BD.
- Aunque existan backups diarios automaticos, antes de migraciones criticas se exigira export manual puntual de la BD.

## 5. Donde podria ser necesaria cache
- Picos de check-in simultaneo al inicio de un evento.
- Lecturas repetidas de eventos/listados con alta concurrencia.
- Rate limiting o proteccion antifraude basada en ventanas temporales.
- Desacoplar operaciones temporales si el scheduler o la BD sufren picos.

## 6. Recomendacion v1
- Salir sin cache dedicada.
- Medir primero tiempos reales de check-in, lectura de eventos y confirmacion.
- Reabrir esta decision solo si aparece saturacion real o incumplimiento de RNF.
- El rate limiting y la unicidad de check-in se apoyan inicialmente en BD y logica de aplicacion.
- Si mas adelante hiciera falta Redis, en Hostinger requeriria VPS o servicio externo dedicado, no el plan web/cloud actual.

## 7. Backups y restauracion
- GitHub cubre versionado y rollback del codigo.
- Hostinger cubre backups de archivos y base de datos segun plan.
- En este proyecto se confirma disponibilidad de backups automaticos diarios en Hostinger.
- Los backups descargables de Hostinger incluyen archivos y bases de datos.
- Antes de cualquier migracion de esquema se exigira:
  - export manual de BD
  - confirmacion de backup diario disponible
  - posibilidad de restauracion verificada en hPanel

## 7.1. Que debe quedar fuera de `public_html`
- Secretos y configuracion sensible: en variables de entorno de Hostinger, no en archivos publicos.
- `.env` de produccion: no debe subirse al repositorio ni exponerse bajo `public_html`.
- Artefactos backend y cualquier fichero con credenciales o secretos no deben quedar accesibles desde la ruta publica.
- Exportaciones manuales de BD o copias operativas: fuera del arbol publico y preferiblemente fuera del servidor web.
- Scripts internos de cron, utilidades operativas y cualquier log sensible: fuera del arbol publico.

## 8. Pendientes operativos posteriores
- Definir `NODE_ENV=production`, `CRON_SECRET` y variables reales de BD para produccion.
- Documentar el comando/URL real del cron con dominio y secreto definitivos.
- Ejecutar una prueba real de restauracion de backup en entorno controlado.
- Documentar el procedimiento operativo paso a paso de rollback de codigo y datos.

## 9. Consecuencias
- La v1 prioriza simplicidad operativa sobre sofisticacion tecnica.
- La escalabilidad inicial dependera de una BD bien modelada y de write paths cortos.
- Si los picos de uso crecen, la primera ampliacion tecnica probable sera cache y/o cola ligera para jobs.

