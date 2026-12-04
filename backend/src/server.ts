import app from "./app.js";
import { initEventCronJob } from "./jobs/eventStatusJob.js";
import { initCheckoutSweepJob } from "./jobs/checkoutSweepJob.js";
import { connectRedis } from "./config/redis.js";
import { createServer } from "node:http";
import { initSocket } from "./config/socket.js";
import { autoCompleteEvent } from "./services/eventService.js";

const PORT: number = Number(process.env.PORT) || 3000;

void connectRedis().catch((error: unknown) => {
	if (error instanceof Error) {
		console.error("[Redis] Startup connection failed:", error);
	}
});

const server = createServer(app);

const io = initSocket(server);
server.listen(PORT, async () => {
	console.log(`server is running in http://localhost:${PORT}`);
	const count = await autoCompleteEvent();
	if (count > 0) {
		console.log(`[CRON] auto completed ${count} events`);
	}
	initEventCronJob();
	initCheckoutSweepJob();
});

export { io };
export default app;
