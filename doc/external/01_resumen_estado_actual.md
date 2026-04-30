<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/01_resumen_estado_actual.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 01 resumen estado actual.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 01 - Resumen ejecutivo y estado actual
- Que es Al-Kazires-App
- Objetivo del producto
- Estado actual de la prebeta
- Implementado
- Parcial o en evolucion
- No cerrado todavia
- Resumen ejecutivo del alcance actual
- Mapa funcional rapido
- Estado de implementacion por modulo
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 01 - Resumen ejecutivo y estado actual

## Que es Al-Kazires-App

Al-Kazires-App es una app web/PWA interna para el Grupo Scout Al-Kazires. Centraliza acceso autenticado, gestion de eventos, asistencia, roles, coins internos, perfil personal y una tienda interna de merch.

## Objetivo del producto

Unificar en una sola aplicacion:

- acceso y control de usuarios
- agenda y operativa de eventos
- gestion interna de roles y permisos
- visibilidad de perfil y actividad
- economia interna basada en `coins`
- catalogo de merch del grupo

## Estado actual de la prebeta

### Implementado

- login con correo `@al-kazires.org` y password
- alta autonoma con PIN enviado por email
- setup inicial de password
- reset de password por email
- sesion persistida en backend con cookie `HttpOnly`
- workspace admin separado de la vista de usuario
- panel admin de usuarios con cambio de roles, seccion y estado
- catalogo y detalle de eventos conectados a BD
- panel admin de eventos con alta, edicion y borrado
- catalogo y detalle de merch conectados a BD
- panel admin de merch con stock, tallas e imagenes
- wishlist de merch persistida y visible en perfil
- perfil de usuario y wallet base
- legal pages dentro de la app
- seguridad base endurecida para produccion
- arquitectura de codigo depurada para que el arbol exprese dominios reales sin wrappers heredados en `server/auth`
- carga diferida de vistas secundarias para mejorar fluidez del frontend

### Parcial o en evolucion

- wallet de `coins` aun sin experiencia completa de negocio
- paneles de grupo y seccion aun como placeholders controlados
- reporting y analitica operativa todavia minimos
- observabilidad y auditoria mas avanzadas aun pendientes
- legal final pendiente de validacion juridica externa

### No cerrado todavia

- MFA o segundo factor
- sistema completo de pedidos/canje de merch
- notificaciones funcionales mas alla de email transaccional
- dashboards de gestion mas ricos por area

## Resumen ejecutivo del alcance actual

| Area | Estado | Valor actual |
| --- | --- | --- |
| Acceso y auth | Operativo | La aplicacion ya puede dar acceso real, alta y recuperacion |
| Usuarios y roles | Operativo | Admin puede gestionar usuarios desde backoffice |
| Eventos | Operativo base | Ya existe agenda real y panel de gestion |
| Merch | Operativo base | Ya existe catalogo, detalle, stock y wishlist |
| Coins / wallet | Parcial | Hay base de saldo y ledger, falta mas producto |
| Paneles internos adicionales | Parcial | Grupo y seccion no estan cerrados |

## Mapa funcional rapido

```mermaid
flowchart LR
  A["Usuario"] --> B["Auth y sesion"]
  B --> C["Eventos"]
  B --> D["Merch"]
  B --> E["Perfil y wallet"]
  B --> F["Legal"]
  G["Admin"] --> H["Workspace admin"]
  H --> I["Gestion de usuarios"]
  H --> J["Gestion de eventos"]
  H --> K["Gestion de merch"]
```

## Estado de implementacion por modulo

### Auth y acceso
- operativo y desplegado
- endurecido con controles de seguridad y validacion de origen

### Workspace admin
- operativo
- admin puede cambiar de modo admin a vista usuario
- el admin ya no actua por defecto como usuario normal
- la vista de perfil del admin ya proyecta dashboard y controles sin mezclarse con la experiencia del miembro

### Eventos
- operativo en lectura y gestion
- soporte de asistencia y realtime ya preparado en la base tecnica

### Merch
- operativo en lectura y gestion
- usa `coins` en vez de precio monetario real
- wishlist persistida

### Perfil
- operativo de forma base
- integra media de perfil y wishlist

### Wallet
- base operativa
- pendiente de enriquecer la experiencia de uso

## Publico objetivo

- scouts y scouters del grupo
- coordinadores de seccion
- coordinacion de grupo
- administracion tecnica

## Indicadores de exito de esta prebeta

- acceso seguro con cuentas del grupo
- reduccion de gestion manual de altas
- centralizacion de agenda y roles
- tienda interna funcional con stock y wishlist
- base tecnica valida para crecer hacia v1.0
