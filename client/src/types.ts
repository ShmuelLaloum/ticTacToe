export type PlayerSymbol = "X" | "O";
export type CellValue = PlayerSymbol | null;
export type Board = CellValue[];

export type GameStatus = "waiting" | "playing" | "finished";

export interface Player {
  id: string;
  symbol: PlayerSymbol;
  username: string;
}

export interface GameUpdatePayload {
  board: Board;
  currentTurn: PlayerSymbol;
  players: Player[];
  status: GameStatus;
}

export interface GameFinishedPayload {
  winner: PlayerSymbol | "draw";
  board: Board;
  winningLine: number[] | null;
}

export interface RoomCreatedPayload {
  roomCode: string;
  symbol: PlayerSymbol;
}

export interface RoomJoinedPayload {
  roomCode: string;
  symbol: PlayerSymbol;
}

export interface ErrorPayload {
  message: string;
}

export interface PlayerDisconnectedPayload {
  message: string;
}
