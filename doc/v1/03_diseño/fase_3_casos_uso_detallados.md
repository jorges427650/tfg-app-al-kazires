<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/fase_3_casos_uso_detallados.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 casos uso detallados.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Casos de uso detallados v1
- UC-01 Alta autonoma por correo del grupo y PIN
- UC-02 Login y sesion
- UC-03 Aceptacion de politicas legales
- UC-04 Ver lista y detalle de eventos
- UC-05 Check-in por PIN
- UC-06 Confirmar asistencia
- UC-07 Gestion SLA asistencia
- UC-08 Correccion excepcional de asistencia
- UC-09 Ver wallet e historico de coins
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Casos de uso detallados v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** BORRADOR TECNICO AJUSTADO  
**Responsable:** Jorge + Codex

## UC-01 Alta autonoma por correo del grupo y PIN
- Actores: candidato con correo del grupo.
- Precondiciones: formulario de alta disponible y correo `@al-kazires.org`.
- Flujo principal:
  1. Usuario rellena el formulario de alta.
  2. Sistema valida datos basicos, seccion, fecha de nacimiento y aceptacion legal.
  3. Sistema envia un PIN temporal al correo del grupo.
  4. Usuario introduce el PIN y define contrasena.
  5. Sistema verifica el PIN, crea o reactiva la cuenta y abre sesion.
- Alternos:
  - correo ya registrado -> se informa de que debe iniciar sesion.
  - PIN caducado -> debe solicitar uno nuevo.
  - demasiados intentos fallidos -> el PIN queda bloqueado y se exige uno nuevo.

## UC-02 Login y sesion
- Actores: todos los roles con cuenta activa.
- Precondiciones: cuenta activa, correo verificado y contrasena configurada.
- Flujo principal:
  1. Usuario inicia por `email + password`.
  2. Sistema valida identidad y estado de cuenta.
  3. Sistema crea sesion normal o persistente con `recordarme`.
- Alternos:
  - credenciales invalidas -> rechazo + contador de intentos.
  - cuenta inactiva -> acceso denegado.

## UC-03 Aceptacion de politicas legales
- Actores: usuario que completa alta o usuario autenticado.
- Precondiciones: existe version legal vigente.
- Flujo principal:
  1. Sistema presenta terminos, privacidad y proteccion de datos.
  2. Usuario acepta.
  3. Sistema registra version y fecha/hora de aceptacion.
- Alternos:
  - no acepta -> no se completa el alta o se restringe el acceso funcional.

## UC-04 Ver lista y detalle de eventos
- Actores: todos.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre pantalla principal de eventos (lista).
  2. Sistema devuelve tarjetas con nombre, foto, descripcion corta, fecha y lugar.
  3. Usuario pulsa un evento y abre su detalle.
  4. Sistema muestra detalle con descripcion ampliada, coins y estado de asistencia del usuario.

## UC-05 Check-in por PIN
- Actores: usuario asistente.
- Precondiciones: evento abierto, no bloqueado, PIN vigente.
- Flujo principal:
  1. Usuario entra al detalle del evento.
  2. Introduce PIN.
  3. Sistema valida PIN y unicidad.
  4. Sistema crea asistencia en `stand_by`.
- Alternos:
  - 5 intentos fallidos -> bloqueo por usuario/evento/dia.
  - check-in duplicado -> rechazo por unicidad.

## UC-06 Confirmar asistencia
- Actores: coord seccion, coord grupo, admin.
- Precondiciones: asistencia en `stand_by`, permiso valido.
- Flujo principal:
  1. Actor revisa pendientes.
  2. Confirma.
  3. Si confirma -> asignacion de coins idempotente.

## UC-07 Gestion SLA asistencia
- Actores: sistema, coordinadores, admin.
- Precondiciones: asistencia en `stand_by`.
- Flujo principal:
  1. Sistema emite alerta H1 (24h), H2 (36h), H3 (48h).
  2. Si supera 48h -> pasa a `NO_ASISTE`.
  3. Solo admin puede regularizar `NO_ASISTE` a `CONFIRMADA`.

## UC-08 Correccion excepcional de asistencia
- Actores: admin.
- Precondiciones: motivo obligatorio, registro objetivo existente.
- Flujo principal:
  1. Admin selecciona asistencia.
  2. Introduce motivo.
  3. Sistema aplica correccion + auditoria + ajuste de coins.

## UC-09 Ver wallet e historico de coins
- Actores: usuario autenticado.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre wallet.
  2. Sistema muestra saldo y movimientos.
  3. Usuario filtra historico por fecha/tipo.

## UC-10 Gestion de catalogo y stock
- Actores: merch, admin.
- Precondiciones: permiso de gestion.
- Flujo principal:
  1. Actor crea/edita item.
  2. Ajusta stock.
  3. Sistema actualiza disponibilidad.

## UC-22 Ver catalogo y detalle merch
- Actores: usuario autenticado.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre tienda.
  2. Sistema muestra catalogo con precio en coins y disponibilidad.
  3. Usuario abre detalle del item.
  4. Sistema muestra descripcion, imagen, stock y accion disponible segun rol/estado.

## UC-23 Acceso a paneles internos por rol
- Actores: admin, coord grupo, coord seccion.
- Precondiciones: sesion valida y rol habilitado.
- Flujo principal:
  1. Usuario abre `perfil -> ajustes`.
  2. Sistema muestra solo los accesos internos permitidos por rol.
  3. Usuario abre su panel.
  4. Sistema valida RBAC y ambito antes de mostrar acciones operativas.
- Alternos:
  - sin rol suficiente -> acceso oculto o denegado.

## UC-11 Compra de merch con coins
- Actores: scouter, merch, admin.
- Precondiciones: item disponible, saldo suficiente.
- Flujo principal:
  1. Usuario solicita compra.
  2. Sistema valida stock y coins.
  3. Sistema registra reserva/debito segun regla de negocio.
  4. Pedido queda en estado operativo para preparacion.

## UC-12 Preparacion, entrega y cierre de pedido
- Actores: merch, admin.
- Precondiciones: pedido validado.
- Flujo principal:
  1. Responsable marca pedido en preparacion.
  2. Registra entrega con fecha/hora.
  3. Sistema cierra pedido y audita responsable.

## UC-13 Reclamacion de pedido
- Actores: scouter, merch, admin.
- Precondiciones: pedido entregado o en estado reclamable.
- Flujo principal:
  1. Usuario abre reclamacion con motivo.
  2. Merch/admin revisa y resuelve.
  3. Sistema registra resultado y, si aplica, ajuste de coins.

## UC-14 Gestion de roles y altas manuales excepcionales
- Actores: admin.
- Precondiciones: sesion admin.
- Flujo principal:
  1. Admin revisa usuarios existentes y, si procede, solicitudes manuales excepcionales.
  2. Asigna o quita rol(es).
  3. Si crea un alta manual, el sistema genera token de activacion inicial.
  4. Sistema audita el cambio.

## UC-15 Configurar valor base de reunion
- Actores: admin.
- Precondiciones: sesion admin.
- Flujo principal:
  1. Admin abre configuracion de economia.
  2. Modifica valor base de `reunion sabado`.
  3. Sistema valida rango y guarda con auditoria.

## UC-16 Perfil de usuario (datos basicos)
- Actores: usuario autenticado.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre su perfil.
  2. Sistema muestra datos: nombre, seccion, fecha nacimiento, anos scouter, anos en grupo y foto.
  3. Usuario edita campos permitidos.
  4. Sistema valida y guarda cambios.

Notas:
- `anos scouter` y `anos en grupo` son calculados a partir de fechas de inicio.
- La `seccion` puede quedar restringida a edicion admin segun politica RBAC final.

## UC-17 Perfil - historial de asistencias
- Actores: usuario autenticado.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre historial de asistencias.
  2. Filtra por rango/estado.
  3. Sistema muestra eventos asistidos y estado asociado.

## UC-18 Perfil - historial de pedidos
- Actores: usuario autenticado.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre historial de pedidos.
  2. Filtra por estado/fecha.
  3. Sistema muestra detalle y trazabilidad de entrega.

## UC-19 Ajustes de app
- Actores: usuario autenticado.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario abre ajustes.
  2. Configura preferencias.
  3. Sistema guarda ajustes por usuario.

## UC-20 Solicitud de eliminacion de cuenta
- Actores: usuario autenticado, admin.
- Precondiciones: sesion valida.
- Flujo principal:
  1. Usuario solicita eliminacion de cuenta.
  2. Sistema registra solicitud auditada.
  3. Admin ejecuta flujo definido de baja.

## UC-21 Consulta de auditoria
- Actores: coord seccion (ambito), coord grupo, admin.
- Precondiciones: permisos de consulta.
- Flujo principal:
  1. Actor abre modulo auditoria.
  2. Filtra por tipo, actor, fecha.
  3. Sistema muestra eventos auditables.
