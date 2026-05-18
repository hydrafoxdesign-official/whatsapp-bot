import { WebSocket, WebSocketServer } from "ws";
import { Server } from "http";

let wss: WebSocketServer | null = null;
const clients = new Set<WebSocket>();

export function initWebSocket(server: Server) {
  wss = new WebSocketServer({ server });

  wss.on("connection", (ws: WebSocket) => {
    console.log("WebSocket Client Connected");
    clients.add(ws);

    ws.on("close", () => {
      console.log("WebSocket Client Disconnected");
      clients.delete(ws);
    });

    ws.on("error", (error) => {
      console.error("WebSocket Client Error:", error);
      clients.delete(ws);
    });
  });

  console.log("WebSocket Server Initialized");
}

export function broadcast(type: string, data: any) {
  if (!wss) {
    console.warn("WebSocket server not initialized yet.");
    return;
  }

  const payload = JSON.stringify({ type, data });
  console.log(`Broadcasting event ${type} to ${clients.size} clients`);

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}
