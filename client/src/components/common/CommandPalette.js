import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { IconSearch, IconPlus, IconUsers, IconCode } from "./Icons";
import "./Modals.css";

function CommandPalette({ isOpen, onClose, onOpenJoinModal }) {
  const navigate = useNavigate();
  const { projects } = useApp();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (isOpen) setQuery("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const matchedProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.language.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q)
  );

  const actions = [
    {
      id: "new-project",
      label: "Create New Project",
      meta: "Action",
      icon: <IconPlus size={15} />,
      onSelect: () => {
        onClose();
        navigate("/create-project");
      },
    },
    {
      id: "join-room",
      label: "Join Collaborative Room by ID",
      meta: "Action",
      icon: <IconUsers size={15} />,
      onSelect: () => {
        onClose();
        onOpenJoinModal();
      },
    },
  ].filter((a) => a.label.toLowerCase().includes(q));

  return (
    <div className="ds-modal-backdrop" onClick={onClose}>
      <div
        className="ds-modal ds-cmd-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ds-cmd-search">
          <IconSearch size={16} />
          <input
            type="text"
            placeholder="Jump to project, room, or action..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <kbd className="ds-cmd-kbd">ESC</kbd>
        </div>

        <div className="ds-cmd-list">
          {actions.length > 0 && (
            <>
              <div className="ds-cmd-group-label">Quick Actions</div>
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  className="ds-cmd-item"
                  onClick={action.onSelect}
                >
                  <span className="ds-cmd-item-left">
                    {action.icon}
                    <span>{action.label}</span>
                  </span>
                  <span className="ds-cmd-item-meta">{action.meta}</span>
                </button>
              ))}
            </>
          )}

          {matchedProjects.length > 0 && (
            <>
              <div className="ds-cmd-group-label">Workspaces</div>
              {matchedProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  className="ds-cmd-item"
                  onClick={() => {
                    onClose();
                    navigate(`/editor/${proj.id}`);
                  }}
                >
                  <span className="ds-cmd-item-left">
                    <IconCode size={15} />
                    <span>{proj.name}</span>
                  </span>
                  <span className="ds-cmd-item-meta">
                    {proj.language} · /{proj.id}
                  </span>
                </button>
              ))}
            </>
          )}

          {actions.length === 0 && matchedProjects.length === 0 && (
            <div className="ds-cmd-empty">No matching workspaces or commands found.</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
