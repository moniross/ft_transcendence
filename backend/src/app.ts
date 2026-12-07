import express from "express";
import type { Application, NextFunction, Request, Response } from "express";
import cors from "cors";
import healthRouter from "./routes/healthRoute.js";
import categoryRouter from "./routes/categoryRoutes.js";
import usersRouter from "./routes/userRoutes.js";
import authRouter from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import eventRouter from "./routes/eventRouter.js";
import adminRouter from "./routes/adminRoutes.js";
import ticketRouter from "./routes/ticketRoute.js";
import notificationsRouter from "./routes/notificationsRoutes.js";
import checkoutRouter from "./routes/checkoutRoutes.js";
import uploadRouter from "./routes/uploadRoutes.js";
import { stripeWebhook } from "./controllers/stripeWebhookController.js";
import { registry } from "./config/metrics.js";
import { metricsMiddleware } from "./middleware/metricsMiddleware.js";

const app: Application = express();
app.disable("x-powered-by");

app.use(metricsMiddleware);

app.post(
	"/api/webhooks/stripe",
	express.raw({ type: "application/json", limit: "1mb" }),
	stripeWebhook,
);

app.get("/metrics", async (_req, res) => {
	res.set("Content-Type", registry.contentType);
	res.send(await registry.metrics());
});

app.use(
	cors({
		origin: process.env.FRONTEND_URL || "https://localhost:8443",
		credentials: true,
		methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
		allowedHeaders: ["Content-Type", "Authorization"],
	}),
);

app.use(express.json());
app.use(cookieParser());
app.use("/api/uploads", uploadRouter);

app.use("/api/health", healthRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/admin", adminRouter);
app.use("/api/tickets", ticketRouter);
app.use("/api/checkout", checkoutRouter);
app.use("/api/notifications", notificationsRouter);

app.get("/", (req: Request, res: Response) => {
	res.status(200).json({ status: "success", message: "hello world" });
});

app.use((_req: Request, res: Response) => {
	res.status(404).json({ status: "error", code: "NOT_FOUND", message: "Not found" });
});

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
	if (res.headersSent) {
		return next(err);
	}
	const invalidJson =
		err instanceof SyntaxError &&
		"body" in err &&
		(err as SyntaxError & { type?: string }).type === "entity.parse.failed";
	if (invalidJson) {
		return res.status(400).json({
			status: "error",
			code: "INVALID_JSON",
			message: "Invalid JSON body",
		});
	}
	return res.status(500).json({
		status: "error",
		code: "INTERNAL_SERVER_ERROR",
		message: "Internal server error",
	});
});

export default app;
