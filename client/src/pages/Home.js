import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import JoinRoomModal from "../components/common/JoinRoomModal";
import {
  BrandLogo,
  FileBadge,
  IconArrowRight,
  IconCode,
  IconMic,
  IconPlay,
  IconSparkles,
  IconTerminal,
  IconUsers,
  IconLayers,
} from "../components/common/Icons";
import "./Home.css";

const PREVIEW_FILES = {
  "src/App.js": {
    cursorUser: "Alex",
    cursorColor: "#f472b6",
    cursorLine: 4,
    lines: [
      <>
        <span className="tok-kw">import</span> {"{ "}
        <span className="tok-id">syncRoom</span>
        {" } "}
        <span className="tok-kw">from</span> <span className="tok-str">&quot;./socket&quot;</span>;
      </>,
      <></>,
      <>
        <span className="tok-kw">export default function</span>{" "}
        <span className="tok-fn">Workspace</span>() {"{"}
      </>,
      <>
        {"  "}
        <span className="tok-kw">const</span> room = <span className="tok-fn">syncRoom</span>(
        <span className="tok-str">&quot;devsync-core&quot;</span>);
      </>,
      <>
        {"  "}
        <span className="tok-kw">return</span> &lt;<span className="tok-tag">Editor</span>{" "}
        <span className="tok-prop">room</span>={"{"}room{"}"} <span className="tok-prop">liveCursors</span>{" "}
        /&gt;;
      </>,
      <>{"}"}</>,
    ],
  },
  "src/socket.js": {
    cursorUser: "Maya",
    cursorColor: "#a78bfa",
    cursorLine: 3,
    lines: [
      <>
        <span className="tok-kw">export function</span> <span className="tok-fn">syncRoom</span>(roomId) {"{"}
      </>,
      <>
        {"  "}
        <span className="tok-kw">console</span>.<span className="tok-fn">log</span>(
        <span className="tok-str">&quot;Connected to&quot;</span>, roomId);
      </>,
      <>
        {"  "}
        <span className="tok-kw">return</span> {"{ "}
        <span className="tok-prop">id</span>: roomId, <span className="tok-prop">peers</span>:{" "}
        <span className="tok-num">3</span>
        {" }"};
      </>,
      <>{"}"}</>,
    ],
  },
  "src/styles.css": {
    cursorUser: "Sam",
    cursorColor: "#34d399",
    cursorLine: 2,
    lines: [
      <>
        <span className="tok-tag">.workspace-shell</span> {"{"}
      </>,
      <>
        {"  "}
        <span className="tok-prop">background</span>: <span className="tok-str">#070a11</span>;
      </>,
      <>
        {"  "}
        <span className="tok-prop">border</span>: <span className="tok-num">1px solid</span>{" "}
        <span className="tok-str">#222f46</span>;
      </>,
      <>{"}"}</>,
    ],
  },
};

function Home() {
  const navigate = useNavigate();
  const [activePreviewFile, setActivePreviewFile] = useState("src/App.js");
  const [previewRan, setPreviewRan] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const previewData = PREVIEW_FILES[activePreviewFile];

  return (
    <div className="home-root">
      <div className="home-grid-bg" aria-hidden="true" />

      {/* Top Navigation */}
      <header className="home-nav-wrap">
        <nav className="home-nav">
          <Link to="/" className="home-brand">
            <BrandLogo size={32} />
            <span>DevSync</span>
          </Link>

          <div className="home-nav-links">
            <a href="#features">Features</a>
            <a href="#workflow">Workflow</a>
            <button type="button" className="nav-link-btn" onClick={() => setJoinOpen(true)}>
              Join Room
            </button>
          </div>

          <div className="home-nav-actions">
            <Link to="/login" className="nav-login-btn">
              Sign In
            </Link>
            <Link to="/dashboard" className="nav-cta-btn">
              Open Workspace
              <IconArrowRight size={14} />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="home-hero">
        <div className="hero-pill">
          <span className="hero-pill-dot" />
          Real-time Collaborative Online IDE
        </div>

        <h1 className="hero-title">
          Code together.
          <br />
          <span>Ship from one room.</span>
        </h1>

        <p className="hero-subtitle">
          DevSync brings multiplayer code editing, an integrated terminal, instant web previews,
          team chat, and AI assistance into one fast browser workspace.
        </p>

        <div className="hero-cta-row">
          <button
            type="button"
            className="hero-btn-primary"
            onClick={() => navigate("/editor/devsync-core")}
          >
            Launch Live IDE
            <IconArrowRight size={15} />
          </button>

          <button
            type="button"
            className="hero-btn-secondary"
            onClick={() => setJoinOpen(true)}
          >
            <IconUsers size={15} />
            Join Room by ID
          </button>

          <Link to="/create-project" className="hero-btn-ghost">
            New Project
          </Link>
        </div>

        <div className="hero-meta">
          <span>Zero local setup</span>
          <span className="dot-sep">·</span>
          <span>Monaco Editor engine</span>
          <span className="dot-sep">·</span>
          <span>JS, Python, C++ &amp; Web templates</span>
        </div>

        {/* Interactive IDE Preview */}
        <section className="hero-ide-card" aria-label="Interactive DevSync IDE Preview">
          <div className="preview-chrome">
            <div className="chrome-dots">
              <span />
              <span />
              <span />
            </div>

            <div className="chrome-room-pill">
              <span className="live-indicator" />
              room / devsync-core
            </div>

            <div className="chrome-right">
              <div className="collab-stack" title="Active collaborators">
                <span className="stack-av" style={{ background: "#38bdf8", color: "#050911" }}>
                  You
                </span>
                <span className="stack-av" style={{ background: "#f472b6", color: "#050911" }}>
                  AR
                </span>
                <span className="stack-av" style={{ background: "#a78bfa", color: "#050911" }}>
                  MC
                </span>
              </div>
              <button
                type="button"
                className="preview-run-btn"
                onClick={() => setPreviewRan((prev) => !prev)}
              >
                <IconPlay size={11} />
                {previewRan ? "Hide Output" : "Run"}
              </button>
            </div>
          </div>

          <div className="preview-workbench">
            {/* Explorer */}
            <aside className="preview-explorer">
              <div className="preview-pane-title">EXPLORER</div>
              <div className="preview-folder">src</div>
              {Object.keys(PREVIEW_FILES).map((file) => (
                <button
                  key={file}
                  type="button"
                  className={`preview-file-btn ${activePreviewFile === file ? "active" : ""}`}
                  onClick={() => setActivePreviewFile(file)}
                >
                  <FileBadge filename={file} />
                  <span>{file.replace("src/", "")}</span>
                </button>
              ))}
            </aside>

            {/* Editor */}
            <div className="preview-code-pane">
              <div className="preview-tabs">
                {Object.keys(PREVIEW_FILES).map((file) => (
                  <button
                    key={file}
                    type="button"
                    className={`preview-tab ${activePreviewFile === file ? "active" : ""}`}
                    onClick={() => setActivePreviewFile(file)}
                  >
                    <FileBadge filename={file} />
                    <span>{file.replace("src/", "")}</span>
                  </button>
                ))}
              </div>

              <div className="preview-code-body">
                {previewData.lines.map((line, index) => {
                  const lineNo = index + 1;
                  const hasCursor = lineNo === previewData.cursorLine;
                  return (
                    <div key={lineNo} className={`preview-line ${hasCursor ? "highlighted" : ""}`}>
                      <span className="preview-ln">{lineNo}</span>
                      <span className="preview-code-text">
                        {line}
                        {hasCursor && (
                          <span
                            className="remote-cursor"
                            style={{ borderColor: previewData.cursorColor }}
                          >
                            <span
                              className="remote-cursor-tag"
                              style={{ background: previewData.cursorColor }}
                            >
                              {previewData.cursorUser}
                            </span>
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>

              {previewRan && (
                <div className="preview-terminal-drawer">
                  <div className="preview-term-head">
                    <span>OUTPUT</span>
                    <span>0.04s</span>
                  </div>
                  <div className="preview-term-line">
                    <span className="term-ok">✓</span> Connected to devsync-core (3 peers active)
                  </div>
                </div>
              )}
            </div>

            {/* Mini Collab / AI Rail */}
            <aside className="preview-collab-pane">
              <div className="preview-pane-title">AI &amp; ROOM</div>
              <div className="preview-chat-bubble">
                <strong>Alex</strong>
                <p>Updated room sync hook in socket.js</p>
              </div>
              <div className="preview-chat-bubble ai">
                <strong>DevSync AI</strong>
                <p>No syntax issues detected. Ready to run.</p>
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* Workflow Section */}
      <section id="workflow" className="home-section">
        <div className="section-head">
          <span className="section-kicker">WORKFLOW</span>
          <h2>From invite link to running code in seconds.</h2>
        </div>

        <div className="workflow-grid">
          <div className="workflow-step">
            <span className="step-num">01</span>
            <h3>Create or choose a template</h3>
            <p>
              Start with JavaScript, TypeScript, Python, C++, or a live HTML/CSS/JS web app
              with a pre-configured file tree.
            </p>
          </div>
          <div className="workflow-step">
            <span className="step-num">02</span>
            <h3>Share your room ID</h3>
            <p>
              Copy the workspace room URL and collaborate side-by-side with live presence,
              room chat, and voice huddle controls.
            </p>
          </div>
          <div className="workflow-step">
            <span className="step-num">03</span>
            <h3>Code, run &amp; ask AI</h3>
            <p>
              Execute JavaScript and web previews right in the bottom dock while inspecting files
              with the built-in AI assistant.
            </p>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section id="features" className="home-section">
        <div className="section-head">
          <span className="section-kicker">CAPABILITIES</span>
          <h2>Built like a native IDE. Designed for teams.</h2>
          <p>
            Every panel works together so your team stays focused in flow instead of switching tools.
          </p>
        </div>

        <div className="features-bento">
          <article className="bento-card featured">
            <div className="bento-icon">
              <IconCode size={18} />
            </div>
            <h3>Monaco-Powered Multiplayer Editor</h3>
            <p>
              Syntax highlighting, IntelliSense, multi-tab editing, inline file &amp; folder
              management, and cross-file search with persistent local auto-save.
            </p>
          </article>

          <article className="bento-card">
            <div className="bento-icon">
              <IconTerminal size={18} />
            </div>
            <h3>Integrated Terminal &amp; Runner</h3>
            <p>
              Execute JavaScript, inspect live web app iframes, and run interactive shell commands
              without leaving the editor.
            </p>
          </article>

          <article className="bento-card">
            <div className="bento-icon">
              <IconSparkles size={18} />
            </div>
            <h3>Context-Aware AI Assistant</h3>
            <p>
              Explain active files, check for edge-case bugs, and insert clean boilerplate directly
              into your editor.
            </p>
          </article>

          <article className="bento-card">
            <div className="bento-icon">
              <IconMic size={18} />
            </div>
            <h3>Team Chat &amp; Voice Huddle</h3>
            <p>
              See who is editing which file, discuss diffs in room chat, and toggle voice huddle
              controls right inside the IDE.
            </p>
          </article>

          <article className="bento-card">
            <div className="bento-icon">
              <IconLayers size={18} />
            </div>
            <h3>Ready-to-Code Templates</h3>
            <p>
              Spin up Web App, DSA Practice, or API Starter rooms with realistic multi-file trees in
              one click.
            </p>
          </article>

          <article className="bento-card">
            <div className="bento-icon">
              <IconUsers size={18} />
            </div>
            <h3>Instant Room Invites</h3>
            <p>
              Jump directly into any room by ID from the landing page, dashboard, or command
              palette.
            </p>
          </article>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="home-cta-band">
        <div className="cta-band-box">
          <div>
            <h2>Ready to open your collaborative workspace?</h2>
            <p>Jump straight into the IDE or create a custom multi-file project from your dashboard.</p>
          </div>
          <div className="cta-band-actions">
            <Link to="/signup" className="hero-btn-primary">
              Create Free Account
              <IconArrowRight size={15} />
            </Link>
            <Link to="/editor/devsync-core" className="hero-btn-secondary">
              Try Live Demo
            </Link>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <Link to="/" className="home-brand">
          <BrandLogo size={26} />
          <span>DevSync</span>
        </Link>
        <p>Collaborative online IDE · Frontend workspace ready for real-time backend sync.</p>
      </footer>

      <JoinRoomModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} />
    </div>
  );
}

export default Home;
