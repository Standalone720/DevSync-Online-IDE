import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const projects = [
    {
      id: "devsync",
      name: "DevSync",
      language: "JavaScript",
      description: "Collaborative development platform",
      members: 4,
      updated: "2 hours ago",
      icon: "</>"
    },
    {
      id: "portfolio",
      name: "Portfolio",
      language: "React",
      description: "Personal portfolio website",
      members: 1,
      updated: "Yesterday",
      icon: "◈"
    },
    {
      id: "dsa-practice",
      name: "DSA Practice",
      language: "C++",
      description: "Data structures and algorithms",
      members: 3,
      updated: "2 days ago",
      icon: "⌘"
    }
  ];

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleLogout = () => {
    navigate("/");
  };

  return (
    <div className="dashboard">

      {/* ================= SIDEBAR ================= */}

      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          <div className="brand-icon">&lt;/&gt;</div>
          <span>DevSync</span>
        </Link>


        <div className="sidebar-section">

          <div className="sidebar-heading">
            WORKSPACE
          </div>

          <Link
            to="/dashboard"
            className="sidebar-item active"
          >
            <span>▣</span>
            Dashboard
          </Link>

          <button className="sidebar-item">
            <span>◈</span>
            Projects
          </button>

          <button className="sidebar-item">
            <span>👥</span>
            Team
          </button>

        </div>


        <div className="sidebar-section">

          <div className="sidebar-heading">
            TOOLS
          </div>

          <button className="sidebar-item">
            <span>⚙</span>
            Settings
          </button>

        </div>


        <div className="sidebar-bottom">

          <div className="user-mini">

            <div className="user-avatar">
              B
            </div>

            <div className="user-info">
              <strong>Bhawani</strong>
              <span>Developer</span>
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </aside>


      {/* ================= MAIN CONTENT ================= */}

      <main className="dashboard-main">

        {/* Topbar */}

        <header className="dashboard-topbar">

          <div className="mobile-logo">
            <div className="brand-icon">
              &lt;/&gt;
            </div>
            <span>DevSync</span>
          </div>


          <div className="dashboard-search">

            <span>⌕</span>

            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <kbd>⌘ K</kbd>

          </div>


          <div className="topbar-actions">

            <button className="notification-btn">
              ♢
            </button>

            <div className="topbar-avatar">
              B
            </div>

          </div>

        </header>


        {/* Content */}

        <div className="dashboard-content">

          {/* Welcome */}

          <section className="welcome-section">

            <div>

              <p className="eyebrow">
                YOUR WORKSPACE
              </p>

              <h1>
                Good morning, Bhawani 👋
              </h1>

              <p className="welcome-description">
                Continue building your projects or start something new.
              </p>

            </div>

            <button
              className="create-project-btn"
              onClick={() => navigate("/create-project")}
            >
              <span>+</span>
              New Project
            </button>

          </section>


          {/* Stats */}

          <section className="stats-grid">

            <div className="stat-card">

              <div className="stat-icon blue">
                ◈
              </div>

              <div>
                <span>Projects</span>
                <strong>3</strong>
              </div>

            </div>


            <div className="stat-card">

              <div className="stat-icon purple">
                👥
              </div>

              <div>
                <span>Collaborators</span>
                <strong>8</strong>
              </div>

            </div>


            <div className="stat-card">

              <div className="stat-icon green">
                ⚡
              </div>

              <div>
                <span>Active Sessions</span>
                <strong>2</strong>
              </div>

            </div>

          </section>


          {/* Recent Projects */}

          <section className="projects-section">

            <div className="section-header">

              <div>
                <h2>Recent Projects</h2>

                <p>
                  Continue where you left off.
                </p>
              </div>

              <button className="view-all-btn">
                View all →
              </button>

            </div>


            <div className="project-grid">

              {filteredProjects.length > 0 ? (

                filteredProjects.map((project) => (

                  <div
                    className="project-card"
                    key={project.id}
                    onClick={() =>
                      navigate(`/editor/${project.id}`)
                    }
                  >

                    <div className="project-card-top">

                      <div className="project-icon">
                        {project.icon}
                      </div>

                      <button
                        className="project-menu"
                        onClick={(e) => e.stopPropagation()}
                      >
                        •••
                      </button>

                    </div>


                    <h3>
                      {project.name}
                    </h3>

                    <p>
                      {project.description}
                    </p>


                    <div className="project-meta">

                      <span className="language">
                        {project.language}
                      </span>

                      <span>
                        👥 {project.members}
                      </span>

                    </div>


                    <div className="project-footer">
                      Updated {project.updated}
                    </div>

                  </div>

                ))

              ) : (

                <div className="no-projects">
                  No projects found.
                </div>

              )}

            </div>

          </section>


          {/* Quick Start */}

          <section className="quick-start">

            <div className="section-header">

              <div>
                <h2>Quick Start</h2>

                <p>
                  Get started with DevSync.
                </p>
              </div>

            </div>


            <div className="quick-grid">

              <button
                className="quick-card"
                onClick={() => navigate("/create-project")}
              >

                <div className="quick-icon">
                  +
                </div>

                <div>
                  <h3>Create Project</h3>
                  <p>
                    Start a new coding workspace.
                  </p>
                </div>

                <span>→</span>

              </button>


              <button className="quick-card">

                <div className="quick-icon">
                  ⇥
                </div>

                <div>
                  <h3>Join Project</h3>
                  <p>
                    Collaborate using an invite.
                  </p>
                </div>

                <span>→</span>

              </button>


              <button className="quick-card">

                <div className="quick-icon">
                  ◫
                </div>

                <div>
                  <h3>Templates</h3>
                  <p>
                    Start from a ready-made project.
                  </p>
                </div>

                <span>→</span>

              </button>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}

export default Dashboard;