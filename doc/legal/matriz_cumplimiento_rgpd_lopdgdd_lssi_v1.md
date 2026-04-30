<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/legal/matriz_cumplimiento_rgpd_lopdgdd_lssi_v1.md
Modulo principal: doc
Rol del fichero: Matriz de cumplimiento legal y fuentes normativas usadas para los textos legales de la app.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-29

Referencias directas:
- apps/web/src/legal/legalDocuments.js
- doc/legal/README.md
- doc/legal/checklist_validacion_juridica.md

Puntos de entrada / bloques principales:
- Matriz de cumplimiento RGPD/LOPDGDD/LSSI
- 1. Fuentes oficiales consultadas
- 2. Criterios aplicados
- 3. Matriz por tratamiento
- 4. Pendientes antes de cierre juridico
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Matriz de cumplimiento RGPD/LOPDGDD/LSSI

**Fecha de revision:** 2026-04-29  
**Ambito:** textos visibles en `apps/web/src/legal/legalDocuments.js` y documentacion legal interna.  
**Estado:** base operativa profesional con datos publicos de identificacion incorporados y pendiente de validacion registral final.

## 1. Fuentes oficiales consultadas

- Reglamento (UE) 2016/679, especialmente principios, bases juridicas, informacion a interesados, derechos e incidentes.
- Ley Organica 3/2018, de Proteccion de Datos Personales y garantia de los derechos digitales.
- Ley 34/2002, de servicios de la sociedad de la informacion y de comercio electronico.
- Agencia Espanola de Proteccion de Datos: guia para el cumplimiento del deber de informar.
- Agencia Espanola de Proteccion de Datos: guia sobre el uso de cookies.
- Agencia Espanola de Proteccion de Datos: criterios sobre menores y consentimiento digital.
- Aviso legal publico del grupo: `https://al-kazires.org/aviso-legal/` y endpoint publico WordPress `https://al-kazires.org/wp-json/wp/v2/pages?search=aviso%20legal`.

## 2. Criterios aplicados

- Datos publicos del responsable incorporados desde el aviso legal corporativo: `GRUPO SCOUT 462 AL-KAZIRES`, `G10150035`, `Apartado de Correos no 6016, 10005 Caceres`, `606026733` y `al-kazires@al-kazires.org`.
- Informacion por capas: resumen claro en la app y detalle por secciones.
- Transparencia real: explicar cuenta, roles, eventos, PIN, coins, merch, pedidos, notificaciones, sesiones, PWA y almacenamiento local.
- Minimizacion: no ampliar finalidades mas alla de lo que existe en producto.
- Bases juridicas separadas: relacion interna/terminos, obligacion legal, interes legitimo y consentimiento solo para tratamientos opcionales como push.
- Cookies: distinguir cookies tecnicas exentas de consentimiento de futuras cookies no tecnicas.
- Menores: indicar que la app actual no es registro abierto de menores y recordar la regla espanola de 14 anos para consentimiento digital.
- Seguridad: explicar medidas sin prometer riesgo cero.
- Utilidad operativa: incluir canal de derechos, conservacion orientativa, destinatarios, proveedores y pendientes reales.

## 3. Matriz por tratamiento

| Tratamiento | Datos principales | Finalidad | Base juridica orientativa | Conservacion orientativa |
| --- | --- | --- | --- | --- |
| Cuenta y verificacion | nombre, correo, PIN temporal, hash de contrasena, aceptacion legal | Crear y proteger cuentas autorizadas | Relacion interna/terminos, interes legitimo de seguridad | Mientras la cuenta este activa y despues bloqueada segun necesidad |
| Sesion y seguridad | cookie de sesion, identificadores, intentos fallidos, dispositivo aproximado | Mantener sesion y prevenir abuso | Relacion interna, interes legitimo, obligacion legal de seguridad | Plazo tecnico razonable para seguridad e incidentes |
| Perfil y roles | seccion, foto, fechas, roles, permisos | Identificar, organizar y limitar accesos | Relacion interna, interes legitimo organizativo | Mientras exista vinculacion o necesidad operativa |
| Eventos y asistencia | eventos, check-in, PIN, confirmaciones, correcciones | Gestion de reuniones y asistencia | Relacion interna, interes legitimo organizativo | Mientras sea necesario para historico y trazabilidad |
| Coins | saldo, movimientos, motivos, pedido asociado | Incentivo interno y control de canjes | Relacion interna, interes legitimo antifraude | Mientras sea necesario para auditoria y seguimiento |
| Merch y pedidos | articulo, talla, color, stock, estado recibido/preparado/entregado, disputa | Gestion de pedidos internos | Relacion interna, interes legitimo organizativo | Mientras dure la operativa y plazos de incidencia |
| Notificaciones | avisos, leidos/no leidos, suscripcion push del dispositivo | Avisos de reuniones, PINes, pedidos y administracion | Relacion interna para avisos in-app, consentimiento/permiso para push | Mientras este activa la cuenta o la suscripcion |
| Administracion | altas, bajas, roles, cambios, auditoria | Gobierno de usuarios y seguridad | Interes legitimo, obligacion legal, relacion interna | Mientras sea necesario para responsabilidad proactiva |
| Soporte y derechos | solicitudes, comunicaciones, evidencias de gestion | Resolver incidencias y derechos | Obligacion legal, relacion interna | Plazos de gestion y defensa de reclamaciones |

## 4. Cambios aplicados en la app

- Se anade `Aviso legal`.
- Se rehace `Politica de privacidad` con informacion por capas.
- Se refuerza `Proteccion de datos` como documento operativo.
- Se anade `Politica de cookies y almacenamiento`.
- Se rehacen `Terminos de uso` incluyendo eventos, PIN, roles, coins, merch, estados de pedido y ventana de disputa/devolucion de 15 dias.
- El visor legal ahora admite parrafos, listas y notas destacadas.

## 5. Pendientes antes de cierre juridico

- Confirmar denominacion registral exacta si difiere de la denominacion publica usada en el aviso legal.
- Confirmar domicilio social registral exacto si difiere del apartado postal publicado.
- Confirmar datos registrales de la asociacion si se quieren publicar.
- Confirmar si existe Delegado de Proteccion de Datos o si no aplica.
- Confirmar correo definitivo para privacidad y ejercicio de derechos.
- Validar proveedores reales: hosting, base de datos, SMTP/correo, repositorio/despliegue y soporte.
- Confirmar ubicacion geografica de datos y garantias de transferencias internacionales, si existieran.
- Aprobar plazos internos de conservacion por categoria.
- Formalizar o archivar contratos de encargo del tratamiento cuando proceda.
- Revisar juridicamente la version definitiva antes de darla por cerrada.
