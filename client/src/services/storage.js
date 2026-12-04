const STORAGE_KEYS = {
  USER: "devsync-user",
  PROJECTS: "devsync-projects",
  PREFS: "devsync-prefs",
  PROJECT_PREFIX: "devsync-project-",
  CHAT_PREFIX: "devsync-chat-",
};

export const DEFAULT_PREFS = {
  fontSize: 14,
  tabSize: 2,
  wordWrap: "on",
  minimap: true,
  autoSave: true,
};

export const DEFAULT_USER = {
  id: "usr-local-1",
  name: "Bhawani",
  email: "bhawani@devsync.dev",
  role: "Full-Stack Developer",
  avatarColor: "#38bdf8",
  isGuest: true,
};

export const SEED_COLLABORATORS = [
  {
    id: "collab-alex",
    name: "Alex Rivera",
    role: "Editor",
    color: "#f472b6",
    initials: "AR",
    activeFile: "src/App.js",
    status: "online",
    speaking: false,
  },
  {
    id: "collab-maya",
    name: "Maya Chen",
    role: "Editor",
    color: "#a78bfa",
    initials: "MC",
    activeFile: "src/styles.css",
    status: "online",
    speaking: false,
  },
  {
    id: "collab-sam",
    name: "Sam Patel",
    role: "Viewer",
    color: "#34d399",
    initials: "SP",
    activeFile: "README.md",
    status: "idle",
    speaking: false,
  },
];

export function buildTemplateFiles(language = "JavaScript", template = "Web App", projectName = "DevSync Workspace") {
  if (language === "Python") {
    if (template === "DSA Starter") {
      return {
        "main.py": `from typing import List\n\ndef two_sum(nums: List[int], target: int) -> List[int]:\n    seen = {}\n    for idx, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return [seen[need], idx]\n        seen[num] = idx\n    return []\n\nif __name__ == "__main__":\n    print("Test 1:", two_sum([2, 7, 11, 15], 9))\n    print("Test 2:", two_sum([3, 2, 4], 6))\n`,
        "helpers.py": `def benchmark(fn, *args):\n    import time\n    start = time.perf_counter()\n    result = fn(*args)\n    elapsed = (time.perf_counter() - start) * 1000\n    return result, round(elapsed, 3)\n`,
        "README.md": `# ${projectName}\n\nPython DSA collaborative workspace.\n\n## Run\nClick **Run** or execute \`python main.py\` once the server runtime is connected.\n`,
      };
    }

    if (template === "API Starter") {
      return {
        "app.py": `from dataclasses import dataclass\n\n@dataclass\nclass Room:\n    room_id: str\n    name: str\n    active_users: int = 1\n\ndef create_room(room_id: str, name: str) -> Room:\n    return Room(room_id=room_id, name=name)\n\nif __name__ == "__main__":\n    room = create_room("devsync-101", "${projectName}")\n    print("Initialized room:", room)\n`,
        "requirements.txt": `fastapi>=0.115.0\nuvicorn>=0.32.0\npython-socketio>=5.11.0\n`,
        "README.md": `# ${projectName}\n\nCollaborative Python API starter.\n`,
      };
    }

    return {
      "main.py": `def greet(team_name: str) -> str:\n    return f"Hello from {team_name} on DevSync!"\n\nif __name__ == "__main__":\n    print(greet("${projectName}"))\n`,
      "README.md": `# ${projectName}\n\nPython workspace on DevSync.\n`,
    };
  }

  if (language === "C++") {
    return {
      "src/main.cpp": `#include <iostream>\n#include <vector>\n#include "solution.hpp"\n\nint main() {\n    std::vector<int> nums = {2, 7, 11, 15};\n    int target = 9;\n    auto ans = solveTwoSum(nums, target);\n\n    std::cout << "Indices: [" << ans.first << ", " << ans.second << "]\\n";\n    return 0;\n}\n`,
      "src/solution.hpp": `#pragma once\n#include <unordered_map>\n#include <utility>\n#include <vector>\n\ninline std::pair<int, int> solveTwoSum(const std::vector<int>& nums, int target) {\n    std::unordered_map<int, int> seen;\n    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {\n        int need = target - nums[i];\n        if (seen.count(need)) {\n            return {seen[need], i};\n        }\n        seen[nums[i]] = i;\n    }\n    return {-1, -1};\n}\n`,
      "Makefile": `CXX = g++\nCXXFLAGS = -std=c++17 -O2 -Wall\n\nall:\n\t$(CXX) $(CXXFLAGS) src/main.cpp -o main\n`,
      "README.md": `# ${projectName}\n\nC++17 collaborative workspace.\n`,
    };
  }

  if (language === "TypeScript") {
    return {
      "src/index.ts": `export interface Collaborator {\n  id: string;\n  name: string;\n  role: "host" | "editor" | "viewer";\n}\n\nfunction broadcastJoin(user: Collaborator): string {\n  return \`[\${user.role.toUpperCase()}] \${user.name} joined ${projectName}\`;\n}\n\nconsole.log(broadcastJoin({ id: "1", name: "Alex", role: "editor" }));\n`,
      "src/roomStore.ts": `export class RoomStore {\n  private members = new Map<string, string>();\n\n  addMember(id: string, name: string): void {\n    this.members.set(id, name);\n  }\n\n  listMembers(): string[] {\n    return Array.from(this.members.values());\n  }\n}\n`,
      "tsconfig.json": `{\n  "compilerOptions": {\n    "target": "ES2022",\n    "module": "ESNext",\n    "strict": true\n  }\n}\n`,
      "README.md": `# ${projectName}\n\nTypeScript collaborative workspace.\n`,
    };
  }

  if (language === "HTML/CSS" || template === "Web App") {
    return {
      "index.html": `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <title>${projectName}</title>\n  <link rel="stylesheet" href="styles.css" />\n</head>\n<body>\n  <main class="card">\n    <span class="badge">Live Workspace</span>\n    <h1>${projectName}</h1>\n    <p>Edit HTML, CSS, and JavaScript together and click <strong>Run</strong> to inspect live output.</p>\n    <button id="ping-btn">Ping Collaborators</button>\n    <p id="status" class="status"></p>\n  </main>\n  <script src="app.js"></script>\n</body>\n</html>\n`,
      "styles.css": `body {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  background: #070a11;\n  color: #f1f5f9;\n  font-family: Inter, system-ui, sans-serif;\n}\n\n.card {\n  max-width: 420px;\n  padding: 28px;\n  border-radius: 14px;\n  border: 1px solid #222f46;\n  background: #0f1624;\n  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);\n}\n\n.badge {\n  display: inline-block;\n  padding: 4px 10px;\n  border-radius: 999px;\n  background: rgba(56, 189, 248, 0.14);\n  color: #38bdf8;\n  font-size: 12px;\n  font-weight: 600;\n}\n\nbutton {\n  margin-top: 12px;\n  padding: 10px 16px;\n  border: none;\n  border-radius: 8px;\n  background: #38bdf8;\n  color: #070a11;\n  font-weight: 700;\n  cursor: pointer;\n}\n\n.status {\n  margin-top: 12px;\n  color: #22c55e;\n  font-size: 13px;\n}\n`,
      "app.js": `const btn = document.getElementById("ping-btn");\nconst status = document.getElementById("status");\nlet pings = 0;\n\nif (btn && status) {\n  btn.addEventListener("click", () => {\n    pings += 1;\n    status.textContent = \`Synced ping #\${pings} across workspace\`;\n    console.log("Workspace ping:", pings);\n  });\n}\n\nconsole.log("${projectName} initialized!");\n`,
      "README.md": `# ${projectName}\n\nWeb App workspace with live HTML/CSS/JS preview.\n`,
    };
  }

  if (template === "API Starter") {
    return {
      "src/server.js": `// Collaborative API Starter\nconst routes = [\n  { method: "GET", path: "/health", status: 200 },\n  { method: "POST", path: "/api/rooms", status: 201 },\n];\n\nfunction describeRoutes(list) {\n  return list.map((r) => \`\${r.method} \${r.path} -> \${r.status}\`).join("\\n");\n}\n\nconsole.log("DevSync API Blueprint:\\n" + describeRoutes(routes));\n`,
      "src/roomController.js": `export function createRoomPayload(roomId, owner) {\n  return {\n    roomId,\n    owner,\n    createdAt: new Date().toISOString(),\n    collaborators: [],\n  };\n}\n`,
      "package.json": `{\n  "name": "${projectName.toLowerCase().replace(/\\s+/g, "-")}",\n  "version": "1.0.0",\n  "main": "src/server.js",\n  "scripts": {\n    "start": "node src/server.js"\n  }\n}\n`,
      "README.md": `# ${projectName}\n\nNode.js / Express API blueprint ready for backend integration.\n`,
    };
  }

  if (template === "DSA Starter") {
    return {
      "src/solution.js": `/**\n * Problem: Two Sum\n * Time: O(n) | Space: O(n)\n */\nfunction twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}\n\nconsole.log("Case 1:", twoSum([2, 7, 11, 15], 9));\nconsole.log("Case 2:", twoSum([3, 2, 4], 6));\n`,
      "README.md": `# ${projectName}\n\nJavaScript DSA pair-programming workspace.\n`,
    };
  }

  // Default JavaScript / React-style project
  return {
    "src/App.js": `// Welcome to ${projectName}\nfunction createWorkspaceSummary(name, collaborators) {\n  return {\n    workspace: name,\n    activeCollaborators: collaborators,\n    status: "Ready for real-time sync",\n  };\n}\n\nconst summary = createWorkspaceSummary("${projectName}", ["You", "Alex", "Maya"]);\nconsole.log("Workspace Summary:", JSON.stringify(summary, null, 2));\n`,
    "src/utils.js": `export function formatRoomCode(id) {\n  return id.toUpperCase().replace(/[^A-Z0-9-]/g, "");\n}\n\nexport function timestamp() {\n  return new Date().toLocaleTimeString();\n}\n`,
    "src/styles.css": `body {\n  margin: 0;\n  background: #070a11;\n  color: #f1f5f9;\n  font-family: Inter, sans-serif;\n}\n\nh1 {\n  color: #38bdf8;\n}\n`,
    "package.json": `{\n  "name": "${projectName.toLowerCase().replace(/\\s+/g, "-") || "devsync-project"}",\n  "version": "1.0.0",\n  "scripts": {\n    "start": "node src/App.js"\n  }\n}\n`,
    "README.md": `# ${projectName}\n\nCollaborate in real time with your team inside DevSync.\n\n- Edit files in the explorer on the left\n- Click **Run** to execute JavaScript in the integrated Output console\n- Invite teammates using the **Share** button in the top bar\n`,
  };
}

export const SEED_PROJECTS = [
  {
    id: "devsync-core",
    name: "DevSync Core",
    description: "Real-time collaborative editor prototype with multi-file sync and live runner.",
    language: "JavaScript",
    template: "Blank Project",
    visibility: "Invite Link",
    members: 4,
    activeNow: 3,
    updatedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    starred: true,
  },
  {
    id: "portfolio-ui",
    name: "Interactive Portfolio",
    description: "Responsive developer landing page with live HTML, CSS, and JS preview.",
    language: "HTML/CSS",
    template: "Web App",
    visibility: "Public Room",
    members: 2,
    activeNow: 1,
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    starred: false,
  },
  {
    id: "dsa-practice",
    name: "DSA Pair Practice",
    description: "Algorithm interview prep room with C++17 solutions and test cases.",
    language: "C++",
    template: "DSA Starter",
    visibility: "Invite Link",
    members: 3,
    activeNow: 2,
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    starred: true,
  },
];

export function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to read user:", err);
  }
  return null;
}

export function saveUser(user) {
  try {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.USER);
      return;
    }
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } catch (err) {
    console.error("Failed to save user:", err);
  }
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PREFS);
    if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch (err) {
    console.error("Failed to load prefs:", err);
  }
  return DEFAULT_PREFS;
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
  } catch (err) {
    console.error("Failed to save prefs:", err);
  }
}

export function loadProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(SEED_PROJECTS));
    return SEED_PROJECTS;
  } catch (err) {
    console.error("Failed to load projects:", err);
    return SEED_PROJECTS;
  }
}

export function saveProjects(projects) {
  try {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
  } catch (err) {
    console.error("Failed to save projects:", err);
  }
}

export function loadWorkspaceData(roomId, fallbackProject = null) {
  const key = `${STORAGE_KEYS.PROJECT_PREFIX}${roomId || "demo"}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.files && Object.keys(parsed.files).length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error("Failed to read workspace data:", err);
  }

  const language = fallbackProject?.language || (roomId === "dsa-practice" ? "C++" : roomId === "portfolio-ui" ? "HTML/CSS" : "JavaScript");
  const template = fallbackProject?.template || (roomId === "portfolio-ui" ? "Web App" : roomId === "dsa-practice" ? "DSA Starter" : "Blank Project");
  const title = fallbackProject?.name || roomId || "DevSync Workspace";
  const files = buildTemplateFiles(language, template, title);
  const fileNames = Object.keys(files);

  const initial = {
    files,
    activeFile: fileNames[0],
    openFiles: fileNames.slice(0, Math.min(2, fileNames.length)),
  };

  saveWorkspaceData(roomId, initial);
  return initial;
}

export function saveWorkspaceData(roomId, data) {
  const key = `${STORAGE_KEYS.PROJECT_PREFIX}${roomId || "demo"}`;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error("Failed to save workspace data:", err);
    return false;
  }
}

export function loadRoomChat(roomId) {
  const key = `${STORAGE_KEYS.CHAT_PREFIX}${roomId || "demo"}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load room chat:", err);
  }

  return [
    {
      id: "msg-sys-1",
      type: "system",
      text: `Room "${roomId || "demo"}" initialized in Local Workspace mode. Connect the Socket.IO server in the next phase for live multi-user sync.`,
      time: "Just now",
    },
    {
      id: "msg-1",
      type: "user",
      sender: "Alex Rivera",
      initials: "AR",
      color: "#f472b6",
      text: "Hey! Ready to wire up the collaborative editor. Check src/App.js when you get a chance.",
      time: "2m ago",
    },
  ];
}

export function saveRoomChat(roomId, messages) {
  const key = `${STORAGE_KEYS.CHAT_PREFIX}${roomId || "demo"}`;
  try {
    localStorage.setItem(key, JSON.stringify(messages));
  } catch (err) {
    console.error("Failed to save room chat:", err);
  }
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "Recently";
  const diffMs = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}
