import mongoose, { Schema, Document } from "mongoose";
import type { Board, PlayerSymbol, GameStatus, Player } from "../types.ts";

export interface IGameDocument extends Document {
  roomCode: string;
  board: Board;
  currentTurn: PlayerSymbol;
  players: Player[];
  status: GameStatus;
  winner: PlayerSymbol | "draw" | null;
  winningLine: number[] | null;
  createdAt: Date;
  updatedAt: Date;
}

const PlayerSchema = new Schema<Player>(
  {
    id: { type: String, required: true },
    symbol: { type: String, enum: ["X", "O"], required: true },
    username: { type: String, required: true },
  },
  { _id: false }
);

const GameSchema = new Schema<IGameDocument>(
  {
    roomCode: { type: String, required: true, unique: true, index: true },
    board: { type: [Schema.Types.Mixed], default: () => Array(9).fill(null) },
    currentTurn: { type: String, enum: ["X", "O"], default: "X" },
    players: { type: [PlayerSchema], default: [] },
    status: { type: String, enum: ["waiting", "playing", "finished"], default: "waiting" },
    winner: { type: String, default: null },
    winningLine: { type: [Number], default: null },
  },
  { timestamps: true }
);

export const GameModel = mongoose.model<IGameDocument>("Game", GameSchema);
