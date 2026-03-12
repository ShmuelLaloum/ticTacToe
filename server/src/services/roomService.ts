import { GameState } from "../types";

const rooms = new Map<string, GameState>();

export const roomService = {
  getRoom: (roomCode: string) => rooms.get(roomCode),
  setRoom: (roomCode: string, game: GameState) => rooms.set(roomCode, game),
  deleteRoom: (roomCode: string) => rooms.delete(roomCode),
  getAllRooms: () => rooms.entries(),
  hasRoom: (roomCode: string) => rooms.has(roomCode),
};
