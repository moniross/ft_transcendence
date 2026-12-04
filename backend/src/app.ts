import express from "express";
import type { Application, Request, Response } from "express";
import cors from "cors";
import healthRouter from "./routes/healthRoute.js";
import categoryRouter from "./routes/categoryRoutes.js";
import usersRouter from "./routes/userRoutes.js";
import authRouter from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import eventRouter from "./routes/eventRouter.js";
import adminRouter from "./routes/adminRoutes.js";
import ticketRouter from "./routes/ticketRoute.js";
import friendshipRouter from "./routes/friendshipRoutes.js";
import notificationsRouter from "./routes/notificationsRoutes.js";
import checkoutRouter from "./routes/checkoutRoutes.js";
import { UPLOADS_ROOT } from "./utils/image.js";
import { stripeWebhook } from "./controllers/stripeWebhookController.js";
import { registry } from "./config/metrics.js";
import { metricsMiddleware } from "./middleware/metricsMiddleware.js";

const app: Application = express();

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

app.use(metricsMiddleware);
app.use(express.json());
app.use(cookieParser());
app.use("/api/uploads", express.static(UPLOADS_ROOT));

app.use("/api/health", healthRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/admin", adminRouter);
app.use("/api/tickets", ticketRouter);
app.use("/api/checkout", checkoutRouter);
app.use("/api/friends", friendshipRouter);
app.use("/api/notifications", notificationsRouter);

app.get("/", (req: Request, res: Response) => {
	res.status(200).json({ status: "success", message: "hello world" });
});

export default app;
