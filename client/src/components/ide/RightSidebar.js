import React, { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import {
  IconCopy,
  IconHeadphones,
  IconMessage,
  IconMic,
  IconSend,
  IconSparkles,
  IconUsers,
  IconX,
} from "../common/Icons";

function buildContextualAiReply(promptText, activeFile, codeContent = "") {
  const lines = codeContent.split("\n");
  const lineCount = lines.length;
  const lower = promptText.toLowerCase();

  const fnMatches = codeContent.match(/(?:function\s+|const\s+|def\s+)([a-zA-Z0-9_]+)/g) || [];
  const fnList = fnMatches.slice(0, 5).map((s) => s.replace(/^(function|const|def)\s+/, ""));

  if (lower.includes("bug") || lower.includes("issue") || lower.includes("error")) {
    const todos = lines.filter((l) => l.includes("TODO") || l.includes("FIXME")).length;
    const logs = lines.filter((l) => l.includes("console.log")).length;
    return {
      text: `Reviewed **${activeFile}** (${lineCount} lines):\n• Found ${todos} TODO/FIXME comment(s) and ${logs} console.log call(s).\n• Recommendation: wrap async or I/O paths in try/catch blocks before connecting to the WebSocket server.`,
      snippet: `try {\n  // Guard collaborative handler\n} catch (error) {\n  console.error("Sync handler failed:", error);\n}`,
    };
  }

  if (lower.includes("test") || lower.includes("generate") || lower.includes("snippet")) {
    return {
      text: `Generated a clean helper snippet tailored for **${activeFile}**:`,
      snippet: `export function verifyWorkspaceHealth(roomId) {\n  if (!roomId) throw new Error("Missing roomId");\n  return { roomId, healthy: true, checkedAt: Date.now() };\n}`,
    };
  }

  if (lower.includes("optimi") || lower.includes("refactor") || lower.includes("clean")) {
    return {
      text: `Refactoring notes for **${activeFile}**:\n• Keep pure state transforms separate from Socket.IO side effects.\n• Debounce high-frequency editor change emissions (~150-300ms) when syncing across peers.`,
      snippet: null,
    };
  }

  const symbolSummary =
    fnList.length > 0 ? `Detected symbols: ${fnList.join(", ")}.` : "No top-level functions detected yet.";

  return {
    text: `Summary for **${activeFile}** (${lineCount} lines):\n${symbolSummary}\nAsk me to check for bugs, generate a helper, or add error handling. (Local preview assistant — connects to your AI backend in a later step.)`,
    snippet: null,
  };
}

function RightSidebar({
  isOpen,
  activeTab,
  activeFile,
  activeCode,
  userName,
  userInitials,
  collaborators,
  chatMessages,
  voiceJoined,
  micMuted,
  deafened,
  onSelectTab,
  onClose,
  onSendChat,
  onToggleVoiceJoin,
  onToggleMic,
  onToggleDeafen,
  onInsertSnippet,
  onSelectFile,
  onOpenShare,
}) {
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState([
    {
      id: "ai-welcome",
      role: "assistant",
      text: "Ask me about the active file in your editor — explain code, spot issues, or draft a helper snippet.",
      snippet: null,
    },
  ]);

  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef(null);
  const aiEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && activeTab === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isOpen, activeTab]);

  useEffect(() => {
    if (isOpen && activeTab === "ai") {
      aiEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMessages, isOpen, activeTab]);

  if (!isOpen) return null;

  const askAi = (questionText) => {
    const q = questionText.trim();
    if (!q) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: q };
    const reply = buildContextualAiReply(q, activeFile || "workspace", activeCode);
    const botMsg = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: reply.text,
      snippet: reply.snippet,
    };

    setAiMessages((prev) => [...prev, userMsg, botMsg]);
    setAiInput("");
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    onSendChat(chatInput.trim());
    setChatInput("");
  };

  return (
    <aside className="ide-right-sidebar">
      <div className="right-panel-header">
        <div className="right-tabs">
          <button
            type="button"
            className={`right-tab ${activeTab === "ai" ? "active" : ""}`}
            onClick={() => onSelectTab("ai")}
          >
            <IconSparkles size={13} />
            <span>AI Assistant</span>
          </button>
          <button
            type="button"
            className={`right-tab ${activeTab === "chat" ? "active" : ""}`}
            onClick={() => onSelectTab("chat")}
          >
            <IconMessage size={13} />
            <span>Team &amp; Chat</span>
          </button>
        </div>

        <button type="button" className="right-close-btn" onClick={onClose} aria-label="Close panel">
          <IconX size={14} />
        </button>
      </div>

      {activeTab === "ai" && (
        <div className="right-panel-body">
          <div className="ai-context-chip">
            Context: <code>{activeFile || "None"}</code>
          </div>

          <div className="ai-quick-chips">
            <button type="button" onClick={() => askAi(`Explain ${activeFile}`)}>
              Explain file
            </button>
            <button type="button" onClick={() => askAi(`Find bugs in ${activeFile}`)}>
              Find bugs
            </button>
            <button type="button" onClick={() => askAi(`Refactor tips for ${activeFile}`)}>
              Refactor
            </button>
            <button type="button" onClick={() => askAi(`Generate helper snippet`)}>
              Snippet
            </button>
          </div>

          <div className="ai-thread">
            {aiMessages.map((msg) => (
              <div key={msg.id} className={`ai-msg ${msg.role}`}>
                <div className="ai-msg-role">{msg.role === "user" ? userName : "DevSync AI"}</div>
                <div className="ai-msg-text">{msg.text}</div>
                {msg.snippet && (
                  <div className="ai-snippet-box">
                    <pre>
                      <code>{msg.snippet}</code>
                    </pre>
                    <div className="ai-snippet-actions">
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard?.writeText) {
                            navigator.clipboard.writeText(msg.snippet).catch(() => {});
                          }
                          toast.success("Copied snippet");
                        }}
                      >
                        <IconCopy size={11} /> Copy
                      </button>
                      <button type="button" onClick={() => onInsertSnippet(msg.snippet)}>
                        Insert at end
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <div ref={aiEndRef} />
          </div>

          <form
            className="right-composer"
            onSubmit={(e) => {
              e.preventDefault();
              askAi(aiInput);
            }}
          >
            <textarea
              rows={2}
              placeholder={`Ask about ${activeFile || "your code"}...`}
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  askAi(aiInput);
                }
              }}
            />
            <button type="submit" className="composer-send" aria-label="Send prompt">
              <IconSend size={13} />
            </button>
          </form>
        </div>
      )}

      {activeTab === "chat" && (
        <div className="right-panel-body">
          {/* Voice Huddle Card */}
          <div className="huddle-card">
            <div className="huddle-top">
              <div>
                <strong>Voice Huddle</strong>
                <small>{voiceJoined ? "Connected in local room preview" : "Audio channel idle"}</small>
              </div>
              <button
                type="button"
                className={`huddle-join-btn ${voiceJoined ? "leave" : ""}`}
                onClick={onToggleVoiceJoin}
              >
                {voiceJoined ? "Leave" : "Join"}
              </button>
            </div>

            {voiceJoined && (
              <div className="huddle-controls">
                <button
                  type="button"
                  className={!micMuted ? "active" : ""}
                  onClick={onToggleMic}
                >
                  <IconMic size={13} off={micMuted} />
                  <span>{micMuted ? "Muted" : "Mic On"}</span>
                </button>
                <button
                  type="button"
                  className={deafened ? "warn" : ""}
                  onClick={onToggleDeafen}
                >
                  <IconHeadphones size={13} />
                  <span>{deafened ? "Deafened" : "Audio On"}</span>
                </button>
              </div>
            )}
          </div>

          {/* Active Collaborators */}
          <div className="collab-section">
            <div className="collab-section-head">
              <span>COLLABORATORS ({collaborators.length + 1})</span>
              <button type="button" onClick={onOpenShare}>
                <IconUsers size={12} /> Invite
              </button>
            </div>

            <div className="collab-list">
              <div className="collab-item">
                <span className="collab-dot-av" style={{ background: "#38bdf8", color: "#050911" }}>
                  {userInitials}
                </span>
                <div className="collab-item-meta">
                  <strong>{userName} (You)</strong>
                  <small>Editing {activeFile}</small>
                </div>
                <span className="status-tag online">Host</span>
              </div>

              {collaborators.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="collab-item clickable"
                  onClick={() => onSelectFile(c.activeFile)}
                  title={`Jump to ${c.activeFile}`}
                >
                  <span className="collab-dot-av" style={{ background: c.color, color: "#050911" }}>
                    {c.initials}
                  </span>
                  <div className="collab-item-meta">
                    <strong>{c.name}</strong>
                    <small>Viewing {c.activeFile}</small>
                  </div>
                  <span className={`status-tag ${c.status}`}>{c.role}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Room Chat */}
          <div className="chat-feed">
            {chatMessages.map((msg) =>
              msg.type === "system" ? (
                <div key={msg.id} className="chat-system-msg">
                  {msg.text}
                </div>
              ) : (
                <div key={msg.id} className="chat-bubble">
                  <div className="chat-bubble-head">
                    <span className="chat-author" style={{ color: msg.color || "var(--accent)" }}>
                      {msg.sender}
                    </span>
                    <span className="chat-time">{msg.time}</span>
                  </div>
                  <p>{msg.text}</p>
                </div>
              )
            )}
            <div ref={chatEndRef} />
          </div>

          <form className="right-composer" onSubmit={handleChatSubmit}>
            <textarea
              rows={2}
              placeholder="Message collaborators in room..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleChatSubmit(e);
                }
              }}
            />
            <button type="submit" className="composer-send" aria-label="Send message">
              <IconSend size={13} />
            </button>
          </form>
        </div>
      )}
    </aside>
  );
}

export default RightSidebar;
