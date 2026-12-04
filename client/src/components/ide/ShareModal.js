import React, { useState } from "react";
import toast from "react-hot-toast";
import { IconCheck, IconCopy, IconLock, IconPlus, IconUsers, IconX } from "../common/Icons";
import "../common/Modals.css";

function ShareModal({ isOpen, roomId, collaborators, onAddDemoPeer, onClose }) {
  const [permission, setPermission] = useState("edit");
  const [copied, setCopied] = useState(false);
  const [peerName, setPeerName] = useState("");

  if (!isOpen) return null;

  const inviteUrl = `${window.location.origin}/editor/${roomId}`;

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(inviteUrl).catch(() => {});
    }
    setCopied(true);
    toast.success("Invite link copied to clipboard");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleInviteDemo = (e) => {
    e.preventDefault();
    if (!peerName.trim()) return;
    onAddDemoPeer(peerName.trim(), permission === "edit" ? "Editor" : "Viewer");
    setPeerName("");
    toast.success(`Added ${peerName.trim()} to room preview`);
  };

  return (
    <div className="ds-modal-backdrop" onClick={onClose}>
      <div
        className="ds-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Share workspace room"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ds-modal-header">
          <div className="ds-modal-title-wrap">
            <div className="ds-modal-icon">
              <IconUsers size={16} />
            </div>
            <h3>Share Workspace Room</h3>
          </div>
          <button type="button" className="ds-modal-close" onClick={onClose} aria-label="Close">
            <IconX size={16} />
          </button>
        </div>

        <div className="ds-modal-body">
          <p className="ds-modal-desc">
            Share this room URL so teammates can open <code>{roomId}</code> together.
          </p>

          <div className="ds-field">
            <label htmlFor="share-url-input">Room Invite Link</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input id="share-url-input" type="text" value={inviteUrl} readOnly />
              <button
                type="button"
                className="ds-btn-primary"
                style={{ flexShrink: 0 }}
                onClick={handleCopy}
              >
                {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="ds-field">
            <label htmlFor="share-perm">Default Link Access</label>
            <select
              id="share-perm"
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
            >
              <option value="edit">Can Edit Code &amp; Files</option>
              <option value="view">Read Only</option>
            </select>
          </div>

          <form onSubmit={handleInviteDemo} className="ds-field" style={{ marginBottom: 14 }}>
            <label htmlFor="add-peer-input">Preview Collaborator Presence</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                id="add-peer-input"
                type="text"
                placeholder="Simulate teammate name (e.g. Jordan)"
                value={peerName}
                onChange={(e) => setPeerName(e.target.value)}
              />
              <button type="submit" className="ds-btn-ghost" style={{ flexShrink: 0 }}>
                <IconPlus size={14} /> Add
              </button>
            </div>
          </form>

          <div
            style={{
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-sm)",
              padding: 10,
              background: "var(--bg-surface)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11.5,
                color: "var(--text-muted)",
                marginBottom: 8,
              }}
            >
              <IconLock size={12} />
              <span>Active in room ({collaborators.length + 1})</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {collaborators.map((c) => (
                <span
                  key={c.id}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 9px",
                    borderRadius: 999,
                    background: "var(--bg-elevated)",
                    fontSize: 12,
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: c.color,
                    }}
                  />
                  {c.name} ({c.role})
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="ds-modal-footer">
          <button type="button" className="ds-btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export default ShareModal;
