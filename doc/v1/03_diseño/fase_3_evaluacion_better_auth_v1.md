<!-- AKZ-DOC:BEGIN
------------------------------------------------------------------------------
Archivo: doc/v1/03_diseno/fase_3_evaluacion_better_auth_v1.md
Modulo principal: doc
Rol del fichero: Documento interno o externo del proyecto. Registra contexto, decisiones, inventario o guia operativa relacionada con fase 3 evaluacion better auth v1.
Version: prebeta 0.1.0
Responsable: Jorge Pintado Vega
Ultima modificacion: 2026-04-13

Referencias directas:
- doc/internal/00_mapa_general_codigo.md

Puntos de entrada / bloques principales:
- Fase 3 - Evaluacion Better Auth v1
- 1. Objetivo
- 2. Contexto actual del proyecto
- 3. Valor actual de esta evaluacion
- 4. Conclusiones que se mantienen validas
- 5. Conclusiones que quedan superadas por el cambio de modelo
- 6. Decision practica actual
- 7. Referencias relacionadas
------------------------------------------------------------------------------
AKZ-DOC:END -->
# Fase 3 - Evaluacion Better Auth v1

**Proyecto:** Al-Kazires-App  
**Fecha:** 2026-03-12  
**Estado:** EVALUACION HISTORICA PARCIALMENTE OBSOLETA  
**Responsable:** Jorge + Codex

## 1. Objetivo
Conservar el analisis realizado sobre `Better Auth` y dejar claro en que medida sigue siendo util tras el cambio de modelo de auth.

## 2. Contexto actual del proyecto
La app necesita hoy, como base real:
- alta autonoma con correo `@al-kazires.org`
- verificacion del correo mediante PIN temporal
- login por `email/password`
- sesiones seguras con opcion de `recordarme`
- RBAC con multiples roles
- aceptacion versionada de politicas legales
- trazabilidad y auditoria

Quedan diferidos respecto al flujo base actual:
- `Google OAuth`
- recuperacion de contrasena
- `MFA`

## 3. Valor actual de esta evaluacion
Esta evaluacion sigue siendo util para responder a una pregunta concreta:

- si en el futuro retomamos `Google OAuth`, recovery o `MFA`, `Better Auth` podria seguir siendo una base tecnica viable.

Pero ya no debe leerse como propuesta directa para el flujo principal actual, porque ese flujo hoy es:

`correo del grupo -> PIN -> verificacion -> contrasena -> sesion`

## 4. Conclusiones que se mantienen validas
- `Better Auth` tiene buen encaje tecnico con `React + Express + MySQL`.
- El core gratuito cubre bastante terreno de auth clasica.
- No resuelve por si solo RBAC con ambito, aceptacion legal versionada ni negocio de la app.

## 5. Conclusiones que quedan superadas por el cambio de modelo
Quedan desactualizadas o pierden prioridad inmediata las partes de esta evaluacion que asumian:
- alta principal por aprobacion admin,
- `Google OAuth` como camino de acceso de v1,
- recovery y `MFA` como piezas inmediatas del flujo base.

## 6. Decision practica actual
- No se adopta `Better Auth` para el flujo base actual ya implementado.
- La evaluacion se conserva como referencia tecnica para una fase posterior si se reabren:
  - `Google OAuth`
  - recovery por email
  - `MFA`

## 7. Referencias relacionadas
- `doc/v1/03_diseno/fase_3_diseno_auth_autorizacion.md`
- `doc/v1/02_requisitos/fase_2_requisitos_v1.md`
- `doc/v1/02_requisitos/fase_2_modelo_datos_auth_implementado.md`
