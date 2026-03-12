import { Server, Socket } from "socket.io";
import { 
  ClientToServerEvents, 
  ServerToClientEvents, 
  GameState, 
  RoomCreatePayload, 
  RoomJoinPayload, 
  GameMovePayload 
} from "../types";
import { createEmptyBoard, isValidMove, checkWinner, isDraw } from "../game/gameLogic";
import { generateRoomCode } from "../utils/generateRoomCode";
import { roomService } from "../services/roomService";
import { gameService } from "../services/gameService";

export const initSocket = (io: Server<ClientToServerEvents, ServerToClientEvents>, isMongoConnected: boolean) => {
  io.on("connection", (socket: Socket) => {
    console.log(`🔌 Player connected: ${socket.id}`);

    socket.on("room:create", async (payload: RoomCreatePayload) => {
      const { username } = payload;

      let roomCode = generateRoomCode();
      while (roomService.hasRoom(roomCode)) {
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

      roomService.setRoom(roomCode, game);
      await socket.join(roomCode);

      await gameService.saveGameToDB(game, isMongoConnected);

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
      const game = roomService.getRoom(roomCode);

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
      await gameService.saveGameToDB(game, isMongoConnected);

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
      const game = roomService.getRoom(roomCode);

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

        await gameService.saveGameToDB(game, isMongoConnected);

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

        await gameService.saveGameToDB(game, isMongoConnected);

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

      await gameService.saveGameToDB(game, isMongoConnected);

      io.to(roomCode).emit("game:update", {
        board: game.board,
        currentTurn: game.currentTurn,
        players: game.players,
        status: game.status,
      });
    });

    socket.on("disconnect", async () => {
      console.log(`❌ Player disconnected: ${socket.id}`);

      for (const [roomCode, game] of roomService.getAllRooms()) {
        const playerIndex = game.players.findIndex((p) => p.id === socket.id);

        if (playerIndex !== -1) {
          const disconnectedPlayer = game.players[playerIndex];

          if (game.status === "playing") {
            game.status = "finished";
            const otherPlayer = game.players.find((p) => p.id !== socket.id);
            game.winner = otherPlayer?.symbol || null;

            await gameService.saveGameToDB(game, isMongoConnected);

            io.to(roomCode).emit("player:disconnected", {
              message: `${disconnectedPlayer.username} התנתק מהמשחק. ${otherPlayer?.username || "השחקן השני"} ניצח!`,
            });

            io.to(roomCode).emit("game:finished", {
              winner: game.winner as "X" | "O" | "draw",
              board: game.board,
              winningLine: null,
            });
          } else if (game.status === "waiting") {
            roomService.deleteRoom(roomCode);
            await gameService.deleteGameFromDB(roomCode, isMongoConnected);
          }

          if (game.status === "finished") {
            setTimeout(() => {
              roomService.deleteRoom(roomCode);
            }, 60000); 
          }

          break;
        }
      }
    });
  });
};
