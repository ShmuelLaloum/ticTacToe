export type PlayerSymbol = "X" | "O";
export type CellValue = PlayerSymbol | null;
export type Board = CellValue[];

export type GameStatus = "waiting" | "playing" | "finished";

export interface Player {
  id: string;         
  symbol: PlayerSymbol;
  username: string;
}

export interface GameState {
  roomCode: string;
  board: Board;
  currentTurn: PlayerSymbol;
  players: Player[];
  status: GameStatus;
  winner: PlayerSymbol | "draw" | null;
  winningLine: number[] | null;
}

export interface RoomCreatePayload {
  username: string;
}

export interface RoomJoinPayload {
  roomCode: string;
  username: string;
}

export interface GameMovePayload {
  roomCode: string;
  index: number;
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

export interface ClientToServerEvents {
  "room:create": (payload: RoomCreatePayload) => void;
  "room:join": (payload: RoomJoinPayload) => void;
  "game:move": (payload: GameMovePayload) => void;
}

export interface ServerToClientEvents {
  "room:created": (payload: RoomCreatedPayload) => void;
  "room:joined": (payload: RoomJoinedPayload) => void;
  "game:update": (payload: GameUpdatePayload) => void;
  "game:finished": (payload: GameFinishedPayload) => void;
  "player:disconnected": (payload: PlayerDisconnectedPayload) => void;
  "error": (payload: ErrorPayload) => void;
}
