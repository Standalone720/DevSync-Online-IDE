import React, { useState, useMemo } from "react";
import {
  FileBadge,
  IconChevronDown,
  IconChevronRight,
  IconEdit,
  IconFilePlus,
  IconFolder,
  IconFolderPlus,
  IconSearch,
  IconSettings,
  IconTrash,
  IconX,
} from "../common/Icons";

function buildTree(filePaths) {
  const root = { folders: {}, files: [] };

  filePaths.sort().forEach((fullPath) => {
    const parts = fullPath.split("/").filter(Boolean);
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      const dir = parts[i];
      if (!node.folders[dir]) {
        node.folders[dir] = { folders: {}, files: [] };
      }
      node = node.folders[dir];
    }
    node.files.push({
      name: parts[parts.length - 1],
      path: fullPath,
    });
  });

  return root;
}

function FileExplorer({
  projectName,
  files,
  activeFile,
  prefs,
  onSelectFile,
  onCreateFile,
  onRenameFile,
  onDeleteFile,
  onUpdatePrefs,
}) {
  const [mode, setMode] = useState("files"); // "files" | "search" | "settings"
  const [collapsedFolders, setCollapsedFolders] = useState({});
  const [creatingKind, setCreatingKind] = useState(null); // "file" | "folder" | null
  const [createValue, setCreateValue] = useState("");
  const [renamingPath, setRenamingPath] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filePaths = useMemo(() => Object.keys(files), [files]);
  const tree = useMemo(() => buildTree(filePaths), [filePaths]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    Object.entries(files).forEach(([path, content]) => {
      const lines = (content || "").split("\n");
      lines.forEach((line, idx) => {
        if (line.toLowerCase().includes(q) || path.toLowerCase().includes(q)) {
          results.push({
            path,
            lineNumber: idx + 1,
            preview: line.trim() || path,
          });
        }
      });
    });
    return results.slice(0, 40);
  }, [files, searchQuery]);

  const toggleFolder = (folderPath) => {
    setCollapsedFolders((prev) => ({
      ...prev,
      [folderPath]: !prev[folderPath],
    }));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const cleaned = createValue.trim().replace(/^\/+/, "");
    if (!cleaned) {
      setCreatingKind(null);
      return;
    }

    if (creatingKind === "folder") {
      const placeholderPath = `${cleaned.replace(/\/+$/, "")}/index.js`;
      onCreateFile(placeholderPath);
    } else {
      onCreateFile(cleaned);
    }

    setCreateValue("");
    setCreatingKind(null);
  };

  const handleRenameSubmit = (e, oldPath) => {
    e.preventDefault();
    const cleaned = renameValue.trim().replace(/^\/+/, "");
    if (cleaned && cleaned !== oldPath) {
      onRenameFile(oldPath, cleaned);
    }
    setRenamingPath(null);
  };

  const renderNode = (node, prefix = "", depth = 0) => {
    const folderNames = Object.keys(node.folders).sort();
    const sortedFiles = [...node.files].sort((a, b) => a.name.localeCompare(b.name));

    return (
      <>
        {folderNames.map((folderName) => {
          const folderPath = prefix ? `${prefix}/${folderName}` : folderName;
          const isCollapsed = Boolean(collapsedFolders[folderPath]);

          return (
            <div key={folderPath}>
              <button
                type="button"
                className="tree-row folder"
                style={{ paddingLeft: 10 + depth * 14 }}
                onClick={() => toggleFolder(folderPath)}
              >
                <span className="tree-chevron">
                  {isCollapsed ? <IconChevronRight size={13} /> : <IconChevronDown size={13} />}
                </span>
                <span className="tree-folder-glyph">
                  <IconFolder size={14} open={!isCollapsed} />
                </span>
                <span className="tree-label">{folderName}</span>
              </button>

              {!isCollapsed && renderNode(node.folders[folderName], folderPath, depth + 1)}
            </div>
          );
        })}

        {sortedFiles.map((file) => {
          const isActive = activeFile === file.path;

          if (renamingPath === file.path) {
            return (
              <form
                key={file.path}
                className="tree-inline-form"
                style={{ paddingLeft: 16 + depth * 14 }}
                onSubmit={(e) => handleRenameSubmit(e, file.path)}
              >
                <input
                  type="text"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onBlur={() => setRenamingPath(null)}
                  autoFocus
                />
              </form>
            );
          }

          return (
            <div
              key={file.path}
              className={`tree-file-item ${isActive ? "active" : ""}`}
              style={{ paddingLeft: 24 + depth * 14 }}
              onClick={() => onSelectFile(file.path)}
            >
              <FileBadge filename={file.name} />
              <span className="tree-label">{file.name}</span>

              <div className="tree-file-actions" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  title="Rename file"
                  onClick={() => {
                    setRenamingPath(file.path);
                    setRenameValue(file.path);
                  }}
                >
                  <IconEdit size={12} />
                </button>
                <button
                  type="button"
                  title="Delete file"
                  onClick={() => onDeleteFile(file.path)}
                >
                  <IconTrash size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </>
    );
  };

  return (
    <aside className="ide-explorer-shell">
      <div className="ide-activity-rail">
        <button
          type="button"
          className={`rail-btn ${mode === "files" ? "active" : ""}`}
          onClick={() => setMode("files")}
          title="File Explorer"
        >
          <IconFolder size={17} open={mode === "files"} />
        </button>
        <button
          type="button"
          className={`rail-btn ${mode === "search" ? "active" : ""}`}
          onClick={() => setMode("search")}
          title="Search in Files"
        >
          <IconSearch size={17} />
        </button>
        <button
          type="button"
          className={`rail-btn bottom ${mode === "settings" ? "active" : ""}`}
          onClick={() => setMode(mode === "settings" ? "files" : "settings")}
          title="Editor Preferences"
        >
          <IconSettings size={17} />
        </button>
      </div>

      <div className="ide-sidebar-pane">
        {mode === "files" && (
          <>
            <div className="pane-header">
              <span>EXPLORER</span>
              <div className="pane-actions">
                <button
                  type="button"
                  title="New File"
                  onClick={() => {
                    setCreatingKind("file");
                    setCreateValue("src/");
                  }}
                >
                  <IconFilePlus size={14} />
                </button>
                <button
                  type="button"
                  title="New Folder"
                  onClick={() => {
                    setCreatingKind("folder");
                    setCreateValue("");
                  }}
                >
                  <IconFolderPlus size={14} />
                </button>
              </div>
            </div>

            <div className="tree-workspace-root">{projectName}</div>

            {creatingKind && (
              <form className="tree-create-form" onSubmit={handleCreateSubmit}>
                <input
                  type="text"
                  placeholder={creatingKind === "folder" ? "folder-name" : "src/Component.js"}
                  value={createValue}
                  onChange={(e) => setCreateValue(e.target.value)}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => {
                    setCreatingKind(null);
                    setCreateValue("");
                  }}
                  aria-label="Cancel"
                >
                  <IconX size={13} />
                </button>
              </form>
            )}

            <div className="tree-scroll">{renderNode(tree)}</div>
          </>
        )}

        {mode === "search" && (
          <>
            <div className="pane-header">
              <span>SEARCH</span>
            </div>
            <div className="explorer-search-wrap">
              <input
                type="text"
                placeholder="Search across all files..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
            </div>
            <div className="search-results-list">
              {!searchQuery.trim() ? (
                <div className="pane-empty">Type a keyword or symbol to search workspace files.</div>
              ) : searchMatches.length === 0 ? (
                <div className="pane-empty">No matches found.</div>
              ) : (
                searchMatches.map((m, i) => (
                  <button
                    key={`${m.path}-${m.lineNumber}-${i}`}
                    type="button"
                    className="search-hit"
                    onClick={() => onSelectFile(m.path)}
                  >
                    <div className="search-hit-file">
                      <FileBadge filename={m.path} />
                      <span>{m.path}</span>
                      <span className="hit-ln">:{m.lineNumber}</span>
                    </div>
                    <div className="search-hit-line">{m.preview}</div>
                  </button>
                ))
              )}
            </div>
          </>
        )}

        {mode === "settings" && (
          <>
            <div className="pane-header">
              <span>EDITOR SETTINGS</span>
            </div>
            <div className="ide-settings-pane">
              <label className="ide-setting-item">
                <span>Font Size</span>
                <select
                  value={prefs.fontSize}
                  onChange={(e) => onUpdatePrefs({ fontSize: Number(e.target.value) })}
                >
                  <option value={12}>12 px</option>
                  <option value={13}>13 px</option>
                  <option value={14}>14 px</option>
                  <option value={15}>15 px</option>
                  <option value={16}>16 px</option>
                </select>
              </label>

              <label className="ide-setting-item">
                <span>Tab Size</span>
                <select
                  value={prefs.tabSize}
                  onChange={(e) => onUpdatePrefs({ tabSize: Number(e.target.value) })}
                >
                  <option value={2}>2 spaces</option>
                  <option value={4}>4 spaces</option>
                </select>
              </label>

              <label className="ide-setting-check">
                <span>Word Wrap</span>
                <input
                  type="checkbox"
                  checked={prefs.wordWrap === "on"}
                  onChange={(e) => onUpdatePrefs({ wordWrap: e.target.checked ? "on" : "off" })}
                />
              </label>

              <label className="ide-setting-check">
                <span>Minimap</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs.minimap)}
                  onChange={(e) => onUpdatePrefs({ minimap: e.target.checked })}
                />
              </label>

              <label className="ide-setting-check">
                <span>Auto-Save</span>
                <input
                  type="checkbox"
                  checked={Boolean(prefs.autoSave)}
                  onChange={(e) => onUpdatePrefs({ autoSave: e.target.checked })}
                />
              </label>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

export default FileExplorer;
