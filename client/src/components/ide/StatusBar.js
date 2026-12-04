import React from "react";
import { IconGitBranch, IconTerminal } from "../common/Icons";
import { detectMonacoLanguage } from "./EditorWorkspace";

function StatusBar({
  roomId,
  activeFile,
  cursor,
  tabSize,
  problemsCount,
  terminalOpen,
  onToggleTerminal,
  onOpenProblems,
}) {
  const languageLabel = detectMonacoLanguage(activeFile || "").toUpperCase();

  return (
    <footer className="ide-statusbar">
      <div className="status-left">
        <span className="status-sync-pill" title="Standalone frontend mode — Socket.IO backend next">
          <span className="sync-dot" />
          Local Sync Mode
        </span>

        <span className="status-item">
          <IconGitBranch size={12} />
          main
        </span>

        <button type="button" className="status-btn" onClick={onOpenProblems}>
          {problemsCount} {problemsCount === 1 ? "hint" : "hints"}
        </button>

        <span className="status-item muted">room:{roomId}</span>
      </div>

      <div className="status-right">
        <span className="status-item">
          Ln {cursor.lineNumber}, Col {cursor.column}
        </span>
        <span className="status-item">Spaces: {tabSize}</span>
        <span className="status-item">{languageLabel}</span>
        <button type="button" className="status-btn" onClick={onToggleTerminal}>
          <IconTerminal size={12} />
          <span>{terminalOpen ? "Hide Dock" : "Open Dock"}</span>
        </button>
      </div>
    </footer>
  );
}

export default StatusBar;
