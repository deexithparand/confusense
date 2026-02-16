import cors from "cors";
import express from "express";
import http from "http";
import { Server } from "socket.io";

import { corsOptions } from "./cors.js";
import { registerSessionSocket } from "./sockets/sessionSocket.js";

const app = express();

// middleware
app.use(cors(corsOptions));

// root url
app.get("/", (req, res) => {
  res.send("Confusense server running");
});

// socket io server - code
const server = http.createServer(app);

const io = new Server(server, {
  cors: corsOptions,
});

// Modular socket layer
registerSessionSocket(io);

// Port Number
const PORT = 3000;

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});