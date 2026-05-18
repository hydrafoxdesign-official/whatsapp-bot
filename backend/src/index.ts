import http from "http";
import app from "./app";
import { initWebSocket } from "./websocket";

const PORT = process.env.PORT || 5000;

// Create HTTP server from Express app
const server = http.createServer(app);

// Initialize WebSocket server attached to HTTP server
initWebSocket(server);

// Start listening
server.listen(PORT, () => {
  console.log(`🚀 WhatBot backend running at http://localhost:${PORT}`);
});
