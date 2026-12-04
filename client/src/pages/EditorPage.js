import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import {
  SEED_COLLABORATORS,
  loadWorkspaceData,
  saveWorkspaceData,
  loadRoomChat,
  saveRoomChat,
} from "../services/storage";
import { socketClient } from "../services/socketClient";
import IdeTopbar from "../components/ide/IdeTopbar";
import FileExplorer from "../components/ide/FileExplorer";
import EditorWorkspace, {
  detectMonacoLanguage,
} from "../components/ide/EditorWorkspace";
import BottomPanel from "../components/ide/BottomPanel";
import RightSidebar from "../components/ide/RightSidebar";
import StatusBar from "../components/ide/StatusBar";
import ShareModal from "../components/ide/ShareModal";
import { FileBadge, IconSearch } from "../components/common/Icons";
import "./EditorPage.css";

function getTimeStamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function buildHtmlPreview(files) {
  const htmlKey = Object.keys(files).find((k) => k.endsWith("index.html"));
  if (!htmlKey) return null;

  let html = files[htmlKey] || "";
  const cssContent = Object.entries(files)
    .filter(([k]) => k.endsWith(".css"))
    .map(([, v]) => v)
    .join("\n");

  const jsContent = Object.entries(files)
    .filter(([k]) => k.endsWith(".js") && !k.endsWith("App.js") && !k.endsWith("server.js"))
    .map(([, v]) => v)
    .join("\n");

  // Strip local external links/scripts that point to workspace filenames and inline them safely
  html = html.replace(/<link[^>]+href=["'][^"']+\.css["'][^>]*>/gi, "");
  html = html.replace(/<script[^>]+src=["'][^"']+\.js["'][^>]*><\/script>/gi, "");

  const safeJsContent = jsContent.replace(/<\/script>/gi, "<\\/script>");
  const styleTag = cssContent ? `<style>${cssContent}</style>` : "";
  const scriptTag = safeJsContent ? `<script>${safeJsContent}</script>` : "";

  if (html.includes("</head>")) {
    html = html.replace("</head>", `${styleTag}</head>`);
  } else {
    html = `${styleTag}${html}`;
  }

  if (html.includes("</body>")) {
    html = html.replace("</body>", `${scriptTag}</body>`);
  } else {
    html = `${html}${scriptTag}`;
  }

  return html;
}

function scanProblems(files) {
  const issues = [];
  Object.entries(files).forEach(([file, content]) => {
    const lines = (content || "").split("\n");
    lines.forEach((line, idx) => {
      if (line.includes("TODO") || line.includes("FIXME")) {
        issues.push({
          file,
          line: idx + 1,
          severity: "info",
          message: line.trim(),
        });
      }
      if (/\bdebugger\b/.test(line)) {
        issues.push({
          file,
          line: idx + 1,
          severity: "warn",
          message: "Remove debugger statement before shipping",
        });
      }
    });
  });
  return issues;
}

function runJsInSandbox(code) {
  return new Promise((resolve) => {
    const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const logs = [];
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.style.display = "none";

    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      clearTimeout(timer);
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    const onMessage = (event) => {
      const data = event.data;
      if (!data || data.runId !== runId) return;

      if (data.type === "log") {
        logs.push({ level: data.level || "log", message: data.message, time: getTimeStamp() });
      } else if (data.type === "done") {
        cleanup();
        resolve(logs);
      }
    };

    const timer = setTimeout(() => {
      logs.push({
        level: "warn",
        message: "Execution timed out after 2.5s.",
        time: getTimeStamp(),
      });
      cleanup();
      resolve(logs);
    }, 2500);

    window.addEventListener("message", onMessage);

    const safeCode = code.replace(/<\/script>/gi, "<\\/script>");
    iframe.srcdoc = `<!doctype html><html><body><script>
      (function () {
        var id = ${JSON.stringify(runId)};
        function send(type, payload) {
          parent.postMessage(Object.assign({ runId: id, type: type }, payload), "*");
        }
        function fmt(args) {
          return Array.prototype.slice.call(args).map(function(a) {
            if (typeof a === "object" && a !== null) {
              try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
            }
            return String(a);
          }).join(" ");
        }
        console.log = function () { send("log", { level: "log", message: fmt(arguments) }); };
        console.warn = function () { send("log", { level: "warn", message: fmt(arguments) }); };
        console.error = function () { send("log", { level: "error", message: fmt(arguments) }); };
        window.onerror = function (msg) {
          send("log", { level: "error", message: String(msg) });
        };
        try {
          ${safeCode}
        } catch (err) {
          send("log", { level: "error", message: err && err.stack ? err.stack : String(err) });
        }
        send("done", {});
      })();
    </script></body></html>`;

    document.body.appendChild(iframe);
  });
}

function EditorPage() {
  const { roomId = "devsync-core" } = useParams();
  const { user, userInitials, prefs, updatePrefs, ensureProjectForRoom, touchProject } = useApp();

  const projectMeta = useMemo(() => ensureProjectForRoom(roomId), [ensureProjectForRoom, roomId]);
  const initialWorkspace = useMemo(
    () => loadWorkspaceData(roomId, projectMeta),
    [roomId, projectMeta]
  );

  const [files, setFiles] = useState(initialWorkspace.files);
  const [activeFile, setActiveFile] = useState(initialWorkspace.activeFile);
  const [openFiles, setOpenFiles] = useState(initialWorkspace.openFiles);
  const [dirtyFiles, setDirtyFiles] = useState({});
  const [saveStatus, setSaveStatus] = useState("Saved");

  const [collaborators, setCollaborators] = useState(SEED_COLLABORATORS);
  const [chatMessages, setChatMessages] = useState(() => loadRoomChat(roomId));

  const [terminalOpen, setTerminalOpen] = useState(true);
  const [bottomTab, setBottomTab] = useState("terminal");
  const [bottomExpanded, setBottomExpanded] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [outputLogs, setOutputLogs] = useState([]);
  const [programInput, setProgramInput] = useState("");

  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [rightTab, setRightTab] = useState("ai");

  const [voiceJoined, setVoiceJoined] = useState(false);
  const [micMuted, setMicMuted] = useState(true);
  const [deafened, setDeafened] = useState(false);

  const [shareOpen, setShareOpen] = useState(false);
  const [quickOpenVisible, setQuickOpenVisible] = useState(false);
  const [quickOpenQuery, setQuickOpenQuery] = useState("");
  const [cursor, setCursor] = useState({ lineNumber: 1, column: 1 });

  const editorRef = useRef(null);

  // Re-initialize when roomId changes
  useEffect(() => {
    const ws = loadWorkspaceData(roomId, projectMeta);
    setFiles(ws.files);
    setActiveFile(ws.activeFile);
    setOpenFiles(ws.openFiles);
    setDirtyFiles({});
    setSaveStatus("Saved");
    setChatMessages(loadRoomChat(roomId));
    setOutputLogs([]);
    socketClient.connect(roomId, user);
    return () => socketClient.disconnect();
  }, [roomId]); // eslint-disable-line react-hooks/exhaustive-deps

  const persistWorkspace = useCallback(
    (nextFiles = files, nextActive = activeFile, nextOpen = openFiles) => {
      setSaveStatus("Saving...");
      const ok = saveWorkspaceData(roomId, {
        files: nextFiles,
        activeFile: nextActive,
        openFiles: nextOpen,
      });
      if (ok) {
        touchProject(roomId);
        setDirtyFiles({});
        setSaveStatus("Saved");
      } else {
        setSaveStatus("Save failed");
      }
    },
    [files, activeFile, openFiles, roomId, touchProject]
  );

  // Auto-save debounce
  useEffect(() => {
    if (!prefs.autoSave) return;
    const timer = setTimeout(() => {
      persistWorkspace(files, activeFile, openFiles);
    }, 600);
    return () => clearTimeout(timer);
  }, [files, activeFile, openFiles, prefs.autoSave, persistWorkspace]);

  // Keyboard shortcuts: Cmd/Ctrl+S, Cmd/Ctrl+P, Ctrl+`
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        persistWorkspace();
        toast.success("Workspace saved");
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setQuickOpenQuery("");
        setQuickOpenVisible((prev) => !prev);
      } else if (e.ctrlKey && e.key === "`") {
        e.preventDefault();
        setTerminalOpen((prev) => !prev);
      } else if (e.key === "Escape" && quickOpenVisible) {
        setQuickOpenVisible(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [persistWorkspace, quickOpenVisible]);

  const handleSelectFile = useCallback(
    (filePath) => {
      if (files[filePath] === undefined) return;
      setActiveFile(filePath);
      setOpenFiles((prev) => (prev.includes(filePath) ? prev : [...prev, filePath]));
      setQuickOpenVisible(false);
    },
    [files]
  );

  const handleCloseFile = (filePath) => {
    if (openFiles.length <= 1) {
      toast("Keep at least one tab open");
      return;
    }
    const nextOpen = openFiles.filter((f) => f !== filePath);
    setOpenFiles(nextOpen);
    if (activeFile === filePath) {
      setActiveFile(nextOpen[nextOpen.length - 1]);
    }
  };

  const handleCodeChange = (filePath, nextValue) => {
    setFiles((prev) => ({
      ...prev,
      [filePath]: nextValue,
    }));
    setDirtyFiles((prev) => ({ ...prev, [filePath]: true }));
    setSaveStatus(prefs.autoSave ? "Saving..." : "Unsaved");
    socketClient.emitCodeChange(roomId, filePath, nextValue);
  };

  const handleCreateFile = (filePath) => {
    const normalized = filePath.trim().replace(/^\/+/, "");
    if (!normalized) return;
    if (files[normalized] !== undefined) {
      handleSelectFile(normalized);
      toast(`Opened existing ${normalized}`);
      return;
    }

    const templateContent = normalized.endsWith(".js")
      ? `// ${normalized}\nconsole.log("Loaded ${normalized}");\n`
      : normalized.endsWith(".py")
      ? `# ${normalized}\nprint("Loaded ${normalized}")\n`
      : normalized.endsWith(".css")
      ? `/* ${normalized} */\n`
      : `// ${normalized}\n`;

    setFiles((prev) => ({ ...prev, [normalized]: templateContent }));
    setOpenFiles((prev) => [...prev, normalized]);
    setActiveFile(normalized);
    toast.success(`Created ${normalized}`);
  };

  const handleRenameFile = (oldPath, newPath) => {
    if (files[newPath] !== undefined) {
      toast.error(`"${newPath}" already exists`);
      return;
    }
    setFiles((prev) => {
      const next = { ...prev };
      next[newPath] = next[oldPath];
      delete next[oldPath];
      return next;
    });
    setOpenFiles((prev) => prev.map((f) => (f === oldPath ? newPath : f)));
    if (activeFile === oldPath) setActiveFile(newPath);
    toast.success(`Renamed to ${newPath}`);
  };

  const handleDeleteFile = (filePath) => {
    const keys = Object.keys(files);
    if (keys.length <= 1) {
      toast.error("Cannot delete the last remaining file");
      return;
    }
    const remainingKeys = keys.filter((k) => k !== filePath);
    setFiles((prev) => {
      const next = { ...prev };
      delete next[filePath];
      return next;
    });
    const nextOpen = openFiles.filter((f) => f !== filePath);
    const fallback = nextOpen.length > 0 ? nextOpen : [remainingKeys[0]];
    setOpenFiles(fallback);
    if (activeFile === filePath) {
      setActiveFile(fallback[fallback.length - 1]);
    }
    toast.success(`Deleted ${filePath}`);
  };

  const executePythonCode = async (code) => {
  try {
    const response = await fetch(
      "http://localhost:5001/api/execute",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language: "python",
          code,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        stdout: "",
        stderr: "",
        error:
          result.error ||
          "Python execution request failed.",
        exitCode: null,
      };
    }

    return result;
  } catch (error) {
    return {
      success: false,
      stdout: "",
      stderr: "",
      error:
        "Could not connect to the DevSync server.",
      exitCode: null,
    };
  }
};

  const handleRun = async () => {
  setIsRunning(true);
  setTerminalOpen(true);

  const hasHtml = Boolean(
    Object.keys(files).find((k) => k.endsWith("index.html"))
  );

  const lower = (activeFile || "").toLowerCase();

  /*
   * HTML / CSS → Live Preview
   */
  if (
    hasHtml &&
    (lower.endsWith(".html") ||
      lower.endsWith(".css") ||
      projectMeta?.language === "HTML/CSS")
  ) {
    setBottomTab("preview");

    setOutputLogs((prev) => [
      ...prev,
      {
        level: "info",
        message: "Refreshed Live Preview from index.html",
        time: getTimeStamp(),
      },
    ]);

    setTimeout(() => setIsRunning(false), 350);
    return;
  }

  setBottomTab("output");

  /*
   * JavaScript → Existing browser sandbox
   */
  if (lower.endsWith(".js") || lower.endsWith(".mjs")) {
    const start = performance.now();

    const captured = await runJsInSandbox(files[activeFile] || "");

    const elapsed = Math.round(performance.now() - start);

    const summary = {
      level: "info",
      message: `▶ Executed ${activeFile} in ${elapsed}ms`,
      time: getTimeStamp(),
    };

    setOutputLogs((prev) => [
      ...prev,
      summary,
      ...(captured.length > 0
        ? captured
        : [
            {
              level: "log",
              message: "(No console output)",
              time: getTimeStamp(),
            },
          ]),
    ]);

    setIsRunning(false);
    return;
  }

  /*
   * Python → DevSync backend
   */
  if (lower.endsWith(".py")) {
    const start = performance.now();

    setOutputLogs((prev) => [
      ...prev,
      {
        level: "info",
        message: `▶ Running ${activeFile}...`,
        time: getTimeStamp(),
      },
    ]);

    try {
      const response = await fetch("http://localhost:5001/api/execute", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          language: "python",
          code: files[activeFile] || "",
        }),
      });

      const result = await response.json();

      const elapsed = Math.round(performance.now() - start);

      setOutputLogs((prev) => [
        ...prev,
        {
          level: result.success ? "success" : "error",
          message: result.success
            ? `✓ Executed ${activeFile} in ${elapsed}ms`
            : `✕ Execution failed`,
          time: getTimeStamp(),
        },

        ...(result.stdout
          ? [
              {
                level: "log",
                message: result.stdout.trimEnd(),
                time: getTimeStamp(),
              },
            ]
          : []),

        ...(result.stderr
          ? [
              {
                level: "error",
                message: result.stderr.trimEnd(),
                time: getTimeStamp(),
              },
            ]
          : []),

        ...(result.error
          ? [
              {
                level: "error",
                message: result.error,
                time: getTimeStamp(),
              },
            ]
          : []),
      ]);
    } catch (error) {
      setOutputLogs((prev) => [
        ...prev,
        {
          level: "error",
          message: `Could not connect to DevSync server: ${error.message}`,
          time: getTimeStamp(),
        },
      ]);
    }

    setIsRunning(false);
    return;
  }

  /*
 * C / C++ → DevSync backend
 */
if (
  lower.endsWith(".c") ||
  lower.endsWith(".cpp") ||
  lower.endsWith(".cc")
) {
  const start = performance.now();

  const language = lower.endsWith(".c") ? "c" : "cpp";

  setOutputLogs((prev) => [
    ...prev,
    {
      level: "info",
      message: `▶ Compiling and running ${activeFile}...`,
      time: getTimeStamp(),
    },
  ]);

  try {
    const response = await fetch("http://localhost:5001/api/execute", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language,
        code: files[activeFile] || "",
      }),
    });

    const result = await response.json();

    const elapsed = Math.round(performance.now() - start);

    setOutputLogs((prev) => [
      ...prev,
      {
        level: result.success ? "success" : "error",
        message: result.success
          ? `✓ Executed ${activeFile} in ${elapsed}ms`
          : `✕ ${activeFile} failed`,
        time: getTimeStamp(),
      },

      ...(result.stdout
        ? [
            {
              level: "log",
              message: result.stdout.trimEnd(),
              time: getTimeStamp(),
            },
          ]
        : []),

      ...(result.stderr
        ? [
            {
              level: "error",
              message: result.stderr.trimEnd(),
              time: getTimeStamp(),
            },
          ]
        : []),

      ...(result.error
        ? [
            {
              level: "error",
              message: result.error,
              time: getTimeStamp(),
            },
          ]
        : []),
    ]);
  } catch (error) {
    setOutputLogs((prev) => [
      ...prev,
      {
        level: "error",
        message: `Could not connect to DevSync server: ${error.message}`,
        time: getTimeStamp(),
      },
    ]);
  }

  setIsRunning(false);
  return;
}

  /*
   * Other languages → Backend support will be added later
   */
  setTimeout(() => {
    setOutputLogs((prev) => [
      ...prev,
      {
        level: "info",
        message: `▶ Prepared ${activeFile}. Backend execution for ${
          projectMeta?.language || "this language"
        } will be added next.`,
        time: getTimeStamp(),
      },
    ]);

    setIsRunning(false);
  }, 450);
};

  const handleToggleRightTab = (targetTab) => {
    if (!rightPanelOpen) {
      setRightTab(targetTab);
      setRightPanelOpen(true);
    } else if (rightTab !== targetTab) {
      setRightTab(targetTab);
    } else {
      setRightPanelOpen(false);
    }
  };

  const handleToggleVoiceMic = () => {
    if (!voiceJoined) {
      setVoiceJoined(true);
      setMicMuted(false);
      setRightTab("chat");
      setRightPanelOpen(true);
      toast.success("Joined room voice huddle (preview mode)");
    } else {
      setMicMuted((prev) => !prev);
      toast(micMuted ? "Microphone unmuted" : "Microphone muted");
    }
  };

  const handleSendChat = (text) => {
    const nextMsg = {
      id: `chat-${Date.now()}`,
      type: "user",
      sender: user?.name || "You",
      color: "#38bdf8",
      text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setChatMessages((prev) => {
      const updated = [...prev, nextMsg];
      saveRoomChat(roomId, updated);
      return updated;
    });
    socketClient.emitChatMessage(roomId, nextMsg);
  };

  const handleInsertSnippet = (snippet) => {
    if (!activeFile) return;
    const current = files[activeFile] || "";
    const appended = current.endsWith("\n") ? `${current}\n${snippet}\n` : `${current}\n\n${snippet}\n`;
    handleCodeChange(activeFile, appended);
    toast.success(`Inserted snippet into ${activeFile}`);
  };

  const handleAddDemoPeer = (name, role) => {
    const palette = ["#f472b6", "#a78bfa", "#34d399", "#fbbf24", "#fb7185"];
    const color = palette[collaborators.length % palette.length];
    const initials = name
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setCollaborators((prev) => [
      ...prev,
      {
        id: `peer-${Date.now()}`,
        name,
        role,
        color,
        initials,
        activeFile: activeFile || Object.keys(files)[0],
        status: "online",
      },
    ]);
  };

  const previewHtml = useMemo(() => buildHtmlPreview(files), [files]);
  const problems = useMemo(() => scanProblems(files), [files]);

  const quickOpenMatches = useMemo(() => {
    const q = quickOpenQuery.trim().toLowerCase();
    return Object.keys(files)
      .sort()
      .filter((f) => f.toLowerCase().includes(q));
  }, [files, quickOpenQuery]);

  return (
    <div className="ide-root">
      <IdeTopbar
        roomId={roomId}
        projectName={projectMeta?.name || roomId}
        saveStatus={saveStatus}
        isRunning={isRunning}
        collaborators={collaborators}
        voiceJoined={voiceJoined}
        micMuted={micMuted}
        rightPanelOpen={rightPanelOpen}
        rightTab={rightTab}
        terminalOpen={terminalOpen}
        userInitials={userInitials}
        onSave={() => {
          persistWorkspace();
          toast.success("Workspace saved");
        }}
        onRun={handleRun}
        onToggleVoiceMic={handleToggleVoiceMic}
        onToggleRightTab={handleToggleRightTab}
        onToggleTerminal={() => setTerminalOpen((prev) => !prev)}
        onOpenShare={() => setShareOpen(true)}
      />

      <div className="ide-workbench">
        <FileExplorer
          projectName={projectMeta?.name || roomId}
          files={files}
          activeFile={activeFile}
          prefs={prefs}
          onSelectFile={handleSelectFile}
          onCreateFile={handleCreateFile}
          onRenameFile={handleRenameFile}
          onDeleteFile={handleDeleteFile}
          onUpdatePrefs={updatePrefs}
        />

        <main className="ide-center-column">
          <EditorWorkspace
            roomId={roomId}
            files={files}
            openFiles={openFiles}
            activeFile={activeFile}
            dirtyFiles={dirtyFiles}
            prefs={prefs}
            collaborators={collaborators}
            onSelectFile={handleSelectFile}
            onCloseFile={handleCloseFile}
            onCodeChange={handleCodeChange}
            onCursorChange={setCursor}
            onEditorMount={(ed) => {
              editorRef.current = ed;
            }}
          />

          <BottomPanel
            isOpen={terminalOpen}
            activeTab={bottomTab}
            expanded={bottomExpanded}
            roomId={roomId}
            userName={user?.name || "Developer"}
            files={files}
            collaborators={collaborators}
            outputLogs={outputLogs}
            previewHtml={previewHtml}
            problems={problems}
            programInput={programInput}
            onProgramInputChange={setProgramInput}
            onSelectTab={setBottomTab}
            onToggleExpand={() => setBottomExpanded((prev) => !prev)}
            onClose={() => setTerminalOpen(false)}
            onOpenFile={handleSelectFile}
            onRunCode={handleRun}
            onCreateFile={handleCreateFile}
            onDeleteFile={handleDeleteFile}
            onClearOutput={() => setOutputLogs([])}
          />
        </main>

        <RightSidebar
          isOpen={rightPanelOpen}
          activeTab={rightTab}
          activeFile={activeFile}
          activeCode={files[activeFile] || ""}
          userName={user?.name || "You"}
          userInitials={userInitials}
          collaborators={collaborators}
          chatMessages={chatMessages}
          voiceJoined={voiceJoined}
          micMuted={micMuted}
          deafened={deafened}
          onSelectTab={setRightTab}
          onClose={() => setRightPanelOpen(false)}
          onSendChat={handleSendChat}
          onToggleVoiceJoin={() => {
            setVoiceJoined((prev) => !prev);
            toast(!voiceJoined ? "Joined voice huddle" : "Left voice huddle");
          }}
          onToggleMic={() => setMicMuted((prev) => !prev)}
          onToggleDeafen={() => setDeafened((prev) => !prev)}
          onInsertSnippet={handleInsertSnippet}
          onSelectFile={handleSelectFile}
          onOpenShare={() => setShareOpen(true)}
        />
      </div>

      <StatusBar
        roomId={roomId}
        activeFile={activeFile}
        cursor={cursor}
        tabSize={prefs.tabSize || 2}
        problemsCount={problems.length}
        terminalOpen={terminalOpen}
        onToggleTerminal={() => setTerminalOpen((prev) => !prev)}
        onOpenProblems={() => {
          setTerminalOpen(true);
          setBottomTab("problems");
        }}
      />

      <ShareModal
        isOpen={shareOpen}
        roomId={roomId}
        collaborators={collaborators}
        onAddDemoPeer={handleAddDemoPeer}
        onClose={() => setShareOpen(false)}
      />

      {/* Quick Open (Cmd/Ctrl + P) */}
      {quickOpenVisible && (
        <div className="ds-modal-backdrop" onClick={() => setQuickOpenVisible(false)}>
          <div className="ds-modal ds-cmd-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ds-cmd-search">
              <IconSearch size={15} />
              <input
                type="text"
                placeholder="Quick open file by path..."
                value={quickOpenQuery}
                onChange={(e) => setQuickOpenQuery(e.target.value)}
                autoFocus
              />
              <kbd className="ds-cmd-kbd">ESC</kbd>
            </div>
            <div className="ds-cmd-list">
              {quickOpenMatches.map((f) => (
                <button
                  key={f}
                  type="button"
                  className="ds-cmd-item"
                  onClick={() => handleSelectFile(f)}
                >
                  <span className="ds-cmd-item-left">
                    <FileBadge filename={f} />
                    <span>{f}</span>
                  </span>
                  <span className="ds-cmd-item-meta">Open</span>
                </button>
              ))}
              {quickOpenMatches.length === 0 && (
                <div className="ds-cmd-empty">No files matching &quot;{quickOpenQuery}&quot;</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditorPage;
