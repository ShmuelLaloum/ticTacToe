import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import { createEmptyBoard, isValidMove, checkWinner, isDraw, generateRoomCode } from "./game.ts";
import { GameModel } from "./models/Game.ts";
import type {
  GameState,
  ClientToServerEvents,
  ServerToClientEvents,
  RoomCreatePayload,
  RoomJoinPayload,
  GameMovePayload,
} from "./types.ts";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

const rooms = new Map<string, GameState>();

let isMongoConnected = false;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/tic-tac-toe";

mongoose
  .connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    isMongoConnected = true;
    console.log("✅ Connected to MongoDB");
  })
  .catch((err) => {
    isMongoConnected = false;
    console.warn("⚠️ MongoDB not available — running without database (in-memory only).");
    console.warn("   Reason:", err.message);
  });

async function saveGameToDB(game: GameState): Promise<void> {
  if (!isMongoConnected) return; 
  try {
    await GameModel.findOneAndUpdate(
      { roomCode: game.roomCode },
      {
        board: game.board,
        currentTurn: game.currentTurn,
        players: game.players,
        status: game.status,
        winner: game.winner,
        winningLine: game.winningLine,
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.error("Error saving game to DB:", err);
  }
}

app.get("/", (_req, res) => {
  res.send("Tic Tac Toe Server is running 🎮");
});

io.on("connection", (socket) => {
  console.log(`🔌 Player connected: ${socket.id}`);

  socket.on("room:create", async (payload: RoomCreatePayload) => {
    const { username } = payload;

    let roomCode = generateRoomCode();
    while (rooms.has(roomCode)) {
      roomCode = generateRoomCode();
    }

    const game: GameState = {
      roomCode,
      board: createEmptyBoard(),
      currentTurn: "X",
      players: [{ id: socket.id, symbol: "X", username }],
      status: "waiting",
      winner: null,
      winningLine: null,
    };

    rooms.set(roomCode, game);
    await socket.join(roomCode);

    await saveGameToDB(game);

    socket.emit("room:created", { roomCode, symbol: "X" });

    io.to(roomCode).emit("game:update", {
      board: game.board,
      currentTurn: game.currentTurn,
      players: game.players,
      status: game.status,
    });

    console.log(`🏠 Room ${roomCode} created by ${username}`);
  });

  socket.on("room:join", async (payload: RoomJoinPayload) => {
    const { roomCode, username } = payload;
    const game = rooms.get(roomCode);

    if (!game) {
      socket.emit("error", { message: "החדר לא נמצא. בדוק את הקוד ונסה שנית." });
      return;
    }

    if (game.players.length >= 2) {
      socket.emit("error", { message: "החדר מלא! לא ניתן להצטרף." });
      return;
    }

    if (game.status === "finished") {
      socket.emit("error", { message: "המשחק בחדר הזה כבר הסתיים." });
      return;
    }

    game.players.push({ id: socket.id, symbol: "O", username });
    game.status = "playing";

    await socket.join(roomCode);
    await saveGameToDB(game);

    socket.emit("room:joined", { roomCode, symbol: "O" });

    io.to(roomCode).emit("game:update", {
      board: game.board,
      currentTurn: game.currentTurn,
      players: game.players,
      status: game.status,
    });

    console.log(`👤 ${username} joined room ${roomCode}`);
  });

  socket.on("game:move", async (payload: GameMovePayload) => {
    const { roomCode, index } = payload;
    const game = rooms.get(roomCode);

    if (!game) {
      socket.emit("error", { message: "החדר לא נמצא." });
      return;
    }

    if (game.status !== "playing") {
      socket.emit("error", { message: "המשחק לא פעיל כרגע." });
      return;
    }

    const player = game.players.find((p) => p.id === socket.id);
    if (!player) {
      socket.emit("error", { message: "אינך שחקן בחדר הזה." });
      return;
    }

    if (player.symbol !== game.currentTurn) {
      socket.emit("error", { message: "זה לא התור שלך!" });
      return;
    }

    if (!isValidMove(game.board, index)) {
      socket.emit("error", { message: "המהלך לא חוקי. המשבצת כבר תפוסה." });
      return;
    }

    game.board[index] = player.symbol;

    const { winner, line } = checkWinner(game.board);

    if (winner) {
      game.status = "finished";
      game.winner = winner;
      game.winningLine = line;

      await saveGameToDB(game);

      io.to(roomCode).emit("game:update", {
        board: game.board,
        currentTurn: game.currentTurn,
        players: game.players,
        status: game.status,
      });

      io.to(roomCode).emit("game:finished", {
        winner,
        board: game.board,
        winningLine: line,
      });

      console.log(`🏆 Game ${roomCode}: ${winner} wins!`);
      return;
    }

    if (isDraw(game.board)) {
      game.status = "finished";
      game.winner = "draw";
      game.winningLine = null;

      await saveGameToDB(game);

      io.to(roomCode).emit("game:update", {
        board: game.board,
        currentTurn: game.currentTurn,
        players: game.players,
        status: game.status,
      });

      io.to(roomCode).emit("game:finished", {
        winner: "draw",
        board: game.board,
        winningLine: null,
      });

      console.log(`🤝 Game ${roomCode}: Draw!`);
      return;
    }

    game.currentTurn = game.currentTurn === "X" ? "O" : "X";

    await saveGameToDB(game);

    io.to(roomCode).emit("game:update", {
      board: game.board,
      currentTurn: game.currentTurn,
      players: game.players,
      status: game.status,
    });
  });

  socket.on("disconnect", async () => {
    console.log(`❌ Player disconnected: ${socket.id}`);

    for (const [roomCode, game] of rooms.entries()) {
      const playerIndex = game.players.findIndex((p) => p.id === socket.id);

      if (playerIndex !== -1) {
        const disconnectedPlayer = game.players[playerIndex];

        if (game.status === "playing") {
          game.status = "finished";
          const otherPlayer = game.players.find((p) => p.id !== socket.id);
          game.winner = otherPlayer?.symbol || null;

          await saveGameToDB(game);

          io.to(roomCode).emit("player:disconnected", {
            message: `${disconnectedPlayer.username} התנתק מהמשחק. ${otherPlayer?.username || "השחקן השני"} ניצח!`,
          });

          io.to(roomCode).emit("game:finished", {
            winner: game.winner as "X" | "O" | "draw",
            board: game.board,
            winningLine: null,
          });
        } else if (game.status === "waiting") {
          rooms.delete(roomCode);
          await GameModel.deleteOne({ roomCode });
        }

        if (game.status === "finished") {
          setTimeout(() => {
            rooms.delete(roomCode);
          }, 60000); 
        }

        break;
      }
    }
  });
});

const PORT = parseInt(process.env.PORT || "5000", 10);

httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});