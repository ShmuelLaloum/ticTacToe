import React from "react";
import type { Board as BoardType, PlayerSymbol } from "../types";
import "./Board.css";

interface BoardProps {
  board: BoardType;
  onCellClick: (index: number) => void;
  disabled: boolean;
  winningLine: number[] | null;
  mySymbol: PlayerSymbol | null;
  currentTurn: PlayerSymbol;
}

const Board: React.FC<BoardProps> = ({
  board,
  onCellClick,
  disabled,
  winningLine,
  mySymbol,
  currentTurn,
}) => {
  const isMyTurn = mySymbol === currentTurn;

  return (
    <div className={`board ${disabled || !isMyTurn ? "board--disabled" : ""}`}>
      {board.map((cell, index) => {
        const isWinningCell = winningLine?.includes(index) ?? false;
        const cellClass = [
          "board__cell",
          cell === "X" ? "board__cell--x" : "",
          cell === "O" ? "board__cell--o" : "",
          isWinningCell ? "board__cell--winning" : "",
          !cell && !disabled && isMyTurn ? "board__cell--clickable" : "",
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <button
            key={index}
            className={cellClass}
            onClick={() => onCellClick(index)}
            disabled={disabled || !!cell || !isMyTurn}
            aria-label={`Cell ${index + 1}: ${cell || "empty"}`}
          >
            {cell && (
              <span className="board__symbol">{cell}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default Board;
