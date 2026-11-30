const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");
const runCommand = require("./bot");

const DEFAULT_ROOMS = ["general", "random", "study"];

const cleanRoom = (value) =>
  String(value || "general")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 24) || "general";

const shape = (doc) => ({
  id: String(doc._id),
  userId: String(doc.user),
  user: doc.username,
  text: doc.text,
  time: doc.createdAt,
  bot: false,
});

const botMessage = (text) => ({
  id: `bot-${Date.now()}`,
  userId: "bot",
  user: "Murmur Bot",
  text,
  time: new Date().toISOString(),
  bot: true,
});

module.exports = async (io) => {
  const rooms = new Set(DEFAULT_ROOMS);
  (await Message.distinct("room")).forEach((room) => rooms.add(room));
  const roomList = () => [...rooms].sort();

  const roomUsers = (room) => {
    const members = new Map();
    for (const id of io.sockets.adapter.rooms.get(room) || []) {
      const peer = io.sockets.sockets.get(id);
      if (peer) members.set(peer.user.id, peer.user.username);
    }
    return [...members].map(([id, username]) => ({ id, username }));
  };

  const announcePresence = (room) => io.to(room).emit("presence", { room, users: roomUsers(room) });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error("Sign in to continue"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return next(new Error("Account not found"));
      socket.user = { id: user.id, username: user.username };
      next();
    } catch (err) {
      next(new Error("Session expired, sign in again"));
    }
  });

  io.on("connection", (socket) => {
    const { username } = socket.user;

    const leaveCurrent = () => {
      const previous = socket.data.room;
      if (!previous) return;
      socket.leave(previous);
      socket.to(previous).emit("notice", `${username} left`);
      announcePresence(previous);
      socket.data.room = null;
    };

    const joinRoom = async (name) => {
      try {
        const room = cleanRoom(name);
        if (socket.data.room === room) return;
        leaveCurrent();

        socket.join(room);
        socket.data.room = room;

        if (!rooms.has(room)) {
          rooms.add(room);
          io.emit("rooms", roomList());
        }

        const history = await Message.find({ room }).sort("-createdAt").limit(50).lean();
        socket.emit("joined", { room, history: history.reverse().map(shape) });
        socket.to(room).emit("notice", `${username} joined`);
        announcePresence(room);
      } catch (err) {
        socket.emit("notice", "Could not join that room");
      }
    };

    socket.emit("rooms", roomList());
    joinRoom("general");

    socket.on("joinRoom", joinRoom);

    socket.on("chatMessage", async (text) => {
      try {
        const room = socket.data.room;
        const body = String(text || "").trim().slice(0, 500);
        if (!room || !body) return;

        if (body.startsWith("/")) {
          io.to(room).emit("chatMessage", {
            id: `cmd-${Date.now()}`,
            userId: socket.user.id,
            user: username,
            text: body,
            time: new Date().toISOString(),
            bot: false,
          });
          const reply = runCommand(body, { room, users: roomUsers(room), rooms: roomList() });
          io.to(room).emit("chatMessage", botMessage(reply));
          return;
        }

        const saved = await Message.create({ room, user: socket.user.id, username, text: body });
        io.to(room).emit("chatMessage", shape(saved));
      } catch (err) {
        socket.emit("notice", "Message could not be sent");
      }
    });

    socket.on("typing", () => {
      if (socket.data.room) socket.to(socket.data.room).emit("typing", username);
    });

    socket.on("disconnect", () => {
      const room = socket.data.room;
      if (!room) return;
      socket.to(room).emit("notice", `${username} left`);
      announcePresence(room);
    });
  });
};
