# DevSync-Online-IDE
DevSync is a web-based collaborative Integrated Development Environment (IDE) that provides a shared workspace for creating projects, editing source code, and executing supported programs through a browser.

Software development increasingly involves teams working together, but the tools used for coding, execution, communication, and assistance are often separate. Developers may need to switch between a local IDE, file-sharing tools, messaging or meeting applications, and online coding services. This fragmented workflow can interrupt collaboration and make it harder to coordinate changes, particularly for students, hackathon participants, and distributed development teams.

Objectives
• Provide a centralized, browser-based environment for coding and project management.
• Enable multiple developers to edit shared code and coordinate in real time.
• Support program execution and display of output and errors.
• Offer AI-assisted code explanation, generation, and debugging support.
• Integrate voice communication into collaborative workspaces.

Key Features
• Authentication and projects: secure login, project creation, and project management.
• Code editor and files: Monaco Editor, syntax highlighting, multiple files, and cloud saving.
• Execution: supported language execution through a sandboxed service.
• Collaboration: shared editing, live cursors, and collaborator presence.
• AI and voice: coding assistance through an AI API and audio calls through WebR

Workflow
1. Authentication: A user registers or logs in. Passwords are stored as secure hashes, and successful authentication returns a JSON Web Token (JWT) for authorized requests.
2. Project access: The user creates a project or opens an existing one. Project metadata and source files are retrieved from MongoDB through the backend.
3. Code editing: Monaco Editor provides the browser-based coding interface, including syntax highlighting and file tabs. Project changes are saved through the project API.
4. Code execution: When a user runs a program, the backend sends the source code and selected language to the Judge0 API. The returned output or error details are displayed in the workspace.
5. Real-time collaboration: Yjs maintains shared document state, while real-time connections distribute document updates and awareness information such as collaborator cursors and presence.
6. AI assistance: A user submits a question or code-related request. The backend sends the relevant prompt and permitted code context to the Gemini API and returns the response to the assistant panel.
7. Voice communication: WebRTC establishes audio communication between participants. Signalling messages are exchanged through the application server to help peers establish the connection.
8. Persistence: Project files and account information are stored in MongoDB so users can return to their saved work.
