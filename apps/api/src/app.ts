import express, { Express } from "express";
import cors from "cors";
import helmet from "helmet";
import { API_PREFIX } from "./config/constants.js";
import { requestIdMiddleware } from "./middleware/request-id.js";
import { loggerMiddleware } from "./middleware/logger.js";
import {
  errorHandlerMiddleware,
  AppError
} from "./middleware/error-handler.js";
import { importsRouter } from "./routes/imports.js";
import { healthRouter } from "./routes/health.js";
import { metricsRouter } from "./routes/metrics.js";
import { RuntimeContext } from "./runtime/context.js";

export function createApp(context: RuntimeContext): Express {
  // Pass down context if needed by global or routes.
  // For now we subscribe observability globally in the runtime start()
  // but let's wire it up here if needed, or rely on runtime to do it.

  const app: Express = express();

  // Basic middleware
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  // Inject context
  app.use((req, res, next) => {
    req.context = context;
    next();
  });

  // Request tracking and logging
  app.use(requestIdMiddleware);
  app.use(loggerMiddleware);

  // Health check — public
  app.use("/health", healthRouter);

  // Metrics — protected via x-api-key (see routes/metrics.ts)
  app.use("/metrics", metricsRouter);

  // Domain routes
  // We should ideally pass context to routers, but for now we'll
  // assume they use singletons or we update them to accept context.
  app.use(`${API_PREFIX}/imports`, importsRouter);

  // 404 Handler
  app.use((req, res, next) => {
    const err = new AppError(
      404,
      "NOT_FOUND",
      `Route ${req.method} ${req.url} not found`
    );
    next(err);
  });

  // Centralized error handling
  app.use(errorHandlerMiddleware);

  return app;
}
