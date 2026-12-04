import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CreateProject.css";

function CreateProject() {
  const navigate = useNavigate();

  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("JavaScript");
  const [template, setTemplate] = useState("Blank Project");

  const handleCreateProject = (e) => {
    e.preventDefault();

    if (!projectName.trim()) {
      return;
    }

    /*
      For now we are only creating the frontend flow.

      Later this information will be sent to the backend/database.
    */

    const project = {
      name: projectName,
      description: description,
      language: language,
      template: template
    };

    console.log("Creating project:", project);

    /*
      Temporary behavior:
      open the editor using the project name.
    */

    const projectId = projectName
      .toLowerCase()
      .replace(/\s+/g, "-");

    navigate(`/editor/${projectId}`);
  };

  return (
    <div className="create-project-page">

      {/* ================= HEADER ================= */}

      <header className="create-project-header">

        <Link to="/dashboard" className="create-project-logo">

          <div className="brand-icon">
            &lt;/&gt;
          </div>

          <span>DevSync</span>

        </Link>

        <Link
          to="/dashboard"
          className="back-dashboard"
        >
          ← Dashboard
        </Link>

      </header>


      {/* ================= CONTENT ================= */}

      <main className="create-project-content">

        <div className="create-project-heading">

          <p className="create-eyebrow">
            NEW WORKSPACE
          </p>

          <h1>
            Create a project
          </h1>

          <p>
            Set up your workspace and start building with your team.
          </p>

        </div>


        {/* ================= FORM ================= */}

        <form
          className="create-project-form"
          onSubmit={handleCreateProject}
        >

          {/* Project Name */}

          <div className="create-form-group">

            <label htmlFor="project-name">
              Project Name
            </label>

            <input
              id="project-name"
              type="text"
              placeholder="e.g. My Portfolio"
              value={projectName}
              onChange={(e) =>
                setProjectName(e.target.value)
              }
              required
            />

            <span className="input-hint">
              Give your project a short, recognizable name.
            </span>

          </div>


          {/* Description */}

          <div className="create-form-group">

            <label htmlFor="project-description">
              Description
              <span className="optional">
                Optional
              </span>
            </label>

            <textarea
              id="project-description"
              placeholder="What are you building?"
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              rows="4"
            />

          </div>


          {/* Language */}

          <div className="create-form-group">

            <label>
              Programming Language
            </label>

            <div className="language-options">

              <button
                type="button"
                className={
                  language === "JavaScript"
                    ? "language-option selected"
                    : "language-option"
                }
                onClick={() =>
                  setLanguage("JavaScript")
                }
              >
                <span className="language-icon js">
                  JS
                </span>

                <div>
                  <strong>JavaScript</strong>
                  <small>Web development</small>
                </div>

              </button>


              <button
                type="button"
                className={
                  language === "Python"
                    ? "language-option selected"
                    : "language-option"
                }
                onClick={() =>
                  setLanguage("Python")
                }
              >
                <span className="language-icon python">
                  Py
                </span>

                <div>
                  <strong>Python</strong>
                  <small>General purpose</small>
                </div>

              </button>


              <button
                type="button"
                className={
                  language === "C++"
                    ? "language-option selected"
                    : "language-option"
                }
                onClick={() =>
                  setLanguage("C++")
                }
              >
                <span className="language-icon cpp">
                  C++
                </span>

                <div>
                  <strong>C++</strong>
                  <small>Systems & DSA</small>
                </div>

              </button>

            </div>

          </div>


          {/* Template */}

          <div className="create-form-group">

            <label>
              Project Template
            </label>

            <div className="template-options">

              <button
                type="button"
                className={
                  template === "Blank Project"
                    ? "template-option selected"
                    : "template-option"
                }
                onClick={() =>
                  setTemplate("Blank Project")
                }
              >

                <span className="template-icon">
                  □
                </span>

                <div>
                  <strong>Blank Project</strong>

                  <small>
                    Start from scratch
                  </small>
                </div>

                <span className="radio-indicator">
                  {template === "Blank Project" ? "●" : "○"}
                </span>

              </button>


              <button
                type="button"
                className={
                  template === "Web App"
                    ? "template-option selected"
                    : "template-option"
                }
                onClick={() =>
                  setTemplate("Web App")
                }
              >

                <span className="template-icon">
                  ◈
                </span>

                <div>
                  <strong>Web App</strong>

                  <small>
                    HTML, CSS and JavaScript
                  </small>
                </div>

                <span className="radio-indicator">
                  {template === "Web App" ? "●" : "○"}
                </span>

              </button>


              <button
                type="button"
                className={
                  template === "DSA Starter"
                    ? "template-option selected"
                    : "template-option"
                }
                onClick={() =>
                  setTemplate("DSA Starter")
                }
              >

                <span className="template-icon">
                  &lt;/&gt;
                </span>

                <div>
                  <strong>DSA Starter</strong>

                  <small>
                    Ready for algorithm practice
                  </small>
                </div>

                <span className="radio-indicator">
                  {template === "DSA Starter" ? "●" : "○"}
                </span>

              </button>

            </div>

          </div>


          {/* Buttons */}

          <div className="create-project-actions">

            <Link
              to="/dashboard"
              className="cancel-project-btn"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="create-workspace-btn"
            >
              Create Workspace
              <span>→</span>
            </button>

          </div>

        </form>

      </main>

    </div>
  );
}

export default CreateProject;