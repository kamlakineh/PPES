// pages/api/socketio.js
import { Server } from "socket.io";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  if (!res.socket.server.io) {
    const io = new Server(res.socket.server, {
      path: "/api/socketio",
      addTrailingSlash: false,
      cors: {
        origin: true,
        methods: ["GET", "POST"],
      },
    });

    io.on("connection", (socket) => {
      socket.on("disconnect", () => {});
    });

    res.socket.server.io = io;
  }

  // Allow POST to broadcast events from server-side routes via fetch
  if (req.method === "POST") {
    try {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        try {
          const { event, payload } = JSON.parse(body || "{}");
          if (event) {
            res.socket.server.io.emit(event, payload || {});
          }
          res.status(200).json({ ok: true });
        } catch (e) {
          res.status(400).json({ ok: false, error: "Invalid JSON" });
        }
      });
      return;
    } catch (e) {
      return res.status(500).json({ ok: false, error: e.message });
    }
  }

  res.end();
}
