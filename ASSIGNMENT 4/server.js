require("dotenv").config();
const path = require("path");
const http = require("http");
const express = require("express");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const registerChat = require("./sockets/chat");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing in .env");
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/auth", require("./routes/authRoutes"));
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 5000;

connectDB().then(async () => {
  await registerChat(io);
  server.listen(PORT, () => console.log(`Murmur running at http://localhost:${PORT}`));
});
