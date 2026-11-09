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

const app: Application = express();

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

app.use("/api/health", healthRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/admin", adminRouter);
app.use("/api/tickets", ticketRouter);
app.use("/api/friends", friendshipRouter);
app.use("/api/notifications", notificationsRouter);

app.get("/", (req: Request, res: Response) => {
	res.status(200).json({ status: "success", message: "hello world" });
});

export default app;
