import React from "react";
import { useGameStore } from "../store/gameStore";
import "./GameStatus.css";

const GameStatus: React.FC = () => {
  const {
    status,
    currentTurn,
    mySymbol,
    players,
    winner,
    roomCode,
    disconnectMessage,
  } = useGameStore();

  const myPlayer = players.find((p) => p.symbol === mySymbol);
  const opponent = players.find((p) => p.symbol !== mySymbol);

  const renderStatus = () => {
    if (disconnectMessage) {
      return (
        <div className="game-status__message game-status__message--disconnect">
          <span className="game-status__emoji">😔</span>
          <span>{disconnectMessage}</span>
        </div>
      );
    }

    if (status === "waiting") {
      return (
        <div className="game-status__message game-status__message--waiting">
          <span className="game-status__emoji">⏳</span>
          <span>ממתין לשחקן נוסף...</span>
        </div>
      );
    }

    if (status === "finished" && winner) {
      if (winner === "draw") {
        return (
          <div className="game-status__message game-status__message--draw">
            <span className="game-status__emoji">🤝</span>
            <span>תיקו!</span>
          </div>
        );
      }

      const isWinner = winner === mySymbol;
      return (
        <div className={`game-status__message game-status__message--${isWinner ? "win" : "lose"}`}>
          <span className="game-status__emoji">{isWinner ? "🏆" : "😢"}</span>
          <span>{isWinner ? "ניצחת! 🎉" : "הפסדת..."}</span>
        </div>
      );
    }

    if (status === "playing") {
      const isMyTurn = currentTurn === mySymbol;
      return (
        <div className={`game-status__message game-status__message--${isMyTurn ? "my-turn" : "their-turn"}`}>
          <span className="game-status__emoji">{isMyTurn ? "👉" : "⏳"}</span>
          <span>{isMyTurn ? "התור שלך!" : `התור של ${opponent?.username || "היריב"}...`}</span>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="game-status">
      {roomCode && (
        <div className="game-status__room">
          <span className="game-status__room-label">קוד חדר:</span>
          <span className="game-status__room-code">{roomCode}</span>
        </div>
      )}

      <div className="game-status__players">
        <div className={`game-status__player ${mySymbol === "X" ? "game-status__player--x" : "game-status__player--o"}`}>
          <span className="game-status__player-symbol">{mySymbol || "?"}</span>
          <span className="game-status__player-name">{myPlayer?.username || "אתה"}</span>
          <span className="game-status__player-you">(אתה)</span>
        </div>
        <span className="game-status__vs">VS</span>
        <div className={`game-status__player ${mySymbol === "X" ? "game-status__player--o" : "game-status__player--x"}`}>
          <span className="game-status__player-symbol">{mySymbol === "X" ? "O" : "X"}</span>
          <span className="game-status__player-name">{opponent?.username || "ממתין..."}</span>
        </div>
      </div>

      {renderStatus()}

      {status === "playing" && (
        <div className="game-status__turn-indicator">
          <span className={`game-status__turn-dot ${currentTurn === mySymbol ? "game-status__turn-dot--active" : ""}`} />
          <span>תור: {currentTurn}</span>
        </div>
      )}
    </div>
  );
};

export default GameStatus;
