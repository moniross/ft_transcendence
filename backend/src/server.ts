import "dotenv/config";
import app from "./app.js";
import { initEventCronJob } from "./jobs/eventStatusJob.js";
import { connectRedis } from "./config/redis.js";

const PORT: number = Number(process.env.PORT) || 3000;

void connectRedis().catch((error: unknown) => {
	if (error instanceof Error) console.error("[Redis] Startup connection failed:", error);
});

app.listen(PORT, () => {
	console.log(`server is running in http://localhost:${PORT}`);
	initEventCronJob();
});
