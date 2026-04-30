<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/ux/fase_3_wireframes_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 wireframes v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Wireframes v1 (low-fi)
- 1. Mapa de pantallas
- 2. Wireframe - Acceso
- 3. Wireframe - Lista de eventos (home principal)
- 4. Wireframe - Detalle de evento + check-in
- 5. Wireframe - Catalogo merch
- 6. Wireframe - Detalle item merch
- 7. Wireframe - Perfil
- 8. Wireframe - Wallet coins
- 9. Wireframe - Ajustes y accesos internos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Wireframes v1 (low-fi)

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-06  
**Estado:** BORRADOR UX  
**Responsable:** Jorge + Codex

## 1. Mapa de pantallas

```mermaid
flowchart TD
  A[Login] --> B[Lista de eventos]
  B --> C[Detalle de evento]
  B --> D[Catalogo merch]
  D --> E[Detalle item merch]
  B --> F[Perfil]
  F --> G[Wallet Coins]
  F --> H[Ajustes]
  H --> I[Panel Admin]
  H --> J[Panel Coord Grupo]
  H --> K[Panel Coord Seccion]
  J --> L[Pendientes grupo]
  K --> M[Pendientes seccion]
```

## 2. Wireframe - Acceso
```text
+-----------------------------------------------+
| Al-Kazires App                                |
| Correo del grupo: [________________]          |
| Password: [_________________]                 |
| [ ] Mantener sesion iniciada                  |
| [ Entrar ]                                    |
| [ Recuperar cuenta ] [ Crear cuenta ]         |
+-----------------------------------------------+
```

Nota: el alta real actual se completa por pasos y verifica el correo del grupo mediante PIN temporal.

## 3. Wireframe - Lista de eventos (home principal)
```text
+------------------------------------------------------+
| Eventos                                              |
| [Eventos] [Tienda] [Perfil]                          |
|------------------------------------------------------|
| [foto] Reunion sabado                                |
| Desc: Consejo semanal                                |
| Fecha: 2026-03-14 17:00  Lugar: Local grupo          |
| [Ver detalle]                                        |
|------------------------------------------------------|
| [foto] Acampada marzo                                |
| Desc: Salida de fin de semana                        |
| Fecha: 2026-03-28 10:00  Lugar: Sierra de Gata       |
| [Ver detalle]                                        |
+------------------------------------------------------+
```

## 4. Wireframe - Detalle de evento + check-in
```text
+------------------------------------------------------+
| Reunion sabado                                       |
| [foto cabecera]                                      |
| Fecha: 2026-03-14 17:00 - 20:00                      |
| Lugar: Local grupo                                   |
| Coins: +55 (si asistencia confirmada)                |
| Estado actual: TODAVIA_NO / STAND_BY / NO_ASISTE /   |
|                ASISTIDO                              |
|------------------------------------------------------|
| Descripcion larga del evento...                      |
|------------------------------------------------------|
| PIN: [ _ _ _ _ _ _ ]                                 |
| Intentos restantes: 3                                |
| [ Validar PIN ]                                      |
| Mensaje: check-in correcto -> STAND_BY               |
+------------------------------------------------------+
```

## 5. Wireframe - Catalogo merch
```text
+--------------------------------------------------+
| Tienda                                           |
| [Item] Camiseta 200 coins  (Disponible)          |
| [Item] Sudadera 400 coins (Sin stock)            |
| [Ver detalle]                                    |
|--------------------------------------------------|
| Si rol = MERCH/Admin -> [Editar stock] [Pedidos] |
+--------------------------------------------------+
```

## 6. Wireframe - Detalle item merch
```text
+--------------------------------------------------+
| Sudadera grupo                                   |
| [foto item]                                      |
| Precio: 400 coins                                |
| Estado: Sin stock / Disponible                   |
| Talla: L                                         |
| Descripcion: sudadera oficial del grupo          |
| [Solicitar]                                      |
+--------------------------------------------------+
```

## 7. Wireframe - Perfil
```text
+--------------------------------------------------+
| Perfil                                           |
| Foto: [avatar]  [Cambiar foto]                   |
| Nombre: Jorge                                    |
| Seccion: Kraal                                   |
| Cumpleanos: 1998-11-20 (Edad: 27)                |
| Anos como scouter: 8                             |
| Anos en el grupo: 12                             |
| Coins actuales: 1240                             |
| [Guardar cambios]                                |
|--------------------------------------------------|
| [Ver historial de asistencias]                   |
| [Ver historial de pedidos]                       |
| [Ver wallet coins]                               |
| [Ajustes]                                        |
+--------------------------------------------------+
```

## 8. Wireframe - Wallet coins
```text
+--------------------------------------------------+
| Saldo actual: 1240 coins                         |
| Movimientos                                      |
| +55  Reunion Sabado (confirmada)                 |
| -300 Pedido sudadera                             |
| +20  Ajuste admin                                |
+--------------------------------------------------+
```

## 9. Wireframe - Ajustes y accesos internos
```text
+--------------------------------------------------+
| Ajustes                                          |
| [Notificaciones] [Sesion y seguridad]            |
|--------------------------------------------------|
| Accesos segun rol                                |
| [Panel admin]                                    |
| [Panel coord. grupo]                             |
| [Panel coord. seccion]                           |
+--------------------------------------------------+
```

## 10. Wireframe - Panel admin
```text
+--------------------------------------------------+
| Panel admin                                      |
| [Solicitudes de alta] [Roles] [Auditoria]        |
| [Config coins reunion] [Correcciones asistencia] |
|--------------------------------------------------|
| Tabla / filtros / acciones sensibles             |
+--------------------------------------------------+
```

## 11. Wireframe - Panel coord. grupo
```text
+--------------------------------------------------+
| Panel coord. grupo                               |
| [Pendientes grupo] [Eventos del grupo]           |
|--------------------------------------------------|
| Usuario | Evento | Seccion | Estado | Accion     |
| Ana     | Sabado | Tropa   | STAND_BY | Confirm. |
+--------------------------------------------------+
```

## 12. Wireframe - Panel coord. seccion
```text
+--------------------------------------------------+
| Panel coord. seccion                             |
| [Pendientes seccion] [Eventos de mi seccion]     |
|--------------------------------------------------|
| Usuario | Evento | Estado | Accion               |
| Ana     | Sabado | STAND_BY | Confirm.           |
+--------------------------------------------------+
```

## 13. Criterios UX minimos
1. Movil-first: todas las pantallas usables en 360px.
2. Estado visible en detalle de evento: `TODAVIA_NO`, `STAND_BY`, `NO_ASISTE`, `ASISTIDO`.
3. Acciones sensibles con confirmacion y motivo (admin).
4. Los accesos a paneles internos solo aparecen si el rol del usuario los habilita.
5. `MERCH` usa tienda con acciones ampliadas; no existe panel merch separado en v1.

