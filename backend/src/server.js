const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
require("dotenv").config();

const matchRoutes = require("./routes/matchRoutes");
const authRoutes = require("./routes/authRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const setupChatSocket = require("./websocket/chatSocket");
const { getMatches } = require("./services/cricketService");
const commentaryRoutes = require("./routes/commentaryRoutes");
const {
    saveMatchesToDatabase
} = require("./services/matchStorageService");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});
app.set("io", io);
setupChatSocket(io);
// Automatically refresh cricket matches
let isRefreshing = false;

async function refreshMatches() {
    if (isRefreshing) return;

    isRefreshing = true;

    try {
        console.log("Refreshing cricket matches...");

        const payload = await getMatches();

        const matches = Array.isArray(payload)
            ? payload
            : payload.data || payload.matches || [];

        if (!Array.isArray(matches)) {
            throw new Error("Invalid cricket API response");
        }

        await saveMatchesToDatabase(matches);

        io.emit("matches_updated", {
            message: "Cricket matches automatically refreshed!",
            timestamp: new Date()
        });

        console.log(`Successfully refreshed ${matches.length} matches.`);

    } catch (error) {
        console.error("Automatic refresh failed:", error.message);

    } finally {
        isRefreshing = false;
    }
}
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
app.use("/api/predictions", predictionRoutes);
app.use("/api/commentary", commentaryRoutes);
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

    // Refresh matches immediately when the server starts
    refreshMatches();

    // Automatically refresh every 60 seconds
    setInterval(refreshMatches, 60 * 1000);
});