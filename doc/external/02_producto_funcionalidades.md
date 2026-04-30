<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/02_producto_funcionalidades.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 02 producto funcionalidades.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 02 - Producto, funcionalidades y modulos
- Vista general del producto
- Modulos principales
- 1. Auth y acceso
- Que hace
- Funcionalidades actuales
- Valor para negocio
- 2. Workspace admin
- 3. Gestion de usuarios
- 4. Eventos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 02 - Producto, funcionalidades y modulos

## Vista general del producto

La app se divide en dos grandes experiencias:

- experiencia de usuario autenticado
- workspace administrativo interno

## Modulos principales

### 1. Auth y acceso

#### Que hace

- permite acceder con correo del grupo y password
- permite alta autonoma mediante PIN por email
- permite setup inicial y reset de password
- mantiene una sesion segura desde backend

#### Funcionalidades actuales

- login
- logout
- alta por PIN
- recuperacion de password
- guardas por sesion
- guardas por rol

#### Valor para negocio

- evita dependencias manuales para la mayoria de altas
- concentra control de acceso en una sola pieza

### 2. Workspace admin

#### Que hace

- ofrece una vista de operacion distinta a la experiencia de usuario
- permite cambiar entre modo admin y modo usuario
- centraliza paneles de gestion

#### Funcionalidades actuales

- dashboard base
- gestion de usuarios
- acceso a gestion de eventos
- acceso a gestion de merch

### 3. Gestion de usuarios

#### Que hace

- permite listar el directorio interno
- permite modificar roles
- permite cambiar seccion y estado operativo
- permite borrar usuarios y cerrar sus sesiones

#### Funcionalidades actuales

- busqueda y filtros
- export CSV
- cambio de roles
- cambio de seccion
- cambio de estado
- borrado controlado

### 4. Eventos

#### Que hace

- muestra el catalogo de eventos disponibles
- expone el detalle de cada evento
- permite gestion administrativa de eventos
- soporta asistencia y evolucion realtime

#### Funcionalidades actuales

- listado de eventos
- detalle de evento
- creacion de evento
- edicion y borrado
- campos de fecha, ubicacion, descripcion y coins
- soporte de portada e imagen

### 5. Merch

#### Que hace

- muestra un catalogo interno de articulos
- expone el detalle unico del articulo
- permite wishlist por usuario
- ofrece backoffice de stock y catalogo

#### Funcionalidades actuales

- listado de articulos
- detalle de articulo
- filtrado por categoria, tipo y talla
- wishlist persistida
- CRUD administrativo de articulos
- stock por talla
- imagenes por articulo y variantes

### 6. Perfil y wallet

#### Que hace

- muestra informacion del usuario autenticado
- proyecta wishlist, media y preferencias
- expone saldo y movimientos base de `coins`

#### Funcionalidades actuales

- perfil propio
- foto y banner
- preferencias de notificacion
- wishlist en perfil
- wallet base

### 7. Legal

#### Que hace

- permite visualizar documentos legales activos
- registra aceptaciones legales durante el alta

## Matriz de estado funcional

| Modulo | Estado | Comentario |
| --- | --- | --- |
| Auth | Operativo | Flujo principal de acceso ya cerrado |
| Usuarios admin | Operativo | Gestion base completa para prebeta |
| Eventos | Operativo base | Agenda y CRUD listos |
| Merch | Operativo base | Catalogo, detalle, wishlist y stock listos |
| Perfil | Operativo base | Ya util para usuario real |
| Wallet | Parcial | Base tecnica lista, producto aun incompleto |
| Grupo / Seccion | Placeholder | Falta producto y desarrollo |

## Flujos funcionales clave

### Acceso del usuario

```mermaid
sequenceDiagram
  participant U as Usuario
  participant F as Frontend
  participant B as Backend
  participant M as Mail

  U->>F: Solicita crear cuenta
  F->>B: request-pin
  B->>M: Envia PIN
  M-->>U: Recibe PIN
  U->>F: Introduce PIN y password
  F->>B: verify-pin
  B-->>F: Crea sesion
  F-->>U: Entra autenticado
```

### Operacion admin

```mermaid
sequenceDiagram
  participant A as Admin
  participant W as Workspace admin
  participant B as Backend
  participant D as MySQL

  A->>W: Abre panel de usuarios/eventos/merch
  W->>B: Lee datos filtrados
  B->>D: Consulta dominio
  D-->>B: Datos
  B-->>W: Respuesta normalizada
  A->>W: Ejecuta cambio
  W->>B: Mutacion
  B->>D: Persistencia
  B-->>W: Resultado
```

## Implementaciones realizadas

- acceso seguro con cuentas del grupo
- panel admin con gestion real de usuarios
- eventos y merch conectados a BD
- wishlist y stock funcionales
- rol `MERCH` y `ADMIN` para tienda
- control de permisos por rol en frontend y backend
- separacion clara entre vista admin y experiencia de usuario

## Implementaciones faltantes o ampliables

- flujo completo de canje/pedido de merch
- experiencia completa de wallet y coins
- paneles de grupo y seccion
- reporting funcional
- notificaciones adicionales
- auditoria mas rica
