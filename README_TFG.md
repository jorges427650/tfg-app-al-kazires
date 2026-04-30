# Copia segura para TFG

Esta carpeta es una copia limpia de presentacion generada el 2026-04-29 desde el commit `a4fe804`.

## Que incluye

- Codigo fuente de la app web en `apps/web`.
- Documentacion tecnica, legal y de arquitectura en `doc`.
- Migraciones SQL, scripts de calidad y configuracion de proyecto.
- Plantilla de variables en `apps/web/.env.example`.

## Que se ha excluido

- Historial Git y metadatos `.git`.
- Ficheros `.env` reales y credenciales de entorno.
- `node_modules`, `dist`, `tmp`, `backups` y `output`.
- Artefactos locales de desarrollo y despliegue.

## Seguridad

La copia no debe contener contrasenas reales, secretos de produccion, dumps de base de datos ni claves privadas. Para ejecutar el proyecto hay que crear un `.env` local a partir de `apps/web/.env.example` y usar credenciales propias de desarrollo.

## Comandos utiles

```powershell
cd apps/web
npm install
npm run arch:check
npm run test:server
npm run build
```

## Nota

Esta copia es adecuada para revision academica del codigo y la documentacion. Para desplegarla en un entorno real hay que configurar variables de entorno, base de datos, SMTP, push y almacenamiento de medios fuera del repositorio.
