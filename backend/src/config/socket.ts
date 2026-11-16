import { type Server } from "node:http";
import { Server as IOServer } from "socket.io";
import { authenticateSocketUser } from "../middleware/authMiddleware.js";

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
		socket.on("disconnect", (reason) => {
			console.log(`${socket} disconnected because: ${reason}`);
		});
	});
	return io;
}

export function getIo() {
	return io;
}

export function emitNotification(userId: string, notification: unknown) {
	if (io) {
		io.to(`user:${userId}`).emit("notification:new", notification);
		return true;
	}
	console.error("io is not initialized");
	return false;
}
