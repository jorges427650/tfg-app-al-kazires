<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/ux/fase_3_guia_marca_ui_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 guia marca ui v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Guia de marca y direccion UI v1
- 1. Objetivo
- 2. Fuentes de referencia
- 3. Lectura de marca
- 4. Rasgos visuales del logo
- 5. Paleta base v1
- 6. Aplicacion a la interfaz
- 6.1. Home de eventos
- 6.2. Detalle de evento
- 6.3. Tienda
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Guia de marca y direccion UI v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-06  
**Estado:** BASE VISUAL ACEPTADA  
**Responsable:** Jorge + Codex

## 1. Objetivo
Definir una direccion visual coherente con la identidad del Grupo Scout Al-Kazires para que la implementacion de la PWA no derive en una interfaz generica o ajena a la marca.

## 2. Fuentes de referencia
- Logo facilitado por el stakeholder principal.
- Web oficial del grupo:
  - `https://al-kazires.org/nuestro-grupo-scout/`
  - `https://al-kazires.org/quienes-somos/`

## 3. Lectura de marca
La identidad publica del grupo comunica una asociacion scout:
- federada a ASDE Scouts de Extremadura y ASDE,
- vinculada a educacion, formacion y animacion juvenil,
- comprometida con inclusion, igualdad, accion social, salud, medio ambiente y voluntariado,
- enraizada en Caceres y en la trayectoria historica del Grupo Scout 462.

Inferencia de diseno a partir de esas fuentes:
- la app no debe parecer un juego infantil;
- debe sentirse comunitaria, educativa y operativa;
- debe transmitir pertenencia, actividad y seriedad organizativa.

## 4. Rasgos visuales del logo
Elementos observados en el activo facilitado:
- rojo dominante de alto impacto,
- negro como color estructural,
- composicion circular que remite a insignia o emblema,
- letra `A` muy protagonista,
- trazo manuscrito en diagonal con personalidad propia.

Interpretacion visual:
- el rojo aporta energia, presencia y memoria de marca;
- el negro da contraste, autoridad y legibilidad;
- la mezcla de serif fuerte + trazo manual sugiere identidad propia, no plantilla.

## 5. Paleta base v1
Los siguientes colores son una aproximacion funcional derivada del logo raster entregado. Si mas adelante se dispone del original vectorial o manual corporativo, se refinan.

| Uso | Color | Hex |
| --- | --- | --- |
| Primario marca | Rojo Al-Kazires | `#F32721` |
| Tinta principal | Negro grafico | `#111111` |
| Fondo claro | Marfil neutro | `#F2EFEA` |
| Fondo panel | Gris piedra | `#E6E1DA` |
| Borde/linea | Grafito suave | `#2A2A2A` |
| Acento auxiliar | Arena tostada | `#8B7762` |

Reglas:
- El rojo se usa como acento de marca, CTA principal y elementos de identidad.
- El negro se usa para texto, marcos, iconografia y estructura.
- Los fondos deben ser claros y calidos, no blancos frios.
- Los colores semanticos de estado no deben depender solo del rojo.

## 6. Aplicacion a la interfaz

### 6.1. Home de eventos
- Tarjetas amplias con foto, fecha, lugar y CTA claros.
- Cabecera limpia con identidad del grupo, no un hero vacio.
- Jerarquia fuerte: nombre del evento -> fecha/lugar -> estado del usuario.

### 6.2. Detalle de evento
- El estado de asistencia debe verse de inmediato.
- El bloque de PIN debe ser el CTA principal mientras el evento este abierto.
- Coins y estado deben estar visibles antes del texto largo.

### 6.3. Tienda
- Catalogo claro, sin sensacion de ecommerce comercial agresivo.
- Precio en coins y disponibilidad visibles en la tarjeta.
- Si el rol es `MERCH` o `ADMIN`, las acciones operativas deben sentirse parte de la misma pagina, no de otra app.

### 6.4. Perfil y ajustes
- Perfil como area personal sobria.
- Ajustes como punto de acceso a seguridad y paneles internos.
- Los paneles internos deben compartir identidad visual con la app, pero con densidad informativa mayor.

## 7. Tipografia y tono visual
- Recomendacion: combinar una serif de apoyo con personalidad para titulares cortos con una sans limpia para lectura y formularios.
- Evitar tipografias excesivamente tecnologicas o juveniles sin criterio.
- El tono visual debe ser claro, firme y directo.

## 8. Principios UX de marca
1. Claridad antes que decoracion.
2. La identidad del grupo debe notarse sin dificultar uso.
3. La marca vive en color, composicion y tono; no en llenar todo de rojo.
4. Eventos y estados operativos son el centro del producto.
5. Los paneles internos deben sentirse profesionales, no improvisados.

## 9. Accesibilidad
1. Contraste suficiente en texto y botones.
2. El rojo nunca sera el unico indicador de estado.
3. Focos de teclado visibles.
4. Objetivos tactiles amplios en movil.
5. Texto simple y accion principal unica por bloque.

## 10. Anti-patrones a evitar
- UI generica tipo dashboard SaaS morado/blanco.
- Exceso de gradientes aleatorios o neones.
- Mezclar demasiados colores scouts sin relacion con la marca real del grupo.
- Formularios densos sin jerarquia.
- Separar admin/coordinacion en apps distintas para v1.

## 11. Decision de direccion visual v1
- Una sola app `React` con identidad Al-Kazires.
- Rojo + negro + neutros calidos como sistema base.
- Estilo sobrio, energico y legible.
- Paneles internos integrados en la misma experiencia.
