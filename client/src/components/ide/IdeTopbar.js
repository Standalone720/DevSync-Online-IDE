import React from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  BrandLogo,
  IconCopy,
  IconMic,
  IconPanelRight,
  IconPlay,
  IconSave,
  IconShare,
  IconSparkles,
  IconTerminal,
} from "../common/Icons";

function IdeTopbar({
  roomId,
  projectName,
  saveStatus,
  isRunning,
  collaborators,
  voiceJoined,
  micMuted,
  rightPanelOpen,
  rightTab,
  terminalOpen,
  userInitials,
  onSave,
  onRun,
  onToggleVoiceMic,
  onToggleRightTab,
  onToggleTerminal,
  onOpenShare,
}) {
  const handleCopyRoomId = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(roomId).catch(() => {});
    }
    toast.success(`Copied Room ID: ${roomId}`);
  };

  return (
    <header className="ide-topbar">
      <div className="ide-topbar-left">
        <Link to="/dashboard" className="ide-brand-link" title="Back to Dashboard">
          <BrandLogo size={26} />
          <span>DevSync</span>
        </Link>

        <span className="ide-sep" />

        <div className="ide-room-meta">
          <span className="ide-project-name">{projectName}</span>
          <button
            type="button"
            className="ide-room-chip"
            onClick={handleCopyRoomId}
            title="Copy room ID"
          >
            <span className="ide-room-dot" />
            <span>{roomId}</span>
            <IconCopy size={11} />
          </button>
        </div>
      </div>

      <div className="ide-topbar-center">
        <span className={`ide-save-badge ${saveStatus.toLowerCase().replace(/[^a-z]/g, "")}`}>
          <span className="save-indicator-dot" />
          {saveStatus}
        </span>

        <button type="button" className="ide-btn-subtle" onClick={onSave} title="Save (Cmd/Ctrl+S)">
          <IconSave size={14} />
          <span>Save</span>
        </button>

        <button
          type="button"
          className={`ide-btn-run ${isRunning ? "running" : ""}`}
          onClick={onRun}
          disabled={isRunning}
        >
          {isRunning ? <span className="ide-spinner" /> : <IconPlay size={12} />}
          <span>{isRunning ? "Running..." : "Run"}</span>
        </button>
      </div>

      <div className="ide-topbar-right">
        <div className="ide-avatar-stack" onClick={onOpenShare} title="View active collaborators">
          <span className="ide-collab-av self" style={{ background: "#38bdf8", color: "#050911" }}>
            {userInitials}
          </span>
          {collaborators.slice(0, 3).map((c) => (
            <span
              key={c.id}
              className="ide-collab-av"
              style={{ background: c.color, color: "#050911" }}
              title={`${c.name} (${c.activeFile})`}
            >
              {c.initials}
            </span>
          ))}
        </div>

        <button type="button" className="ide-btn-share" onClick={onOpenShare}>
          <IconShare size={13} />
          <span>Share</span>
        </button>

        <button
          type="button"
          className={`ide-icon-toggle ${voiceJoined && !micMuted ? "active-green" : ""}`}
          onClick={onToggleVoiceMic}
          title={voiceJoined ? (micMuted ? "Unmute mic" : "Mute mic") : "Join voice huddle"}
        >
          <IconMic size={14} off={voiceJoined ? micMuted : false} />
        </button>

        <button
          type="button"
          className={`ide-icon-toggle ${terminalOpen ? "active" : ""}`}
          onClick={onToggleTerminal}
          title="Toggle bottom dock"
        >
          <IconTerminal size={14} />
        </button>

        <button
          type="button"
          className={`ide-ai-toggle ${rightPanelOpen && rightTab === "ai" ? "active" : ""}`}
          onClick={() => onToggleRightTab("ai")}
        >
          <IconSparkles size={13} />
          <span>AI</span>
        </button>

        <button
          type="button"
          className={`ide-icon-toggle ${rightPanelOpen ? "active" : ""}`}
          onClick={() => onToggleRightTab(rightTab)}
          title="Toggle collaboration panel"
        >
          <IconPanelRight size={14} />
        </button>
      </div>
    </header>
  );
}

export default IdeTopbar;
