import { type Server } from "node:http";
import { Server as IOServer } from "socket.io";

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
	const io = new IOServer(server, options);

	io.on("connection", (socket) => {
		socket.on("disconnect", (reason) => {
			console.log(`${socket} disconnected because: ${reason}`);
		});
	});
}
