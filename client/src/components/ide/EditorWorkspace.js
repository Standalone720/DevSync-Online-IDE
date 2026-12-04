import React, { useMemo } from "react";
import Editor from "@monaco-editor/react";
import { FileBadge, IconChevronRight, IconX } from "../common/Icons";

export function detectMonacoLanguage(fileName = "") {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".js") || lower.endsWith(".jsx") || lower.endsWith(".mjs")) return "javascript";
  if (lower.endsWith(".ts") || lower.endsWith(".tsx")) return "typescript";
  if (lower.endsWith(".py")) return "python";
  if (lower.endsWith(".cpp") || lower.endsWith(".cc") || lower.endsWith(".hpp") || lower.endsWith(".c") || lower.endsWith(".h")) return "cpp";
  if (lower.endsWith(".html")) return "html";
  if (lower.endsWith(".css") || lower.endsWith(".scss")) return "css";
  if (lower.endsWith(".json")) return "json";
  if (lower.endsWith(".md")) return "markdown";
  return "plaintext";
}

function EditorWorkspace({
  roomId,
  files,
  openFiles,
  activeFile,
  dirtyFiles,
  prefs,
  collaborators,
  onSelectFile,
  onCloseFile,
  onCodeChange,
  onCursorChange,
  onEditorMount,
}) {
  const pathParts = useMemo(
    () => (activeFile ? activeFile.split("/").filter(Boolean) : []),
    [activeFile]
  );

  const peersOnThisFile = useMemo(
    () => collaborators.filter((c) => c.activeFile === activeFile),
    [collaborators, activeFile]
  );

  const handleBeforeMount = (monaco) => {
    monaco.editor.defineTheme("devsync-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "64748b", fontStyle: "italic" },
        { token: "keyword", foreground: "c084fc" },
        { token: "string", foreground: "86efac" },
        { token: "number", foreground: "fb7185" },
        { token: "type", foreground: "38bdf8" },
      ],
      colors: {
        "editor.background": "#070a11",
        "editor.foreground": "#e2e8f0",
        "editorLineNumber.foreground": "#3b4861",
        "editorLineNumber.activeForeground": "#94a3b8",
        "editor.lineHighlightBackground": "#0f1727",
        "editor.selectionBackground": "#38bdf833",
        "editorCursor.foreground": "#38bdf8",
        "editorWidget.background": "#0b101b",
        "editorWidget.border": "#222f46",
      },
    });
  };

  const handleMount = (editor, monaco) => {
    if (onEditorMount) {
      onEditorMount(editor, monaco);
    }
    editor.onDidChangeCursorPosition((ev) => {
      if (onCursorChange) {
        onCursorChange({
          lineNumber: ev.position.lineNumber,
          column: ev.position.column,
        });
      }
    });
  };

  return (
    <section className="ide-editor-stage">
      {/* Open Tabs */}
      <div className="ide-tabs-bar" role="tablist">
        {openFiles.map((filePath) => {
          const isActive = filePath === activeFile;
          const isDirty = Boolean(dirtyFiles[filePath]);
          const shortName = filePath.split("/").pop();

          return (
            <div
              key={filePath}
              role="tab"
              aria-selected={isActive}
              className={`ide-tab ${isActive ? "active" : ""}`}
              onClick={() => onSelectFile(filePath)}
              title={filePath}
            >
              <FileBadge filename={shortName} />
              <span className="ide-tab-name">{shortName}</span>
              {isDirty && <span className="ide-dirty-dot" title="Unsaved changes" />}
              <button
                type="button"
                className="ide-tab-close"
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseFile(filePath);
                }}
                aria-label={`Close ${shortName}`}
              >
                <IconX size={12} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Breadcrumbs + File Presence */}
      <div className="ide-breadcrumbs">
        <div className="breadcrumb-trail">
          <span className="crumb-root">{roomId}</span>
          {pathParts.map((part, idx) => (
            <React.Fragment key={`${part}-${idx}`}>
              <IconChevronRight size={12} className="crumb-sep" />
              <span className={idx === pathParts.length - 1 ? "crumb-leaf" : "crumb-dir"}>
                {part}
              </span>
            </React.Fragment>
          ))}
        </div>

        {peersOnThisFile.length > 0 && (
          <div className="file-peers-pill">
            {peersOnThisFile.map((p) => (
              <span key={p.id} className="file-peer-badge">
                <span className="peer-dot-sm" style={{ background: p.color }} />
                {p.name.split(" ")[0]} viewing
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Monaco Editor */}
      <div className="ide-monaco-wrap">
        {activeFile && files[activeFile] !== undefined ? (
          <Editor
            height="100%"
            path={activeFile}
            language={detectMonacoLanguage(activeFile)}
            theme="devsync-dark"
            beforeMount={handleBeforeMount}
            onMount={handleMount}
            value={files[activeFile]}
            onChange={(value) => onCodeChange(activeFile, value ?? "")}
            options={{
              fontFamily: "JetBrains Mono, SFMono-Regular, Consolas, monospace",
              fontSize: prefs.fontSize || 14,
              tabSize: prefs.tabSize || 2,
              insertSpaces: true,
              wordWrap: prefs.wordWrap || "on",
              minimap: { enabled: Boolean(prefs.minimap) },
              automaticLayout: true,
              smoothScrolling: true,
              cursorBlinking: "smooth",
              renderLineHighlight: "all",
              scrollBeyondLastLine: false,
              padding: { top: 12, bottom: 12 },
            }}
          />
        ) : (
          <div className="ide-empty-editor">
            Select a file from the Explorer or create a new file to start editing.
          </div>
        )}
      </div>
    </section>
  );
}

export default EditorWorkspace;
