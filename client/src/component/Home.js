import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      {/* Navbar */}
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">&lt;/&gt;</div>
          <span>DevSync</span>
        </div>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-btn">
            Login
            </Link>

            <Link to="/signup" className="signup-btn">
            Sign Up
            </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="hero-section">

        <div className="hero-content">

          <div className="hero-badge">
            <span className="status-dot"></span>
            Built for collaborative developers
          </div>

          <h1>
            Code together.
            <br />
            <span>Build together.</span>
          </h1>

          <p>
            DevSync is a collaborative online IDE where developers can
            write, run, share and discuss code together in real time.
          </p>

          <div className="hero-buttons">
            <Link to="/editor/demo" className="primary-btn">
              Start Coding
              <span>→</span>
            </Link>

            <button className="secondary-btn">
              Explore DevSync
            </button>
          </div>

          <div className="hero-note">
            No setup required · Code directly in your browser
          </div>

        </div>

        {/* IDE Preview */}
        <div className="ide-preview">

          <div className="window-header">
            <div className="window-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="window-title">
              DevSync — App.js
            </div>

            <div className="window-status">
              ● Live
            </div>
          </div>

          <div className="preview-body">

            {/* File Explorer */}
            <div className="preview-sidebar">

              <div className="sidebar-title">
                EXPLORER
              </div>

              <div className="folder">
                📁 src
              </div>

              <div className="file active-file">
                ├── App.js
              </div>

              <div className="file">
                ├── index.js
              </div>

              <div className="file">
                └── styles.css
              </div>

            </div>

            {/* Code */}
            <div className="preview-editor">

              <div className="editor-tabs">
                <span className="active-tab">
                  App.js
                </span>
              </div>

              <div className="code-area">

                <div>
                  <span className="line-number">1</span>
                  <span className="keyword">import</span>{" "}
                  React <span className="keyword">from</span>{" "}
                  <span className="string">'react'</span>;
                </div>

                <div>
                  <span className="line-number">2</span>
                </div>

                <div>
                  <span className="line-number">3</span>
                  <span className="keyword">function</span>{" "}
                  <span className="function">DevSync</span>() {"{"}
                </div>

                <div>
                  <span className="line-number">4</span>
                  &nbsp;&nbsp;
                  <span className="keyword">return</span> (
                </div>

                <div>
                  <span className="line-number">5</span>
                  &nbsp;&nbsp;&nbsp;&nbsp;
                  <span className="tag">&lt;Editor</span>{" "}
                  <span className="property">collaborative</span>
                  <span>=</span>
                  <span className="boolean">{"{true}"}</span>
                  <span className="tag"> /&gt;</span>
                </div>

                <div>
                  <span className="line-number">6</span>
                  &nbsp;&nbsp;);
                </div>

                <div>
                  <span className="line-number">7</span>
                  {"}"}
                </div>

              </div>

              {/* Fake collaborator cursor */}
              <div className="collaborator-cursor">
                <div className="cursor-line"></div>
                <div className="cursor-label">
                  Alex
                </div>
              </div>

            </div>

          </div>

          <div className="preview-footer">
            <span>✓ Connected</span>
            <span>2 collaborators</span>
            <span>JavaScript</span>
          </div>

        </div>

      </main>

      {/* Features */}
      <section id="features" className="features-section">

        <div className="section-heading">
          <span>POWERFUL TOOLS</span>
          <h2>Everything you need to build together.</h2>
          <p>
            DevSync brings your entire development workflow into one
            collaborative workspace.
          </p>
        </div>

        <div className="feature-grid">

          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>Real-time Collaboration</h3>
            <p>
              Edit the same code with your teammates and see changes
              instantly.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">◉</div>
            <h3>AI Coding Assistant</h3>
            <p>
              Understand code, find bugs and get intelligent coding
              suggestions.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">▶</div>
            <h3>Run Your Code</h3>
            <p>
              Execute supported programs directly from your browser.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">◉</div>
            <h3>Voice Communication</h3>
            <p>
              Talk with your collaborators without leaving the coding
              workspace.
            </p>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="brand">
          <div className="brand-icon">&lt;/&gt;</div>
          <span>DevSync</span>
        </div>

        <p>
          Collaborative development, simplified.
        </p>
      </footer>

    </div>
  );
}

export default Home;