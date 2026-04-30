/* AKZ-DOC:BEGIN
 * ------------------------------------------------------------------------------
 * Archivo: apps/web/server.js
 * Modulo principal: server/bootstrap
 * Rol del fichero: Entrypoint real del proceso Node en Hostinger y local. Orquesta bootstrap, validacion de runtime, arranque HTTP y fallback minimo si el servidor no puede iniciar.
 * Version: prebeta 0.1.0
 * Responsable: Jorge Pintado Vega
 * Ultima modificacion: 2026-04-13
 *
 * Referencias directas:
 * - doc/internal/README.md
 *
 * Puntos de entrada / bloques principales:
 * - Definiciones principales del archivo
 * ------------------------------------------------------------------------------
 * AKZ-DOC:END */
import http from "node:http";
import process from "node:process";

process.on("uncaughtException", (error) => {
  console.error("[fatal] uncaughtException", error);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("[fatal] unhandledRejection", reason);
  process.exit(1);
});

function createBootstrapFallbackServer({ host, port, details }) {
  const server = http.createServer((req, res) => {
    const shouldExposeDetails =
      process.env.NODE_ENV !== "production" || process.env.EXPOSE_BOOTSTRAP_ERRORS === "true";
    const payload = JSON.stringify({
      ok: false,
      code: "BOOTSTRAP_FAILURE",
      message: "Application bootstrap failed. Check Hostinger runtime logs.",
      ...(shouldExposeDetails ? { details } : {}),
      time: new Date().toISOString()
    });

    if (req.url === "/health") {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      });
      res.end(payload);
      return;
    }

    res.writeHead(503, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    });
    res.end(payload);
  });

  server.listen(port, host, () => {
    console.error(`[bootstrap-fallback] listening on ${host}:${port}`);
  });
}

async function bootstrap() {
  const host = process.env.HOST || "0.0.0.0";
  const [
    { appConfig, databaseConfig },
    { ensureRuntimeDatabaseReady },
    { createApp },
    { startEventMediaRetentionService },
    { startNotificationSchedulerService }
  ] = await Promise.all([
    import("./server/config/env.js"),
    import("./server/db/runtimeSchemaValidation.js"),
    import("./server/app.js"),
    import("./server/events/eventMediaRetentionService.js"),
    import("./server/notifications/notificationSchedulerService.js")
  ]);

  if (databaseConfig.configured) {
    await ensureRuntimeDatabaseReady();
  }

  const app = createApp();
  const stopEventMediaRetentionService = startEventMediaRetentionService();
  const stopNotificationSchedulerService = startNotificationSchedulerService();

  const server = app.listen(appConfig.port, host, () => {
    console.log(
      `al-kazires-app server listening on ${host}:${appConfig.port} (public: ${appConfig.appUrl})`
    );
  });

  server.on("close", () => {
    stopEventMediaRetentionService?.();
    stopNotificationSchedulerService?.();
  });
}

bootstrap().catch((error) => {
  console.error("[fatal] bootstrap", error);

  const host = process.env.HOST || "0.0.0.0";
  const port = Number(process.env.PORT || 3000);
  const details = error instanceof Error ? error.message : String(error);

  createBootstrapFallbackServer({ host, port, details });
});
