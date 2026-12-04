import React, { useState, useRef, useEffect } from "react";
import { IconPlay, IconTerminal, IconX } from "../common/Icons";

function BottomPanel({
  isOpen,
  activeTab,
  expanded,
  roomId,
  userName,
  files,
  collaborators,
  outputLogs,
  previewHtml,
  problems,
  programInput,
  onProgramInputChange,
  onSelectTab,
  onToggleExpand,
  onClose,
  onOpenFile,
  onRunCode,
  onCreateFile,
  onDeleteFile,
  onClearOutput,
}) {
  const [cmdInput, setCmdInput] = useState("");
  const [history, setHistory] = useState([
    { type: "muted", text: `DevSync interactive shell attached to room "${roomId}". Type "help" for commands.` },
  ]);

  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [previewKey, setPreviewKey] = useState(0);

  const termEndRef = useRef(null);

  useEffect(() => {
    if (isOpen && activeTab === "terminal") {
      termEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [history, isOpen, activeTab]);

  if (!isOpen) return null;

  const appendLines = (lines) => {
    setHistory((prev) => [...prev, ...lines]);
  };

  const handleCommand = (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const nextIdx = historyIdx < cmdHistory.length - 1 ? historyIdx + 1 : historyIdx;
      setHistoryIdx(nextIdx);
      setCmdInput(cmdHistory[cmdHistory.length - 1 - nextIdx] || "");
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setCmdInput("");
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setCmdInput(cmdHistory[cmdHistory.length - 1 - nextIdx] || "");
      }
      return;
    }

    if (e.key !== "Enter") return;

    const raw = cmdInput.trim();
    setCmdInput("");
    setHistoryIdx(-1);

    if (!raw) return;
    setCmdHistory((prev) => [...prev, raw]);

    const [cmd, ...args] = raw.split(/\s+/);
    const argStr = args.join(" ");
    const out = [{ type: "cmd", text: `$ ${raw}` }];

    switch (cmd.toLowerCase()) {
      case "help":
        out.push(
          { type: "info", text: "Available commands:" },
          { type: "normal", text: "  ls              List workspace files" },
          { type: "normal", text: "  cat <file>      Print file contents" },
          { type: "normal", text: "  touch <file>    Create a new file" },
          { type: "normal", text: "  rm <file>       Delete a file" },
          { type: "normal", text: "  run             Execute active file / project" },
          { type: "normal", text: "  members         Show active room collaborators" },
          { type: "normal", text: "  room            Show room connection status" },
          { type: "normal", text: "  whoami          Print current user" },
          { type: "normal", text: "  pwd             Print workspace path" },
          { type: "normal", text: "  clear           Clear terminal history" }
        );
        break;
      case "clear":
        setHistory([]);
        return;
      case "ls":
        out.push({ type: "normal", text: Object.keys(files).sort().join("   ") });
        break;
      case "pwd":
        out.push({ type: "normal", text: `/workspaces/${roomId}` });
        break;
      case "whoami":
        out.push({ type: "normal", text: userName });
        break;
      case "room":
        out.push({
          type: "success",
          text: `Room "${roomId}" · Local workspace active (ready for Socket.IO server)`,
        });
        break;
      case "members":
        out.push({
          type: "normal",
          text: [`${userName} (You)`, ...collaborators.map((c) => `${c.name} [${c.role}]`)].join("\n"),
        });
        break;
      case "cat":
        if (!argStr || files[argStr] === undefined) {
          out.push({ type: "error", text: `cat: ${argStr || "(missing file)"}: No such file` });
        } else {
          out.push({ type: "normal", text: files[argStr] });
        }
        break;
      case "touch":
        if (!argStr) {
          out.push({ type: "error", text: "touch: missing file operand" });
        } else {
          onCreateFile(argStr);
          out.push({ type: "success", text: `Created ${argStr}` });
        }
        break;
      case "rm":
        if (!argStr || files[argStr] === undefined) {
          out.push({ type: "error", text: `rm: ${argStr || "(missing file)"}: No such file` });
        } else {
          onDeleteFile(argStr);
          out.push({ type: "muted", text: `Removed ${argStr}` });
        }
        break;
      case "echo":
        out.push({ type: "normal", text: argStr });
        break;
      case "run":
        appendLines(out);
        onRunCode();
        return;
      default:
        out.push({
          type: "error",
          text: `zsh: command not found: ${cmd}. Type "help" to list built-in commands.`,
        });
    }

    appendLines(out);
  };

  return (
    <section className={`ide-bottom-dock ${expanded ? "expanded" : ""}`}>
      <div className="bottom-dock-header">
        <div className="bottom-tabs">
          <button
            type="button"
            className={`bottom-tab ${activeTab === "terminal" ? "active" : ""}`}
            onClick={() => onSelectTab("terminal")}
          >
            <IconTerminal size={12} />
            TERMINAL
          </button>

          <button
            type="button"
            className={`ide-bottom-tab ${activeTab === "input" ? "active" : ""}`}
            onClick={() => onSelectTab("input")}
          >
            INPUT
          </button>
          <button
            type="button"
            className={`bottom-tab ${activeTab === "output" ? "active" : ""}`}
            onClick={() => onSelectTab("output")}
          >
            OUTPUT
            {outputLogs.length > 0 && <span className="tab-pill">{outputLogs.length}</span>}
          </button>
          <button
            type="button"
            className={`bottom-tab ${activeTab === "preview" ? "active" : ""}`}
            onClick={() => onSelectTab("preview")}
          >
            LIVE PREVIEW
          </button>
          <button
            type="button"
            className={`bottom-tab ${activeTab === "problems" ? "active" : ""}`}
            onClick={() => onSelectTab("problems")}
          >
            PROBLEMS
            {problems.length > 0 && <span className="tab-pill warn">{problems.length}</span>}
          </button>
        </div>

        <div className="bottom-dock-actions">
          {activeTab === "output" && (
            <button type="button" className="dock-mini-btn" onClick={onClearOutput}>
              Clear
            </button>
          )}
          {activeTab === "preview" && (
            <button
              type="button"
              className="dock-mini-btn"
              onClick={() => setPreviewKey((k) => k + 1)}
            >
              Reload
            </button>
          )}
          <button type="button" className="dock-mini-btn" onClick={onRunCode}>
            <IconPlay size={11} /> Run
          </button>
          <button
            type="button"
            className="dock-mini-btn"
            onClick={onToggleExpand}
            title={expanded ? "Restore height" : "Expand panel"}
          >
            {expanded ? "▾" : "▴"}
          </button>
          <button type="button" className="dock-icon-close" onClick={onClose} aria-label="Close panel">
            <IconX size={14} />
          </button>
        </div>
      </div>

      <div className="bottom-dock-body">
        {activeTab === "terminal" && (
          <div className="terminal-view">
            {history.map((line, i) => (
              <pre key={i} className={`term-line ${line.type}`}>
                {line.text}
              </pre>
            ))}

            <div className="terminal-prompt-row">
              <span className="term-prompt-prefix">{roomId} $</span>
              <input
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                onKeyDown={handleCommand}
                placeholder='Type a command (try "help", "ls", "run")...'
                autoComplete="off"
              />
            </div>
            <div ref={termEndRef} />
          </div>
        )}

        {activeTab === "input" && (
  <div className="ide-bottom-input">
    <div className="ide-bottom-input-header">
      <div>
        <div className="ide-bottom-input-title">Program Input</div>
        <div className="ide-bottom-input-subtitle">
          Input passed to stdin when your program runs.
        </div>
      </div>

      <button
        type="button"
        className="ide-bottom-input-clear"
        onClick={() => onProgramInputChange("")}
      >
        Clear
      </button>
    </div>

    <textarea
      value={programInput}
      onChange={(e) => onProgramInputChange(e.target.value)}
      placeholder={"Example:\n10\n20"}
      spellCheck={false}
      className="ide-bottom-input-editor"
    />
  </div>
)}

        {activeTab === "output" && (
          <div className="output-view">
            {outputLogs.length === 0 ? (
              <div className="dock-empty">
                Click <strong>Run</strong> in the top bar to execute JavaScript or inspect project output.
              </div>
            ) : (
              outputLogs.map((entry, idx) => (
                <div key={idx} className={`output-row ${entry.level}`}>
                  <span className="out-time">{entry.time}</span>
                  <pre>{entry.message}</pre>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "preview" && (
          <div className="live-preview-view">
            {previewHtml ? (
              <iframe
                key={previewKey}
                title="DevSync Live Web Preview"
                sandbox="allow-scripts"
                srcDoc={previewHtml}
              />
            ) : (
              <div className="dock-empty">
                No <code>index.html</code> found in this workspace. Create an HTML/CSS/JS project or add <code>index.html</code> to preview live UI.
              </div>
            )}
          </div>
        )}

        {activeTab === "problems" && (
          <div className="problems-view">
            {problems.length === 0 ? (
              <div className="dock-empty">No syntax or TODO hints detected across open workspace files.</div>
            ) : (
              problems.map((prob, i) => (
                <button
                  key={i}
                  type="button"
                  className="problem-row"
                  onClick={() => onOpenFile(prob.file)}
                >
                  <span className={`prob-badge ${prob.severity}`}>{prob.severity}</span>
                  <span className="prob-msg">{prob.message}</span>
                  <span className="prob-loc">
                    {prob.file}:{prob.line}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default BottomPanel;
