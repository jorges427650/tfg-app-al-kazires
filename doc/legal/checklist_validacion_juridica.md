<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/legal/checklist_validacion_juridica.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con checklist validacion juridica.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Checklist de validacion juridica previa a publicacion
- 1. Datos del responsable
- 2. Canales de contacto
- 3. Alcance real del producto
- 4. Seguridad y sesiones
- 5. Conservacion
- 6. Proveedores
- 7. Cookies y almacenamiento local
- 8. Publicacion
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Checklist de validacion juridica previa a publicacion

**Fecha:** 2026-04-29
**Estado:** Pendiente

## 1. Datos del responsable

- [x] Localizar denominacion publica usada en el aviso legal corporativo: `GRUPO SCOUT 462 AL-KAZIRES`.
- [x] Localizar CIF/NIF publico: `G10150035`.
- [x] Localizar domicilio publico a efectos de contacto: `Apartado de Correos no 6016, 10005 Caceres`.
- [x] Localizar telefono publico de contacto: `606026733`.
- [ ] Confirmar denominacion registral exacta si difiere de la denominacion publica.
- [ ] Confirmar domicilio social registral completo si difiere del domicilio de contacto.
- [ ] Confirmar domicilio a efectos de notificaciones si es distinto del apartado postal publicado.
- [ ] Confirmar datos registrales si se desea incluirlos en terminos.
- [ ] Confirmar cargo/persona responsable de la app.
- [ ] Confirmar si existe `DPD/DPO` o si no aplica.

## 2. Canales de contacto

- [x] Localizar correo general publico del grupo: `al-kazires@al-kazires.org`.
- [ ] Confirmar correo especifico para privacidad/derechos.
- [ ] Confirmar correo de soporte tecnico.
- [ ] Confirmar canal para incidentes de seguridad.

## 3. Alcance real del producto

- [x] Confirmado: el acceso base queda limitado a correos `@al-kazires.org`.
- [x] Confirmado: el alta base se hace por verificacion de correo con PIN sin aprobacion admin.
- [x] Confirmado: Google OAuth queda fuera del flujo base actual.
- [ ] Confirmar si el MFA se activara en v1 o en una fase posterior.
- [x] Confirmado: hay notificaciones in-app, SSE y push opcional por dispositivo.
- [ ] Confirmar proveedor final de correos transaccionales en produccion.
- [ ] Confirmar si la app tratara datos de menores como usuarios directos o solo de adultos del grupo.

## 4. Seguridad y sesiones

- [ ] Confirmar politica final de contrasenas.
- [ ] Confirmar politica final de bloqueo por intentos fallidos.
- [ ] Confirmar politica final de duracion de sesion y `recordarme`.
- [ ] Confirmar conservacion de logs de seguridad y auditoria.
- [ ] Confirmar si existira cifrado/logica adicional para ciertos datos de perfil.

## 5. Conservacion

- [ ] Confirmar plazos internos para cuentas activas e inactivas.
- [ ] Confirmar plazos de conservacion para logs y auditoria.
- [ ] Confirmar plazos para historico de asistencias.
- [ ] Confirmar plazos para historico de coins.
- [ ] Confirmar plazos para pedidos de merch.
- [ ] Confirmar plazos y procedimiento de bloqueo/anulacion/supresion tras baja.

## 6. Proveedores

- [ ] Confirmar proveedor de hosting y base de datos en produccion.
- [ ] Confirmar proveedor de correo o SMTP.
- [ ] Confirmar si existen encargados del tratamiento adicionales.
- [ ] Confirmar ubicacion geografica de los datos y posibles transferencias internacionales.
- [ ] Confirmar existencia de contratos de encargo del tratamiento cuando proceda.

## 7. Cookies y almacenamiento local

- [x] Confirmado: la app usa cookie tecnica/de sesion y almacenamiento local operativo.
- [x] Confirmado: la PWA usa service worker/cache tecnica en produccion.
- [ ] Confirmar si se usara alguna tecnologia no tecnica que requiera consentimiento adicional.

## 8. Publicacion

- [x] Revisar coherencia entre documentos y flujos reales de la app.
- [ ] Revisar redaccion final por la asociacion.
- [ ] Asignar numero de version definitivo.
- [ ] Fijar fecha de entrada en vigor.
- [x] Integrar textos legales completos dentro de la app.
- [ ] Registrar aceptaciones por version definitiva cuando se cierre la version legal.
