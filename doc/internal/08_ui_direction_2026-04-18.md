# UI Direction 2026-04-18

## Objetivo

Elevar la interfaz de Al-Kazires desde una base funcional a un sistema visual mas consistente, mas premium y mas claro, sin romper el caracter operativo de la app ni su identidad actual.

## Estado actual 2026-04-29

La direccion visual ya esta aplicada sobre una base mas modular:

- CSS separado en `tokens.css`, `layout.css`, `shell.css`, `events.css`, `merch.css`, `admin.css`, `accessibility.css` y `base.css`.
- Componentes compartidos de UI para estados vacios, badges, dialogos, headers de seccion, toolbars y campos de formulario.
- Pantallas pesadas cargadas en diferido desde el router.
- Motion progresivo con `animejs`, transiciones CSS y respeto de `prefers-reduced-motion`.
- Objetivo de accesibilidad alto: focus visible, estados de carga/error/empty coherentes, contraste reforzado donde es viable y navegacion por teclado.

## Referencias de criterio

- Apple Human Interface Guidelines: motion y continuidad visual.
  https://developer.apple.com/design/human-interface-guidelines/motion
- Material 3: movimiento con jerarquia, continuidad y accesibilidad.
  https://m3.material.io/styles/motion/overview
- Motion: rendimiento de animaciones, priorizando `transform` y `opacity`.
  https://motion.dev/docs/performance
- MDN View Transition API: transiciones SPA progresivas.
  https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using
- React Router: `viewTransition` en `Link` y `NavLink`.
  https://reactrouter.com/how-to/view-transitions
- Vercel Web Interface Guidelines: preferencia por CSS/WAAPI, claridad visual y restraint.
  https://vercel.com/design/guidelines

## Principios aplicados

1. Menos ruido, mas jerarquia.
   La app tenia buena estructura, pero demasiadas superficies neutras con poco contraste de importancia. La mejora va hacia titulos mas expresivos, fondos con atmosfera suave y componentes con mejor lectura.

2. Motion corto, util y opcional.
   Las animaciones deben orientar, no decorar. Se priorizan entradas suaves, hover lift breve y transiciones de rutas progresivas. Todo queda compatible con `prefers-reduced-motion`.

3. Sistema antes que pantallas sueltas.
   La mayor parte del cambio debe vivir en tokens, shell, botones, inputs, notices y enlaces principales. Asi el resultado escala a toda la app.

4. Navegacion con continuidad.
   Las rutas principales deben sentirse conectadas. Por eso se activa `viewTransition` en navegacion clave y se personaliza la transicion raiz en CSS.

5. Profundidad sin caer en "card soup".
   Se usan sombras suaves, vidrio ligero y bordes mas delicados, pero con disciplina. La idea es dar capas y foco, no apilar adornos.

## Decisiones de sistema

- Tipografia:
  `Space Grotesk` para display y `Manrope` para cuerpo, ambas locales para respetar CSP.
- Fondo:
  canvas calido con degradados radiales sutiles, evitando el blanco plano.
- Botones:
  primario con gradiente y elevacion; secundarios como glass buttons; estados hover mas tactiles.
- Inputs:
  superficies mas limpias, foco mas claro y mejor sensacion de calidad.
- Notices:
  bloques con acento lateral y mejor jerarquia semantica.
- Eventos:
  toolbar, filtros y cards con mas profundidad y microinteraccion.
- Navegacion:
  transiciones entre vistas en shell, eventos, merch y paneles internos.

## Regla operativa para siguientes iteraciones

Cuando se cree una vista nueva, revisar primero:

1. Si reutiliza tokens y primitives existentes.
2. Si la jerarquia visual se entiende sin leer demasiado.
3. Si el motion aporta orientacion real.
4. Si el estado hover/focus es claro en desktop y tactil.
5. Si la pantalla sigue funcionando bien con reduced motion.
