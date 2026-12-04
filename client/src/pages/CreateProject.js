import React, { useState, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import { buildTemplateFiles } from "../services/storage";
import {
  BrandLogo,
  FileBadge,
  IconArrowLeft,
  IconArrowRight,
  IconGlobe,
  IconLock,
} from "../components/common/Icons";
import "./CreateProject.css";

const LANGUAGES = [
  { id: "JavaScript", label: "JavaScript", sub: "Node & browser runtime", tag: "JS", color: "#facc15" },
  { id: "HTML/CSS", label: "HTML / CSS", sub: "Live web preview", tag: "</>", color: "#fb923c" },
  { id: "TypeScript", label: "TypeScript", sub: "Typed web & tooling", tag: "TS", color: "#38bdf8" },
  { id: "Python", label: "Python", sub: "Scripts, AI & DSA", tag: "PY", color: "#60a5fa" },
  { id: "C++", label: "C++", sub: "Systems & algorithms", tag: "C++", color: "#a78bfa" },
];

const TEMPLATES = [
  { id: "Blank Project", title: "Blank Workspace", desc: "Minimal entry files to start from scratch" },
  { id: "Web App", title: "Web App Starter", desc: "Interactive HTML, CSS & JS with live preview" },
  { id: "DSA Starter", title: "DSA & Algorithms", desc: "Ready-to-solve problem and benchmark helpers" },
  { id: "API Starter", title: "API / Backend Blueprint", desc: "Server & controller layout ready for endpoints" },
];

function CreateProject() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createProject } = useApp();

  const initialTemplate = searchParams.get("template");
  const validInitialTemplate = TEMPLATES.some((t) => t.id === initialTemplate)
    ? initialTemplate
    : "Blank Project";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState(
    validInitialTemplate === "Web App" ? "HTML/CSS" : "JavaScript"
  );
  const [template, setTemplate] = useState(validInitialTemplate);
  const [visibility, setVisibility] = useState("Invite Link");

  const previewFiles = useMemo(
    () => buildTemplateFiles(language, template, name.trim() || "New Workspace"),
    [language, template, name]
  );

  const fileList = Object.keys(previewFiles);
  const [previewFile, setPreviewFile] = useState(fileList[0]);

  const activePreviewName = previewFiles[previewFile] ? previewFile : fileList[0];

  const slugPreview = useMemo(() => {
    const clean = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return clean || "new-workspace";
  }, [name]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a project name");
      return;
    }

    const project = createProject({
      name,
      description,
      language,
      template,
      visibility,
    });

    toast.success(`Created "${project.name}"`);
    navigate(`/editor/${project.id}`);
  };

  return (
    <div className="cp-page">
      <header className="cp-header">
        <Link to="/dashboard" className="cp-logo">
          <BrandLogo size={30} />
          <span>DevSync</span>
        </Link>

        <Link to="/dashboard" className="cp-back">
          <IconArrowLeft size={14} />
          Back to Dashboard
        </Link>
      </header>

      <main className="cp-container">
        <div className="cp-heading">
          <span className="cp-eyebrow">NEW COLLABORATIVE ROOM</span>
          <h1>Create a workspace</h1>
          <p>Choose your stack and starter files, then invite teammates to code together.</p>
        </div>

        <div className="cp-layout">
          <form className="cp-form" onSubmit={handleSubmit}>
            <div className="cp-group">
              <label htmlFor="cp-name">Project Name</label>
              <input
                id="cp-name"
                type="text"
                placeholder="e.g. Realtime Chat App"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <span className="cp-hint">
                Room URL: <code>/editor/{slugPreview}</code>
              </span>
            </div>

            <div className="cp-group">
              <label htmlFor="cp-desc">
                Description <span className="cp-optional">Optional</span>
              </label>
              <textarea
                id="cp-desc"
                rows={3}
                placeholder="What is your team building in this room?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="cp-group">
              <label>Language / Stack</label>
              <div className="cp-lang-grid">
                {LANGUAGES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`cp-lang-btn ${language === item.id ? "selected" : ""}`}
                    onClick={() => setLanguage(item.id)}
                  >
                    <span className="cp-lang-tag" style={{ color: item.color }}>
                      {item.tag}
                    </span>
                    <div>
                      <strong>{item.label}</strong>
                      <small>{item.sub}</small>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="cp-group">
              <label>Starter Template</label>
              <div className="cp-template-list">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`cp-tpl-btn ${template === tpl.id ? "selected" : ""}`}
                    onClick={() => setTemplate(tpl.id)}
                  >
                    <div>
                      <strong>{tpl.title}</strong>
                      <small>{tpl.desc}</small>
                    </div>
                    <span className="cp-radio" />
                  </button>
                ))}
              </div>
            </div>

            <div className="cp-group">
              <label>Room Access</label>
              <div className="cp-vis-row">
                <button
                  type="button"
                  className={`cp-vis-btn ${visibility === "Invite Link" ? "selected" : ""}`}
                  onClick={() => setVisibility("Invite Link")}
                >
                  <IconLock size={14} />
                  <div>
                    <strong>Invite Link</strong>
                    <small>Collaborators join via shared URL</small>
                  </div>
                </button>
                <button
                  type="button"
                  className={`cp-vis-btn ${visibility === "Public Room" ? "selected" : ""}`}
                  onClick={() => setVisibility("Public Room")}
                >
                  <IconGlobe size={14} />
                  <div>
                    <strong>Public Room</strong>
                    <small>Open for anyone with the room ID</small>
                  </div>
                </button>
              </div>
            </div>

            <div className="cp-actions">
              <Link to="/dashboard" className="cp-cancel">
                Cancel
              </Link>
              <button type="submit" className="cp-submit">
                Launch Workspace
                <IconArrowRight size={15} />
              </button>
            </div>
          </form>

          {/* Live Starter Preview */}
          <aside className="cp-preview-card">
            <div className="cp-preview-head">
              <span>STARTER FILES PREVIEW</span>
              <span className="cp-file-count">{fileList.length} files</span>
            </div>

            <div className="cp-preview-files">
              {fileList.map((file) => (
                <button
                  key={file}
                  type="button"
                  className={`cp-preview-file ${activePreviewName === file ? "active" : ""}`}
                  onClick={() => setPreviewFile(file)}
                >
                  <FileBadge filename={file} />
                  <span>{file}</span>
                </button>
              ))}
            </div>

            <div className="cp-preview-code">
              <div className="cp-code-bar">{activePreviewName}</div>
              <pre>
                <code>{previewFiles[activePreviewName]}</code>
              </pre>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default CreateProject;
