import "dotenv/config"; // ? Not needed! Docker Compose already provides env vars
import app from "./app.js";
import { initEventCronJob } from "./jobs/eventStatusJob.js";
import { connectRedis } from "./config/redis.js";
import { createServer } from "node:http";
import { initSocket } from "./config/socket.js";

const PORT: number = Number(process.env.PORT) || 3000;

void connectRedis().catch((error: unknown) => {
	if (error instanceof Error) console.error("[Redis] Startup connection failed:", error);
});

const server = createServer(app);

const io = initSocket(server);

server.listen(PORT, () => {
	console.log(`server is running in http://localhost:${PORT}`);
	initEventCronJob();
});

export { io };
export default app;
