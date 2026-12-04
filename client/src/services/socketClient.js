/**
 * Socket.IO client adapter for DevSync.
 *
 * Currently runs safely in standalone frontend mode until the Node/Socket.IO
 * backend is implemented inside /server. Once REACT_APP_SOCKET_URL is set or
 * the backend server is enabled, this module exposes the clean event interface
 * without changing UI components.
 */

class DevSyncSocketClient {
  constructor() {
    this.socket = null;
    this.mode = "local"; // "local" | "connected" | "connecting"
    this.listeners = new Map();
  }

  getStatus() {
    return this.mode;
  }

  connect(roomId, user) {
    // Future step: dynamically initialize io(process.env.REACT_APP_SOCKET_URL)
    this.mode = "local";
    this.emitLocal("room:joined", { roomId, user, mode: this.mode });
    return this.mode;
  }

  disconnect() {
    if (this.socket && typeof this.socket.disconnect === "function") {
      this.socket.disconnect();
      this.socket = null;
    }
    this.mode = "local";
  }

  emitCodeChange(roomId, fileName, content) {
    if (this.socket) {
      this.socket.emit("code:change", { roomId, fileName, content });
    }
  }

  emitCursorChange(roomId, fileName, position) {
    if (this.socket) {
      this.socket.emit("cursor:change", { roomId, fileName, position });
    }
  }

  emitChatMessage(roomId, message) {
    if (this.socket) {
      this.socket.emit("chat:message", { roomId, message });
    }
  }

  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(handler);
    return () => {
      this.listeners.get(event)?.delete(handler);
    };
  }

  emitLocal(event, payload) {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    handlers.forEach((fn) => fn(payload));
  }
}

export const socketClient = new DevSyncSocketClient();
