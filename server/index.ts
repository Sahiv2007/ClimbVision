import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { initStorage } from "./storage";
import { applySecurity } from "./security";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
applySecurity(app);
// Largest legitimate payload is a phone photo as base64 (<= ~10 MB decoded, ~14 MB encoded).
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));

// Request log: method, path, status, duration. Response bodies are deliberately NOT logged
// (they contain auth tokens and user data).
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    if (req.path.startsWith("/api")) {
      log(`${req.method} ${req.path} ${res.statusCode} in ${Date.now() - start}ms`);
    }
  });
  next();
});

(async () => {
  await initStorage(); // migrations + seed (or in-memory fallback in dev) before accepting traffic
  const server = await registerRoutes(app);

  // Unknown /api paths must 404 as JSON, not fall through to the SPA's index.html.
  app.use("/api", (_req, res) => res.status(404).json({ message: "Not found" }));

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    // Don't leak internals on 5xx; 4xx messages (e.g. body too large) are safe to show.
    const message = status >= 500 ? "Internal Server Error" : (err.message || "Bad Request");

    console.error(err);
    if (!res.headersSent) res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = Number(process.env.PORT) || 5000;
  server.listen({
    port,
    host: "0.0.0.0",
  }, () => {
    log(`serving on port ${port}`);
  });
})();
