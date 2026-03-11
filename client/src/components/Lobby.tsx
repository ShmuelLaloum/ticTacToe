import React, { useState } from "react";
import { socket, connectSocket } from "../socket";
import { useGameStore } from "../store/gameStore";
import "./Lobby.css";

const Lobby: React.FC = () => {
  const [joinCode, setJoinCode] = useState("");
  const { username, setUsername, isLoading, error } = useGameStore();

  const handleCreateRoom = () => {
    if (!username.trim()) return;
    connectSocket();
    useGameStore.getState().setLoading(true);
    useGameStore.getState().setError(null);
    socket.emit("room:create", { username: username.trim() });
  };

  const handleJoinRoom = () => {
    if (!username.trim() || !joinCode.trim()) return;
    connectSocket();
    useGameStore.getState().setLoading(true);
    useGameStore.getState().setError(null);
    socket.emit("room:join", {
      roomCode: joinCode.trim().toUpperCase(),
      username: username.trim(),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: "create" | "join") => {
    if (e.key === "Enter") {
      if (action === "create") handleCreateRoom();
      else handleJoinRoom();
    }
  };

  return (
    <div className="lobby">
      <div className="lobby__card">
        <div className="lobby__header">
          <div className="lobby__icon">🎮</div>
          <h1 className="lobby__title">איקס עיגול</h1>
          <p className="lobby__subtitle">משחק אונליין בזמן אמת</p>
        </div>

        <div className="lobby__form">
          <div className="lobby__field">
            <label className="lobby__label" htmlFor="username">
              שם השחקן
            </label>
            <input
              id="username"
              className="lobby__input"
              type="text"
              placeholder="הכנס את שמך..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, "create")}
              maxLength={20}
              autoFocus
            />
          </div>

          <div className="lobby__divider">
            <span>בחר פעולה</span>
          </div>

          <button
            className="lobby__btn lobby__btn--create"
            onClick={handleCreateRoom}
            disabled={!username.trim() || isLoading}
          >
            {isLoading ? (
              <span className="lobby__spinner" />
            ) : (
              <>
                <span className="lobby__btn-icon">🏠</span>
                צור חדר חדש
              </>
            )}
          </button>

          <div className="lobby__or">
            <span>או</span>
          </div>

          <div className="lobby__join-group">
            <input
              className="lobby__input lobby__input--code"
              type="text"
              placeholder="קוד"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => handleKeyDown(e, "join")}
              maxLength={5}
            />
            <button
              className="lobby__btn lobby__btn--join"
              onClick={handleJoinRoom}
              disabled={!username.trim() || !joinCode.trim() || isLoading}
            >
              {isLoading ? (
                <span className="lobby__spinner" />
              ) : (
                <>
                  <span className="lobby__btn-icon">🚪</span>
                  הצטרף
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="lobby__error">
            <span className="lobby__error-icon">⚠️</span>
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Lobby;
