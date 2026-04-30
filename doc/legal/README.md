<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/legal/README.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con readme.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Documentacion legal de la app
- Estado
- Documentos incluidos
- Nota importante
- Datos publicos localizados y pendientes de confirmar antes de publicacion definitiva
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Documentacion legal de la app

Este directorio agrupa los borradores legales de la app `Al-Kazires-App`.

## Estado

- Estado documental: `BORRADOR DETALLADO PENDIENTE DE VALIDACION JURIDICA`
- Ultima revision: `2026-04-29`
- Ambito: app interna/PWA del Grupo Scout Al-Kazires 462 para gestion de acceso, eventos, asistencia, coins, pedidos de merch y paneles internos.

## Documentos incluidos

- `politica_de_uso_v1.md`
- `terminos_de_uso_v1.md`
- `politica_privacidad_y_proteccion_datos_v1.md`
- `matriz_cumplimiento_rgpd_lopdgdd_lssi_v1.md`
- `checklist_validacion_juridica.md`

## Nota importante

Los textos visibles en la app se sirven desde `apps/web/src/legal/legalDocuments.js`. La version actual incluye aviso legal, privacidad, proteccion de datos, cookies/almacenamiento y terminos de uso, con contenido aterrizado al producto real: cuenta, roles, eventos, PIN, coins, merch, pedidos, notificaciones, sesiones y PWA.

Estos textos estan redactados para servir como base completa y utilizable, pero antes de darlos por cerrados juridicamente deben validarse los datos del responsable del tratamiento y, si se desea, someterse a revision juridica externa.

## Datos publicos localizados y pendientes de confirmar antes de publicacion definitiva

- CIF/NIF publico localizado en el aviso legal del sitio corporativo: `G10150035`.
- Domicilio de contacto publico localizado: `Apartado de Correos no 6016, 10005 Caceres`.
- Telefono publico localizado: `606026733`.
- Denominacion publica usada en el aviso legal: `GRUPO SCOUT 462 AL-KAZIRES`.
- Fuente publica usada: `https://al-kazires.org/aviso-legal/` consultada tambien mediante el endpoint publico de WordPress `https://al-kazires.org/wp-json/wp/v2/pages?search=aviso%20legal`.
- Domicilio social registral exacto, si difiere del domicilio de contacto publico.
- Persona o cargo responsable para ejercicio de derechos y reclamaciones.
- Si existe Delegado de Proteccion de Datos (`DPD/DPO`) designado o no.
- Correo oficial definitivo para privacidad y ejercicio de derechos.
- Texto exacto del registro asociativo, si se quiere incluir en los terminos.
- Politica definitiva de conservacion por categoria de dato, si el grupo quiere fijar plazos cerrados distintos de los propuestos.
- El hecho de que el alta base ya se haga por correo del grupo + PIN y no por aprobacion admin general.
- Si se van a usar o no notificaciones push, correo transaccional y MFA por email en produccion.
- Si la web/app utilizara cookies no tecnicas o solo cookies tecnicas/de sesion.
