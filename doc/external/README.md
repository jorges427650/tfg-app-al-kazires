<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/README.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con readme.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Documentacion externa actual
- Para quien esta pensada
- Foto rapida del proyecto
- Orden de lectura recomendado
- Que incluye esta documentacion
- Que no sustituye
- Relacion con `doc/v1/`
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Documentacion externa actual

Esta carpeta recoge la documentacion externa del proyecto orientada a producto, arquitectura, operacion y seguimiento. Su objetivo es describir el estado real de la prebeta sin obligar a navegar por todo el historico de `doc/v1/`.

## Para quien esta pensada

- direccion de proyecto
- nuevos desarrolladores
- colaboradores tecnicos externos
- revisores funcionales
- operacion y despliegue

## Foto rapida del proyecto

- producto: app web/PWA interna del Grupo Scout Al-Kazires
- estado: prebeta `0.1.0`
- avance estimado: `48%` del roadmap operativo actual
- stack: `React + Vite + Express + MySQL/MariaDB + Hostinger`
- despliegue activo: [app.al-kazires.org](https://app.al-kazires.org)

## Orden de lectura recomendado

1. [01 - Resumen ejecutivo y estado actual](./01_resumen_estado_actual.md)
2. [02 - Producto, funcionalidades y modulos](./02_producto_funcionalidades.md)
3. [03 - Arquitectura, integraciones y despliegue](./03_arquitectura_despliegue.md)
4. [04 - Modelo de datos, ERD y esquemas](./04_modelo_datos_erd.md)
5. [05 - Seguridad, operacion y calidad](./05_seguridad_operacion_calidad.md)
6. [06 - Roadmap, deuda y pendientes](./06_roadmap_pendientes.md)

## Que incluye esta documentacion

- explicacion del producto y sus objetivos
- modulos actuales y lo que hace cada uno
- flujos funcionales principales
- arquitectura tecnica en estado real
- modelo de datos actual y relaciones principales
- medidas de seguridad y criterios operativos
- implementaciones ya realizadas
- implementaciones faltantes o parciales
- diagramas en Mermaid para lectura rapida

## Que no sustituye

- `doc/internal/`: documentacion para desarrollo y mantenimiento de codigo
- `doc/v1/`: historico de descubrimiento, requisitos y diseno funcional
- `doc/legal/`: borradores y checklist juridico

## Relacion con `doc/v1/`

`doc/v1/` sigue siendo util como historico de analisis y decisiones. Esta carpeta `doc/external/` es la referencia recomendada para entender el estado real actual del sistema.
