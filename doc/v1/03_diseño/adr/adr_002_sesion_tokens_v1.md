<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/adr/adr_002_sesion_tokens_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con adr 002 sesion tokens v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- ADR-002 - Sesion, cookies y persistencia de auth v1
- 1. Contexto
- 2. Decision
- 3. Reglas derivadas
- 4. Consecuencias
- 5. Pendientes no bloqueantes
------------------------------------------------------------------------------
AKZ-DOC:END -->
# ADR-002 - Sesion, cookies y persistencia de auth v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** ACEPTADO Y ALINEADO A IMPLEMENTACION ACTUAL  
**Responsable:** Jorge + Codex

## 1. Contexto
- La app usa hoy login por `email + password` y alta por PIN al correo del grupo.
- El flujo principal de alta ya no depende de aprobacion admin.
- Debe existir opcion de `mantener sesion iniciada`.
- Se busca una implementacion segura y sencilla para Hostinger, sin exponer tokens al cliente.

## 2. Decision
1. La sesion se basa en un token opaco de servidor, no en un access token expuesto al cliente.
2. El token de sesion se almacena en la cookie `__Host-akz_rt`.
3. La cookie de sesion tendra estos atributos:
   - `HttpOnly`
   - `SameSite=Lax`
   - `Path=/`
   - `Priority=High`
   - `Secure` en produccion
4. El token crudo nunca se guarda en base de datos; solo se persiste su hash en `user_sessions`.
5. Habra dos perfiles de sesion:
   - normal: hasta `24h`
   - persistente (`recordarme`): hasta `30 dias`
6. La sesion se revoca en logout.
7. Las sesiones se invalidan cuando se desactiva la cuenta o cuando un flujo de activacion sustituye credenciales previas.
8. La cookie de sesion no se almacena en `localStorage` ni se expone a JavaScript.
9. El acceso funcional completo requiere aceptar las politicas legales vigentes.
10. `Google OAuth`, recuperacion de contrasena y `MFA` quedan fuera del nucleo actual implementado y se evaluaran mas adelante.

## 3. Reglas derivadas
- Solo cuentas activas con correo del grupo verificado pueden iniciar sesion por password.
- El alta principal se cierra verificando el correo con PIN temporal.
- Los eventos de login, logout y errores de auth deben poder trazarse de forma operativa.
- El flujo de activacion por token queda reservado para altas manuales/legacy y bootstrap admin.

## 4. Consecuencias
- Se simplifica el modelo de sesion real respecto a la propuesta anterior de access+refresh.
- Se reduce la superficie de fuga de credenciales en cliente.
- La implementacion encaja mejor con Express, Hostinger y el modelo actual de auth.
- El contrato cliente-servidor es mas simple: leer sesion, iniciar sesion, cerrar sesion, alta por PIN y activacion puntual por token.

## 5. Pendientes no bloqueantes
- Definir el flujo final de recuperacion de contrasena.
- Decidir si MFA entra en v1 final o pasa a fase posterior.
- Revisar si el nombre de cookie se mantiene estable en todos los entornos o si se parametriza por despliegue.
