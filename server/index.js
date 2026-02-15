import cors from "cors";
import express from "express";
import http from "http";
import { Server } from "socket.io";

import { corsOptions } from "./cors.js";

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

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

io.on("create_session", ({}) => {
})

const PORT = 3000;

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

// utils
const generateId = () => Math.random().toString(36).substring(2, 9);

