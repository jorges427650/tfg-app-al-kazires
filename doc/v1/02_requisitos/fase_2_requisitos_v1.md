<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_requisitos_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 requisitos v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Requisitos v1
- 1. Objetivo
- 2. Alcance de v1
- 3. Actores y roles
- 4. Reglas de negocio
- 5. Requisitos funcionales (RF)
- 6. Requisitos no funcionales (RNF)
- 7. Casos de uso prioritarios
- 8. Matriz de trazabilidad
- 9. Pendientes de Fase 2
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Requisitos v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** EN REVISION AJUSTADA A IMPLEMENTACION ACTUAL  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir requisitos funcionales y no funcionales de la v1 para implementar asistencia incentivada con coins, eventos, perfil y modulo de merch, dejando el modelo de auth alineado al codigo actual.

## 2. Alcance de v1
- PWA para web movil y escritorio.
- Frontend `React` en formato `SPA` instalable.
- Pantalla principal con lista de eventos.
- Vista detalle de evento con informacion ampliada, coins y check-in.
- Check-in de asistencia con PIN temporal de 6 digitos.
- Flujo de asistencia: `check-in -> stand by -> confirmacion -> asignacion de coins`.
- Flujo sin check-in o sin confirmacion en 48h: `NO_ASISTE` (regularizable solo por admin).
- Confirmacion de asistencia por coordinadores o admin.
- Correcciones excepcionales fuera de plazo solo por admin.
- Wallet privada de coins (sin ranking publico).
- Catalogo de merch con control de stock y detalle de item.
- Proceso de compra con coins + entrega/cierre de pedido.
- Perfil de usuario (datos personales, seccion, historial de asistencias e historial de pedidos).
- Ajustes de la app por usuario.
- Paneles internos por rol accesibles desde perfil/ajustes.
- Solicitud de eliminacion de cuenta.
- Registro/autoverificacion con correo `@al-kazires.org`, PIN temporal por email y contrasena.
- Login por `email + password` con opcion de mantener sesion iniciada.
- Alta manual admin solo para casos legacy o excepcionales.
- Aceptacion obligatoria de terminos, privacidad y proteccion de datos.

## 3. Actores y roles
| Actor | Descripcion | Permisos clave |
| --- | --- | --- |
| Scouter | Usuario base del sistema | Ver eventos, hacer check-in, ver saldo, solicitar merch |
| Coordinador de seccion | Responsable operativo de seccion | Confirmar asistencias en `stand by` de su ambito |
| Coordinador de grupo | Responsable operativo global | Confirmar asistencias en `stand by` de grupo |
| Merch | Responsable de catalogo/pedidos | Gestion de stock, aprobacion y entrega de pedidos |
| Admin | Rol de control total | Gestion de roles, altas manuales excepcionales y correcciones |

Notas:
- Una misma persona puede tener multiples roles.
- Solo `admin` puede asignar o modificar roles.
- `MERCH` no tendra panel separado en v1; operara desde el modulo de tienda con acciones protegidas por rol.

## 4. Reglas de negocio
| ID | Regla |
| --- | --- |
| BR-01 | La ventana de check-in esta abierta desde el inicio hasta el fin del evento. |
| BR-02 | El PIN de check-in es numerico de 6 digitos y rotativo durante el evento. |
| BR-03 | Con 5 intentos fallidos de PIN por usuario/evento, se bloquea el check-in de ese usuario en ese evento. |
| BR-04 | El check-in deja la asistencia en estado `stand by`. |
| BR-05 | Solo coordinador de seccion, coordinador de grupo o admin pueden confirmar asistencias en `stand by` dentro de 48h. |
| BR-06 | Solo se asignan coins cuando la asistencia pasa a `CONFIRMADA`. |
| BR-07 | Si una asistencia queda en `stand by` tras 48h desde fin de actividad, pasa a `NO_ASISTE`. |
| BR-08 | Una asistencia `NO_ASISTE` solo puede pasar a `CONFIRMADA` por admin, con motivo y auditoria. |
| BR-09 | El saldo de coins es privado y se acumula indefinidamente. |
| BR-10 | Un item de merch sin stock debe mostrarse como no disponible. |
| BR-11 | Debe existir como maximo una asistencia por usuario/evento/dia. |
| BR-12 | La asignacion de coins por asistencia confirmada debe ser idempotente. |
| BR-13 | Toda correccion admin debe registrar motivo y generar auditoria de estado y coins. |
| BR-14 | El alta principal se realiza con correo `@al-kazires.org`, PIN temporal por email y definicion de contrasena; no requiere aprobacion admin para el flujo normal. |
| BR-15 | Solo `admin` puede modificar roles y operar altas manuales/legacy excepcionales. |
| BR-16 | Solo cuentas activas con correo del grupo verificado pueden iniciar sesion por password. |
| BR-17 | Durante el alta y ante cambios de version, el usuario debe aceptar terminos, privacidad y proteccion de datos vigentes. |
| BR-18 | El valor base de coins de `reunion sabado` es configurable por admin. |
| BR-19 | En v1, la asistencia efectiva se considera 100%; factores por horas/cobertura quedan en revision. |
| BR-20 | En compras de merch, el sistema debe reservar/validar coins antes de confirmar entrega del pedido. |
| BR-21 | El usuario puede editar sus datos de perfil permitidos y consultar su historial de asistencias/pedidos. |
| BR-22 | La eliminacion de cuenta se procesa como solicitud y debe quedar auditada. |
| BR-23 | Los ajustes de app son por usuario y no deben afectar a otros usuarios. |
| BR-24 | La home debe mostrar eventos en lista con tarjeta minima: nombre, foto, descripcion corta, fecha y lugar. |
| BR-25 | Cada evento debe tener vista detalle con descripcion ampliada, datos de coins y estado del usuario (`TODAVIA_NO`, `STAND_BY`, `NO_ASISTE`, `ASISTIDO`). |
| BR-26 | El perfil debe almacenar: nombre, seccion, fecha de nacimiento, fecha de inicio como scouter, fecha de entrada al grupo y foto. |
| BR-27 | Edad, anos como scouter y anos en el grupo se calculan automaticamente a partir de fechas, no se editan manualmente. |
| BR-28 | La eliminacion de cuenta en v1 se resuelve como `soft delete`, manteniendo trazabilidad y auditoria segun terminos de uso y politica de privacidad. |
| BR-29 | La recuperacion de contrasena y el MFA quedan diferidos y no forman parte del flujo base ya implantado. |
| BR-30 | Si el MFA se activa en una fase posterior, se priorizara `Authenticator` (`TOTP`) y `EMAIL_OTP` como alternativa. |
| BR-31 | La app sera una unica `SPA`; los paneles de admin y coordinacion seran rutas internas visibles solo segun rol y ambito. |

## 5. Requisitos funcionales (RF)
| ID | Requisito |
| --- | --- |
| RF-01 | El sistema debe permitir crear y publicar eventos con nombre, tipo, foto, descripcion corta/larga, fecha/hora de inicio y fin, y lugar. |
| RF-02 | El sistema debe mostrar la lista principal de eventos por usuario y permitir abrir el detalle de cada evento. |
| RF-03 | El sistema debe generar y validar PIN temporal de 6 digitos durante el evento. |
| RF-04 | El sistema debe registrar check-in desde el detalle del evento y dejar asistencia en estado `stand by`. |
| RF-05 | El sistema debe limitar intentos fallidos de PIN y aplicar bloqueo por usuario/evento al quinto fallo. |
| RF-06 | El sistema debe permitir confirmacion de asistencias `stand by` por coordinador de seccion, coordinador de grupo o admin dentro de 48h. |
| RF-07 | El sistema debe asignar coins automaticamente cuando una asistencia queda confirmada. |
| RF-08 | El sistema debe permitir registro diario para actividades de varios dias y asignar coins por bloque diario. |
| RF-09 | El sistema debe exponer wallet privada de coins por usuario con historico de movimientos. |
| RF-10 | El sistema debe permitir catalogo de merch con stock, estado de disponibilidad y detalle de item. |
| RF-11 | El sistema debe soportar flujo de pedido de merch: `Solicitado -> Aprobado -> Preparado -> Entregado -> Reclamacion (opcional) -> Cerrada`. |
| RF-12 | El sistema debe permitir alta autonoma por correo del grupo con PIN y, adicionalmente, gestion admin de roles y altas manuales excepcionales. |
| RF-13 | El sistema debe permitir al admin realizar correcciones excepcionales de asistencia, incluida regularizacion de `NO_ASISTE`. |
| RF-14 | El sistema debe registrar auditoria de acciones sensibles (confirmaciones, correcciones, cambios de rol, pedidos). |
| RF-15 | El sistema debe emitir alertas de SLA a las 24h, 36h y 48h sobre asistencias en `stand by`. |
| RF-16 | El sistema debe marcar automaticamente como `NO_ASISTE` las asistencias pendientes al vencer 48h. |
| RF-17 | El sistema debe aplicar control antifraude minimo en check-in (registro de intentos, bloqueo por intentos, unicidad por usuario/evento/dia). |
| RF-18 | El sistema debe implementar tabla de coins v1 con asistencia efectiva al 100% y configuracion admin del valor base de reunion. |
| RF-19 | El sistema debe verificar la titularidad del correo del grupo mediante PIN temporal antes de crear la cuenta. |
| RF-20 | El sistema debe permitir login por email/password con opcion de mantener sesion iniciada. |
| RF-21 | El sistema debe soportar activacion inicial de contrasena mediante token seguro para altas manuales o administrativas. |
| RF-22 | El sistema debe dejar preparado el endurecimiento futuro de auth (recuperacion/MFA), aunque no forme parte del flujo base ya implantado. |
| RF-23 | El sistema debe requerir aceptacion y registro de terminos/privacidad/proteccion de datos vigentes durante el alta y antes del uso completo. |
| RF-24 | El sistema debe soportar proceso de compra de merch con coins (validacion/reserva/debito auditable). |
| RF-25 | El sistema debe soportar proceso de preparacion, entrega y cierre de pedido de merch con trazabilidad de responsable y fecha/hora. |
| RF-26 | El sistema debe permitir al usuario editar datos basicos de su perfil (incluida foto) dentro de reglas definidas. |
| RF-27 | El sistema debe permitir al usuario consultar su historial de eventos asistidos. |
| RF-28 | El sistema debe permitir al usuario consultar su historial de pedidos de merch. |
| RF-29 | El sistema debe permitir solicitud de eliminacion de cuenta con flujo controlado y auditoria. |
| RF-30 | El sistema debe permitir ajustes de app por usuario (preferencias y notificaciones). |

## 6. Requisitos no funcionales (RNF)
| ID | Requisito |
| --- | --- |
| RNF-01 | La aplicacion debe funcionar como PWA instalable en movil y escritorio moderno. |
| RNF-02 | La interfaz debe ser usable en movil (ancho 360px+) y escritorio (ancho 1280px+). |
| RNF-02b | La app debe resolver navegacion principal y paneles internos dentro de una misma experiencia SPA, sin cambiar de sitio ni subaplicacion. |
| RNF-03 | El tiempo de respuesta objetivo para check-in/confirmacion debe ser <= 2 segundos en condiciones normales. |
| RNF-04 | El sistema debe aplicar control de acceso por roles (RBAC) en backend. |
| RNF-05 | Las acciones criticas deben quedar auditadas con actor, fecha/hora y motivo cuando aplique. |
| RNF-06 | El sistema debe proteger datos personales y no exponer saldo de coins a terceros no autorizados. |
| RNF-07 | Debe existir trazabilidad entre requisito, implementacion y prueba para RF prioritarios. |
| RNF-08 | El sistema debe mantener historico suficiente para evaluar impacto de asistencia al menos 12 meses tras v1. |
| RNF-09 | El sistema debe registrar logs de auditoria inmutables para acciones criticas durante al menos 12 meses. |
| RNF-10 | El sistema debe mantener evidencias de cumplimiento SLA y capacidad de reporte mensual. |
| RNF-11 | Las politicas legales aceptadas deben guardarse con version, fecha/hora e identificador de usuario. |
| RNF-12 | El flujo de alta debe verificar la titularidad del correo del grupo antes de crear la cuenta. |
| RNF-13 | Las vistas activas criticas deben reflejar cambios de estado sin recarga manual, mediante revalidacion tras mutacion, al recuperar foco y con polling controlado. |

## 7. Casos de uso prioritarios
| ID | Caso de uso | Criterios de aceptacion |
| --- | --- | --- |
| UC-01 | Alta autonoma por correo del grupo y PIN | Dado un usuario con correo del grupo, cuando completa alta, verifica PIN y define contrasena, entonces se crea la cuenta y entra con sesion valida. |
| UC-02 | Login y sesion | Dado usuario activo con correo verificado, cuando inicia por password, entonces entra al sistema con sesion valida y opcion recordarme. |
| UC-03 | Aceptacion de politicas legales | Dado un alta o primer acceso, cuando acepta politicas vigentes, entonces el sistema registra la version aceptada y habilita uso funcional completo. |
| UC-04 | Ver lista y detalle de eventos | Dado usuario autenticado, cuando abre eventos, entonces ve lista resumida y detalle completo con estado y coins. |
| UC-05 | Check-in de asistencia | Dado evento abierto, cuando el scouter introduce PIN valido en detalle, entonces se crea asistencia en `stand by`. |
| UC-06 | Confirmacion de asistencia | Dado una asistencia en `stand by`, cuando un rol autorizado confirma, entonces la asistencia pasa a confirmada y se asignan coins. |
| UC-07 | Control SLA `stand by` | Dado asistencias pendientes tras fin de evento, cuando pasan 48h, entonces quedan marcadas como `NO_ASISTE`. |
| UC-08 | Correccion excepcional admin | Dado una asistencia `NO_ASISTE`, cuando admin corrige con motivo, entonces puede pasar a `CONFIRMADA` con auditoria. |
| UC-11 | Compra de merch con coins | Dado stock y saldo suficiente, cuando usuario solicita compra, entonces se registra flujo auditable de pedido y coins. |
| UC-16 | Perfil y datos personales | Dado usuario autenticado, cuando accede a perfil, entonces consulta/edita datos permitidos y ve antiguedades calculadas. |
| UC-20 | Solicitud de eliminacion de cuenta | Dado usuario autenticado, cuando solicita baja, entonces se registra solicitud para proceso controlado y auditable. |
| UC-22 | Ver catalogo y detalle de merch | Dado usuario autenticado, cuando abre tienda, entonces ve catalogo, disponibilidad y detalle del item. |
| UC-23 | Acceso a paneles internos por rol | Dado usuario autenticado con rol interno, cuando abre ajustes, entonces solo ve y accede a los paneles permitidos por RBAC y ambito. |

## 8. Matriz de trazabilidad
- Matriz detallada y aprobada:
  - `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md`
- Resultado:
  - Trazabilidad minima completa para funcionalidades prioritarias (P0).
  - Cobertura RF-01..RF-30 enlazada a backlog y prueba objetivo.

## 9. Pendientes de Fase 2
- Revisar y aprobar factores por horas/cobertura para version posterior a v1.
- Validar operativa de alertas y escalado de SLA con coordinacion real.
- Confirmar si recuperacion de contrasena y MFA entran en la v1 final o pasan a version posterior.

## 10. Artefactos vinculados
- `doc/v1/02_requisitos/fase_2_modelo_asistencia.md`
- `doc/v1/02_requisitos/fase_2_modelo_merch.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_erd.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md`
- `doc/v1/02_requisitos/fase_2_matriz_rbac.md`
- `doc/v1/02_requisitos/fase_2_matriz_trazabilidad_v1.md`
- `doc/v1/02_requisitos/fase_2_tabla_coins_v1.md`
- `doc/v1/02_requisitos/fase_2_modelo_sla_alertas.md`

## 11. Acta de cierre Fase 2
- Fecha de aprobacion: pendiente de nueva validacion.
- Aprobador: pendiente.
- Resultado:
  - Documento en revision por cambios de auth, legal y economia.

## 12. Historial
- 2026-03-04: Creado borrador inicial de requisitos v1.
- 2026-03-04: Integrados modelos de asistencia, merch, datos, RBAC, coins y SLA.
- 2026-03-05: Documento reabierto a `EN REVISION` por cambios solicitados en auth, legal y modelo de coins v1.
- 2026-03-06: Se fija `soft delete` para baja de cuenta.
- 2026-03-12: El flujo principal de auth se reajusta a alta autonoma por correo del grupo + PIN + contrasena, sin aprobacion admin para el camino normal.
- 2026-03-12: `Google OAuth`, recuperacion real y MFA se dejan fuera del flujo base actual y pasan a estado diferido.
