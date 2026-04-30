<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/legal/politica_privacidad_y_proteccion_datos_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con politica privacidad y proteccion datos v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Politica de privacidad y proteccion de datos de Al-Kazires-App (v1)
- 1. Objeto de esta politica
- 2. Identidad del responsable del tratamiento
- 3. Ambito de aplicacion
- 4. Personas afectadas
- 5. Categorias de datos tratados
- 5.1. Datos identificativos y de perfil
- 5.2. Datos de autenticacion y seguridad
- 5.3. Datos de actividad dentro de la app
- 5.4. Datos de cumplimiento y auditoria
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Politica de privacidad y proteccion de datos de Al-Kazires-App (v1)

**Version:** 0.95
**Fecha de redaccion:** 2026-03-12
**Ultima revision:** 2026-04-29
**Estado:** Base detallada pendiente de validacion juridica final
**Aplicacion afectada:** `https://app.al-kazires.org`

> Nota 2026-04-29: la version visible en la app se mantiene en `apps/web/src/legal/legalDocuments.js` e incorpora aviso legal, privacidad por capas, proteccion de datos operativa, cookies/almacenamiento y terminos de uso. La matriz de cumplimiento actual esta en `doc/legal/matriz_cumplimiento_rgpd_lopdgdd_lssi_v1.md`.

## 1. Objeto de esta politica

La presente Politica de Privacidad y Proteccion de Datos informa, con el nivel de detalle exigible conforme al `RGPD`, la `LOPDGDD` y la normativa relacionada, sobre el tratamiento de datos personales realizado a traves de `Al-Kazires-App`, aplicacion interna promovida por el Grupo Scout Al-Kazires 462.

## 2. Identidad del responsable del tratamiento

Este borrador se apoya en la informacion publica localizada en el aviso legal corporativo del grupo.

**Responsable a efectos del borrador**

- **Denominacion publica:** `GRUPO SCOUT 462 AL-KAZIRES`
- **CIF/NIF publicado:** `G10150035`
- **Correo publico identificado:** `al-kazires@al-kazires.org`
- **Domicilio publico a efectos de contacto:** `Apartado de Correos no 6016, 10005 Caceres`
- **Telefono publico de contacto:** `606026733`
- **Fuente publica usada:** `https://al-kazires.org/aviso-legal/`
- **Datos que deben validarse antes de publicar:** denominacion registral exacta si difiere de la publica, domicilio social registral, cargo responsable, datos registrales y canal especifico para privacidad/derechos

Hasta completar esa validacion, este documento no debe considerarse version juridica final publicada.

## 3. Ambito de aplicacion

Esta politica se aplica al tratamiento de datos personales realizado en el contexto de:

- creacion y gestion de cuentas de usuario,
- acceso y autenticacion,
- verificacion de correo mediante PIN temporal y seguridad de acceso,
- gestion de perfil,
- consulta y participacion en eventos,
- check-in y gestion de asistencia,
- asignacion y consulta de coins,
- catalogo y pedidos de merch,
- paneles internos por rol,
- logs de seguridad, auditoria y aceptacion de politicas,
- solicitudes de baja, incidencias y soporte.

## 4. Personas afectadas

Con caracter general, la app esta orientada a personas vinculadas al grupo en funciones internas, tales como:

- scouters,
- coordinadores,
- personas responsables de merch,
- administradores,
- personas colaboradoras autorizadas por el grupo.

En la configuracion conocida de la v1, la app no se disena como una herramienta de registro abierto para personas menores de edad ni como una plataforma publica de uso general.

Si en el futuro se amplian tratamientos relativos a menores o a nuevas categorias de interesados, esta politica debera actualizarse especificamente.

## 5. Categorias de datos tratados

Segun la funcionalidad utilizada, el grupo podra tratar las siguientes categorias de datos personales:

### 5.1. Datos identificativos y de perfil

- nombre y apellidos,
- correo corporativo o interno del grupo,
- seccion o ambito organizativo,
- fotografia de perfil,
- fecha de nacimiento,
- fecha de inicio como scouter,
- fecha de entrada en el grupo,
- antiguedades calculadas a partir de fechas.

### 5.2. Datos de autenticacion y seguridad

- hash de contrasena,
- codigos o PINes temporales de verificacion,
- factores de autenticacion adicional, si se habilitan,
- identificadores de sesion,
- historial de login/logout,
- intentos fallidos,
- bloqueos de seguridad,
- metadatos tecnicos asociados al acceso cuando sean necesarios para seguridad.

### 5.3. Datos de actividad dentro de la app

- eventos consultados,
- registros de check-in,
- estado de asistencia,
- confirmaciones o correcciones de asistencia,
- movimientos de coins,
- saldo asociado a la cuenta,
- pedidos de merch,
- estado de los pedidos,
- historicos internos de uso y trazabilidad.

### 5.4. Datos de cumplimiento y auditoria

- rol o roles asignados,
- cambios de permisos,
- motivo de ciertas acciones sensibles,
- version de politicas aceptadas,
- fecha y hora de aceptacion,
- registros de acciones administrativas o coordinativas con relevancia de trazabilidad.

### 5.5. Datos de soporte o incidencias

- comunicaciones relacionadas con incidencias,
- solicitudes de baja,
- reclamaciones o peticiones relacionadas con la cuenta,
- informacion minima necesaria para resolver problemas tecnicos o de seguridad.

## 6. Finalidades del tratamiento

Los datos personales se trataran para las siguientes finalidades, con el alcance estrictamente necesario en cada caso:

1. Gestionar el alta, identificacion y autenticacion de personas autorizadas.
2. Verificar que una cuenta esta vinculada a un correo del grupo y que el acceso es legitimo.
3. Permitir el uso seguro de la app y mantener sesiones activas.
4. Gestionar eventos, asistencias, estados, confirmaciones y correcciones.
5. Gestionar el sistema interno de `coins`, sus movimientos y su trazabilidad.
6. Gestionar catalogo de merch, pedidos, stock, preparacion, entrega e incidencias.
7. Aplicar control de acceso por roles y ambitos.
8. Mantener registros de auditoria y seguridad para prevenir fraude, abusos o accesos indebidos.
9. Mantener constancia de la aceptacion de politicas legales vigentes.
10. Atender solicitudes de soporte, baja de cuenta, ejercicio de derechos o reclamaciones.
11. Cumplir obligaciones legales, requerimientos validos y deberes de responsabilidad proactiva.

## 6 bis. Matriz resumida de tratamientos principales

| Tratamiento | Datos principales | Finalidad | Base juridica principal | Conservacion orientativa |
| --- | --- | --- | --- | --- |
| Alta y verificacion de cuenta | nombre, correo del grupo, PIN/codigo temporal, hash de contrasena, fecha de nacimiento, foto opcional, aceptacion legal | Crear y verificar cuentas legitimas | Ejecucion de la relacion interna / interes legitimo de seguridad | Mientras la cuenta este activa y, despues, segun politica de bloqueo y seguridad |
| Gestion de sesion y seguridad | identificador de sesion, cookies tecnicas, intentos fallidos, eventos de login/logout | Proteger accesos y mantener la sesion | Ejecucion del servicio / interes legitimo de seguridad | Referencia operativa minima: hasta 12 meses para logs de seguridad, salvo necesidad superior |
| Perfil y roles | nombre, seccion, foto, fechas relevantes, roles | Identificar al usuario y limitar accesos por rol y ambito | Ejecucion de la relacion interna | Mientras exista la cuenta o la vinculacion legitima |
| Eventos y asistencia | eventos, check-in, estados, confirmaciones, correcciones | Gestion interna de presencia y asistencia | Ejecucion de la relacion interna / interes legitimo organizativo | Mientras exista necesidad operativa e historica justificada |
| Wallet y coins | movimientos, saldo, motivos operativos | Gestion del sistema interno de incentivo | Ejecucion de la relacion interna / interes legitimo organizativo | Mientras exista necesidad de trazabilidad y control interno |
| Merch y pedidos | articulo, estado del pedido, stock relacionado, responsables de entrega | Gestion de pedidos y entrega interna | Ejecucion de la relacion interna | Mientras exista necesidad operativa y de auditoria |
| Politicas legales | version aceptada, fecha, hora, usuario | Acreditar aceptacion y cumplimiento | Cumplimiento legal / interes legitimo de responsabilidad proactiva | Mientras sea necesario para acreditacion y defensa de reclamaciones |
| Soporte y ejercicio de derechos | comunicaciones, incidencias, solicitudes de baja o derechos | Atender peticiones e incidencias | Cumplimiento legal / ejecucion de la relacion / interes legitimo | Mientras dure la gestion y los plazos de responsabilidad aplicables |

## 7. Bases juridicas del tratamiento

Con caracter general, las bases juridicas que sustentan el tratamiento son las siguientes:

### 7.1. Ejecucion de la relacion interna y de los terminos de uso

El tratamiento es necesario para posibilitar el acceso y uso de la app por personas legitimadas, gestionar su cuenta, sus permisos, su actividad interna y las funcionalidades nucleares del servicio.

### 7.2. Cumplimiento de obligaciones legales

Determinados tratamientos pueden resultar necesarios para cumplir obligaciones en materia de proteccion de datos, seguridad, atencion de derechos, trazabilidad o respuesta a requerimientos validos.

### 7.3. Interes legitimo del responsable

El grupo podra apoyarse en su interes legitimo para:

- proteger la seguridad del servicio,
- prevenir accesos indebidos o fraudulentos,
- mantener evidencias de auditoria,
- garantizar la integridad de asistencias, pedidos, roles y movimientos de coins,
- organizar de forma eficaz la actividad interna del grupo,
- resolver incidencias y asegurar el buen funcionamiento tecnico de la app.

Cuando proceda, el grupo debera valorar y documentar el equilibrio entre dicho interes legitimo y los derechos de las personas afectadas.

### 7.4. Consentimiento

El consentimiento podra utilizarse para aquellos tratamientos que realmente lo requieran, por ejemplo:

- aceptacion de politicas cuando la app lo exija expresamente como paso previo al uso,
- activacion de notificaciones no estrictamente necesarias,
- tratamientos opcionales que no resulten imprescindibles para la operativa principal.

Si en el futuro se habilitan nuevas finalidades basadas en consentimiento, estas deberan describirse especificamente.

## 8. Caractar obligatorio o facultativo de los datos

Con caracter general:

- son obligatorios los datos imprescindibles para crear, verificar y mantener la cuenta, autenticar a la persona usuaria y gestionar las funciones principales de la app,
- son facultativos aquellos datos o preferencias que no resulten necesarios para el uso basico del servicio.

La falta de aportacion de datos obligatorios puede impedir el alta, el acceso o el uso correcto de determinadas funcionalidades.

## 9. Procedencia de los datos

Los datos personales pueden proceder de:

- la propia persona usuaria,
- las acciones realizadas dentro de la app,
- el sistema de autenticacion o verificacion,
- la asignacion interna de roles, estados o validaciones por personas autorizadas,
- los registros tecnicos y de seguridad generados por el propio sistema.

## 10. Destinatarios y categorias de destinatarios

Los datos no se cederan a terceros ajenos salvo obligacion legal, necesidad operativa legitimada o solicitud valida de autoridad competente.

No obstante, podran acceder a los datos, como encargados del tratamiento o proveedores necesarios, terceros que presten servicios al grupo, por ejemplo:

- proveedor de hosting y despliegue,
- proveedor de base de datos o infraestructura tecnica,
- proveedor de correo transaccional o corporativo,
- proveedor de mantenimiento o soporte tecnico autorizado.

Dichos accesos deberan quedar amparados por la base legitimadora correspondiente y, cuando proceda, por el oportuno contrato de encargo del tratamiento.

## 11. Transferencias internacionales

Con la informacion actual del proyecto, el servicio se apoya principalmente en infraestructura de hosting/correo asociada al proveedor contratado por el grupo. Antes de publicar la version definitiva de esta politica debe verificarse:

- donde se alojan efectivamente los datos,
- si existe transferencia internacional fuera del EEE,
- bajo que garantias juridicas se produce, en su caso.

Si llegara a producirse una transferencia internacional, se informara de ello con claridad y se aplicaran las garantias exigidas por el `RGPD`.

## 12. Plazos de conservacion

Los datos personales se conservaran durante el tiempo necesario para cumplir las finalidades para las que fueron recogidos y, despues, durante los plazos de bloqueo, limitacion, defensa de reclamaciones o cumplimiento normativo que resulten aplicables.

Con caracter orientativo para esta v1, y pendiente de validacion interna final, se propone el siguiente esquema:

- **Datos de cuenta activa:** mientras la persona mantenga acceso o vinculacion legitima con la app.
- **Datos de sesion y seguridad:** durante el tiempo necesario para prevenir fraude, responder a incidentes y acreditar eventos de seguridad; como referencia minima operativa, hasta 12 meses salvo necesidad superior justificada.
- **Aceptaciones legales y auditoria de acciones sensibles:** mientras sea necesario para acreditar cumplimiento, cambios de version y trazabilidad interna, y posteriormente durante los plazos de responsabilidad aplicables.
- **Asistencias, coins, pedidos y trazabilidad operativa:** durante el tiempo necesario para la gestion interna, seguimiento historico y rendicion de cuentas organizativa; una vez finalizado ese interes operativo, deberan bloquearse, anonimizarse o suprimirse segun proceda.
- **Solicitudes de baja y ejercicio de derechos:** durante el tiempo necesario para atenderlas y acreditar la gestion realizada.

El grupo debera cerrar internamente una tabla final de conservacion antes de publicacion definitiva.

## 13. Derechos de las personas interesadas

Las personas afectadas podran ejercer, en los terminos legalmente previstos, los derechos de:

- acceso,
- rectificacion,
- supresion,
- oposicion,
- limitacion del tratamiento,
- portabilidad, cuando proceda,
- retirada del consentimiento, cuando la base juridica sea el consentimiento,
- y a no ser objeto de decisiones exclusivamente automatizadas con efectos juridicos significativos, salvo supuestos legalmente previstos.

El ejercicio de estos derechos podra quedar limitado cuando concurran razones legales, derechos de terceros, intereses legitimos prevalentes o necesidades de trazabilidad y seguridad debidamente justificadas.

## 14. Canal para ejercicio de derechos

Hasta validacion final del canal especifico, el contacto publico identificado es:

- `al-kazires@al-kazires.org`

Antes de publicacion definitiva se recomienda fijar expresamente:

- correo especifico para privacidad o derechos,
- procedimiento interno de respuesta,
- plazo objetivo de gestion,
- y registro de solicitudes atendidas.

Asimismo, la persona interesada tendra derecho a presentar reclamacion ante la Agencia Espanola de Proteccion de Datos (`AEPD`) si considera que el tratamiento no se ajusta a la normativa aplicable.

## 15. Medidas de seguridad

El grupo aplicara medidas tecnicas y organizativas razonables y proporcionadas al riesgo, orientadas a proteger la confidencialidad, integridad, disponibilidad y resiliencia de la informacion tratada.

Entre otras, podran incluirse:

- contrasenas almacenadas con hash seguro,
- sesiones seguras y cookies de sesion protegidas,
- expiracion y revocacion de sesiones,
- verificacion de correo y codigos temporales,
- limitacion de intentos fallidos,
- registro de eventos de seguridad,
- control de acceso por rol y ambito,
- trazabilidad de acciones sensibles,
- minimizacion de datos,
- restricciones de acceso administrativo,
- backups y medidas de recuperacion,
- actualizacion y parcheo razonable del entorno,
- procedimientos internos de gestion de incidentes.

Ninguna medida de seguridad puede garantizar un riesgo cero absoluto, pero el grupo se compromete a mantener un enfoque de seguridad razonable y evolutivo.

## 16. Menores de edad

Conforme al alcance funcional conocido de esta v1, la app esta orientada al uso interno por personas autorizadas vinculadas a la gestion del grupo y no al registro abierto de menores.

Si en el futuro se tratan datos de menores como usuarios directos o se habilitan modulos orientados especificamente a ellos, deberan revisarse:

- la base juridica correspondiente,
- la informacion reforzada,
- las medidas de seguridad,
- y, en su caso, los mecanismos de consentimiento o legitimacion adicionales que procedan.

## 17. Decisiones automatizadas y perfiles

La app puede ejecutar reglas automatas de negocio, por ejemplo para:

- validar accesos,
- gestionar sesiones,
- detectar intentos fallidos,
- calcular movimientos de coins segun reglas internas,
- aplicar ciertas transiciones de estado operativas.

Con la configuracion conocida, estas reglas tienen naturaleza operativa interna y no equivalen, por si mismas, a decisiones exclusivamente automatizadas con efectos juridicos significativos sobre la persona, sin perjuicio de la necesidad de supervisar su correccion y proporcionalidad.

## 18. Cookies, almacenamiento local y PWA

La app puede utilizar mecanismos tecnicos necesarios para su funcionamiento y seguridad, tales como:

- cookies de sesion o autenticacion,
- almacenamiento tecnico asociado a la experiencia PWA,
- cache local necesaria para servir recursos de la aplicacion,
- elementos tecnicos estrictamente necesarios para mantener la sesion o la integridad de la experiencia.

Con la informacion actual del proyecto, no se ha definido el uso de cookies publicitarias ni de perfiles comerciales. Si se implantan cookies o tecnologias no tecnicas, debera completarse la politica especifica correspondiente y, cuando proceda, solicitar el consentimiento valido.

## 19. Datos solicitados por autoridades o terceros legitimados

El grupo podra comunicar datos cuando exista una obligacion legal, un requerimiento valido o una necesidad legitima debidamente amparada por el ordenamiento. Toda comunicacion debera limitarse al minimo necesario.

## 20. Notificacion y gestion de incidentes

En caso de incidente de seguridad o violacion de seguridad de los datos personales, el grupo debera activar sus procedimientos internos de contencion, analisis, documentacion y, cuando resulte aplicable, notificacion a las personas afectadas o a la autoridad competente conforme al `RGPD` y normativa aplicable.

## 21. Cambios en esta politica

La presente politica podra modificarse para adaptarse a:

- cambios normativos,
- cambios tecnicos o funcionales de la app,
- nuevos tratamientos,
- nuevos proveedores,
- decisiones organizativas internas,
- criterios de la autoridad de control.

Cuando los cambios sean relevantes, podra solicitarse una nueva aceptacion o ponerse la nueva version a disposicion de las personas usuarias antes de continuar utilizando determinadas funcionalidades.

## 22. Fuentes utilizadas para este borrador

- Reglamento (UE) 2016/679 del Parlamento Europeo y del Consejo (`RGPD`).
- Ley Organica 3/2018, de Proteccion de Datos Personales y garantia de los derechos digitales (`LOPDGDD`).
- Ley 34/2002, de servicios de la sociedad de la informacion y de comercio electronico (`LSSI-CE`).
- Materiales y guias publicas de la Agencia Espanola de Proteccion de Datos (`AEPD`).
- Informacion publica disponible del Grupo Scout Al-Kazires 462 y su presencia organizativa.

## 23. Estado del documento

Este texto constituye una base detallada y utilizable, pero antes de publicarse como version definitiva requiere completar la validacion de la identidad del responsable, sus canales de contacto y la politica final de conservacion y proveedores.
