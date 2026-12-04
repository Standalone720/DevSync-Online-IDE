import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import "./EditorPage.css";

function EditorPage() {

  const { roomId } = useParams();

  /*
   * =========================================================
   * STEP 8
   * LocalStorage key for this project
   *
   * Every room/project gets its own storage.
   * Example:
   *
   * devsync-project-my-project
   * devsync-project-project-123
   * =========================================================
   */

  const storageKey = `devsync-project-${roomId || "workspace"}`;


  /*
   * =========================================================
   * DEFAULT PROJECT FILES
   *
   * These are used when no saved project exists.
   * =========================================================
   */

  const defaultFiles = {
    "App.js": `import React from "react";

function App() {
  return (
    <div>
      <h1>Hello from DevSync</h1>
    </div>
  );
}

export default App;`,

    "index.js": `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

const root = ReactDOM.createRoot(
  document.getElementById("root")
);

root.render(
  <App />
);`,

    "styles.css": `body {
  margin: 0;
  font-family: sans-serif;
}

h1 {
  color: #38bdf8;
}`,

    "README.md": `# DevSync Project

Welcome to your DevSync workspace.

Start building something amazing together.`,

    "package.json": `{
  "name": "devsync-project",
  "version": "1.0.0",
  "scripts": {
    "start": "react-scripts start"
  }
}`
  };


  /*
   * =========================================================
   * LOAD SAVED PROJECT
   *
   * If this project was previously saved in localStorage,
   * restore its files and active file.
   * =========================================================
   */

  const getSavedProject = () => {

    try {

      const savedProject =
        localStorage.getItem(storageKey);

      if (savedProject) {

        return JSON.parse(savedProject);

      }

    } catch (error) {

      console.error(
        "Unable to load saved project:",
        error
      );

    }

    return null;
  };


  const savedProject = getSavedProject();


  /*
   * Active file
   */

  const [activeFile, setActiveFile] = useState(
    savedProject?.activeFile || "App.js"
  );


  /*
   * Open files
   */

  const [openFiles, setOpenFiles] = useState([
    "App.js",
    "index.js"
  ]);


  /*
   * Terminal
   */

  const [terminalOpen, setTerminalOpen] = useState(true);

  const [terminalInput, setTerminalInput] = useState("");

  const [isRunning, setIsRunning] = useState(false);

  const [creatingFile, setCreatingFile] = useState(false);

  const [newFileName, setNewFileName] = useState("");

  const [contextMenu, setContextMenu] = useState(null);


  /*
   * =========================================================
   * PROJECT FILES
   *
   * Load saved files if available.
   * Otherwise use the default files.
   * =========================================================
   */

  const [files, setFiles] = useState(
    savedProject?.files || defaultFiles
  );


  /*
   * =========================================================
   * STEP 8
   * Save status
   *
   * Used to show the user that their project is saved.
   * =========================================================
   */

  const [saveStatus, setSaveStatus] = useState("Saved");


  /*
   * =========================================================
   * STEP 8
   * SAVE PROJECT
   *
   * Saves the current files and active file to localStorage.
   * =========================================================
   */

  
/* =========================================================
   STEP 8 - MODERN SAVE PROJECT
   ========================================================= */

const saveProject = () => {

  try {

    setSaveStatus("Saving");

    const projectData = {
      files,
      activeFile
    };

    localStorage.setItem(
      storageKey,
      JSON.stringify(projectData)
    );

    setSaveStatus("Saved");

  } catch (error) {

    console.error(
      "Unable to save project:",
      error
    );

    setSaveStatus("error");

  }

};

const createFile = () => {

  const fileName = newFileName.trim();

  if (!fileName) {
    return;
  }

  if (files[fileName] !== undefined) {
    alert("A file with this name already exists.");
    return;
  }

  setFiles((previousFiles) => ({
    ...previousFiles,
    [fileName]: ""
  }));

  setOpenFiles((previousOpenFiles) => [
    ...previousOpenFiles,
    fileName
  ]);

  setActiveFile(fileName);

  setNewFileName("");

  setCreatingFile(false);

  setSaveStatus("Unsaved");
};

const handleContextMenu = (event, fileName) => {

  event.preventDefault();

  setContextMenu({
    fileName,
    x: event.clientX,
    y: event.clientY
  });

};

const renameFile = () => {

  if (!contextMenu) {
    return;
  }

  const oldFileName = contextMenu.fileName;

  const newFileNameInput = window.prompt(
    "Rename file",
    oldFileName
  );

  if (!newFileNameInput) {
    setContextMenu(null);
    return;
  }

  const newFileName = newFileNameInput.trim();

  if (!newFileName) {
    setContextMenu(null);
    return;
  }

  if (newFileName === oldFileName) {
    setContextMenu(null);
    return;
  }

  if (files[newFileName] !== undefined) {
    alert("A file with this name already exists.");
    setContextMenu(null);
    return;
  }


  /*
   * Create the new file object
   * while preserving the old file's content.
   */

  setFiles((previousFiles) => {

    const updatedFiles = {
      ...previousFiles
    };

    updatedFiles[newFileName] =
      updatedFiles[oldFileName];

    delete updatedFiles[oldFileName];

    return updatedFiles;

  });


  /*
   * Update open tabs.
   */

  setOpenFiles((previousOpenFiles) =>
    previousOpenFiles.map((file) =>
      file === oldFileName
        ? newFileName
        : file
    )
  );


  /*
   * Update active file.
   */

  if (activeFile === oldFileName) {
    setActiveFile(newFileName);
  }


  setSaveStatus("Unsaved");

  setContextMenu(null);

};

const deleteFile = () => {

  if (!contextMenu) {
    return;
  }

  const fileName = contextMenu.fileName;


  /*
   * Don't allow the user to delete
   * the only remaining file.
   */

  if (Object.keys(files).length === 1) {

    alert("You cannot delete the only file in the project.");

    setContextMenu(null);

    return;

  }


  const confirmed = window.confirm(
    `Are you sure you want to delete "${fileName}"?`
  );

  if (!confirmed) {

    setContextMenu(null);

    return;

  }


  /*
   * Remove from files.
   */

  setFiles((previousFiles) => {

    const updatedFiles = {
      ...previousFiles
    };

    delete updatedFiles[fileName];

    return updatedFiles;

  });


  /*
   * Remove from open tabs.
   */

  setOpenFiles((previousOpenFiles) =>
    previousOpenFiles.filter(
      (file) => file !== fileName
    )
  );


  /*
   * If deleted file was active,
   * select another available file.
   */

  if (activeFile === fileName) {

    const remainingFiles =
      Object.keys(files).filter(
        (file) => file !== fileName
      );

    setActiveFile(
      remainingFiles[0]
    );

  }


  setSaveStatus("Unsaved");

  setContextMenu(null);

};


  /*
   * =========================================================
   * STEP 8
   * AUTOMATIC SAVE
   *
   * Whenever files or activeFile changes,
   * save the project automatically.
   * =========================================================
   */

  useEffect(() => {

    setSaveStatus("Saving...");

    const saveTimer = setTimeout(() => {

      try {

        const projectData = {
          files,
          activeFile
        };

        localStorage.setItem(
          storageKey,
          JSON.stringify(projectData)
        );

        setSaveStatus("Saved");

      } catch (error) {

        console.error(
          "Unable to save project:",
          error
        );

        setSaveStatus("Save failed");

      }

    }, 500);

    return () => clearTimeout(saveTimer);

  }, [files, activeFile, storageKey]);


  /*
   * =========================================================
   * STEP 8
   * CMD + S / CTRL + S
   *
   * Prevents the browser's normal Save Page dialog.
   * =========================================================
   */

  useEffect(() => {

    const handleSaveShortcut = (event) => {

      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "s"
      ) {

        event.preventDefault();

        saveProject();

      }

    };


    window.addEventListener(
      "keydown",
      handleSaveShortcut
    );


    return () => {

      window.removeEventListener(
        "keydown",
        handleSaveShortcut
      );

    };

  });

  useEffect(() => {

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  window.addEventListener(
    "click",
    closeContextMenu
  );

  return () => {

    window.removeEventListener(
      "click",
      closeContextMenu
    );

  };

}, []);


  /*
   * Open a file.
   */

  const openFile = (fileName) => {

    setActiveFile(fileName);

    if (!openFiles.includes(fileName)) {
      setOpenFiles([...openFiles, fileName]);
    }
  };


  /*
   * Close a file tab.
   */

  const closeFile = (fileName) => {

    if (openFiles.length === 1) {
      return;
    }

    const newOpenFiles =
      openFiles.filter(
        (file) => file !== fileName
      );

    setOpenFiles(newOpenFiles);

    if (activeFile === fileName) {

      setActiveFile(
        newOpenFiles[newOpenFiles.length - 1]
      );

    }

  };


  /*
   * Temporary Run button.
   */

  const handleRun = () => {

    setIsRunning(true);

    setTerminalOpen(true);

    setTimeout(() => {
      setIsRunning(false);
    }, 1500);

  };


  /*
   * Temporary terminal command.
   */

  const handleTerminalCommand = (e) => {

    if (e.key === "Enter") {

      if (!terminalInput.trim()) {
        return;
      }

      setTerminalInput("");

    }

  };


  /*
   * Determine Monaco language.
   */

  const getLanguage = (fileName) => {

    if (fileName.endsWith(".js")) {
      return "javascript";
    }

    if (fileName.endsWith(".css")) {
      return "css";
    }

    if (fileName.endsWith(".json")) {
      return "json";
    }

    if (fileName.endsWith(".md")) {
      return "markdown";
    }

    return "plaintext";

  };


  return (

    <div className="ide">

      {/* =====================================================
          TOP BAR
      ===================================================== */}

      <header className="ide-topbar">

        <div className="ide-brand">

          <Link to="/dashboard" className="ide-logo">

            <div className="ide-brand-icon">
              &lt;/&gt;
            </div>

            <span>DevSync</span>

          </Link>

          <div className="topbar-divider"></div>

          <div className="workspace-name">

            <span className="workspace-dot"></span>

            <span>
              {roomId || "workspace"}
            </span>

            <span className="workspace-arrow">
              ▾
            </span>

          </div>

        </div>


        <div className="ide-top-actions">

            {contextMenu && (

            <div
                className="file-context-menu"
                style={{
                top: contextMenu.y,
                left: contextMenu.x
                }}
                onClick={(event) =>
                event.stopPropagation()
                }
            >

                <button
                onClick={renameFile}
                >
                <span>✎</span>
                Rename
                </button>


                <button
                className="context-delete"
                onClick={deleteFile}
                >
                <span>⌫</span>
                Delete
                </button>

            </div>

            )}

          <div className="connection-status">

            <span></span>

            Connected

          </div>


          {/* =================================================
              STEP 8 SAVE STATUS
              ================================================= */}

          <div
            className={
                saveStatus === "Saving..."
                ? "save-indicator saving"
                : "save-indicator"
            }
            title={
                saveStatus === "Saving..."
                ? "Saving project..."
                : "All changes saved"
            }
            >
            <span className="save-indicator-icon">
                {saveStatus === "Saving..." ? "🔴" : "🟢"}
            </span>
            </div>


          <button
            className={
              isRunning
                ? "run-button running"
                : "run-button"
            }
            onClick={handleRun}
          >

            {isRunning ? (
              <>
                <span className="spinner"></span>
                Running...
              </>
            ) : (
              <>
                ▶
                Run
              </>
            )}

          </button>


          <button className="top-action-btn">
            👥
            <span>4</span>
          </button>


          <button className="top-action-btn">
            🎙
          </button>


          <button className="ai-top-button">
            ✦ AI
          </button>


          <div className="ide-user-avatar">
            B
          </div>

        </div>

      </header>


      {/* =====================================================
          IDE BODY
      ===================================================== */}

      <div className="ide-body">


        {/* =================================================
            FILE EXPLORER
        ================================================= */}

        <aside className="file-explorer">

          <div className="explorer-header">

            <span>EXPLORER</span>

            <button
                title="New File"
                onClick={() => {
                setCreatingFile(true);
                setNewFileName("");
                }}
            >
                +
            </button>

            </div>

            {creatingFile && (

  <div className="new-file-input">

    <input
      autoFocus
      value={newFileName}
      placeholder="File name..."
      onChange={(e) =>
        setNewFileName(e.target.value)
      }
      onKeyDown={(e) => {

        if (e.key === "Enter") {
          createFile();
        }

        if (e.key === "Escape") {
          setCreatingFile(false);
          setNewFileName("");
        }

      }}
    />

    <button
      onClick={createFile}
      title="Create file"
    >
      ✓
    </button>

    <button
      onClick={() => {
        setCreatingFile(false);
        setNewFileName("");
      }}
      title="Cancel"
    >
      ×
    </button>

  </div>

)}


          <div className="project-tree">

            <div className="tree-project">

              <span className="tree-arrow">
                ▾
              </span>

              <span className="folder-icon">
                📁
              </span>

              <span>
                {roomId || "project"}
              </span>

            </div>


            {/* src */}

            <div className="tree-folder">

              <div className="tree-folder-name">

                <span className="tree-arrow">
                  ▾
                </span>

                <span className="folder-icon">
                  📁
                </span>

                <span>
                  src
                </span>

              </div>


              <button
                className={
                  activeFile === "App.js"
                    ? "tree-file active"
                    : "tree-file"
                }
                onClick={() =>
                  openFile("App.js")
                }
                onContextMenu={(event) =>
                    handleContextMenu(event, "App.js")
                }
              >

                <span className="file-icon js-icon">
                  JS
                </span>

                App.js

              </button>


              <button
                className={
                  activeFile === "index.js"
                    ? "tree-file active"
                    : "tree-file"
                }
                onClick={() =>
                  openFile("index.js")
                }
              >

                <span className="file-icon js-icon">
                  JS
                </span>

                index.js

              </button>


              <button
                className={
                  activeFile === "styles.css"
                    ? "tree-file active"
                    : "tree-file"
                }
                onClick={() =>
                  openFile("styles.css")
                }
              >

                <span className="file-icon css-icon">
                  #
                </span>

                styles.css

              </button>

              {Object.keys(files)
            .filter(
                (file) =>
                file !== "App.js" &&
                file !== "index.js" &&
                file !== "styles.css" &&
                file !== "README.md" &&
                file !== "package.json"
            )
            .map((file) => (

                <button
                key={file}
                className={
                    activeFile === file
                    ? "tree-file active"
                    : "tree-file"
                }
                onClick={() =>
                    openFile(file)
                }
                onContextMenu={(event) =>
                    handleContextMenu(event, file)
                }
                >

                <span
                    className={
                    file.endsWith(".css")
                        ? "file-icon css-icon"
                        : file.endsWith(".json")
                        ? "file-icon json-icon"
                        : file.endsWith(".md")
                        ? "file-icon md-icon"
                        : "file-icon js-icon"
                    }
                >
                    {file.endsWith(".css")
                    ? "#"
                    : file.endsWith(".json")
                    ? "{}"
                    : file.endsWith(".md")
                    ? "M"
                    : "JS"}
                </span>

                {file}

                </button>

            ))}

            </div>


            {/* public */}

            <div className="tree-folder">

              <div className="tree-folder-name">

                <span className="tree-arrow">
                  ▸
                </span>

                <span className="folder-icon">
                  📁
                </span>

                <span>
                  public
                </span>

              </div>

            </div>


            {/* Root files */}

            <button
              className={
                activeFile === "README.md"
                  ? "tree-file active"
                  : "tree-file"
              }
              onClick={() =>
                openFile("README.md")
              }
            >

              <span className="file-icon md-icon">
                M
              </span>

              README.md

            </button>


            <button
              className={
                activeFile === "package.json"
                  ? "tree-file active"
                  : "tree-file"
              }
              onClick={() =>
                openFile("package.json")
              }
            >

              <span className="file-icon json-icon">
                {}
              </span>

              package.json

            </button>

          </div>


          <div className="explorer-bottom">

            <button>
              ⚙
              Project Settings
            </button>

          </div>

        </aside>


        {/* =================================================
            CENTER EDITOR
        ================================================= */}

        <main className="editor-area">


          {/* Tabs */}

          <div className="editor-tabs">

            {openFiles.map((file) => (

              <div
                key={file}
                className={
                  activeFile === file
                    ? "editor-tab active"
                    : "editor-tab"
                }
                onClick={() =>
                  setActiveFile(file)
                }
              >

                <span
                  className={
                    file.endsWith(".css")
                      ? "tab-file-icon css-icon"
                      : file.endsWith(".json")
                      ? "tab-file-icon json-icon"
                      : file.endsWith(".md")
                      ? "tab-file-icon md-icon"
                      : "tab-file-icon js-icon"
                  }
                >
                  {file.endsWith(".css")
                    ? "#"
                    : file.endsWith(".json")
                    ? "{}"
                    : file.endsWith(".md")
                    ? "M"
                    : "JS"}
                </span>

                <span>
                  {file}
                </span>

                <button
                  className="tab-close"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeFile(file);
                  }}
                >
                  ×
                </button>

              </div>

            ))}

          </div>


          {/* Editor */}

          <div className="code-editor">

            <Editor
              height="100%"
              language={getLanguage(activeFile)}
              theme="vs-dark"
              value={files[activeFile]}
              onChange={(value) => {

                setFiles((previousFiles) => ({
                  ...previousFiles,
                  [activeFile]: value || ""
                }));

              }}
              options={{
                fontSize: 14,
                minimap: {
                  enabled: true
                },
                automaticLayout: true,
                wordWrap: "on",
                tabSize: 2,
                insertSpaces: true,
                smoothScrolling: true,
                cursorBlinking: "smooth",
                padding: {
                  top: 10
                }
              }}
            />

          </div>


          {/* Terminal */}

          {terminalOpen && (

            <div className="terminal">

              <div className="terminal-header">

                <div className="terminal-tabs">

                  <button className="terminal-tab active">
                    TERMINAL
                  </button>

                  <button className="terminal-tab">
                    OUTPUT
                  </button>

                </div>


                <div className="terminal-actions">

                  <button>
                    +
                  </button>

                  <button
                    onClick={() =>
                      setTerminalOpen(false)
                    }
                  >
                    ×
                  </button>

                </div>

              </div>


              <div className="terminal-content">

                <div>
                  <span className="terminal-green">
                    $
                  </span>

                  npm run start
                </div>

                <div className="terminal-muted">

                  Starting development server...

                </div>

                <div className="terminal-success">

                  ✓ DevSync workspace started successfully

                </div>


                <div className="terminal-command">

                  <span className="terminal-green">
                    $
                  </span>

                  <input
                    value={terminalInput}
                    onChange={(e) =>
                      setTerminalInput(e.target.value)
                    }
                    onKeyDown={handleTerminalCommand}
                    autoComplete="off"
                  />

                </div>

              </div>

            </div>

          )}


          {!terminalOpen && (

            <button
              className="open-terminal"
              onClick={() =>
                setTerminalOpen(true)
              }
            >
              ▲ Terminal
            </button>

          )}

        </main>


        {/* =================================================
            AI PANEL
        ================================================= */}

        <aside className="ai-panel">

          <div className="ai-header">

            <div>

              <span className="ai-symbol">
                ✦
              </span>

              <strong>
                AI Assistant
              </strong>

            </div>

            <button>
              ×
            </button>

          </div>


          <div className="ai-content">

            <div className="ai-welcome">

              <div className="ai-big-icon">
                ✦
              </div>

              <h3>
                How can I help?
              </h3>

              <p>
                Ask me to explain code, find bugs,
                improve performance or write code.
              </p>

            </div>


            <div className="ai-suggestions">

              <button>
                <span>?</span>
                Explain this code
              </button>

              <button>
                <span>⌕</span>
                Find bugs
              </button>

              <button>
                <span>↗</span>
                Improve performance
              </button>

              <button>
                <span>&lt;/&gt;</span>
                Generate code
              </button>

            </div>

          </div>


          <div className="ai-input-area">

            <textarea
              placeholder="Ask DevSync AI..."
              rows="3"
            />

            <button className="ai-send">
              ↑
            </button>

          </div>

        </aside>

      </div>

    </div>
  );
}

export default EditorPage;