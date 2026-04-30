<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/external/06_roadmap_pendientes.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con 06 roadmap pendientes.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- 06 - Roadmap, deuda y pendientes
- Situacion actual
- Implementaciones realizadas
- Base transversal
- Producto
- Implementaciones faltantes
- Prioridad alta
- Prioridad media
- Prioridad estrategica
- Deuda tecnica consciente
------------------------------------------------------------------------------
AKZ-DOC:END -->
# 06 - Roadmap, deuda y pendientes

## Situacion actual

El proyecto esta en prebeta `0.1.0`, con una base funcional ya valida para usar auth, usuarios, eventos y merch, pero aun sin cerrar todos los modulos de negocio previstos.

## Implementaciones realizadas

### Base transversal

- despliegue funcional en Hostinger
- screaming architecture consolidada
- documentacion interna automatizada por cabeceras
- seguridad endurecida en auth y despliegue

### Producto

- acceso completo por correo del grupo + password
- alta por PIN
- reset de password
- workspace admin
- directorio admin de usuarios
- gestion de eventos
- gestion de merch con stock
- wishlist de merch
- perfil y wallet base

## Implementaciones faltantes

### Prioridad alta

- cerrar experiencia funcional de wallet / coins
- definir flujo real de canje o pedido de merch
- construir paneles reales de grupo y seccion
- ampliar reporting operativo

### Prioridad media

- reforzar tests end-to-end
- ampliar auditoria y observabilidad
- revisar profundidad de realtime en eventos
- mejorar comunicaciones y notificaciones

### Prioridad estrategica

- MFA
- dashboards por rol
- automatizaciones de operacion
- analytics y cuadros de mando

## Deuda tecnica consciente

| Area | Deuda | Impacto |
| --- | --- | --- |
| Auth | `session/repository.js` sigue siendo denso | Medio |
| Wallet | dominio aun poco desarrollado | Alto |
| Paneles grupo/seccion | placeholders todavia | Alto |
| Tests UI | cobertura limitada | Medio |
| Observabilidad | basica | Medio |

## Roadmap propuesto

### Fase A - Consolidacion de prebeta

- cerrar wallet y movimientos
- cerrar merch como experiencia completa de canje interno
- cerrar paneles de grupo y seccion
- ampliar pruebas y smoke tests

### Fase B - Endurecimiento operativo

- ampliar observabilidad
- ampliar auditoria
- completar revisiones de seguridad y legal
- preparar criterios de salida hacia beta cerrada

### Fase C - Camino a v1.0

- experiencia funcional completa por rol
- dashboards y reporting
- automatizaciones y notificaciones avanzadas
- estabilizacion de producto y soporte operativo

## Riesgos de roadmap

- crecimiento del alcance sin cerrar wallet y canje puede dispersar foco
- mezclar cambios de UI con cambios estructurales grandes aumenta regresion
- dependencias legales o de datos pueden retrasar salida a v1.0

## Criterios de cierre de prebeta

- auth, usuarios, eventos y merch estables
- wallet funcionalmente util
- paneles operativos principales implementados
- documentacion externa e interna alineadas
- seguridad y despliegue validados

## Referencia de seguimiento

El estado diario de fases y progreso operativo sigue en:

- `doc/project_state.yaml`
- `doc/generated/TODO_fases_proyecto.md`
- `doc/generated/TODO_fases_proyecto_visual.html`
