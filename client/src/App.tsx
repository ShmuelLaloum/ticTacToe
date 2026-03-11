import React, { useEffect } from "react";
import { socket, disconnectSocket } from "./socket";
import { useGameStore } from "./store/gameStore";
import Lobby from "./components/Lobby";
import Board from "./components/Board";
import GameStatus from "./components/GameStatus";
import type {
  RoomCreatedPayload,
  RoomJoinedPayload,
  GameUpdatePayload,
  GameFinishedPayload,
  ErrorPayload,
  PlayerDisconnectedPayload,
} from "./types";
import "./App.css";

const App: React.FC = () => {
  const {
    roomCode,
    board,
    currentTurn,
    mySymbol,
    status,
    winningLine,
    setConnected,
    setRoomCode,
    setMySymbol,
    updateGame,
    setFinished,
    setError,
    setDisconnectMessage,
    resetGame,
  } = useGameStore();

  useEffect(() => {
    socket.on("connect", () => {
      setConnected(true);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("room:created", (payload: RoomCreatedPayload) => {
      setRoomCode(payload.roomCode);
      setMySymbol(payload.symbol);
    });

    socket.on("room:joined", (payload: RoomJoinedPayload) => {
      setRoomCode(payload.roomCode);
      setMySymbol(payload.symbol);
    });

    socket.on("game:update", (payload: GameUpdatePayload) => {
      updateGame(payload);
    });

    socket.on("game:finished", (payload: GameFinishedPayload) => {
      setFinished(payload.winner, payload.winningLine);
    });

    socket.on("error", (payload: ErrorPayload) => {
      setError(payload.message);
    });

    socket.on("player:disconnected", (payload: PlayerDisconnectedPayload) => {
      setDisconnectMessage(payload.message);
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("room:created");
      socket.off("room:joined");
      socket.off("game:update");
      socket.off("game:finished");
      socket.off("error");
      socket.off("player:disconnected");
      disconnectSocket();
    };
  }, []);

  const handleCellClick = (index: number) => {
    if (!roomCode || status !== "playing" || currentTurn !== mySymbol) return;
    if (board[index] !== null) return;

    socket.emit("game:move", { roomCode, index });
  };

  const handlePlayAgain = () => {
    disconnectSocket();
    resetGame();
  };

  const handleCopyCode = () => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode);
    }
  };

  if (!roomCode) {
    return <Lobby />;
  }

  return (
    <div className="game">
      <div className="game__container">
        <header className="game__header">
          <h1 className="game__title">איקס עיגול</h1>
        </header>

        <GameStatus />

        {status === "waiting" && (
          <button className="game__copy-btn" onClick={handleCopyCode}>
            📋 העתק קוד חדר
          </button>
        )}

        <Board
          board={board}
          onCellClick={handleCellClick}
          disabled={status !== "playing"}
          winningLine={winningLine}
          mySymbol={mySymbol}
          currentTurn={currentTurn}
        />

        {status === "finished" && (
          <button className="game__play-again" onClick={handlePlayAgain}>
            🔄 משחק חדש
          </button>
        )}
      </div>

      <div className="game__bg-orb game__bg-orb--1" />
      <div className="game__bg-orb game__bg-orb--2" />
      <div className="game__bg-orb game__bg-orb--3" />
    </div>
  );
};

export default App;
