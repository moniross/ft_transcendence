/**
 * @fileoverview Shared Redis infrastructure for caching and API rate limiting.
 * PostgreSQL remains the source of truth for persistent data.
 * Cache failures must not prevent normal database operations.
 */

import { createClient, type RedisClientType } from "redis";

function addRedisEventListeners(client: RedisClientType, name: string): void {
	client.on("error", (error) => {
		console.error(`[Redis:${name}] error:`, error.message);
	});

	client.on("reconnecting", () => {
		console.log(`[Redis:${name}] reconnecting...`);
	});

	client.on("ready", () => {
		console.log(`[Redis:${name}] ready`);
	});
}

function createRedisClient(name: string): RedisClientType {
	const client = createClient({ url: process.env.REDIS_URL });

	addRedisEventListeners(client, name);

	return client;
}

const redisClient = createRedisClient("main");

async function connectRedis(): Promise<void> {
	try {
		await redisClient.connect();
		console.log("[Redis] Connected");
	} catch (error: unknown) {
		if (error instanceof Error)
			console.error("[Redis] initial connection failed:", error.message);
		throw error;
	}
}

export { redisClient, connectRedis };
