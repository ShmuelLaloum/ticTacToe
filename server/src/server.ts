import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import app from "./app";
import { connectDB } from "./config/db";
import { initSocket } from "./socket/socketHandler";
import { ClientToServerEvents, ServerToClientEvents } from "./types";

dotenv.config();

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const PORT = parseInt(process.env.PORT || "5000", 10);

const startServer = async () => {
  const isMongoConnected = await connectDB();
  
  initSocket(io, isMongoConnected);

  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
};

startServer();
