import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { v4 as uuidv4 } from "uuid";
import { useApp } from "../../context/AppContext";
import { IconUsers, IconX, IconArrowRight } from "./Icons";
import "./Modals.css";

function extractRoomId(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/\/editor\/([^/?#]+)/i);
  if (match && match[1]) return match[1];
  return trimmed
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-_]/g, "");
}

function JoinRoomModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const { user, updateUser, ensureProjectForRoom } = useApp();

  const [roomInput, setRoomInput] = useState("");
  const [displayName, setDisplayName] = useState(user?.name || "");

  if (!isOpen) return null;

  const handleJoin = (e) => {
    e.preventDefault();
    const roomId = extractRoomId(roomInput);
    if (!roomId) {
      toast.error("Please enter a valid Room ID or invite link");
      return;
    }

    if (displayName.trim() && displayName.trim() !== user?.name) {
      updateUser({ name: displayName.trim() });
    }

    ensureProjectForRoom(roomId);
    toast.success(`Joining room "${roomId}"`);
    onClose();
    navigate(`/editor/${roomId}`);
  };

  const handleGenerateRandom = () => {
    setRoomInput(`sync-${uuidv4().slice(0, 6)}`);
  };

  return (
    <div className="ds-modal-backdrop" onClick={onClose}>
      <div
        className="ds-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-room-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ds-modal-header">
          <div className="ds-modal-title-wrap">
            <div className="ds-modal-icon">
              <IconUsers size={16} />
            </div>
            <h3 id="join-room-title">Join Collaborative Room</h3>
          </div>
          <button type="button" className="ds-modal-close" onClick={onClose} aria-label="Close">
            <IconX size={16} />
          </button>
        </div>

        <form onSubmit={handleJoin}>
          <div className="ds-modal-body">
            <p className="ds-modal-desc">
              Paste a teammate&apos;s Room ID or invite URL to open their workspace together.
            </p>

            <div className="ds-field">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 7 }}>
                <label htmlFor="join-room-id" style={{ marginBottom: 0 }}>
                  Room ID or Invite URL
                </label>
                <button
                  type="button"
                  onClick={handleGenerateRandom}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "var(--accent)",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  Generate room code
                </button>
              </div>
              <input
                id="join-room-id"
                type="text"
                placeholder="e.g. devsync-core or http://localhost:3000/editor/abc123"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="ds-field" style={{ marginBottom: 0 }}>
              <label htmlFor="join-display-name">Display Name</label>
              <input
                id="join-display-name"
                type="text"
                placeholder="How teammates see you"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="ds-modal-footer">
            <button type="button" className="ds-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ds-btn-primary">
              Enter Workspace
              <IconArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default JoinRoomModal;
