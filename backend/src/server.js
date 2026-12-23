const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const matchRoutes = require("./routes/matchRoutes");
const authRoutes = require("./routes/authRoutes");
const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

// Cricket match routes
app.use("/api/matches", matchRoutes);
app.use("/api/auth", authRoutes);

const { authenticateToken } = require("./middleware/authMiddleware");

// Protected user profile test
app.get("/api/auth/profile", authenticateToken, (req, res) => {
    res.status(200).json({
        message: "Authentication successful",
        user: req.user
    });
});

// WebSocket connection
io.on("connection", (socket) => {
    console.log("Fan connected:", socket.id);

    // WebSocket communication test
    socket.emit("connection_test", {
        message: "Krikbuzz Live backend is communicating!"
    });

    socket.on("disconnect", () => {
        console.log("Fan disconnected:", socket.id);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Krikbuzz Live Backend running on port ${PORT}`);
    console.log("WebSocket server is ready");
});
