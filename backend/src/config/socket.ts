import { type Server } from "node:http";
import { Server as IOServer } from "socket.io";
import { authenticateSocketUser } from "../middleware/authMiddleware.js";
import { prisma } from "../config/prisma.js";
import type { NotificationDTO } from "../types/notification.types.js";

let io: IOServer | undefined;

const options = {
	connectionStateRecovery: {
		maxDisconnectionDuration: 5 * 60 * 1000, // 5min
		skipMiddlewares: false,
	},
	cors: {
		origin: process.env.FRONTEND_URL || "https://localhost:8443",
		credentials: true, // withCredentials option needed in frontend
		methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
		allowedHeaders: ["Content-Type", "Authorization"],
	},
	pingInterval: 30000,
	pingTimeout: 50000,
};

export function initSocket(server: Server) {
	io = new IOServer(server, options);

	io.use(authenticateSocketUser);

	io.on("connection", async (socket) => {
		await socket.join(`user:${socket.data.userId}`);

		try {
			const unreadCount = await prisma.notifications.count({
				where: {
					user_id: socket.data.userId,
					is_read: false,
				},
			});
			socket.emit("notification:sync", { unreadCount });
		} catch (error) {
			console.error(`[socket] failed to sync notifications: ${error}`);
		}
		socket.on("disconnect", (reason) => {
			console.log(`${socket} disconnected because: ${reason}`);
		});
	});
	return io;
}

export function getIo() {
	return io;
}

export function emitToUser(userId: string, event: string, payload?: unknown) {
	if (!io) {
		console.error("io is not initialized");
		return false;
	}
	io.to(`user:${userId}`).emit(event, payload);
	return true;
}

export function emitNotification(userId: string, notification: NotificationDTO) {
	return emitToUser(userId, "notification:new", notification);
}

export function disconnectUser(userId: string) {
	io?.in(`user:${userId}`).disconnectSockets(true);
}
