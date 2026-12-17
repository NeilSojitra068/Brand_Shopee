import { Hono, type MiddlewareHandler } from "hono";
import { cors } from "hono/cors";
import {
  requireOwner,
  type AppVariables,
} from "./middleware/requireOwner.ts";
import { productsRoutes } from "./routes/products.ts";
import { brandsRoutes } from "./routes/brands.ts";
import { promotionsRoutes } from "./routes/promotions.ts";
import { settingsRoutes } from "./routes/settings.ts";
import { storageRoutes } from "./routes/storage.ts";

export function parseAllowedOrigins(rawOrigin?: string): string[] {
  const configured = (rawOrigin ?? "")
    .split(",")
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    for (const devOrigin of ["http://localhost:3000", "http://127.0.0.1:3000"]) {
      if (!configured.includes(devOrigin)) {
        configured.push(devOrigin);
      }
    }
  }

  return configured;
}

export interface CreateAppOptions {
  ownerMiddleware?: MiddlewareHandler<{ Variables: AppVariables }>;
  corsOrigin?: string;
}

export function createApp(options: CreateAppOptions = {}) {
  const app = new Hono<{ Variables: AppVariables }>();
  const allowedOrigins = parseAllowedOrigins(
    options.corsOrigin ?? process.env.CORS_ORIGIN
  );

  app.use("*", async (c, next) => {
    await next();
    c.header("X-Content-Type-Options", "nosniff");
    c.header("X-Frame-Options", "DENY");
  });

  app.use(
    "/api/*",
    cors({
      origin: (origin) => {
        if (!origin) return null;
        const normalized = origin.replace(/\/+$/, "");
        return allowedOrigins.includes(normalized) ? normalized : null;
      },
      allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
      maxAge: 86400,
    })
  );

  app.get("/health", (c) => {
    return c.json({ ok: true, service: "brand-shopee-backend" });
  });

  const authMiddleware = options.ownerMiddleware ?? requireOwner;
  app.use("/api/admin/*", authMiddleware);

  app.route("/api/admin/products", productsRoutes);
  app.route("/api/admin/brands", brandsRoutes);
  app.route("/api/admin/promotions", promotionsRoutes);
  app.route("/api/admin/settings", settingsRoutes);
  app.route("/api/admin/storage", storageRoutes);

  app.notFound((c) => {
    return c.json({ error: "Not found." }, 404);
  });

  app.onError((err, c) => {
    console.error("Unhandled backend error:", err);
    return c.json({ error: "Internal server error." }, 500);
  });

  return app;
}
