import express from "express";
import healthRouter from "./routes/health.js";
import categoryRouter from "./routes/categoryRoutes.js";
import usersRouter from "./routes/userRoutes.js";
import authRouter from "./routes/authRoutes.js";
import cookieParser from "cookie-parser"

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/health", healthRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);

app.get("/", (req, res) => {
	res.status(200).json( { status: "success", message: "hello world" } );
})

export default app;