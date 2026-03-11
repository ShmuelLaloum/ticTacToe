import { create } from "zustand";
import type {
  Board,
  PlayerSymbol,
  GameStatus,
  Player,
} from "../types";

interface GameStore {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;

  roomCode: string | null;
  mySymbol: PlayerSymbol | null;

  board: Board;
  currentTurn: PlayerSymbol;
  players: Player[];
  status: GameStatus;
  winner: PlayerSymbol | "draw" | null;
  winningLine: number[] | null;

  username: string;
  disconnectMessage: string | null;

  setConnected: (connected: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setRoomCode: (code: string) => void;
  setMySymbol: (symbol: PlayerSymbol) => void;
  setUsername: (username: string) => void;
  updateGame: (data: {
    board: Board;
    currentTurn: PlayerSymbol;
    players: Player[];
    status: GameStatus;
  }) => void;
  setFinished: (winner: PlayerSymbol | "draw", winningLine: number[] | null) => void;
  setDisconnectMessage: (message: string) => void;
  resetGame: () => void;
}

const initialState = {
  isConnected: false,
  isLoading: false,
  error: null,
  roomCode: null,
  mySymbol: null,
  board: Array(9).fill(null) as Board,
  currentTurn: "X" as PlayerSymbol,
  players: [],
  status: "waiting" as GameStatus,
  winner: null,
  winningLine: null,
  username: "",
  disconnectMessage: null,
};

export const useGameStore = create<GameStore>((set) => ({
  ...initialState,

  setConnected: (connected) => set({ isConnected: connected }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error, isLoading: false }),
  setRoomCode: (roomCode) => set({ roomCode }),
  setMySymbol: (mySymbol) => set({ mySymbol }),
  setUsername: (username) => set({ username }),

  updateGame: (data) =>
    set({
      board: data.board,
      currentTurn: data.currentTurn,
      players: data.players,
      status: data.status,
      isLoading: false,
      error: null,
    }),

  setFinished: (winner, winningLine) =>
    set({
      winner,
      winningLine,
      status: "finished",
    }),

  setDisconnectMessage: (disconnectMessage) =>
    set({ disconnectMessage, status: "finished" }),

  resetGame: () => set({ ...initialState }),
}));
