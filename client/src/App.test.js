import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { AppProvider } from "./context/AppContext";
import { buildTemplateFiles } from "./services/storage";

jest.mock("@monaco-editor/react", () => {
  return function MockMonacoEditor({ value, onChange }) {
    return (
      <textarea
        data-testid="mock-monaco"
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
      />
    );
  };
});

function renderAt(route) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppProvider>
        <App />
      </AppProvider>
    </MemoryRouter>
  );
}

test("renders DevSync landing hero and interactive preview", () => {
  renderAt("/");
  expect(screen.getByText(/Code together\./i)).toBeInTheDocument();
  expect(screen.getByText(/Launch Live IDE/i)).toBeInTheDocument();

  const runPreviewBtn = screen.getByRole("button", { name: /^Run$/i });
  fireEvent.click(runPreviewBtn);
  expect(screen.getByText(/Connected to devsync-core/i)).toBeInTheDocument();
});

test("renders Login and Signup routes", () => {
  renderAt("/login");
  expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();

  renderAt("/signup");
  expect(screen.getByText(/Create your account/i)).toBeInTheDocument();
});

test("renders Dashboard workspace overview and switches tabs", () => {
  renderAt("/dashboard");
  expect(screen.getByText(/Recent Workspaces/i)).toBeInTheDocument();
  expect(screen.getByText(/DevSync Core/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Team & Rooms/i }));
  expect(screen.getByText(/Active Room Invites/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /Settings/i }));
  expect(screen.getByText(/Workspace Settings/i)).toBeInTheDocument();
});

test("renders CreateProject workspace builder", () => {
  renderAt("/create-project");
  expect(screen.getByText(/Create a workspace/i)).toBeInTheDocument();
  expect(screen.getByText(/STARTER FILES PREVIEW/i)).toBeInTheDocument();
});

test("renders collaborative IDE workspace with explorer, terminal, AI, and team chat", () => {
  renderAt("/editor/devsync-core");
  expect(screen.getByTestId("mock-monaco")).toBeInTheDocument();
  expect(screen.getByText(/EXPLORER/i)).toBeInTheDocument();

  // Interactive terminal command
  const termInput = screen.getByPlaceholderText(/Type a command/i);
  fireEvent.change(termInput, { target: { value: "whoami" } });
  fireEvent.keyDown(termInput, { key: "Enter", code: "Enter" });
  expect(screen.getByText(/\$ whoami/i)).toBeInTheDocument();

  // AI Assistant quick action
  fireEvent.click(screen.getByRole("button", { name: /Explain file/i }));
  expect(screen.getByText(/Summary for/i)).toBeInTheDocument();

  // Team & Chat tab
  fireEvent.click(screen.getByRole("button", { name: /Team & Chat/i }));
  expect(screen.getByText(/Voice Huddle/i)).toBeInTheDocument();
  expect(screen.getAllByText(/Alex Rivera/i).length).toBeGreaterThanOrEqual(2);

  // Send room chat message
  const chatBox = screen.getByPlaceholderText(/Message collaborators in room/i);
  fireEvent.change(chatBox, { target: { value: "Testing live room chat!" } });
  fireEvent.keyDown(chatBox, { key: "Enter", code: "Enter" });
  expect(screen.getByText("Testing live room chat!")).toBeInTheDocument();
});

test("generates starter template files per stack", () => {
  const pyFiles = buildTemplateFiles("Python", "DSA Starter", "Algo");
  expect(pyFiles["main.py"]).toContain("two_sum");

  const cppFiles = buildTemplateFiles("C++", "DSA Starter", "AlgoCpp");
  expect(cppFiles["src/main.cpp"]).toContain("solveTwoSum");

  const webFiles = buildTemplateFiles("HTML/CSS", "Web App", "WebRoom");
  expect(webFiles["index.html"]).toContain("WebRoom");
  expect(webFiles["styles.css"]).toBeTruthy();
  expect(webFiles["app.js"]).toBeTruthy();
});
