import express from "express";
import cors from "cors";
import healthRouter from "./routes/health.js";
import categoryRouter from "./routes/categoryRoutes.js";
import usersRouter from "./routes/userRoutes.js";
import authRouter from "./routes/authRoutes.js";
import cookieParser from "cookie-parser"
import eventRouter from "./routes/eventRouter.js"
import adminRouter from "./routes/adminRoutes.js"

const app = express();

app.use(cors({
	origin: process.env.FRONTEND_URL || "http://localhost:5173",
	credentials: true,
	methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
	allowedHeaders: ["Content-Type", "Authorization"]
}))
app.use(express.json());
app.use(cookieParser());

app.use("/api/health", healthRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/admin", adminRouter);

app.get("/", (req, res) => {
	res.status(200).json( { status: "success", message: "hello world" } );
})

export default app;