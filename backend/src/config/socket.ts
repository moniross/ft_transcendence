import type { Application } from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

let server;
const options = {
  connectionStateRecovery: {
    maxDisconnectionDuration: 5 * 60 * 1000, // 5min
    skipMiddlewares: false
  },
  cors: {
    origin: ["http://localhost:5173"], // will be changed later. get values from env
    credentials: true, // withCredentials option needed in frontend
  },
  pingInterval: 30000,
  pingTimeout: 50000,
};

export function initSocket(app: Application) {
  server = createServer(app);
  const io = new Server(server, options);

  io.on("connection", (socket) => {
    socket.on("disconnect", (reason) => {
      console.log(`${socket} disconnected because: ${reason}`)
    })
  })
}
