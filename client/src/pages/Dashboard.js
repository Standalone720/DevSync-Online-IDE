import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";
import { SEED_COLLABORATORS, formatRelativeTime } from "../services/storage";
import JoinRoomModal from "../components/common/JoinRoomModal";
import CommandPalette from "../components/common/CommandPalette";
import {
  BrandLogo,
  IconArrowRight,
  IconBell,
  IconCode,
  IconCopy,
  IconEdit,
  IconHome,
  IconLayers,
  IconLogOut,
  IconMenu,
  IconPlus,
  IconSearch,
  IconSettings,
  IconStar,
  IconTrash,
  IconUsers,
  IconX,
} from "../components/common/Icons";
import "./Dashboard.css";

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 18) return "Good afternoon";
  return "Good evening";
}

function Dashboard() {
  const navigate = useNavigate();
  const {
    user,
    userInitials,
    projects,
    prefs,
    logout,
    updateUser,
    updatePrefs,
    resetPrefs,
    toggleStarProject,
    renameProject,
    deleteProject,
  } = useApp();

  const [activeNav, setActiveNav] = useState("overview");
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameDraft, setRenameDraft] = useState("");

  // Settings form state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profileRole, setProfileRole] = useState(user?.role || "");

  useEffect(() => {
    setProfileName(user?.name || "");
    setProfileRole(user?.role || "");
  }, [user]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const closeMenus = () => setOpenMenuId(null);
    window.addEventListener("click", closeMenus);
    return () => window.removeEventListener("click", closeMenus);
  }, []);

  const languages = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.language)));
    return ["All", ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesLang = langFilter === "All" || p.language === langFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.language.toLowerCase().includes(q);
      return matchesLang && matchesQuery;
    });
  }, [projects, langFilter, search]);

  const totalCollaborators = useMemo(
    () => projects.reduce((sum, p) => sum + (p.members || 1), 0),
    [projects]
  );

  const activeRoomsCount = useMemo(
    () => projects.filter((p) => (p.activeNow || 0) > 0).length,
    [projects]
  );

  const handleCopyInvite = (projectId) => {
    const url = `${window.location.origin}/editor/${projectId}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    toast.success(`Copied invite link for /editor/${projectId}`);
    setOpenMenuId(null);
  };

  const handleStartRename = (project) => {
    setRenamingId(project.id);
    setRenameDraft(project.name);
    setOpenMenuId(null);
  };

  const handleCommitRename = (projectId) => {
    if (renameDraft.trim()) {
      renameProject(projectId, renameDraft);
      toast.success("Project renamed");
    }
    setRenamingId(null);
  };

  const handleDeleteProject = (project) => {
    deleteProject(project.id);
    toast.success(`Deleted "${project.name}"`);
    setOpenMenuId(null);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!profileName.trim()) {
      toast.error("Display name cannot be empty");
      return;
    }
    updateUser({
      name: profileName.trim(),
      role: profileRole.trim() || "Developer",
    });
    toast.success("Profile preferences saved");
  };

  const handleLogout = () => {
    logout();
    toast("Signed out");
    navigate("/");
  };

  const switchTab = (tab) => {
    setActiveNav(tab);
    setMobileMenuOpen(false);
  };

  const renderProjectCard = (project) => (
    <article
      key={project.id}
      className="proj-card"
      onClick={() => navigate(`/editor/${project.id}`)}
    >
      <div className="proj-card-top">
        <div className="proj-badge-icon">
          <IconCode size={16} />
        </div>

        <div className="proj-card-controls" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className={`proj-star-btn ${project.starred ? "starred" : ""}`}
            onClick={() => toggleStarProject(project.id)}
            aria-label={project.starred ? "Unstar project" : "Star project"}
          >
            <IconStar size={14} filled={project.starred} />
          </button>

          <div className="proj-menu-wrap">
            <button
              type="button"
              className="proj-menu-btn"
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuId((prev) => (prev === project.id ? null : project.id));
              }}
              aria-label="Project options"
            >
              •••
            </button>

            {openMenuId === project.id && (
              <div className="proj-dropdown" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => navigate(`/editor/${project.id}`)}>
                  <IconCode size={13} /> Open in IDE
                </button>
                <button type="button" onClick={() => handleCopyInvite(project.id)}>
                  <IconCopy size={13} /> Copy Room Link
                </button>
                <button type="button" onClick={() => handleStartRename(project)}>
                  <IconEdit size={13} /> Rename
                </button>
                <button
                  type="button"
                  className="danger"
                  onClick={() => handleDeleteProject(project)}
                >
                  <IconTrash size={13} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {renamingId === project.id ? (
        <form
          className="proj-rename-form"
          onClick={(e) => e.stopPropagation()}
          onSubmit={(e) => {
            e.preventDefault();
            handleCommitRename(project.id);
          }}
        >
          <input
            type="text"
            value={renameDraft}
            onChange={(e) => setRenameDraft(e.target.value)}
            onBlur={() => handleCommitRename(project.id)}
            autoFocus
          />
        </form>
      ) : (
        <h3>{project.name}</h3>
      )}

      <p className="proj-desc">{project.description}</p>

      <div className="proj-meta">
        <span className="lang-chip">{project.language}</span>
        <span className="room-code-chip">/{project.id}</span>
      </div>

      <div className="proj-foot">
        <span className="proj-peers">
          <span className="peer-dot" />
          {project.members || 1} member{(project.members || 1) > 1 ? "s" : ""}
        </span>
        <span>Updated {formatRelativeTime(project.updatedAt)}</span>
      </div>
    </article>
  );

  return (
    <div className="dash-shell">
      {mobileMenuOpen && (
        <div className="dash-mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`dash-sidebar ${mobileMenuOpen ? "open" : ""}`}>
        <div className="dash-sidebar-top">
          <Link to="/" className="dash-brand">
            <BrandLogo size={30} />
            <span>DevSync</span>
          </Link>
          <button
            type="button"
            className="dash-close-mobile"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          >
            <IconX size={16} />
          </button>
        </div>

        <div className="dash-nav-group">
          <div className="dash-nav-label">WORKSPACE</div>
          <button
            type="button"
            className={`dash-nav-item ${activeNav === "overview" ? "active" : ""}`}
            onClick={() => switchTab("overview")}
          >
            <IconHome size={16} />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`dash-nav-item ${activeNav === "projects" ? "active" : ""}`}
            onClick={() => switchTab("projects")}
          >
            <IconLayers size={16} />
            <span>Projects</span>
            <span className="nav-count">{projects.length}</span>
          </button>
          <button
            type="button"
            className={`dash-nav-item ${activeNav === "team" ? "active" : ""}`}
            onClick={() => switchTab("team")}
          >
            <IconUsers size={16} />
            <span>Team &amp; Rooms</span>
          </button>
        </div>

        <div className="dash-nav-group">
          <div className="dash-nav-label">PREFERENCES</div>
          <button
            type="button"
            className={`dash-nav-item ${activeNav === "settings" ? "active" : ""}`}
            onClick={() => switchTab("settings")}
          >
            <IconSettings size={16} />
            <span>Settings</span>
          </button>
        </div>

        <div className="dash-sidebar-bottom">
          <div className="dash-user-card">
            <div className="dash-avatar">{userInitials}</div>
            <div className="dash-user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.role}</span>
            </div>
          </div>

          <button type="button" className="dash-logout-btn" onClick={handleLogout}>
            <IconLogOut size={14} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="dash-main">
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <button
              type="button"
              className="dash-menu-trigger"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <IconMenu size={18} />
            </button>

            <div className="dash-search-box">
              <IconSearch size={15} />
              <input
                type="text"
                placeholder="Search workspaces, stacks, or rooms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className="kbd-trigger"
                onClick={() => setCmdOpen(true)}
                title="Open command palette"
              >
                ⌘ K
              </button>
            </div>
          </div>

          <div className="dash-topbar-right">
            <button
              type="button"
              className="dash-join-top-btn"
              onClick={() => setJoinOpen(true)}
            >
              <IconUsers size={14} />
              <span>Join Room</span>
            </button>

            <div className="notif-wrap">
              <button
                type="button"
                className="dash-icon-btn"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Workspace notifications"
              >
                <IconBell size={16} />
                <span className="notif-dot" />
              </button>

              {notifOpen && (
                <div className="notif-popover">
                  <div className="notif-head">
                    <strong>Workspace Activity</strong>
                    <button type="button" onClick={() => setNotifOpen(false)}>
                      Close
                    </button>
                  </div>
                  <div className="notif-item">
                    <span className="notif-bullet" />
                    <div>
                      <p>Alex Rivera edited src/App.js in DevSync Core</p>
                      <small>12m ago</small>
                    </div>
                  </div>
                  <div className="notif-item">
                    <span className="notif-bullet" />
                    <div>
                      <p>Frontend workspace ready for Socket.IO server step</p>
                      <small>Just now</small>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="dash-avatar topbar"
              onClick={() => switchTab("settings")}
              title="Open settings"
            >
              {userInitials}
            </button>
          </div>
        </header>

        <main className="dash-content">
          {activeNav === "overview" && (
            <>
              <section className="dash-hero-row">
                <div>
                  <span className="dash-eyebrow">COLLABORATIVE WORKSPACE</span>
                  <h1>
                    {getGreeting()}, {user?.name}
                  </h1>
                  <p>
                    Open an existing coding room, invite collaborators, or scaffold a new template.
                  </p>
                </div>

                <div className="dash-hero-actions">
                  <button
                    type="button"
                    className="dash-btn-secondary"
                    onClick={() => setJoinOpen(true)}
                  >
                    <IconUsers size={15} />
                    Join Room
                  </button>
                  <button
                    type="button"
                    className="dash-btn-primary"
                    onClick={() => navigate("/create-project")}
                  >
                    <IconPlus size={15} />
                    New Project
                  </button>
                </div>
              </section>

              {/* Metrics */}
              <section className="dash-stats-grid">
                <div className="dash-stat-card">
                  <div className="stat-badge cyan">
                    <IconLayers size={18} />
                  </div>
                  <div>
                    <span>Total Projects</span>
                    <strong>{projects.length}</strong>
                  </div>
                </div>
                <div className="dash-stat-card">
                  <div className="stat-badge violet">
                    <IconUsers size={18} />
                  </div>
                  <div>
                    <span>Room Members</span>
                    <strong>{totalCollaborators}</strong>
                  </div>
                </div>
                <div className="dash-stat-card">
                  <div className="stat-badge emerald">
                    <IconCode size={18} />
                  </div>
                  <div>
                    <span>Active Rooms</span>
                    <strong>{activeRoomsCount}</strong>
                  </div>
                </div>
              </section>

              {/* Recent Projects */}
              <section className="dash-section">
                <div className="dash-section-head">
                  <div>
                    <h2>Recent Workspaces</h2>
                    <p>Click any workspace to launch the collaborative editor.</p>
                  </div>
                  <button
                    type="button"
                    className="dash-text-link"
                    onClick={() => switchTab("projects")}
                  >
                    View all ({projects.length}) <IconArrowRight size={13} />
                  </button>
                </div>

                <div className="proj-grid">
                  {filteredProjects.length > 0 ? (
                    filteredProjects.slice(0, 6).map(renderProjectCard)
                  ) : (
                    <div className="dash-empty-box">
                      No workspaces match &quot;{search}&quot;.{" "}
                      <button type="button" onClick={() => setSearch("")}>
                        Clear filter
                      </button>
                    </div>
                  )}
                </div>
              </section>

              {/* Quick Start */}
              <section className="dash-section">
                <div className="dash-section-head">
                  <div>
                    <h2>Quick Actions</h2>
                    <p>Spin up a room or start from a curated stack.</p>
                  </div>
                </div>

                <div className="quick-actions-grid">
                  <button
                    type="button"
                    className="quick-action-card"
                    onClick={() => navigate("/create-project")}
                  >
                    <span className="qa-icon">
                      <IconPlus size={17} />
                    </span>
                    <div>
                      <strong>Create Blank Workspace</strong>
                      <small>Configure stack, template &amp; visibility</small>
                    </div>
                    <IconArrowRight size={15} />
                  </button>

                  <button
                    type="button"
                    className="quick-action-card"
                    onClick={() => setJoinOpen(true)}
                  >
                    <span className="qa-icon">
                      <IconUsers size={17} />
                    </span>
                    <div>
                      <strong>Join via Room ID</strong>
                      <small>Paste a collaborator&apos;s room link</small>
                    </div>
                    <IconArrowRight size={15} />
                  </button>

                  <button
                    type="button"
                    className="quick-action-card"
                    onClick={() => navigate("/create-project?template=Web%20App")}
                  >
                    <span className="qa-icon">
                      <IconCode size={17} />
                    </span>
                    <div>
                      <strong>Launch Web App Starter</strong>
                      <small>HTML, CSS &amp; JS with live preview</small>
                    </div>
                    <IconArrowRight size={15} />
                  </button>
                </div>
              </section>
            </>
          )}

          {activeNav === "projects" && (
            <section className="dash-section" style={{ marginTop: 0 }}>
              <div className="dash-hero-row" style={{ marginBottom: 24 }}>
                <div>
                  <span className="dash-eyebrow">ALL WORKSPACES</span>
                  <h1>Projects ({filteredProjects.length})</h1>
                  <p>Filter by language, star favorites, or copy room invite URLs.</p>
                </div>

                <button
                  type="button"
                  className="dash-btn-primary"
                  onClick={() => navigate("/create-project")}
                >
                  <IconPlus size={15} />
                  New Project
                </button>
              </div>

              <div className="filter-bar">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`filter-pill ${langFilter === lang ? "active" : ""}`}
                    onClick={() => setLangFilter(lang)}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              <div className="proj-grid">
                {filteredProjects.length > 0 ? (
                  filteredProjects.map(renderProjectCard)
                ) : (
                  <div className="dash-empty-box">
                    No projects found for this filter.
                  </div>
                )}
              </div>
            </section>
          )}

          {activeNav === "team" && (
            <section className="dash-section" style={{ marginTop: 0 }}>
              <div className="dash-hero-row" style={{ marginBottom: 28 }}>
                <div>
                  <span className="dash-eyebrow">COLLABORATION</span>
                  <h1>Team &amp; Active Rooms</h1>
                  <p>Share room codes or jump straight into an active session.</p>
                </div>

                <button
                  type="button"
                  className="dash-btn-primary"
                  onClick={() => setJoinOpen(true)}
                >
                  <IconUsers size={15} />
                  Join Room
                </button>
              </div>

              <div className="team-layout">
                <div className="team-panel">
                  <h3>Active Room Invites</h3>
                  <div className="room-invite-list">
                    {projects.map((p) => (
                      <div key={p.id} className="room-invite-row">
                        <div>
                          <strong>{p.name}</strong>
                          <small>
                            Room ID: <code>{p.id}</code> · {p.language}
                          </small>
                        </div>
                        <div className="room-invite-btns">
                          <button
                            type="button"
                            className="dash-btn-secondary sm"
                            onClick={() => handleCopyInvite(p.id)}
                          >
                            <IconCopy size={13} /> Copy Link
                          </button>
                          <button
                            type="button"
                            className="dash-btn-primary sm"
                            onClick={() => navigate(`/editor/${p.id}`)}
                          >
                            Open
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="team-panel">
                  <h3>Sample Collaborators</h3>
                  <div className="collab-roster">
                    {SEED_COLLABORATORS.map((member) => (
                      <div key={member.id} className="roster-row">
                        <span
                          className="roster-avatar"
                          style={{ background: member.color, color: "#050911" }}
                        >
                          {member.initials}
                        </span>
                        <div className="roster-info">
                          <strong>{member.name}</strong>
                          <small>
                            {member.role} · Viewing <code>{member.activeFile}</code>
                          </small>
                        </div>
                        <span className={`presence-pill ${member.status}`}>
                          {member.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeNav === "settings" && (
            <section className="dash-section" style={{ marginTop: 0 }}>
              <div className="dash-hero-row" style={{ marginBottom: 28 }}>
                <div>
                  <span className="dash-eyebrow">PREFERENCES</span>
                  <h1>Workspace Settings</h1>
                  <p>Customize your collaborator profile and Monaco editor defaults.</p>
                </div>
              </div>

              <div className="settings-grid">
                <form className="settings-card" onSubmit={handleSaveProfile}>
                  <h3>Collaborator Profile</h3>
                  <div className="settings-field">
                    <label htmlFor="pref-name">Display Name</label>
                    <input
                      id="pref-name"
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="settings-field">
                    <label htmlFor="pref-role">Role / Title</label>
                    <input
                      id="pref-role"
                      type="text"
                      value={profileRole}
                      onChange={(e) => setProfileRole(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="dash-btn-primary">
                    Save Profile
                  </button>
                </form>

                <div className="settings-card">
                  <div className="settings-card-head">
                    <h3>Editor Defaults</h3>
                    <button
                      type="button"
                      className="dash-text-link"
                      onClick={() => {
                        resetPrefs();
                        toast.success("Reset editor preferences");
                      }}
                    >
                      Reset defaults
                    </button>
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Font Size</strong>
                      <small>Monaco editor font size in pixels</small>
                    </div>
                    <select
                      value={prefs.fontSize}
                      onChange={(e) => updatePrefs({ fontSize: Number(e.target.value) })}
                    >
                      <option value={12}>12 px</option>
                      <option value={13}>13 px</option>
                      <option value={14}>14 px</option>
                      <option value={15}>15 px</option>
                      <option value={16}>16 px</option>
                    </select>
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Tab Size</strong>
                      <small>Spaces per indentation level</small>
                    </div>
                    <select
                      value={prefs.tabSize}
                      onChange={(e) => updatePrefs({ tabSize: Number(e.target.value) })}
                    >
                      <option value={2}>2 spaces</option>
                      <option value={4}>4 spaces</option>
                    </select>
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Word Wrap</strong>
                      <small>Wrap long lines inside editor viewport</small>
                    </div>
                    <input
                      type="checkbox"
                      checked={prefs.wordWrap === "on"}
                      onChange={(e) =>
                        updatePrefs({ wordWrap: e.target.checked ? "on" : "off" })
                      }
                    />
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Minimap</strong>
                      <small>Show code overview scrollbar on right</small>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(prefs.minimap)}
                      onChange={(e) => updatePrefs({ minimap: e.target.checked })}
                    />
                  </div>

                  <div className="settings-row">
                    <div>
                      <strong>Auto-save</strong>
                      <small>Automatically persist edits to local storage</small>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(prefs.autoSave)}
                      onChange={(e) => updatePrefs({ autoSave: e.target.checked })}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      <JoinRoomModal isOpen={joinOpen} onClose={() => setJoinOpen(false)} />
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onOpenJoinModal={() => setJoinOpen(true)}
      />
    </div>
  );
}

export default Dashboard;
