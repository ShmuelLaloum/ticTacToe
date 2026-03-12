import { GameModel } from "../models/Game";
import { GameState } from "../types";

export const gameService = {
  saveGameToDB: async (game: GameState, isMongoConnected: boolean): Promise<void> => {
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
  },

  deleteGameFromDB: async (roomCode: string, isMongoConnected: boolean): Promise<void> => {
    if (!isMongoConnected) return;
    try {
      await GameModel.deleteOne({ roomCode });
    } catch (err) {
      console.error("Error deleting game from DB:", err);
    }
  }
};
