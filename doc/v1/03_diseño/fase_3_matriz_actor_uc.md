<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/fase_3_matriz_actor_uc.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 matriz actor uc.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Matriz Actor vs Caso de Uso
- Matriz
- Restricciones de ambito (`Y*`)
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Matriz Actor vs Caso de Uso

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** AJUSTADA A MODELO ACTUAL  
**Responsable:** Jorge + Codex

Leyenda:
- `Y`: participa
- `Y*`: participa con restriccion de ambito
- `N`: no participa

## Matriz
| Caso de uso | Scouter | Coord seccion | Coord grupo | Merch | Admin |
| --- | --- | --- | --- | --- | --- |
| UC-01 Alta autonoma por correo del grupo y PIN | Y | Y | Y | Y | Y |
| UC-02 Login y sesion | Y | Y | Y | Y | Y |
| UC-03 Aceptacion de politicas legales | Y | Y | Y | Y | Y |
| UC-04 Ver lista y detalle de eventos | Y | Y | Y | Y | Y |
| UC-05 Check-in por PIN | Y | Y | Y | Y | Y |
| UC-06 Confirmar asistencia | N | Y* | Y | N | Y |
| UC-07 Gestion SLA de asistencia | N | Y* | Y | N | Y |
| UC-08 Correccion excepcional asistencia | N | N | N | N | Y |
| UC-09 Ver wallet e historico de coins | Y | Y | Y | Y | Y |
| UC-10 Gestion de catalogo y stock merch | N | N | N | Y | Y |
| UC-11 Compra de merch con coins | Y | Y | Y | Y | Y |
| UC-12 Preparacion, entrega y cierre de pedido | N | N | N | Y | Y |
| UC-13 Reclamacion de pedido | Y | Y | Y | Y | Y |
| UC-14 Gestion de roles y altas manuales excepcionales | N | N | N | N | Y |
| UC-15 Configurar valor base de reunion | N | N | N | N | Y |
| UC-16 Perfil de usuario (datos basicos) | Y | Y | Y | Y | Y |
| UC-17 Perfil - historial de asistencias | Y | Y | Y | Y | Y |
| UC-18 Perfil - historial de pedidos | Y | Y | Y | Y | Y |
| UC-19 Ajustes de app | Y | Y | Y | Y | Y |
| UC-20 Solicitud de eliminacion de cuenta | Y | Y | Y | Y | Y |
| UC-21 Consulta de auditoria | N | Y* | Y | N | Y |
| UC-22 Ver catalogo y detalle merch | Y | Y | Y | Y | Y |
| UC-23 Acceso a paneles internos por rol | N | Y* | Y | N | Y |

## Restricciones de ambito (`Y*`)
- `Coord seccion` solo opera usuarios/eventos de su seccion.
- En asistencia, si vence SLA (48h) pasa a `NO_ASISTE`; solo admin puede regularizar.
- El acceso a paneles internos y confirmaciones siempre depende de rol y ambito efectivo.
