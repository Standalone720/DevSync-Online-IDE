import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import {
  DEFAULT_USER,
  DEFAULT_PREFS,
  loadUser,
  saveUser,
  loadProjects,
  saveProjects,
  loadPrefs,
  savePrefs,
  buildTemplateFiles,
  saveWorkspaceData,
} from "../services/storage";

const AppContext = createContext(null);

function makeInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => loadUser() || DEFAULT_USER);
  const [projects, setProjects] = useState(() => loadProjects());
  const [prefs, setPrefs] = useState(() => loadPrefs());

  const login = useCallback((email, password, customName) => {
    const derivedName =
      customName?.trim() ||
      email
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase()) ||
      "Developer";

    const nextUser = {
      id: `usr-${uuidv4().slice(0, 8)}`,
      name: derivedName,
      email: email.trim(),
      role: "Collaborator",
      avatarColor: "#38bdf8",
      isGuest: false,
    };

    setUser(nextUser);
    saveUser(nextUser);
    return nextUser;
  }, []);

  const signup = useCallback((name, email) => {
    const nextUser = {
      id: `usr-${uuidv4().slice(0, 8)}`,
      name: name.trim(),
      email: email.trim(),
      role: "Workspace Owner",
      avatarColor: "#38bdf8",
      isGuest: false,
    };
    setUser(nextUser);
    saveUser(nextUser);
    return nextUser;
  }, []);

  const continueAsGuest = useCallback(() => {
    setUser(DEFAULT_USER);
    saveUser(DEFAULT_USER);
    return DEFAULT_USER;
  }, []);

  const logout = useCallback(() => {
    setUser(DEFAULT_USER);
    saveUser(null);
  }, []);

  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      const updated = { ...prev, ...patch };
      saveUser(updated);
      return updated;
    });
  }, []);

  const updatePrefs = useCallback((patch) => {
    setPrefs((prev) => {
      const updated = { ...prev, ...patch };
      savePrefs(updated);
      return updated;
    });
  }, []);

  const resetPrefs = useCallback(() => {
    setPrefs(DEFAULT_PREFS);
    savePrefs(DEFAULT_PREFS);
  }, []);

  const createProject = useCallback(
    ({ name, description, language, template, visibility = "Invite Link" }) => {
      const cleanSlug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      const suffix = uuidv4().slice(0, 4);
      const exists = projects.some((p) => p.id === cleanSlug);
      const roomId = cleanSlug ? (exists ? `${cleanSlug}-${suffix}` : cleanSlug) : `room-${suffix}`;

      const newProject = {
        id: roomId,
        name: name.trim(),
        description: description?.trim() || `${language} collaborative workspace`,
        language,
        template,
        visibility,
        members: 1,
        activeNow: 1,
        updatedAt: new Date().toISOString(),
        starred: false,
      };

      const starterFiles = buildTemplateFiles(language, template, newProject.name);
      const fileNames = Object.keys(starterFiles);
      saveWorkspaceData(roomId, {
        files: starterFiles,
        activeFile: fileNames[0],
        openFiles: fileNames.slice(0, Math.min(2, fileNames.length)),
      });

      setProjects((prev) => {
        const next = [newProject, ...prev];
        saveProjects(next);
        return next;
      });

      return newProject;
    },
    [projects]
  );

  const ensureProjectForRoom = useCallback(
    (roomId) => {
      const cleanId = (roomId || "demo").trim();
      const existing = projects.find((p) => p.id === cleanId);
      if (existing) return existing;

      const joinedProject = {
        id: cleanId,
        name: cleanId
          .split("-")
          .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
          .join(" ") || "Shared Room",
        description: "Joined collaborative room session",
        language: "JavaScript",
        template: "Blank Project",
        visibility: "Invite Link",
        members: 2,
        activeNow: 2,
        updatedAt: new Date().toISOString(),
        starred: false,
      };

      setProjects((prev) => {
        if (prev.some((p) => p.id === cleanId)) return prev;
        const next = [joinedProject, ...prev];
        saveProjects(next);
        return next;
      });

      return joinedProject;
    },
    [projects]
  );

  const touchProject = useCallback((projectId) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId ? { ...p, updatedAt: new Date().toISOString() } : p
      );
      saveProjects(next);
      return next;
    });
  }, []);

  const toggleStarProject = useCallback((projectId) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId ? { ...p, starred: !p.starred } : p
      );
      saveProjects(next);
      return next;
    });
  }, []);

  const renameProject = useCallback((projectId, nextName) => {
    const trimmed = nextName.trim();
    if (!trimmed) return;
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId
          ? { ...p, name: trimmed, updatedAt: new Date().toISOString() }
          : p
      );
      saveProjects(next);
      return next;
    });
  }, []);

  const deleteProject = useCallback((projectId) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== projectId);
      saveProjects(next);
      return next;
    });
    try {
      localStorage.removeItem(`devsync-project-${projectId}`);
      localStorage.removeItem(`devsync-chat-${projectId}`);
    } catch (err) {
      console.error("Cleanup error:", err);
    }
  }, []);

  const userInitials = useMemo(() => makeInitials(user?.name), [user?.name]);

  const value = {
    user,
    userInitials,
    projects,
    prefs,
    login,
    signup,
    continueAsGuest,
    logout,
    updateUser,
    updatePrefs,
    resetPrefs,
    createProject,
    ensureProjectForRoom,
    touchProject,
    toggleStarProject,
    renameProject,
    deleteProject,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
