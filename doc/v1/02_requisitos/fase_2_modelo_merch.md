<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/02_requisitos/fase_2_modelo_merch.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 2 modelo merch.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 2 - Modelo de pedidos de merch
- 1. Objetivo
- 2. Estado de pedido de merch
- 3. Transiciones y reglas
- 4. Invariantes
- 5. Campos minimos de pedido
- 6. Casos borde cubiertos
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 2 - Modelo de pedidos de merch

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-04  
**Estado:** BORRADOR ESTRUCTURAL  
**Responsable:** Jorge + Codex

## 1. Objetivo
Cerrar el flujo de pedido de merch con estados, transiciones, control de stock y efecto en coins.

## 2. Estado de pedido de merch

```mermaid
stateDiagram-v2
  [*] --> SOLICITADO
  SOLICITADO --> APROBADO: validacion merch
  SOLICITADO --> RECHAZADO: no stock o no cumple regla
  APROBADO --> PREPARADO: item reservado
  PREPARADO --> ENTREGADO: entrega fisica
  ENTREGADO --> CERRADO: sin incidencia
  ENTREGADO --> RECLAMACION_ABIERTA: incidencia
  RECLAMACION_ABIERTA --> CERRADO: resuelto
  RECHAZADO --> CERRADO: cierre administrativo
```

## 3. Transiciones y reglas
| ID | Desde | Hacia | Actor permitido | Precondiciones | Efectos |
| --- | --- | --- | --- | --- | --- |
| MO-01 | SOLICITADO | APROBADO | Merch / Admin | Stock disponible, coins suficientes | Reservar stock, registrar hold de coins, auditar |
| MO-02 | SOLICITADO | RECHAZADO | Merch / Admin | Falta stock o regla no cumplida | No reservar, no descontar, auditar motivo |
| MO-03 | APROBADO | PREPARADO | Merch / Admin | Stock reservado | Marcar preparado, auditar |
| MO-04 | PREPARADO | ENTREGADO | Merch / Admin | Entrega realizada | Convertir hold en cargo final de coins, auditar |
| MO-05 | ENTREGADO | CERRADO | Merch / Admin | Sin incidencia | Cierre normal |
| MO-06 | ENTREGADO | RECLAMACION_ABIERTA | Scouter / Merch / Admin | Incidencia reportada | Abrir ticket de reclamacion |
| MO-07 | RECLAMACION_ABIERTA | CERRADO | Merch / Admin | Resolucion registrada | Ajuste de coins (si aplica), auditar |
| MO-08 | RECHAZADO | CERRADO | Merch / Admin | Cierre administrativo | Registrar cierre |

## 4. Invariantes
1. No se puede entregar un pedido sin pasar por `APROBADO` y `PREPARADO`.
2. Un item con `stock <= 0` se publica como no disponible.
3. Los movimientos de coins del pedido son trazables:
   - `HOLD` al aprobar.
   - `DEBIT_FINAL` al entregar.
   - `HOLD_RELEASE` si se cancela/rechaza.
   - `ADJUSTMENT` en reclamacion resuelta.
4. Toda decision de rechazo y reclamacion requiere motivo.

## 5. Campos minimos de pedido
| Campo | Tipo | Descripcion |
| --- | --- | --- |
| order_id | UUID | Pedido |
| user_id | UUID | Solicitante |
| item_id | UUID | Item merch |
| qty | INT | Cantidad |
| status | ENUM | Estado actual |
| coins_unit_price | INT | Precio unitario en coins |
| hold_movement_id | UUID NULL | Movimiento de retencion |
| debit_movement_id | UUID NULL | Movimiento de cargo final |
| rejection_reason | TEXT NULL | Motivo rechazo |
| claim_reason | TEXT NULL | Motivo reclamacion |
| created_at / updated_at | TIMESTAMP | Trazabilidad |

## 6. Casos borde cubiertos
- Stock agotado entre solicitud y aprobacion:
  - Se rechaza en `MO-02`.
- Pedido aprobado pero no entregado:
  - Hold activo, sin cargo final.
- Reclamacion aceptada con devolucion:
  - Movimiento compensatorio de coins y ajuste de stock si aplica.
